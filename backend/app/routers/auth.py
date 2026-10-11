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

    # For hackathon demo simplicity, allow password 'password123' or seed password
    if not user or (creds.password != "password123" and creds.password != user.get("password")):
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
    1-Click Demo Persona Switcher for hackathon judges & reviewers.
    Instantly returns an authenticated JWT token and persona profile for the selected role.
    """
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

@router.get("/me")
def get_current_user_profile(current_role: str = Depends(get_current_role)):
    users_col = db_manager.get_collection("users")
    user = users_col.find_one({"role": current_role})
    if not user:
        user = next((u for u in INITIAL_USERS if u["role"] == current_role), INITIAL_USERS[0])
    
    return {
        "user_id": user.get("user_id"),
        "name": user.get("name"),
        "role": current_role,
        "organization": user.get("organization"),
        "nid": user.get("nid"),
        "email": user.get("email")
    }
