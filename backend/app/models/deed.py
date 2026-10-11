from typing import Dict, Any, List, Optional
from pydantic import BaseModel

class DeedParty(BaseModel):
    name: str
    nid: str

class PlotDetails(BaseModel):
    district: str
    upazila: str
    mouza: str
    jl_number: str
    khatian_number: str
    dag_number: str
    transferred_area: float

class Deed(BaseModel):
    deed_number: str
    registration_date: str
    sub_registry_office: str
    deed_type: str
    seller: DeedParty
    buyer: DeedParty
    plot_details: PlotDetails
    sha256_hash: str
    status: str = "VERIFIED"

class VerificationRequest(BaseModel):
    deed_number: str
    tested_dag_number: Optional[str] = None
    tested_area: Optional[float] = None
    tested_buyer_name: Optional[str] = None

class FileIntegrity(BaseModel):
    status: str
    computed_hash: str
    reference_hash: str
    is_tampered: bool

class RecordConsistency(BaseModel):
    status: str
    matched_fields: List[str]
    discrepancies: List[str]

class VerificationResponse(BaseModel):
    verification_id: str
    timestamp: str
    file_integrity: FileIntegrity
    record_consistency: RecordConsistency
    qr_payload: str
    disclaimer: str
