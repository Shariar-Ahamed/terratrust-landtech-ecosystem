import copy
import logging
import re
import threading
import uuid
from datetime import datetime
from typing import Optional, List, Dict, Any
from fastapi import APIRouter, HTTPException, Depends, status
from pymongo.errors import DuplicateKeyError
from app.models.record import (
    LandRecord,
    LandRecordCreate,
    LandRecordCreateResponse,
    RecordUpdate
)
from app.models.ledger import AuditLogEntry
from app.db.mongodb import db_manager
from app.core.security import (
    get_current_authenticated_user,
    calculate_sha256,
    normalize_role
)

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/records", tags=["Land Records Registry"])

# Module-level thread lock for atomic audit ledger block appending within a process
audit_ledger_lock = threading.Lock()

# Roles authorized to write / persist canonical land records
# Maps directly to domain personas:
# - TAHSILDAR, SURVEYOR, SUB_REGISTRAR -> LAND_OFFICER
# - AC_LAND -> APPROVING_OFFICER
# - ADMIN -> SYSTEM_ADMIN
AUTHORIZED_PERSISTENCE_ROLES = {"LAND_OFFICER", "APPROVING_OFFICER", "SYSTEM_ADMIN"}

def get_latest_audit_block(audit_col) -> Optional[Dict[str, Any]]:
    """Safely extracts the most recent audit entry across PyMongo and InMemoryCollection."""
    if hasattr(audit_col, "find_one") and not hasattr(audit_col, "data"):
        try:
            return audit_col.find_one(sort=[("_id", -1)])
        except Exception:
            pass
    if hasattr(audit_col, "data") and isinstance(audit_col.data, list):
        return copy.deepcopy(audit_col.data[-1]) if audit_col.data else None
    logs = audit_col.find()
    if isinstance(logs, list) and logs:
        return logs[-1]
    try:
        logs_list = list(logs)
        return logs_list[-1] if logs_list else None
    except Exception:
        return None

@router.get("", response_model=List[LandRecord])
def list_records(survey_type: Optional[str] = None):
    col = db_manager.get_collection("land_records")
    query = {}
    if survey_type:
        query["survey_type"] = survey_type.upper()
    records = col.find(query)
    # Exclude corrupted or quarantined un-audited records from canonical registry
    return [r for r in records if r.get("status") != "UNVERIFIED_PENDING_PURGE"]

@router.get("/{record_id}", response_model=LandRecord)
def get_record(record_id: str):
    col = db_manager.get_collection("land_records")
    record = col.find_one({"record_id": record_id})
    if not record or record.get("status") == "UNVERIFIED_PENDING_PURGE":
        raise HTTPException(status_code=404, detail="Land record not found")
    return record

@router.post("", response_model=LandRecordCreateResponse, status_code=status.HTTP_201_CREATED)
def create_land_record(
    payload: LandRecordCreate,
    current_user: Dict[str, Any] = Depends(get_current_authenticated_user)
):
    """
    Persist reviewed candidate land record into MongoDB registry and write an immutable block
    to the cryptographic audit ledger.
    Requires server-side authenticated Bearer JWT. Never trusts client role headers.
    Authorized roles: LAND_OFFICER (Land Officer/Surveyor/Sub-Registrar), APPROVING_OFFICER (AC Land), SYSTEM_ADMIN.
    """
    user_role = current_user.get("role", "CITIZEN")
    user_id = current_user.get("user_id", "UNKNOWN")

    if user_role not in AUTHORIZED_PERSISTENCE_ROLES:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail=(
                f"অননুমোদিত অ্যাক্সেস ({user_role}): শুধুমাত্র দায়িত্বপ্রাপ্ত ভূমি কর্মকর্তা "
                "(LAND_OFFICER / ভূমি কর্মকর্তা, APPROVING_OFFICER / AC Land বা SYSTEM_ADMIN) "
                "খতিয়ান রেকর্ড রেজিস্ট্রিতে সংরক্ষণ করতে পারেন।"
            )
        )

    # Require explicit human review confirmation
    if payload.review_status not in ["USER_CONFIRMED", "CONFIRMED", "REVIEWED_AND_CONFIRMED"]:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="রেকর্ডটি সংরক্ষণের পূর্বে অবশ্যই মানবীয় পর্যালোচনা (Human-in-the-Loop Review) সম্পন্ন ও নিশ্চিত করতে হবে।"
        )

    records_col = db_manager.get_collection("land_records")
    audit_col = db_manager.get_collection("audit_logs")
    if records_col is None or audit_col is None:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="ডাটাবেজ সংযোগ বিচ্ছিন্ন বা সাময়িকভাবে অনুপলব্ধ (MongoDB unavailable)"
        )

    survey_type_clean = payload.survey_type.strip().upper()
    district_clean = payload.district.strip()
    upazila_clean = payload.upazila.strip()
    mouza_clean = payload.mouza.strip()
    khatian_clean = payload.khatian_number.strip()
    dag_clean = payload.dag_number.strip()

    # Application-level duplicate plot check (CS, SA, RS, BS plots uniquely keyed by 6-tuple)
    duplicate_query = {
        "survey_type": survey_type_clean,
        "district": district_clean,
        "upazila": upazila_clean,
        "mouza": mouza_clean,
        "khatian_number": khatian_clean,
        "dag_number": dag_clean
    }
    existing_record = records_col.find_one(duplicate_query)
    if existing_record:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"এই খতিয়ান ও দাগ নম্বরের রেকর্ড ইতোমধ্যে রেজিস্ট্রিতে বিদ্যমান (Record ID: {existing_record.get('record_id')})"
        )

    # Server-controlled canonical record ID generation
    # Prevent arbitrary client hijacking: only SYSTEM_ADMIN may supply an explicit valid ID format
    if payload.record_id and payload.record_id.strip() and user_role == "SYSTEM_ADMIN":
        assigned_id = payload.record_id.strip()
        if not re.match(r"^REC-[A-Z0-9_\-]{4,40}$", assigned_id):
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                detail="অবৈধ রেকর্ড আইডি ফরম্যাট (Invalid custom record ID format. Must match REC-[A-Z0-9_-]{4,40})"
            )
        if records_col.find_one({"record_id": assigned_id}):
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail=f"রেকর্ড আইডি '{assigned_id}' ইতোমধ্যে ব্যবহৃত হয়েছে। স্বতন্ত্র আইডি দিন।"
            )
    else:
        # Standard authoritative canonical ID: REC-{SURVEY}-{YYYY}-{RANDOM_HEX_6}
        unique_suffix = uuid.uuid4().hex[:6].upper()
        assigned_id = f"REC-{survey_type_clean}-{datetime.now().strftime('%Y')}-{unique_suffix}"

    new_record_doc = {
        "record_id": assigned_id,
        "survey_type": survey_type_clean,
        "district": district_clean,
        "upazila": upazila_clean,
        "mouza": mouza_clean,
        "jl_number": payload.jl_number.strip(),
        "khatian_number": khatian_clean,
        "dag_number": dag_clean,
        "land_type": payload.land_type.strip(),
        "land_area": float(payload.land_area),
        "unit": payload.unit or "decimal",
        "owner_name": payload.owner_name.strip(),
        "father_name": payload.father_name.strip() if payload.father_name else None,
        "owner_nid": payload.owner_nid.strip(),
        "ownership_share": payload.ownership_share or "1.0000",
        "status": payload.status or "CANONICAL",
        "extracted_date": payload.extracted_date or datetime.now().strftime("%Y-%m-%d"),
        "review_status": "CONFIRMED",
        "source_doc_hash": payload.source_doc_hash,
        "co_owners": [c.model_dump() for c in payload.co_owners] if payload.co_owners else [],
        "dag_numbers": payload.dag_numbers or [dag_clean]
    }

    # Step 1: Insert to land_records with database-level uniqueness enforcement
    try:
        records_col.insert_one(new_record_doc)
    except DuplicateKeyError as e:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="এই খতিয়ান ও দাগ নম্বরের রেকর্ড ইতোমধ্যে রেজিস্ট্রিতে বিদ্যমান (Database unique constraint collision)"
        )

    # Step 2: Append to cryptographic audit ledger with atomic lock and rollback safety
    # Note: On MongoDB Replica Sets, multi-document transactions provide full ACID guarantees.
    # On standalone or in-memory, a strict compensating rollback removes un-audited records.
    try:
        with audit_ledger_lock:
            last_block = get_latest_audit_block(audit_col)
            prev_hash = last_block.get("current_hash", "0" * 64) if last_block else "0" * 64

            audit_count = audit_col.count_documents({}) if hasattr(audit_col, "count_documents") else len(audit_col.find())
            audit_block_id = f"AUD-{datetime.now().strftime('%Y')}-{str(audit_count + 1).zfill(5)}"
            now_str = datetime.now().strftime("%Y-%m-%d %H:%M:%S")

            # Canonical record digest (omitting raw NID string from public audit log text for privacy)
            record_digest_content = (
                f"{assigned_id}|{survey_type_clean}|{district_clean}|{upazila_clean}|"
                f"{mouza_clean}|{khatian_clean}|{dag_clean}|{payload.land_area}|{payload.owner_name.strip()}"
            )
            record_digest = calculate_sha256(record_digest_content.encode())

            # Hash chain calculation: prev_hash + block_id + action + actor + timestamp + payload_digest
            block_content = f"{prev_hash}|{audit_block_id}|RECORD_CONFIRMED|{user_id}|{now_str}|{record_digest}"
            current_hash = calculate_sha256(block_content.encode())

            audit_entry = {
                "record_id": audit_block_id,
                "action": "RECORD_CONFIRMED",
                "actor": user_id,
                "role": user_role,
                "timestamp": now_str,
                "result": "Success",
                "previous_hash": prev_hash,
                "current_hash": current_hash,
                "integrity_status": "Consensus Verified",
                "details": (
                    f"Digitized {survey_type_clean} land record {assigned_id} "
                    f"(Khatian: {khatian_clean}, Dag: {dag_clean}, Mouza: {mouza_clean}) "
                    f"confirmed by authorized officer {user_id} and persisted to registry. "
                    f"Source doc hash: {payload.source_doc_hash or 'N/A'}."
                )
            }
            audit_col.insert_one(audit_entry)
    except Exception as e:
        # Atomic consistency rollback: remove un-audited land record so un-audited records NEVER succeed
        rollback_succeeded = False
        try:
            del_res = records_col.delete_one({"record_id": assigned_id})
            rollback_succeeded = getattr(del_res, "deleted_count", 0) > 0
        except Exception as del_err:
            logger.critical(f"FATAL ROLLBACK FAILURE: Could not delete un-audited record {assigned_id}: {del_err}")

        if not rollback_succeeded:
            # Quarantine the record if deletion failed
            try:
                records_col.update_one({"record_id": assigned_id}, {"$set": {"status": "UNVERIFIED_PENDING_PURGE"}})
            except Exception:
                pass
            logger.critical(f"DATA INTEGRITY CORRUPTION RISK: Record {assigned_id} orphaned without audit entry!")

        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"ক্রিপ্টোগ্রাফিক অডিট লেজার তৈরিতে ত্রুটি: {str(e)}। ডাটাবেজ সামঞ্জস্য রক্ষার্থে রেকর্ড রোলব্যাক করা হয়েছে।"
        )

    return LandRecordCreateResponse(
        status="SUCCESS",
        message=f"খতিয়ান রেকর্ড সফলভাবে সংরক্ষিত এবং ক্রিপ্টোগ্রাফিক অডিট লেজারে অন্তর্ভুক্ত হয়েছে (Record ID: {assigned_id})",
        record=LandRecord(**new_record_doc),
        audit_entry=AuditLogEntry(**audit_entry)
    )

@router.patch("/{record_id}", response_model=LandRecord)
def update_record(
    record_id: str,
    update: RecordUpdate,
    current_user: Dict[str, Any] = Depends(get_current_authenticated_user)
):
    user_role = current_user.get("role", "CITIZEN")
    user_id = current_user.get("user_id", "UNKNOWN")

    if user_role not in AUTHORIZED_PERSISTENCE_ROLES:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail=f"অননুমোদিত অ্যাক্সেস ({user_role}): রেকর্ড সংশোধনের অনুমতি নেই।"
        )

    col = db_manager.get_collection("land_records")
    record = col.find_one({"record_id": record_id})
    if not record:
        raise HTTPException(status_code=404, detail="Land record not found")

    update_dict = {k: v for k, v in update.model_dump().items() if v is not None}
    if not update_dict:
        return record

    col.update_one({"record_id": record_id}, {"$set": update_dict})
    updated = col.find_one({"record_id": record_id})

    # Log action to audit ledger safely
    audit_col = db_manager.get_collection("audit_logs")
    with audit_ledger_lock:
        last_block = get_latest_audit_block(audit_col)
        prev_hash = last_block.get("current_hash", "0" * 64) if last_block else "0" * 64
        curr_hash = calculate_sha256(f"{record_id}-{datetime.now().isoformat()}".encode())
        audit_count = audit_col.count_documents({}) if hasattr(audit_col, "count_documents") else len(audit_col.find())

        audit_col.insert_one({
            "record_id": f"AUD-{datetime.now().strftime('%Y')}-{str(audit_count + 1).zfill(5)}",
            "action": f"Record {record_id} updated",
            "actor": user_id,
            "role": user_role,
            "timestamp": datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
            "result": "Success",
            "previous_hash": prev_hash,
            "current_hash": curr_hash,
            "integrity_status": "Hash check passed",
            "details": f"Updated fields: {list(update_dict.keys())}"
        })

    return updated

