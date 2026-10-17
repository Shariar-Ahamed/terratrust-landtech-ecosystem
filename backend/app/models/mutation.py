from typing import List, Optional
from pydantic import BaseModel

class TimelineEvent(BaseModel):
    stage: str
    timestamp: str
    actor_role: str
    note: str

class MutationApplication(BaseModel):
    application_id: str
    tracking_number: str
    applicant_name: str
    applicant_nid: str
    applicant_role: str = "CITIZEN"
    deed_number: str
    target_khatian_number: str
    dag_number: str
    mouza: str
    proposed_area: float
    status: str
    submitted_at: str
    reviewer_comments: Optional[str] = None
    timeline: List[TimelineEvent] = []
    payment_status: Optional[str] = None
    payment_amount: Optional[float] = None
    payment_method: Optional[str] = None
    payment_txn_id: Optional[str] = None
    payment_date: Optional[str] = None
    is_hidden: Optional[bool] = False
    hidden_at: Optional[str] = None
    hidden_by: Optional[str] = None
    restored_at: Optional[str] = None
    restored_by: Optional[str] = None

class MutationCreate(BaseModel):
    applicant_name: str
    applicant_nid: Optional[str] = "SYNTH-NID-1985010203"
    deed_number: str
    target_khatian_number: str
    dag_number: str
    mouza: str
    proposed_area: float

class MutationStatusUpdate(BaseModel):
    next_status: str
    reviewer_note: Optional[str] = None
    new_khatian_number: Optional[str] = None
    applicant_name: Optional[str] = None
    deed_number: Optional[str] = None
    proposed_area: Optional[float] = None
    dag_number: Optional[str] = None
    target_khatian_number: Optional[str] = None
    payment_status: Optional[str] = None
    payment_amount: Optional[float] = None
    payment_method: Optional[str] = None
    payment_txn_id: Optional[str] = None
    payment_date: Optional[str] = None
