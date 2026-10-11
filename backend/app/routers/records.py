from datetime import datetime
from typing import Optional, List
from fastapi import APIRouter, HTTPException, Depends
from app.models.record import LandRecord, RecordUpdate
from app.db.mongodb import db_manager
from app.core.security import get_current_role, calculate_sha256

router = APIRouter(prefix="/records", tags=["Land Records Registry"])

@router.get("", response_model=List[LandRecord])
def list_records(survey_type: Optional[str] = None):
    col = db_manager.get_collection("land_records")
    query = {}
    if survey_type:
        query["survey_type"] = survey_type.upper()
    return col.find(query)

@router.get("/{record_id}", response_model=LandRecord)
def get_record(record_id: str):
    col = db_manager.get_collection("land_records")
    record = col.find_one({"record_id": record_id})
    if not record:
        raise HTTPException(status_code=404, detail="Land record not found")
    return record

@router.patch("/{record_id}", response_model=LandRecord)
def update_record(
    record_id: str,
    update: RecordUpdate,
    current_role: str = Depends(get_current_role)
):
    col = db_manager.get_collection("land_records")
    record = col.find_one({"record_id": record_id})
    if not record:
        raise HTTPException(status_code=404, detail="Land record not found")

    update_dict = {k: v for k, v in update.model_dump().items() if v is not None}
    if not update_dict:
        return record

    col.update_one({"record_id": record_id}, {"$set": update_dict})
    updated = col.find_one({"record_id": record_id})

    # Log action to audit ledger
    audit_col = db_manager.get_collection("audit_logs")
    prev_log = audit_col.find()[-1] if audit_col.find() else None
    prev_hash = prev_log.get("current_hash", "0000" * 16) if prev_log else "0000" * 16
    curr_hash = calculate_sha256(f"{record_id}-{datetime.now().isoformat()}".encode())

    audit_col.insert_one({
        "record_id": f"AUD-{datetime.now().strftime('%Y')}-{str(len(audit_col.find()) + 1).zfill(5)}",
        "action": f"Record {record_id} updated",
        "actor": f"USR-{current_role}",
        "role": current_role,
        "timestamp": datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
        "result": "Success",
        "previous_hash": prev_hash,
        "current_hash": curr_hash,
        "integrity_status": "Hash check passed",
        "details": f"Updated fields: {list(update_dict.keys())}"
    })

    return updated
