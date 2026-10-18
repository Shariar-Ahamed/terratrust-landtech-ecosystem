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
    applicant_phone: Optional[str] = "01711-000001"
    applicant_father_name: Optional[str] = None
    applicant_role: str = "CITIZEN"
    ownership_source: Optional[str] = "PURCHASE"
    deed_number: str
    deed_date: Optional[str] = None
    sub_registry_office: Optional[str] = None
    seller_name: Optional[str] = None
    target_khatian_number: str
    dag_number: str
    mouza: str
    jl_number: Optional[str] = "৪২"
    district: Optional[str] = "ঢাকা"
    upazila: Optional[str] = "সাভার"
    survey_type: Optional[str] = "RS"
    land_type: Optional[str] = "নাল"
    proposed_area: float
    boundaries: Optional[str] = None
    attached_docs: Optional[List[str]] = []
    status: str
    submitted_at: str
    updated_at: Optional[str] = None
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
    applicant_phone: Optional[str] = "01711-234567"
    applicant_father_name: Optional[str] = None
    ownership_source: Optional[str] = "PURCHASE"
    deed_number: str
    deed_date: Optional[str] = None
    sub_registry_office: Optional[str] = "সাভার সাব-রেজিস্ট্রি অফিস"
    seller_name: Optional[str] = None
    target_khatian_number: str
    dag_number: str
    mouza: str
    jl_number: Optional[str] = "৪২"
    district: Optional[str] = "ঢাকা"
    upazila: Optional[str] = "সাভার"
    survey_type: Optional[str] = "RS"
    land_type: Optional[str] = "নাল"
    proposed_area: float
    boundaries: Optional[str] = None
    attached_docs: Optional[List[str]] = []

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
