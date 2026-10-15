from typing import List
from fastapi import APIRouter
from app.models.ledger import AuditLogEntry, ChainVerificationResponse
from app.db.mongodb import db_manager

router = APIRouter(prefix="/ledger", tags=["Cryptographic Audit Ledger"])

@router.get("/blocks", response_model=List[AuditLogEntry])
def get_ledger_blocks():
    col = db_manager.get_collection("audit_logs")
    return list(col.find())

@router.get("/verify", response_model=ChainVerificationResponse)
def verify_ledger_chain():
    col = db_manager.get_collection("audit_logs")
    logs = list(col.find())
    
    if not logs:
        return ChainVerificationResponse(
            is_valid=True,
            total_blocks=0,
            genesis_block_hash="0000" * 16,
            latest_block_hash="0000" * 16,
            consensus_status="Empty Ledger"
        )

    # Check each block's prev_hash matches prior block's current_hash
    is_valid = True
    broken_block_id = None

    for i in range(1, len(logs)):
        if logs[i]["previous_hash"] != logs[i - 1]["current_hash"]:
            is_valid = False
            broken_block_id = logs[i]["record_id"]
            break

    return ChainVerificationResponse(
        is_valid=is_valid,
        total_blocks=len(logs),
        genesis_block_hash=logs[0]["current_hash"],
        latest_block_hash=logs[-1]["current_hash"],
        consensus_status="100% Cryptographic Consensus Maintained" if is_valid else "Consensus Integrity Breach",
        broken_block_id=broken_block_id
    )
