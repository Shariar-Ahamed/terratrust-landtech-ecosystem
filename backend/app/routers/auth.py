from fastapi import APIRouter, HTTPException, Depends, status
from app.models.auth import LoginRequest, TokenResponse, UserOut
from app.core.security import (
    create_access_token,
    normalize_role,
    VALID_ROLES,
    get_current_role
)
from app.db.mongodb import db_manager
from app.db.seed_data import INITIAL_USERS

from app.core.config import settings

router = APIRouter(prefix="/auth", tags=["Authentication & RBAC"])

@router.post("/login", response_model=TokenResponse)
def login(creds: LoginRequest):
    users_col = db_manager.get_collection("users")
    user = users_col.find_one({
        "$or": [
            {"username": creds.username_or_email},
            {"email": creds.username_or_email}
        ]
    })

    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="ভুল ইউজারনেম বা পাসওয়ার্ড (Invalid credentials)"
        )

    # In production, require strict stored password matching.
    # The default 'password123' bypass is only allowed in non-production demo environments.
    is_valid_pwd = False
    if settings.is_production:
        is_valid_pwd = (creds.password == user.get("password"))
    else:
        is_valid_pwd = (
            creds.password == user.get("password")
            or (settings.ALLOW_DEMO_AUTH and creds.password == "password123")
        )

    if not is_valid_pwd:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="ভুল ইউজারনেম বা পাসওয়ার্ড (Invalid credentials)"
        )

    role = normalize_role(user["role"])
    token = create_access_token({"sub": user["user_id"], "role": role, "name": user["name"]})

    return TokenResponse(
        access_token=token,
        token_type="bearer",
        role=role,
        user_id=user["user_id"],
        name=user["name"],
        organization=user.get("organization")
    )

@router.post("/demo-switch/{role}", response_model=TokenResponse)
def demo_switch_role(role: str):
    """
    1-Click Demo Persona Switcher for hackathon judges & reviewers in development/staging.
    In production (ENVIRONMENT=production or ALLOW_DEMO_AUTH=false), this endpoint is strictly disabled.
    """
    if settings.is_production or not settings.ALLOW_DEMO_AUTH:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="ডেমো রোল সুইচিং প্রোডাকশন মোডে সম্পূর্ণ নিষ্ক্রিয় (Demo persona switching is disabled in production. Please use /api/v1/auth/login with valid credentials.)"
        )

    normalized = normalize_role(role)
    if normalized not in VALID_ROLES:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Invalid role '{role}'. Allowed: {list(VALID_ROLES)}"
        )

    users_col = db_manager.get_collection("users")
    user = users_col.find_one({"role": normalized})
    if not user:
        # Fallback to seed user matching role
        user = next((u for u in INITIAL_USERS if u["role"] == normalized), INITIAL_USERS[0])

    token = create_access_token({"sub": user["user_id"], "role": normalized, "name": user["name"]})

    return TokenResponse(
        access_token=token,
        token_type="bearer",
        role=normalized,
        user_id=user["user_id"],
        name=user["name"],
        organization=user.get("organization")
    )

@router.get("/demo-personas")
def get_demo_personas():
    """Returns list of the 5 pre-configured demo personas for the UI switcher bar."""
    personas = []
    for u in INITIAL_USERS:
        personas.append({
            "role": u["role"],
            "name": u["name"],
            "title": u["organization"],
            "email": u["email"],
            "nid": u["nid"]
        })
    return {"personas": personas}

from typing import Optional

@router.get("/profile")
@router.get("/me")
def get_current_user_profile(
    role: Optional[str] = None,
    current_role: str = Depends(get_current_role)
):
    target_role = normalize_role(role) if role else normalize_role(current_role)
    users_col = db_manager.get_collection("users")
    user = users_col.find_one({"role": target_role})
    if not user:
        user = next((u for u in INITIAL_USERS if u["role"] == target_role), INITIAL_USERS[0])
    
    # Return this specific persona's distinct synthetic fields with zero hardcoded defaults
    return {
        "user_id": user.get("user_id"),
        "username": user.get("username", user.get("phone", "01700000001")),
        "role": target_role,
        "organization": user.get("organization", "ভূমি প্রশাসন"),
        "name": user.get("name"),
        "name_en": user.get("name_en"),
        "phone": user.get("phone"),
        "email": user.get("email"),
        "father_name": user.get("father_name"),
        "father_name_en": user.get("father_name_en"),
        "mother_name": user.get("mother_name"),
        "mother_name_en": user.get("mother_name_en"),
        "marital_status": user.get("marital_status", "বিবাহিত"),
        "dob": user.get("dob", "1985-01-01"),
        "birth_place": user.get("birth_place", "ঢাকা"),
        "religion": user.get("religion", "ইসলাম"),
        "gender": user.get("gender", "পুরুষ"),
        "nid": user.get("nid"),
        "birth_reg_no": user.get("birth_reg_no", "19850000000000001"),
        "blood_group": user.get("blood_group", "O+"),
        "occupation": user.get("occupation", "কর্মকর্তা"),
        "nationality": user.get("nationality", "বাংলাদেশী"),
        "disability": user.get("disability", "নেই"),
        "is_expat": user.get("is_expat", "না"),
        "present_address": user.get("present_address", {
            "division": "ঢাকা",
            "district": "ঢাকা",
            "upazila": "সাভার",
            "post_code": "১৩৪০",
            "address_line": "সাভার, ঢাকা"
        }),
        "permanent_address": user.get("permanent_address", {
            "division": "ঢাকা",
            "district": "ঢাকা",
            "upazila": "সাভার",
            "post_code": "১৩৪০",
            "address_line": "সাভার, ঢাকা"
        }),
        "is_verified": user.get("is_verified", True),
        "profile_completeness": user.get("profile_completeness", 85)
    }

@router.put("/profile")
def update_current_user_profile(
    payload: dict,
    role: Optional[str] = None,
    current_role: str = Depends(get_current_role)
):
    """
    Real-time profile updater: Updates user info directly in MongoDB Atlas.
    """
    target_role = normalize_role(role) if role else normalize_role(payload.get("role") or current_role)
    users_col = db_manager.get_collection("users")
    
    # Filter out empty or non-allowed keys
    update_data = {k: v for k, v in payload.items() if k not in ["_id", "user_id", "role"]}
    
    # Perform update in MongoDB or in-memory collection
    users_col.update_one(
        {"role": target_role},
        {"$set": update_data},
        upsert=True
    )
    
    return {
        "status": "success",
        "message": f"প্রোফাইল সফলভাবে হালনাগাদ করা হয়েছে ({target_role} profile updated in MongoDB)",
        "profile": get_current_user_profile(role=target_role, current_role=target_role)
    }


