from datetime import datetime, timezone
from typing import List, Optional
from fastapi import APIRouter, HTTPException, Depends, status
from app.models.mutation import (
    MutationApplication,
    MutationCreate,
    MutationStatusUpdate,
    TimelineEvent
)
from app.db.mongodb import db_manager
from app.core.security import get_current_role, calculate_sha256

router = APIRouter(prefix="/mutations", tags=["Simulated e-Mutation Workflow"])

@router.get("", response_model=List[MutationApplication])
def list_mutations(tracking: Optional[str] = None):
    col = db_manager.get_collection("mutations")
    if tracking:
        return [m for m in col.find() if tracking.lower() in m.get("tracking_number", "").lower()]
    return col.find()

@router.get("/{app_id}", response_model=MutationApplication)
def get_mutation(app_id: str):
    col = db_manager.get_collection("mutations")
    app = col.find_one({"application_id": app_id})
    if not app:
        raise HTTPException(status_code=404, detail="Mutation application not found")
    return app

@router.post("", response_model=MutationApplication, status_code=status.HTTP_201_CREATED)
def submit_mutation(
    data: MutationCreate,
    current_role: str = Depends(get_current_role)
):
    col = db_manager.get_collection("mutations")
    new_seq = len(col.find()) + 91
    app_id = f"MUT-2026-{str(new_seq).zfill(4)}"
    tracking = f"TT-MUT-2026-{str(new_seq).zfill(4)}"
    now_iso = datetime.now(timezone.utc).isoformat()

    new_app = {
        "application_id": app_id,
        "tracking_number": tracking,
        "applicant_name": data.applicant_name,
        "applicant_nid": data.applicant_nid or "SYNTH-NID-1985010203",
        "applicant_role": current_role,
        "deed_number": data.deed_number,
        "target_khatian_number": data.target_khatian_number,
        "dag_number": data.dag_number,
        "mouza": data.mouza,
        "proposed_area": data.proposed_area,
        "status": "SUBMITTED",
        "submitted_at": now_iso,
        "reviewer_comments": "আবেদন দাখিল সম্পন্ন। প্রাথমিক যাচাইয়ের জন্য অপেক্ষমান।",
        "timeline": [
            {
                "stage": "SUBMITTED",
                "timestamp": now_iso,
                "actor_role": current_role,
                "note": f"আবেদন দাখিল করা হয়েছে। দলিল রেফারেন্স: {data.deed_number}"
            }
        ]
    }

    col.insert_one(new_app)
    return new_app

@router.patch("/{app_id}/status", response_model=MutationApplication)
def advance_mutation_status(
    app_id: str,
    update: MutationStatusUpdate,
    current_role: str = Depends(get_current_role)
):
    col = db_manager.get_collection("mutations")
    app = col.find_one({"application_id": app_id})
    if not app:
        raise HTTPException(status_code=404, detail="Mutation application not found")

    target_status = update.next_status.upper()

    # Role-Based Authorization Enforcement
    if target_status in ["IN_REVIEW", "NEEDS_CORRECTION"]:
        if current_role not in ["LAND_OFFICER", "SYSTEM_ADMIN"]:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="শুধুমাত্র LAND_OFFICER (ভূমি কর্মকর্তা) এই ধাপে তদন্ত পরিচালনা করতে পারেন।"
            )

    if target_status in ["APPROVED", "REJECTED"]:
        if current_role not in ["APPROVING_OFFICER", "SYSTEM_ADMIN"]:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="শুধুমাত্র APPROVING_OFFICER (এসি ল্যান্ড) চূড়ান্ত অনুমোদন বা বাতিল করতে পারেন।"
            )

    now_iso = datetime.now(timezone.utc).isoformat()
    note_text = update.reviewer_note or f"অবস্থা পরিবর্তিত হয়েছে: {target_status}"

    new_timeline_event = {
        "stage": target_status,
        "timestamp": now_iso,
        "actor_role": current_role,
        "note": note_text
    }

    updated_timeline = app.get("timeline", []) + [new_timeline_event]
    update_fields = {
        "status": target_status,
        "timeline": updated_timeline,
        "reviewer_comments": note_text
    }

    if update.applicant_name:
        update_fields["applicant_name"] = update.applicant_name
    if update.deed_number:
        update_fields["deed_number"] = update.deed_number
    if update.proposed_area is not None:
        update_fields["proposed_area"] = update.proposed_area
    if update.dag_number:
        update_fields["dag_number"] = update.dag_number
    if update.target_khatian_number:
        update_fields["target_khatian_number"] = update.target_khatian_number

    col.update_one({"application_id": app_id}, {"$set": update_fields})
    updated_app = col.find_one({"application_id": app_id})

    # When approved, automatically write an immutable block to the audit ledger
    if target_status == "APPROVED":
        audit_col = db_manager.get_collection("audit_logs")
        prev_log = audit_col.find()[-1] if audit_col.find() else None
        prev_hash = prev_log.get("current_hash", "0000" * 16) if prev_log else "0000" * 16
        curr_hash = calculate_sha256(f"{app_id}-APPROVED-{now_iso}".encode())

        audit_col.insert_one({
            "record_id": f"AUD-{datetime.now().strftime('%Y')}-{str(len(audit_col.find()) + 1).zfill(5)}",
            "action": f"Mutation {app_id} approved & settled",
            "actor": f"USR-{current_role}",
            "role": "Approving Officer (AC Land)",
            "timestamp": datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
            "result": "Success",
            "previous_hash": prev_hash,
            "current_hash": curr_hash,
            "integrity_status": "Consensus Verified",
            "details": f"Mutation case {app_id} approved. New khatian recorded."
        })

    return updated_app

@router.delete("/{app_id}")
def cancel_or_delete_mutation(
    app_id: str,
    current_role: str = Depends(get_current_role)
):
    col = db_manager.get_collection("mutations")
    app = col.find_one({"application_id": app_id})
    if not app:
        app = col.find_one({"tracking_number": app_id})
    if not app:
        raise HTTPException(status_code=404, detail="Mutation application not found")

    target_id = app.get("application_id", app_id)
    col.delete_one({"application_id": target_id})
    return {
        "status": "SUCCESS",
        "message": f"Mutation application {target_id} successfully cancelled and withdrawn from all officer queues."
    }
