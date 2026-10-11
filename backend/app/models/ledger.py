from typing import Optional, List
from pydantic import BaseModel

class AuditLogEntry(BaseModel):
    record_id: str
    action: str
    actor: str
    role: str
    timestamp: str
    result: str
    previous_hash: str
    current_hash: str
    integrity_status: str
    details: Optional[str] = None

class ChainVerificationResponse(BaseModel):
    is_valid: bool
    total_blocks: int
    genesis_block_hash: str
    latest_block_hash: str
    consensus_status: str
    broken_block_id: Optional[str] = None
