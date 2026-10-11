from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any

class TamperVerifyRequest(BaseModel):
    deed_number: str
    payload: Dict[str, Any]

class DeedRegisterRequest(BaseModel):
    seller: Dict[str, Any]
    buyer: Dict[str, Any]
    plot_details: Dict[str, Any]
    sub_registry_office: Optional[str] = "সাভার সাব-রেজিস্ট্রি অফিস"
    ac_land_office: Optional[str] = "সাভার উপজেলা ভূমি অফিস"

class MutationAdvanceRequest(BaseModel):
    officer_comments: Optional[str] = ""

class OCRDigitizeRequest(BaseModel):
    template_id: Optional[str] = "RS_SAVAR_502"
