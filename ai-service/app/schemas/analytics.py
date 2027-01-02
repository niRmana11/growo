from typing import Literal

from pydantic import BaseModel, Field

from app.schemas.ai import HabitInput, HabitLogInput


class WeekdayStat(BaseModel):
    """Completion reliability for a single day of the week (Monday-Sunday)."""

    weekday: str
    completed_count: int = Field(ge=0)
    expected_count: int = Field(ge=0)
    completion_rate: float = Field(ge=0.0, le=1.0)


class KeystonePair(BaseModel):
    """Conditional probability lift showing how Trigger Habit boosts Target Habit."""

    trigger_habit_id: str
    trigger_habit_name: str
    target_habit_id: str
    target_habit_name: str
    rate_when_done: float = Field(ge=0.0, le=1.0)
    rate_when_missed: float = Field(ge=0.0, le=1.0)
    lift: float = Field(ge=-1.0, le=1.0)
    sample_days: int = Field(ge=0)


class HabitRiskScore(BaseModel):
    """Predicted probability of breaking (missing) a habit today."""

    habit_id: str
    habit_name: str
    break_probability: float = Field(ge=0.0, le=1.0)
    risk_level: Literal["low", "medium", "high"]
    method: Literal["ml_logistic_regression", "heuristic"]
    current_streak: int = Field(ge=0)
    today_weekday: str


class MoodSummary(BaseModel):
    """Aggregate mood statistics from optional daily check-in mood logs (1-5)."""

    logged_mood_count: int = Field(ge=0)
    average_mood: float | None = None
    best_mood_weekday: str | None = None


class HabitAnalyticsReport(BaseModel):
    """Complete deterministic + ML habit analytics report."""

    total_habits: int = Field(ge=0)
    total_logs: int = Field(ge=0)
    analysis_window_days: int = Field(ge=1)
    weekday_stats: list[WeekdayStat] = Field(default_factory=list)
    strongest_weekday: str | None = None
    weakest_weekday: str | None = None
    keystone_pairs: list[KeystonePair] = Field(default_factory=list)
    risk_scores: list[HabitRiskScore] = Field(default_factory=list)
    mood_summary: MoodSummary


class AnalyticsRequest(BaseModel):
    """Input payload for POST /v1/analytics/patterns."""

    habits: list[HabitInput] = Field(default_factory=list)
    logs: list[HabitLogInput] = Field(default_factory=list)
    window_days: int = Field(default=30, ge=7, le=90)
