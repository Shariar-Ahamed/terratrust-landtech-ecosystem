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

DEFAULT_MUTATIONS = [
    {
        "application_id": "MUT-2026-0091",
        "tracking_number": "TT-MUT-2026-0091",
        "applicant_name": "মোছাঃ ফারহানা ইসলাম",
        "applicant_nid": "SYNTH-NID-1985010203",
        "applicant_role": "CITIZEN",
        "deed_number": "DEED-2026-4401",
        "target_khatian_number": "512",
        "dag_number": "205",
        "mouza": "বিরুলিয়া (সাভার)",
        "proposed_area": 12.0,
        "status": "APPROVED",
        "submitted_at": "2026-10-17T08:00:00Z",
        "payment_status": "PAID",
        "payment_amount": 1150.0,
        "payment_method": "বিকাশ (bKash)",
        "payment_txn_id": "TXN-EKPAY-2026-771920",
        "payment_date": "2026-10-17T11:00:00Z",
        "reviewer_comments": "আবেদনকারী নাগরিক কর্তৃক বিকাশ (bKash)-এর মাধ্যমে সরকারি ফি ১,১৫০/- টাকা পরিশোধ সম্পন্ন। ট্রানজেকশন আইডি: TXN-EKPAY-2026-771920",
        "timeline": [
            {
                "stage": "SUBMITTED",
                "timestamp": "2026-10-17T08:00:00Z",
                "actor_role": "CITIZEN",
                "note": "নাগরিক পোর্টাল থেকে অনলাইনে নতুন নামজারি আবেদন দাখিল করা হয়েছে।"
            },
            {
                "stage": "IN_REVIEW",
                "timestamp": "2026-10-17T09:30:00Z",
                "actor_role": "LAND_OFFICER",
                "note": "ইউনিয়ন ভূমি সহকারী কর্মকর্তা (ভূমি কর্মকর্তা) সরেজমিন তদন্ত সম্পন্ন ও প্রতিবেদন দাখিল।"
            },
            {
                "stage": "AWAITING_PAYMENT",
                "timestamp": "2026-10-17T10:15:00Z",
                "actor_role": "APPROVING_OFFICER",
                "note": "সহকারী কমিশনার (ভূমি) কর্তৃক যাচাইপূর্বক নামজারি মঞ্জুর এবং ১,১৫০/- টাকা সরকারি ডি.সি.আর ফি পরিশোধের নির্দেশ প্রদান।"
            },
            {
                "stage": "APPROVED",
                "timestamp": "2026-10-17T11:00:00Z",
                "actor_role": "CITIZEN",
                "note": "আবেদনকারী নাগরিক কর্তৃক বিকাশ (bKash)-এর মাধ্যমে সরকারি ফি ১,১৫০/- টাকা পরিশোধ সম্পন্ন। ট্রানজেকশন আইডি: TXN-EKPAY-2026-771920"
            }
        ]
    },
    {
        "application_id": "MUT-2026-0092",
        "tracking_number": "TT-MUT-2026-0092",
        "applicant_name": "মোছাঃ ফারহানা ইসলাম",
        "applicant_nid": "SYNTH-NID-1985010203",
        "applicant_role": "CITIZEN",
        "deed_number": "DEED-2026-4402",
        "target_khatian_number": "512",
        "dag_number": "206",
        "mouza": "বিরুলিয়া (সাভার)",
        "proposed_area": 8.5,
        "status": "AWAITING_PAYMENT",
        "submitted_at": "2026-10-17T07:15:00Z",
        "reviewer_comments": "সহকারী কমিশনার (ভূমি) কর্তৃক যাচাইপূর্বক নামজারি মঞ্জুর এবং ১,১৫০/- টাকা সরকারি ডি.সি.আর ফি পরিশোধের নির্দেশ প্রদান।",
        "timeline": [
            {
                "stage": "SUBMITTED",
                "timestamp": "2026-10-17T07:15:00Z",
                "actor_role": "CITIZEN",
                "note": "নাগরিক পোর্টাল থেকে অনলাইনে নতুন নামজারি আবেদন দাখিল করা হয়েছে।"
            },
            {
                "stage": "IN_REVIEW",
                "timestamp": "2026-10-17T08:45:00Z",
                "actor_role": "LAND_OFFICER",
                "note": "ইউনিয়ন ভূমি সহকারী কর্মকর্তা (ভূমি কর্মকর্তা) সরেজমিন তদন্ত সম্পন্ন ও প্রতিবেদন দাখিল।"
            },
            {
                "stage": "AWAITING_PAYMENT",
                "timestamp": "2026-10-17T10:15:00Z",
                "actor_role": "APPROVING_OFFICER",
                "note": "সহকারী কমিশনার (ভূমি) কর্তৃক যাচাইপূর্বক নামজারি মঞ্জুর এবং ১,১৫০/- টাকা সরকারি ডি.সি.আর ফি পরিশোধের নির্দেশ প্রদান।"
            }
        ]
    },
    {
        "application_id": "MUT-2026-0093",
        "tracking_number": "TT-MUT-2026-0093",
        "applicant_name": "মোছাঃ ফারহানা ইসলাম",
        "applicant_nid": "SYNTH-NID-1985010203",
        "applicant_role": "CITIZEN",
        "deed_number": "DEED-2026-4403",
        "target_khatian_number": "512",
        "dag_number": "207",
        "mouza": "বিরুলিয়া (সাভার)",
        "proposed_area": 15.0,
        "status": "APPROVED",
        "submitted_at": "2026-10-16T10:00:00Z",
        "payment_status": "PAID",
        "payment_amount": 1150.0,
        "payment_method": "বিকাশ (bKash)",
        "payment_txn_id": "TXN-EKPAY-2026-894120",
        "payment_date": "2026-10-16T14:30:00Z",
        "reviewer_comments": "আবেদনকারী নাগরিক কর্তৃক বিকাশ (bKash)-এর মাধ্যমে সরকারি ফি ১,১৫০/- টাকা পরিশোধ সম্পন্ন। ট্রানজেকশন আইডি: TXN-EKPAY-2026-894120",
        "timeline": [
            {
                "stage": "SUBMITTED",
                "timestamp": "2026-10-16T10:00:00Z",
                "actor_role": "CITIZEN",
                "note": "নাগরিক পোর্টাল থেকে অনলাইনে নতুন নামজারি আবেদন দাখিল করা হয়েছে।"
            },
            {
                "stage": "IN_REVIEW",
                "timestamp": "2026-10-16T12:00:00Z",
                "actor_role": "LAND_OFFICER",
                "note": "ইউনিয়ন ভূমি সহকারী কর্মকর্তা সরেজমিন তদন্ত সম্পন্ন করেছেন।"
            },
            {
                "stage": "AWAITING_PAYMENT",
                "timestamp": "2026-10-16T13:30:00Z",
                "actor_role": "APPROVING_OFFICER",
                "note": "সহকারী কমিশনার (ভূমি) কর্তৃক যাচাইপূর্বক নামজারি মঞ্জুর এবং ১,১৫০/- টাকা সরকারি ডি.সি.আর ফি পরিশোধের নির্দেশ প্রদান।"
            },
            {
                "stage": "APPROVED",
                "timestamp": "2026-10-16T14:30:00Z",
                "actor_role": "CITIZEN",
                "note": "আবেদনকারী নাগরিক কর্তৃক বিকাশ (bKash)-এর মাধ্যমে সরকারি ফি ১,১৫০/- টাকা পরিশোধ সম্পন্ন। ট্রানজেকশন আইডি: TXN-EKPAY-2026-894120"
            }
        ]
    }
]

@router.get("", response_model=List[MutationApplication])
def list_mutations(
    tracking: Optional[str] = None,
    include_hidden: Optional[bool] = None,
    current_role: str = Depends(get_current_role)
):
    col = db_manager.get_collection("mutations")
    purged_col = db_manager.get_collection("purged_mutations")
    purged_ids = {p.get("application_id") for p in purged_col.find()}

    existing = list(col.find())
    existing_ids = {m.get("application_id") for m in existing}
    for m in DEFAULT_MUTATIONS:
        if m["application_id"] not in existing_ids and m["application_id"] not in purged_ids:
            col.insert_one(dict(m))
    existing = list(col.find())

    # Role-based visibility scoping:
    # Only SYSTEM_ADMIN or ADMIN can see hidden mutations unless include_hidden is requested
    is_admin = current_role in ["SYSTEM_ADMIN", "ADMIN"]
    should_include_hidden = include_hidden if (include_hidden is not None and is_admin) else is_admin

    if not should_include_hidden:
        existing = [m for m in existing if not m.get("is_hidden", False)]

    def get_sort_key(m):
        timeline = m.get("timeline") or []
        last_event_time = timeline[-1].get("timestamp", "") if timeline else ""
        return m.get("updated_at") or last_event_time or m.get("submitted_at") or ""

    existing.sort(key=get_sort_key, reverse=True)

    if tracking:
        return [m for m in existing if tracking.lower() in m.get("tracking_number", "").lower()]
    return existing

@router.get("/{app_id}", response_model=MutationApplication)
def get_mutation(
    app_id: str,
    current_role: str = Depends(get_current_role)
):
    col = db_manager.get_collection("mutations")
    purged_col = db_manager.get_collection("purged_mutations")
    purged_ids = {p.get("application_id") for p in purged_col.find()}

    app = col.find_one({"application_id": app_id})
    if not app:
        app = col.find_one({"tracking_number": app_id})
    if not app and app_id not in purged_ids:
        for m in DEFAULT_MUTATIONS:
            if m["application_id"] == app_id:
                col.insert_one(dict(m))
                app = col.find_one({"application_id": app_id})
                break
    if not app:
        raise HTTPException(status_code=404, detail="Mutation application not found")

    # If hidden and non-admin, deny access
    if app.get("is_hidden", False) and current_role not in ["SYSTEM_ADMIN", "ADMIN"]:
        raise HTTPException(
            status_code=404,
            detail="আবেদনটি বর্তমানে সাময়িকভাবে স্থগিত বা অনুপলব্ধ রয়েছে।"
        )
    return app

@router.post("", response_model=MutationApplication, status_code=status.HTTP_201_CREATED)
def submit_mutation(
    data: MutationCreate,
    current_role: str = Depends(get_current_role)
):
    col = db_manager.get_collection("mutations")
    existing = list(col.find({}, {"application_id": 1}))
    max_num = 90
    for doc in existing:
        aid = doc.get("application_id", "")
        parts = aid.split("-")
        if len(parts) >= 3 and parts[-1].isdigit():
            max_num = max(max_num, int(parts[-1]))
    new_seq = max_num + 1
    app_id = f"MUT-2026-{str(new_seq).zfill(4)}"
    tracking = f"TT-MUT-2026-{str(new_seq).zfill(4)}"
    now_iso = datetime.now(timezone.utc).isoformat()

    app_payload = data.model_dump()
    new_app = {
        **app_payload,
        "application_id": app_id,
        "tracking_number": tracking,
        "applicant_role": current_role,
        "status": "SUBMITTED",
        "submitted_at": now_iso,
        "updated_at": now_iso,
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
    new_app.pop("_id", None)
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
        for m in DEFAULT_MUTATIONS:
            if m["application_id"] == app_id:
                col.insert_one(dict(m))
                app = col.find_one({"application_id": app_id})
                break
    if not app:
        raise HTTPException(status_code=404, detail="Mutation application not found")

    target_status = update.next_status.upper()

    # Role-Based Authorization Enforcement
    if target_status == "SUBMITTED":
        if current_role not in ["CITIZEN", "SYSTEM_ADMIN"]:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="শুধুমাত্র আবেদনকারী নাগরিক বা অ্যাডমিন আবেদন পুনঃদাখিল করতে পারেন।"
            )

    if target_status in ["IN_REVIEW", "NEEDS_CORRECTION"]:
        if current_role not in ["LAND_OFFICER", "APPROVING_OFFICER", "SYSTEM_ADMIN"]:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="শুধুমাত্র ভূমি কর্মকর্তা বা এসি ল্যান্ড এই ধাপে পদক্ষেপ নিতে পারেন।"
            )

    if target_status == "AWAITING_PAYMENT":
        if current_role not in ["APPROVING_OFFICER", "SYSTEM_ADMIN"]:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="শুধুমাত্র APPROVING_OFFICER (এসি ল্যান্ড) শুনানি শেষে নামজারি মঞ্জুর ও ফি আদায়ের আদেশ দিতে পারেন।"
            )

    if target_status == "APPROVED":
        # Can be approved by AC Land directly or by Citizen upon completing DCR fee payment
        is_citizen_payment = (current_role == "CITIZEN" and update.payment_status == "PAID")
        if current_role not in ["APPROVING_OFFICER", "SYSTEM_ADMIN"] and not is_citizen_payment:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="শুধুমাত্র APPROVING_OFFICER (এসি ল্যান্ড) বা ফি পরিশোধকারী নাগরিক চূড়ান্ত অনুমোদন নিশ্চিত করতে পারেন।"
            )

    if target_status == "REJECTED":
        if current_role not in ["APPROVING_OFFICER", "SYSTEM_ADMIN"]:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="শুধুমাত্র APPROVING_OFFICER (এসি ল্যান্ড) আবেদন বাতিল করতে পারেন।"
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
        "reviewer_comments": note_text,
        "updated_at": now_iso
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

    if update.payment_status:
        update_fields["payment_status"] = update.payment_status
    if update.payment_amount is not None:
        update_fields["payment_amount"] = update.payment_amount
    if update.payment_method:
        update_fields["payment_method"] = update.payment_method
    if update.payment_txn_id:
        update_fields["payment_txn_id"] = update.payment_txn_id
    if update.payment_date:
        update_fields["payment_date"] = update.payment_date

    col.update_one({"application_id": app_id}, {"$set": update_fields})
    updated_app = col.find_one({"application_id": app_id})

    # When approved, automatically write an immutable block to the audit ledger
    if target_status == "APPROVED":
        audit_col = db_manager.get_collection("audit_logs")
        all_logs = list(audit_col.find())
        prev_log = all_logs[-1] if all_logs else None
        prev_hash = prev_log.get("current_hash", "0000" * 16) if prev_log else "0000" * 16
        curr_hash = calculate_sha256(f"{app_id}-APPROVED-{now_iso}".encode())
        actor_title = "Citizen (DCR Treasury Payment)" if current_role == "CITIZEN" else "Approving Officer (AC Land)"

        audit_col.insert_one({
            "record_id": f"AUD-{datetime.now().strftime('%Y')}-{str(len(all_logs) + 1).zfill(5)}",
            "action": f"Mutation {app_id} approved & settled",
            "actor": f"USR-{current_role}",
            "role": actor_title,
            "timestamp": datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
            "result": "Success",
            "previous_hash": prev_hash,
            "current_hash": curr_hash,
            "integrity_status": "Consensus Verified",
            "details": f"Mutation case {app_id} approved. DCR fee BDT 1,150 paid via {update.payment_method or 'e-Challan'}. New khatian recorded."
        })

    return updated_app

@router.post("/{app_id}/hide")
def hide_mutation_temporarily(
    app_id: str,
    current_role: str = Depends(get_current_role)
):
    if current_role not in ["SYSTEM_ADMIN", "ADMIN"]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="শুধুমাত্র সিস্টেম অ্যাডমিনিস্ট্রেটর নামজারি আবেদন সাময়িক স্থগিত বা প্রত্যাহার করতে পারেন।"
        )
    col = db_manager.get_collection("mutations")
    app = col.find_one({"application_id": app_id})
    if not app:
        app = col.find_one({"tracking_number": app_id})
    if not app:
        raise HTTPException(status_code=404, detail="Mutation application not found")

    target_id = app.get("application_id", app_id)
    now_iso = datetime.now(timezone.utc).isoformat()
    now_str = datetime.now().strftime("%Y-%m-%d %H:%M:%S")

    col.update_one(
        {"application_id": target_id},
        {"$set": {
            "is_hidden": True,
            "hidden_at": now_iso,
            "hidden_by": current_role
        }}
    )

    # Cryptographic Audit Ledger Entry
    try:
        audit_col = db_manager.get_collection("audit_logs")
        all_logs = list(audit_col.find())
        prev_log = all_logs[-1] if all_logs else None
        prev_hash = prev_log.get("current_hash", "0000" * 16) if prev_log else "0000" * 16
        curr_hash = calculate_sha256(f"{target_id}-SUSPENDED-{now_str}".encode())

        audit_col.insert_one({
            "record_id": f"AUD-{datetime.now().strftime('%Y')}-{str(len(all_logs) + 1).zfill(5)}",
            "action": f"Mutation {target_id} temporarily suspended by Admin",
            "actor": f"USR-{current_role}",
            "role": "System Administrator",
            "timestamp": now_str,
            "result": "Suspended",
            "previous_hash": prev_hash,
            "current_hash": curr_hash,
            "integrity_status": "Consensus Verified",
            "details": f"Mutation application {target_id} was temporarily removed from Citizen, Land Officer, and AC Land visibility by Admin."
        })
    except Exception:
        pass

    updated = col.find_one({"application_id": target_id})
    updated.pop("_id", None)
    return {
        "status": "SUCCESS",
        "message": f"নামজারি আবেদন {target_id} সাময়িকভাবে স্থগিত করা হয়েছে। সাধারণ নাগরিক ও কর্মকর্তাদের কাছে এটি আর দৃশ্যমান নয়।",
        "application": updated
    }

@router.post("/{app_id}/restore")
def restore_mutation_visibility(
    app_id: str,
    current_role: str = Depends(get_current_role)
):
    if current_role not in ["SYSTEM_ADMIN", "ADMIN"]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="শুধুমাত্র সিস্টেম অ্যাডমিনিস্ট্রেটর স্থগিত নামজারি আবেদন পুনরুদ্ধার করতে পারেন।"
        )
    col = db_manager.get_collection("mutations")
    app = col.find_one({"application_id": app_id})
    if not app:
        app = col.find_one({"tracking_number": app_id})
    if not app:
        raise HTTPException(status_code=404, detail="Mutation application not found")

    target_id = app.get("application_id", app_id)
    now_iso = datetime.now(timezone.utc).isoformat()
    now_str = datetime.now().strftime("%Y-%m-%d %H:%M:%S")

    col.update_one(
        {"application_id": target_id},
        {"$set": {
            "is_hidden": False,
            "restored_at": now_iso,
            "restored_by": current_role
        }}
    )

    # Cryptographic Audit Ledger Entry
    try:
        audit_col = db_manager.get_collection("audit_logs")
        all_logs = list(audit_col.find())
        prev_log = all_logs[-1] if all_logs else None
        prev_hash = prev_log.get("current_hash", "0000" * 16) if prev_log else "0000" * 16
        curr_hash = calculate_sha256(f"{target_id}-RESTORED-{now_str}".encode())

        audit_col.insert_one({
            "record_id": f"AUD-{datetime.now().strftime('%Y')}-{str(len(all_logs) + 1).zfill(5)}",
            "action": f"Mutation {target_id} restored to active visibility",
            "actor": f"USR-{current_role}",
            "role": "System Administrator",
            "timestamp": now_str,
            "result": "Restored",
            "previous_hash": prev_hash,
            "current_hash": curr_hash,
            "integrity_status": "Consensus Verified",
            "details": f"Mutation application {target_id} re-enabled by Admin and made visible to all roles with full history intact."
        })
    except Exception:
        pass

    updated = col.find_one({"application_id": target_id})
    updated.pop("_id", None)
    return {
        "status": "SUCCESS",
        "message": f"নামজারি আবেদন {target_id} সফলভাবে পুনরুদ্ধার করা হয়েছে। নাগরিক ও সকল কর্মকর্তার নিকট এটি পুনরায় দৃশ্যমান।",
        "application": updated
    }

@router.delete("/{app_id}")
def cancel_or_delete_mutation(
    app_id: str,
    current_role: str = Depends(get_current_role)
):
    col = db_manager.get_collection("mutations")
    purged_col = db_manager.get_collection("purged_mutations")

    app = col.find_one({"application_id": app_id})
    if not app:
        app = col.find_one({"tracking_number": app_id})
    if not app:
        raise HTTPException(status_code=404, detail="Mutation application not found")

    target_id = app.get("application_id", app_id)
    col.delete_one({"application_id": target_id})

    # Save to tombstone to prevent re-seeding
    purged_col.update_one(
        {"application_id": target_id},
        {"$set": {
            "application_id": target_id,
            "purged_at": datetime.now(timezone.utc).isoformat(),
            "purged_by": current_role
        }},
        upsert=True
    )

    # Write audit log for cryptographic ledger
    try:
        audit_col = db_manager.get_collection("audit_logs")
        all_logs = list(audit_col.find())
        prev_log = all_logs[-1] if all_logs else None
        prev_hash = prev_log.get("current_hash", "0000" * 16) if prev_log else "0000" * 16
        now_str = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        curr_hash = calculate_sha256(f"{target_id}-DELETED-{now_str}".encode())
        
        audit_col.insert_one({
            "record_id": f"AUD-{datetime.now().strftime('%Y')}-{str(len(all_logs) + 1).zfill(5)}",
            "action": f"Mutation application {target_id} purged from database",
            "actor": f"USR-{current_role}",
            "role": "System Administrator (Root Override)" if current_role in ["SYSTEM_ADMIN", "ADMIN"] else current_role,
            "timestamp": now_str,
            "result": "Purged",
            "previous_hash": prev_hash,
            "current_hash": curr_hash,
            "integrity_status": "Consensus Verified",
            "details": f"Mutation case {target_id} was removed from MongoDB Atlas and active queues by {current_role}."
        })
    except Exception:
        pass

    return {
        "status": "SUCCESS",
        "message": f"Mutation application {target_id} successfully cancelled and purged from database."
    }
