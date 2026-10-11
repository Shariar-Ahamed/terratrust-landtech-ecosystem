from typing import Optional
from pydantic import BaseModel

class LandRecord(BaseModel):
    record_id: str
    survey_type: str
    district: str
    upazila: str
    mouza: str
    jl_number: str
    khatian_number: str
    dag_number: str
    land_type: str
    land_area: float
    unit: str = "decimal"
    owner_name: str
    owner_nid: str
    status: str = "CANONICAL"
    extracted_date: Optional[str] = None
    review_status: str = "CONFIRMED"

class RecordUpdate(BaseModel):
    survey_type: Optional[str] = None
    district: Optional[str] = None
    upazila: Optional[str] = None
    mouza: Optional[str] = None
    khatian_number: Optional[str] = None
    dag_number: Optional[str] = None
    land_type: Optional[str] = None
    land_area: Optional[float] = None
    owner_name: Optional[str] = None
    owner_nid: Optional[str] = None
    review_status: Optional[str] = "CONFIRMED"
