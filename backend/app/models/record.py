from typing import Optional, List
from pydantic import BaseModel, Field, field_validator
from app.models.ledger import AuditLogEntry

class CoOwner(BaseModel):
    name: str = Field(..., min_length=1, description="Co-owner full name in Bengali")
    share: float = Field(default=1.0, gt=0, le=1.0, description="Ownership share decimal (e.g. 0.268)")
    relation: Optional[str] = Field(default="শরিক", description="Relation/designation, e.g. দং, শরিক, ১ম মালিক")
    father_name: Optional[str] = Field(default=None, description="Father or husband name")
    nid: Optional[str] = Field(default=None, description="National ID if available")

class PlotEntry(BaseModel):
    dag_number: str = Field(..., min_length=1, description="Plot / Dag Number")
    land_type: Optional[str] = Field(default="বাড়ি", description="Classification of land, e.g. বাড়ি, ডাঙ্গা, নাল")
    khatian_area: Optional[float] = Field(default=None, description="Land area in this plot belonging to this khatian")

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
    father_name: Optional[str] = None
    owner_nid: str
    ownership_share: Optional[str] = "1.0000"
    status: str = "CANONICAL"
    extracted_date: Optional[str] = None
    review_status: str = "CONFIRMED"
    source_doc_hash: Optional[str] = None
    co_owners: List[CoOwner] = Field(default_factory=list)
    dag_numbers: List[str] = Field(default_factory=list)

class LandRecordCreate(BaseModel):
    record_id: Optional[str] = None
    survey_type: str = Field(..., description="Survey classification: CS, SA, RS, BS, or CITY")
    district: str = Field(..., min_length=1, description="District name in Bengali")
    upazila: str = Field(..., min_length=1, description="Upazila name in Bengali")
    mouza: str = Field(..., min_length=1, description="Mouza name in Bengali")
    jl_number: str = Field(..., min_length=1, description="JL Number")
    khatian_number: str = Field(..., min_length=1, description="Khatian Number")
    dag_number: str = Field(..., min_length=1, description="Dag (Plot) Number")
    land_type: str = Field(default="নাল", min_length=1, description="Classification of land")
    land_area: float = Field(..., gt=0, le=50000.0, description="Area in decimals")
    unit: str = Field(default="decimal", description="Measurement unit")
    owner_name: str = Field(..., min_length=1, description="Primary owner name")
    father_name: Optional[str] = Field(default=None, description="Father or husband name in Bengali")
    owner_nid: str = Field(..., min_length=1, description="Owner National ID")
    ownership_share: Optional[str] = Field(default="1.0000", description="Ownership share portion")
    status: str = Field(default="CANONICAL", description="Registry status")
    extracted_date: Optional[str] = None
    review_status: str = Field(default="USER_CONFIRMED", description="Human-in-the-loop review flag")
    source_doc_hash: Optional[str] = None
    ocr_confidence: Optional[float] = None
    co_owners: List[CoOwner] = Field(default_factory=list)
    dag_numbers: List[str] = Field(default_factory=list)

    @field_validator("survey_type")
    @classmethod
    def validate_survey(cls, v: str) -> str:
        cleaned = v.strip().upper()
        if cleaned not in {"CS", "SA", "RS", "BS", "CITY"}:
            raise ValueError(f"Invalid survey type '{v}'. Allowed: CS, SA, RS, BS, CITY")
        return cleaned

    @field_validator(
        "district", "upazila", "mouza", "jl_number",
        "khatian_number", "dag_number", "owner_name", "owner_nid"
    )
    @classmethod
    def validate_non_empty(cls, v: str) -> str:
        if not v or not v.strip():
            raise ValueError("Field cannot be empty or blank whitespace")
        return v.strip()

class LandRecordCreateResponse(BaseModel):
    status: str = "SUCCESS"
    message: str
    record: LandRecord
    audit_entry: AuditLogEntry
    disclaimer: str = (
        "এই ক্রিপ্টোগ্রাফিক এন্ট্রিটি অভ্যন্তরীণ সিস্টেমের অডিট ট্রেইল ও ডেটা ইন্টিগ্রিটি নিশ্চিত করে। "
        "এটি আদালতের ডিক্রি বা সরকারি চূড়ান্ত মালিকানার আইনগত বিকল্প নয়।"
    )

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

