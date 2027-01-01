import pytest
from fastapi.testclient import TestClient

from app.core.config import get_settings
from app.main import create_app
from tests.conftest import TEST_SECRET


def test_health_returns_ok_schema(client: TestClient) -> None:
    response = client.get("/health")

    assert response.status_code == 200
    body = response.json()
    assert body["status"] == "ok"
    assert body["service"] == "GrowO AI Service"
    assert body["environment"] == "test"
    assert "timestamp" in body


def test_internal_ping_rejects_missing_secret(client: TestClient) -> None:
    response = client.get("/internal/ping")

    assert response.status_code == 401
    assert response.json()["detail"] == "Invalid or missing internal service secret"


def test_internal_ping_rejects_wrong_secret(client: TestClient) -> None:
    response = client.get("/internal/ping", headers={"X-Internal-Secret": "wrong-secret"})

    assert response.status_code == 401


def test_internal_ping_succeeds_with_valid_secret(client: TestClient) -> None:
    response = client.get("/internal/ping", headers={"X-Internal-Secret": TEST_SECRET})

    assert response.status_code == 200
    body = response.json()
    assert body["success"] is True
    assert "Authenticated" in body["message"]


def test_docs_disabled_in_production(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setenv("ENVIRONMENT", "production")
    monkeypatch.setenv("AI_SERVICE_SECRET", TEST_SECRET)
    get_settings.cache_clear()

    try:
        with TestClient(create_app()) as prod_client:
            assert prod_client.get("/docs").status_code == 404
            assert prod_client.get("/redoc").status_code == 404
    finally:
        get_settings.cache_clear()
