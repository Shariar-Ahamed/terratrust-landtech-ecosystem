from typing import List, Optional
from pydantic_settings import BaseSettings, SettingsConfigDict

class Settings(BaseSettings):
    PROJECT_NAME: str = "TerraTrust Backend"
    VERSION: str = "1.0.0"
    API_V1_PREFIX: str = "/api/v1"

    # Environment & Deployment Mode
    ENVIRONMENT: str = "development"  # "development", "staging", "production", "test"
    ALLOW_DEMO_AUTH: bool = True       # Disabled strictly in production to prevent privileged spoofing

    # Server & Port
    PORT: int = 8000
    HOST: str = "0.0.0.0"

    # CORS
    ALLOWED_ORIGINS: str = (
        "http://localhost:5173,http://127.0.0.1:5173,"
        "https://terratrust-gov-bd.vercel.app,*"
    )

    # MongoDB Atlas or Local
    MONGODB_URI: str = (
        "mongodb+srv://landtechgovbd_db_user:hjojLd6jDpQuCtc0@cluster0.0casy8o.mongodb.net/terratrust?retryWrites=true&w=majority&appName=Cluster0"
    )
    MONGODB_DB_NAME: str = "terratrust"

    # JWT Authentication
    JWT_SECRET: str = "terratrust-secret-key-diu-landtech-2026-sha256-jwt"
    JWT_ALGORITHM: str = "HS256"
    JWT_EXPIRE_MINUTES: int = 60 * 24  # 24 hours

    # OCR Tesseract
    TESSERACT_CMD: str = ""

    # Gemini API Experimental OCR
    GEMINI_API_KEY: Optional[str] = None
    GEMINI_MODEL: str = "gemini-3.5-flash-lite"
    GEMINI_FALLBACK_MODELS: str = "gemini-3.5-flash-lite,gemini-flash-lite-latest,gemini-3.5-flash,gemini-3.6-flash,gemini-3-flash-preview,gemini-3.8-flash,gemini-3.7-flash"

    @property
    def fallback_models_list(self) -> List[str]:
        if not self.GEMINI_FALLBACK_MODELS:
            return ["gemini-3.5-flash-lite", "gemini-flash-lite-latest", "gemini-3.5-flash", "gemini-3.6-flash", "gemini-3-flash-preview", "gemini-3.8-flash", "gemini-3.7-flash"]
        return [m.strip() for m in self.GEMINI_FALLBACK_MODELS.split(",") if m.strip()]

    @property
    def is_production(self) -> bool:
        return self.ENVIRONMENT.strip().lower() in ("production", "prod")

    @property
    def cors_origins(self) -> List[str]:
        if not self.ALLOWED_ORIGINS:
            return ["*"]
        return [origin.strip() for origin in self.ALLOWED_ORIGINS.split(",") if origin.strip()]

    model_config = SettingsConfigDict(env_file=(".env", "../.env"), extra="allow")

settings = Settings()
