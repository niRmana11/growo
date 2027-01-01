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

    # LLM Provider Fallback Chains (comma-separated, tried strictly in order)
    gemini_api_key: str | None = None
    gemini_models: str = "gemini-3.5-flash-lite,gemini-3.5-flash"
    groq_api_key: str | None = None
    groq_models: str = "openai/gpt-oss-20b,openai/gpt-oss-120b,qwen/qwen3.8-27b"

    @staticmethod
    def _parse_model_list(raw: str) -> list[str]:
        """Split a comma-separated model list, stripping whitespace and duplicates."""
        seen: set[str] = set()
        models: list[str] = []
        for item in raw.split(","):
            name = item.strip()
            if name and name not in seen:
                seen.add(name)
                models.append(name)
        return models

    @property
    def gemini_model_chain(self) -> list[str]:
        return self._parse_model_list(self.gemini_models)

    @property
    def groq_model_chain(self) -> list[str]:
        return self._parse_model_list(self.groq_models)


@lru_cache
def get_settings() -> Settings:
    """Return a cached Settings singleton."""
    return Settings()
