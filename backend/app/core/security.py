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

# Role aliases for backwards compatibility with legacy UI/prompts
ROLE_ALIASES = {
    "TAHSILDAR": "LAND_OFFICER",
    "AC_LAND": "APPROVING_OFFICER",
    "ADMIN": "SYSTEM_ADMIN"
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
            detail="Invalid or expired authentication token"
        )

def calculate_sha256(content: bytes) -> str:
    """Calculates canonical SHA-256 hash for document bytes or audit ledger block data."""
    return hashlib.sha256(content).hexdigest()

def get_current_role(
    x_user_role: Optional[str] = Header(None, alias="X-User-Role"),
    authorization: Optional[str] = Header(None)
) -> str:
    """
    Extracts and validates user role.
    X-User-Role header takes precedence for fast demo persona switching,
    followed by Bearer token, defaulting to CITIZEN.
    """
    if x_user_role:
        normalized = normalize_role(x_user_role)
        if normalized in VALID_ROLES:
            return normalized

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

    return "CITIZEN"
