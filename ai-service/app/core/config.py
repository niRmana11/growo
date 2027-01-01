from functools import lru_cache
from typing import Literal

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Typed application settings loaded from environment variables or .env."""

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    app_name: str = "GrowO AI Service"
    app_version: str = "0.1.0"
    environment: Literal["development", "test", "production"] = "development"
    port: int = 8000
    log_level: str = "INFO"

    # Required shared secret for Node.js -> Python internal calls
    ai_service_secret: str

    # LLM Providers (optional individually, router checks what is configured)
    gemini_api_key: str | None = None
    gemini_model: str = "gemini-3.5-flash-lite"
    groq_api_key: str | None = None
    groq_model: str = "llama-3.3-70b-versatile"


@lru_cache
def get_settings() -> Settings:
    """Return a cached Settings singleton."""
    return Settings()
