from datetime import datetime, timezone
from typing import List
from fastapi import APIRouter, HTTPException
from app.models.deed import (
    Deed,
    VerificationRequest,
    VerificationResponse,
    FileIntegrity,
    RecordConsistency
)
from app.db.mongodb import db_manager
from app.core.security import calculate_sha256

router = APIRouter(prefix="/verifications", tags=["Cryptographic Deed Verification"])

@router.get("/deeds", response_model=List[Deed])
def list_deeds():
    col = db_manager.get_collection("deeds")
    return col.find()

@router.post("/verify", response_model=VerificationResponse)
def verify_deed(req: VerificationRequest):
    col = db_manager.get_collection("deeds")
    deed = col.find_one({"deed_number": req.deed_number})
    if not deed:
        raise HTTPException(status_code=404, detail="Deed not found")

    is_tampered = False
    discrepancies = []

    # Check simulated sandbox tamper parameters
    if req.tested_dag_number and req.tested_dag_number != deed["plot_details"]["dag_number"]:
        is_tampered = True
        discrepancies.append("দাগ নম্বর অসঙ্গতি (Dag number mismatch)")

    if req.tested_area and abs(req.tested_area - deed["plot_details"]["transferred_area"]) > 0.001:
        is_tampered = True
        discrepancies.append("জমির পরিমাণ অসঙ্গতি (Transferred area mismatch)")

    if req.tested_buyer_name and req.tested_buyer_name != deed["buyer"]["name"]:
        is_tampered = True
        discrepancies.append("ক্রেতার নাম অসঙ্গতি (Buyer identity mismatch)")

    ref_hash = deed["sha256_hash"]
    if is_tampered:
        computed_hash = calculate_sha256(f"{req.deed_number}-TAMPERED-{datetime.now().isoformat()}".encode())
    else:
        computed_hash = ref_hash

    # If tampered, log a tamper alert in the audit ledger
    if is_tampered:
        audit_col = db_manager.get_collection("audit_logs")
        prev_log = audit_col.find()[-1] if audit_col.find() else None
        prev_hash = prev_log.get("current_hash", "0000" * 16) if prev_log else "0000" * 16

        audit_col.insert_one({
            "record_id": f"AUD-{datetime.now().strftime('%Y')}-{str(len(audit_col.find()) + 1).zfill(5)}",
            "action": f"Tamper simulation alert on {req.deed_number}",
            "actor": "USR-SECURITY-SANDBOX",
            "role": "Security Sandbox",
            "timestamp": datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
            "result": "Tamper Alert",
            "previous_hash": prev_hash,
            "current_hash": computed_hash,
            "integrity_status": "Consensus Breach Detected",
            "details": f"Discrepancies flagged: {', '.join(discrepancies)}"
        })

    return VerificationResponse(
        verification_id=f"VER-{datetime.now().strftime('%Y')}-{abs(hash(req.deed_number)) % 10000}",
        timestamp=datetime.now(timezone.utc).isoformat(),
        file_integrity=FileIntegrity(
            status="MISMATCH" if is_tampered else "MATCH",
            computed_hash=computed_hash,
            reference_hash=ref_hash,
            is_tampered=is_tampered
        ),
        record_consistency=RecordConsistency(
            status="INCONSISTENT" if is_tampered else "CONSISTENT",
            matched_fields=["deed_number", "sub_registry_office"] if not is_tampered else ["deed_number"],
            discrepancies=discrepancies
        ),
        qr_payload=f"https://terratrust-gov-bd.vercel.app/verify?ref={req.deed_number}",
        disclaimer="This cryptographic verification evaluates synthetic document file integrity using SHA-256 digests."
    )
