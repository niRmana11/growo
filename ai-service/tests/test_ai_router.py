import httpx
import pytest
from fastapi.testclient import TestClient

from app.core.config import get_settings
from app.services.llm_router import LLMRouter
from tests.conftest import TEST_SECRET

SAMPLE_PAYLOAD = {
    "user_name": "Nirmana",
    "habits": [
        {
            "id": "h1",
            "name": "Solve 1 LeetCode Problem",
            "category": "coding",
            "current_streak": 4,
            "best_streak": 9,
            "created_at": "2026-12-20T00:00:00Z",
        }
    ],
    "logs": [
        {
            "habit_id": "h1",
            "completed_at": "2026-12-30T10:00:00Z",
            "notes": "Solved sliding window problem",
            "mood": 4,
        }
    ],
}


def _enable_both_providers(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setenv("GEMINI_API_KEY", "test-key")
    monkeypatch.setenv("GROQ_API_KEY", "test-key")
    get_settings.cache_clear()


def test_weekly_summary_uses_gemini_primary(
    client: TestClient,
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    _enable_both_providers(monkeypatch)

    async def fake_gemini(
        self: LLMRouter, system_prompt: str, user_prompt: str, json_mode: bool = False
    ) -> str:
        return "Great 4-day LeetCode streak! Keep shipping one problem every morning."

    monkeypatch.setattr(LLMRouter, "_call_gemini", fake_gemini)

    res = client.post(
        "/v1/ai/weekly-summary",
        headers={"X-Internal-Secret": TEST_SECRET},
        json=SAMPLE_PAYLOAD,
    )

    assert res.status_code == 200
    body = res.json()
    assert "LeetCode" in body["summary"]
    assert body["telemetry"]["provider"] == "gemini"
    assert body["telemetry"]["used_fallback"] is False


def test_coach_chat_falls_back_to_groq_when_gemini_fails(
    client: TestClient,
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    _enable_both_providers(monkeypatch)

    async def failing_gemini(
        self: LLMRouter, system_prompt: str, user_prompt: str, json_mode: bool = False
    ) -> str:
        raise httpx.ConnectError("Simulated Gemini 503 outage")

    async def fake_groq(
        self: LLMRouter, system_prompt: str, user_prompt: str, json_mode: bool = False
    ) -> str:
        return "Groq Coach here: protect your 4-day coding streak before noon."

    monkeypatch.setattr(LLMRouter, "_call_gemini", failing_gemini)
    monkeypatch.setattr(LLMRouter, "_call_groq", fake_groq)

    res = client.post(
        "/v1/ai/coach/chat",
        headers={"X-Internal-Secret": TEST_SECRET},
        json={**SAMPLE_PAYLOAD, "message": "How do I stay consistent this week?"},
    )

    assert res.status_code == 200
    body = res.json()
    assert "Groq Coach" in body["reply"]
    assert body["telemetry"]["provider"] == "groq"
    assert body["telemetry"]["used_fallback"] is True


def test_weekly_summary_returns_503_when_all_providers_fail(
    client: TestClient,
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    _enable_both_providers(monkeypatch)

    async def failing_call(
        self: LLMRouter, system_prompt: str, user_prompt: str, json_mode: bool = False
    ) -> str:
        raise httpx.ConnectError("Simulated outage")

    monkeypatch.setattr(LLMRouter, "_call_gemini", failing_call)
    monkeypatch.setattr(LLMRouter, "_call_groq", failing_call)

    res = client.post(
        "/v1/ai/weekly-summary",
        headers={"X-Internal-Secret": TEST_SECRET},
        json=SAMPLE_PAYLOAD,
    )

    assert res.status_code == 503


def test_insights_parses_structured_json(
    client: TestClient,
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    _enable_both_providers(monkeypatch)

    async def fake_gemini_json(
        self: LLMRouter, system_prompt: str, user_prompt: str, json_mode: bool = False
    ) -> str:
        assert json_mode is True
        return '{"insights": ["Insight one.", "Insight two.", "Insight three."]}'

    monkeypatch.setattr(LLMRouter, "_call_gemini", fake_gemini_json)

    res = client.post(
        "/v1/ai/insights",
        headers={"X-Internal-Secret": TEST_SECRET},
        json=SAMPLE_PAYLOAD,
    )

    assert res.status_code == 200
    body = res.json()
    assert body["insights"] == ["Insight one.", "Insight two.", "Insight three."]
    assert body["telemetry"]["provider"] == "gemini"
