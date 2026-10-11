from typing import Optional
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

class UserOut(BaseModel):
    user_id: str
    username: str
    email: str
    name: str
    role: str
    nid: str
    organization: str
    phone: str
