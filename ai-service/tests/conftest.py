import os
from collections.abc import Generator

import pytest
from fastapi.testclient import TestClient

TEST_SECRET = "test-secret"

# Ensure deterministic env defaults exist before app.main is imported in CI (where .env is absent)
os.environ.setdefault("ENVIRONMENT", "test")
os.environ.setdefault("AI_SERVICE_SECRET", TEST_SECRET)

from app.core.config import get_settings
from app.main import create_app


@pytest.fixture
def client(monkeypatch: pytest.MonkeyPatch) -> Generator[TestClient, None, None]:
    """Provide a fresh FastAPI TestClient with isolated test settings and active lifespan."""
    monkeypatch.setenv("ENVIRONMENT", "test")
    monkeypatch.setenv("AI_SERVICE_SECRET", TEST_SECRET)
    get_settings.cache_clear()

    with TestClient(create_app()) as test_client:
        yield test_client

    get_settings.cache_clear()
