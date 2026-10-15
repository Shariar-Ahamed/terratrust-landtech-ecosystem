from datetime import datetime, timezone
from fastapi import APIRouter
from app.core.config import settings
from app.db.mongodb import db_manager
from app.services.ocr_service import get_tesseract_status

router = APIRouter(tags=["Health & Diagnostics"])

@router.get("/health")
def get_health_status():
    return {
        "status": "healthy",
        "service": settings.PROJECT_NAME,
        "version": settings.VERSION,
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "database": {
            "mode": db_manager.mode,
            "connected": db_manager.is_connected,
            "database_name": settings.MONGODB_DB_NAME
        },
        "ocr_engine": get_tesseract_status(),
        "environment": {
            "allowed_origins": settings.cors_origins,
            "auth_roles": ["CITIZEN", "LAND_OFFICER", "APPROVING_OFFICER", "AUDITOR", "SYSTEM_ADMIN"]
        }
    }
