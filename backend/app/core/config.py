import os
from typing import List
from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    PROJECT_NAME: str = "TerraTrust Backend"
    VERSION: str = "1.0.0"
    API_V1_PREFIX: str = "/api/v1"

    # Server & Port
    PORT: int = 8000
    HOST: str = "0.0.0.0"

    # CORS
    ALLOWED_ORIGINS: str = (
        "http://localhost:5173,http://127.0.0.1:5173,"
        "https://terratrust-gov-bd.vercel.app,*"
    )

    # MongoDB Atlas or Local
    MONGODB_URI: str = "mongodb://localhost:27017"
    MONGODB_DB_NAME: str = "terratrust"

    # JWT Authentication
    JWT_SECRET: str = "terratrust-secret-key-diu-landtech-2026-sha256-jwt"
    JWT_ALGORITHM: str = "HS256"
    JWT_EXPIRE_MINUTES: int = 60 * 24  # 24 hours

    # OCR Tesseract
    TESSERACT_CMD: str = ""

    @property
    def cors_origins(self) -> List[str]:
        if not self.ALLOWED_ORIGINS:
            return ["*"]
        return [origin.strip() for origin in self.ALLOWED_ORIGINS.split(",") if origin.strip()]

    class Config:
        env_file = ".env"
        extra = "allow"

settings = Settings()
