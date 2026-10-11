from typing import Optional, Dict, Any
from pydantic import BaseModel

class LoginRequest(BaseModel):
    username_or_email: str
    password: str

class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    role: str
    user_id: str
    name: str
    organization: Optional[str] = None

class AddressModel(BaseModel):
    division: Optional[str] = "রংপুর"
    district: Optional[str] = "দিনাজপুর"
    upazila: Optional[str] = "পার্বতীপুর"
    post_code: Optional[str] = "৫২৫০"
    address_line: Optional[str] = "কয়েল পাড়া, চক বোয়ালীয়া, আইনুল হুদা-৫২৫০, পার্বতীপুর, দিনাজপুর"

class UserProfileUpdate(BaseModel):
    name: Optional[str] = None
    name_en: Optional[str] = None
    phone: Optional[str] = None
    email: Optional[str] = None
    father_name: Optional[str] = None
    father_name_en: Optional[str] = None
    mother_name: Optional[str] = None
    mother_name_en: Optional[str] = None
    marital_status: Optional[str] = None
    dob: Optional[str] = None
    birth_place: Optional[str] = None
    religion: Optional[str] = None
    gender: Optional[str] = None
    nid: Optional[str] = None
    birth_reg_no: Optional[str] = None
    blood_group: Optional[str] = None
    occupation: Optional[str] = None
    nationality: Optional[str] = None
    disability: Optional[str] = None
    is_expat: Optional[str] = None
    present_address: Optional[AddressModel] = None
    permanent_address: Optional[AddressModel] = None

class UserOut(BaseModel):
    user_id: str
    username: str
    email: str
    name: str
    role: str
    nid: str
    organization: str
    phone: str
