import hashlib
from datetime import datetime, timedelta, timezone
from typing import Optional, Dict, Any
from jose import jwt, JWTError
from passlib.context import CryptContext
from fastapi import Header, HTTPException, status
from app.core.config import settings

# Password hashing
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

# 5 Validated System Roles
VALID_ROLES = {
    "CITIZEN",
    "LAND_OFFICER",
    "APPROVING_OFFICER",
    "AUDITOR",
    "SYSTEM_ADMIN"
}

# Role aliases for domain roles specified in project requirements
ROLE_ALIASES = {
    "TAHSILDAR": "LAND_OFFICER",        # Union Land Assistant Officer (ভূমি কর্মকর্তা)
    "SURVEYOR": "LAND_OFFICER",         # Field Surveyor / Kanungo (সার্ভেয়ার)
    "SUB_REGISTRAR": "LAND_OFFICER",    # Sub-Registry Office Officer (সাব-রেজিস্ট্রার)
    "AC_LAND": "APPROVING_OFFICER",     # Assistant Commissioner Land (সহকারী কমিশনার ভূমি)
    "ADMIN": "SYSTEM_ADMIN",            # System Administrator
    "CITIZEN": "CITIZEN",
    "AUDITOR": "AUDITOR"
}

def normalize_role(role: str) -> str:
    cleaned = role.strip().upper()
    return ROLE_ALIASES.get(cleaned, cleaned)

def hash_password(password: str) -> str:
    return pwd_context.hash(password)

def verify_password(plain_password: str, hashed_password: str) -> bool:
    return pwd_context.verify(plain_password, hashed_password)

def create_access_token(data: Dict[str, Any], expires_delta: Optional[timedelta] = None) -> str:
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.now(timezone.utc) + expires_delta
    else:
        expire = datetime.now(timezone.utc) + timedelta(minutes=settings.JWT_EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, settings.JWT_SECRET, algorithm=settings.JWT_ALGORITHM)

def decode_access_token(token: str) -> Dict[str, Any]:
    try:
        payload = jwt.decode(token, settings.JWT_SECRET, algorithms=[settings.JWT_ALGORITHM])
        return payload
    except JWTError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="প্রমাণীকরণ টোকেনটি অবৈধ বা মেয়াদোত্তীর্ণ (Invalid or expired authentication token)",
            headers={"WWW-Authenticate": "Bearer"}
        )

def calculate_sha256(content: bytes) -> str:
    """Calculates canonical SHA-256 hash for document bytes or audit ledger block data."""
    return hashlib.sha256(content).hexdigest()

def get_current_authenticated_user(
    authorization: Optional[str] = Header(None, description="Bearer JWT Authentication Token")
) -> Dict[str, Any]:
    """
    Cryptographically validates the Bearer JWT token signature and expiry.
    Never trusts client-supplied role headers as proof of identity or authorization.
    Returns the verified user_id, name, and validated role.
    """
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="প্রমাণীকরণ আবশ্যক: কোনো বৈধ Bearer টোকেন প্রদান করা হয়নি (Authentication required: Missing Bearer token)",
            headers={"WWW-Authenticate": "Bearer"}
        )

    token = authorization.split(" ", 1)[1].strip()
    payload = decode_access_token(token)

    raw_role = payload.get("role")
    if not raw_role:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="টোকেনে রোল অনুপস্থিত (Authentication token lacks role claim)",
            headers={"WWW-Authenticate": "Bearer"}
        )

    normalized_role = normalize_role(raw_role)
    if normalized_role not in VALID_ROLES:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail=f"অবৈধ ব্যবহারকারী ভূমিকা '{raw_role}' (Invalid user role in token)"
        )

    return {
        "user_id": payload.get("sub", "UNKNOWN"),
        "name": payload.get("name", "Unknown User"),
        "role": normalized_role,
        "raw_role": raw_role
    }

def get_current_role(
    x_user_role: Optional[str] = Header(None, alias="X-User-Role"),
    authorization: Optional[str] = Header(None)
) -> str:
    """
    Extracts user role for read-only / legacy diagnostic views.
    For state-modifying canonical endpoints (e.g. POST /records),
    get_current_authenticated_user MUST be used instead.
    """
    if authorization and authorization.startswith("Bearer "):
        token = authorization.split(" ")[1]
        try:
            payload = decode_access_token(token)
            role = payload.get("role", "CITIZEN")
            normalized = normalize_role(role)
            if normalized in VALID_ROLES:
                return normalized
        except Exception:
            pass

    if x_user_role:
        normalized = normalize_role(x_user_role)
        if normalized in VALID_ROLES:
            return normalized

    return "CITIZEN"

