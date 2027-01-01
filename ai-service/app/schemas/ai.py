from datetime import datetime
from typing import Literal

from pydantic import BaseModel, Field


class HabitInput(BaseModel):
    """Represents one user habit sent from Node.js to the Python AI service."""

    id: str
    name: str = Field(min_length=1, max_length=100)
    category: str = "other"
    current_streak: int = Field(default=0, ge=0)
    best_streak: int = Field(default=0, ge=0)
    created_at: datetime | None = None


class HabitLogInput(BaseModel):
    """Represents one completed habit check-in (including optional note & mood)."""

    habit_id: str
    completed_at: datetime
    notes: str | None = None
    mood: int | None = Field(default=None, ge=1, le=5)


class LLMTelemetry(BaseModel):
    """Observability metadata returned on every AI response."""

    provider: Literal["gemini", "groq"]
    model: str
    latency_ms: int = Field(ge=0)
    used_fallback: bool = False
    attempts: int = Field(default=1, ge=1)


class LLMResult(BaseModel):
    """Internal result object returned by LLMRouter."""

    text: str
    telemetry: LLMTelemetry


class WeeklySummaryRequest(BaseModel):
    user_name: str = Field(min_length=1, max_length=60)
    habits: list[HabitInput] = Field(default_factory=list)
    logs: list[HabitLogInput] = Field(default_factory=list)


class WeeklySummaryResponse(BaseModel):
    summary: str
    telemetry: LLMTelemetry


class CoachChatRequest(BaseModel):
    user_name: str = Field(min_length=1, max_length=60)
    message: str = Field(min_length=1, max_length=500)
    habits: list[HabitInput] = Field(default_factory=list)
    logs: list[HabitLogInput] = Field(default_factory=list)


class CoachChatResponse(BaseModel):
    reply: str
    telemetry: LLMTelemetry


class InsightsRequest(BaseModel):
    user_name: str = Field(min_length=1, max_length=60)
    habits: list[HabitInput] = Field(default_factory=list)
    logs: list[HabitLogInput] = Field(default_factory=list)


class InsightsPayload(BaseModel):
    """Strict schema used to validate structured JSON output from the LLM."""

    insights: list[str] = Field(min_length=1, max_length=5)


class InsightsResponse(BaseModel):
    insights: list[str]
    telemetry: LLMTelemetry
