from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import RedirectResponse
from app.core.config import settings
from app.db.mongodb import db_manager
from app.routers import (
    health,
    auth,
    records,
    verifications,
    mutations,
    ledger,
    ocr
)

app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    description=(
        "Unified Civic-Technology Platform for Digital Land Records, "
        "Cryptographic Verification & Simulated e-Mutation."
    ),
    docs_url="/docs",
    redoc_url="/redoc",
    openapi_url="/openapi.json"
)

# CORS Middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allows local Vite, Vercel preview, and production domains
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount API Routers under /api/v1 prefix
app.include_router(health.router, prefix=settings.API_V1_PREFIX)
app.include_router(auth.router, prefix=settings.API_V1_PREFIX)
app.include_router(records.router, prefix=settings.API_V1_PREFIX)
app.include_router(verifications.router, prefix=settings.API_V1_PREFIX)
app.include_router(mutations.router, prefix=settings.API_V1_PREFIX)
app.include_router(ledger.router, prefix=settings.API_V1_PREFIX)
app.include_router(ocr.router, prefix=settings.API_V1_PREFIX)

@app.get("/", include_in_schema=False)
def root():
    """Redirect root to interactive Swagger UI documentation."""
    return RedirectResponse(url="/docs")

@app.on_event("startup")
def startup_event():
    print(f"[STARTUP] {settings.PROJECT_NAME} v{settings.VERSION} started.")
    print(f"[DATABASE] Engine: {db_manager.mode}")
    print(f"[CORS] Origins enabled: {settings.cors_origins}")
