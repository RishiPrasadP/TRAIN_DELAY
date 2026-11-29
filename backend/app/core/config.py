import os
from typing import List, Optional
from pydantic_settings import BaseSettings, SettingsConfigDict
from pydantic import AnyHttpUrl, computed_field, field_validator

class Settings(BaseSettings):
    PROJECT_NAME: str = "RailPulse AI — Railway Delay Prediction API"
    VERSION: str = "1.0.0"
    API_V1_STR: str = "/api/v1"
    ENVIRONMENT: str = "development"
    DEBUG: bool = True

    @field_validator("DEBUG", mode="before")
    @classmethod
    def parse_debug(cls, v):
        if isinstance(v, str):
            if v.lower() in ("true", "1", "yes", "on", "t"):
                return True
            elif v.lower() in ("false", "0", "no", "off", "f"):
                return False
            return False
        return bool(v)

    # Security
    SECRET_KEY: str = os.getenv("SECRET_KEY", "railpulse-super-secret-production-grade-key-2026-chennai-mas-dispatch")
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24  # 24 hours

    # Database
    POSTGRES_SERVER: str = os.getenv("POSTGRES_SERVER", "localhost")
    POSTGRES_PORT: int = int(os.getenv("POSTGRES_PORT", "5432"))
    POSTGRES_USER: str = os.getenv("POSTGRES_USER", os.getenv("USER", "rishi"))
    POSTGRES_PASSWORD: str = os.getenv("POSTGRES_PASSWORD", "")
    POSTGRES_DB: str = os.getenv("POSTGRES_DB", "railway_prediction")
    
    # Custom direct database URL if provided
    SQLALCHEMY_DATABASE_URI: Optional[str] = os.getenv("DATABASE_URL", None)

    @computed_field
    @property
    def DATABASE_URL(self) -> str:
        if self.SQLALCHEMY_DATABASE_URI:
            return self.SQLALCHEMY_DATABASE_URI
        # Build standard postgresql+psycopg connection string
        auth = self.POSTGRES_USER
        if self.POSTGRES_PASSWORD:
            auth = f"{auth}:{self.POSTGRES_PASSWORD}"
        return f"postgresql+psycopg://{auth}@{self.POSTGRES_SERVER}:{self.POSTGRES_PORT}/{self.POSTGRES_DB}"

    @computed_field
    @property
    def TEST_DATABASE_URL(self) -> str:
        test_url = os.getenv("TEST_DATABASE_URL", None)
        if test_url:
            return test_url
        auth = self.POSTGRES_USER
        if self.POSTGRES_PASSWORD:
            auth = f"{auth}:{self.POSTGRES_PASSWORD}"
        return f"postgresql+psycopg://{auth}@{self.POSTGRES_SERVER}:{self.POSTGRES_PORT}/railway_prediction_test"

    # CORS
    CORS_ORIGINS: List[str] = [
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:3000",
        "http://localhost:8000",
        "http://127.0.0.1:8000",
    ]

    # Directories
    BASE_DIR: str = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
    MODEL_DIR: str = os.path.join(BASE_DIR, "artifacts", "models")
    DATA_DIR: str = os.path.join(BASE_DIR, "data")

    # External Provider Configs
    WEATHER_API_KEY: Optional[str] = os.getenv("WEATHER_API_KEY", None)
    RAILWAY_API_KEY: Optional[str] = os.getenv("RAILWAY_API_KEY", None)
    SMS_PROVIDER_KEY: Optional[str] = os.getenv("SMS_PROVIDER_KEY", None)
    EMAIL_PROVIDER_KEY: Optional[str] = os.getenv("EMAIL_PROVIDER_KEY", None)

    # Rate Limiting
    RATE_LIMIT_PER_MINUTE: int = 120

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=True,
        extra="ignore"
    )

settings = Settings()
