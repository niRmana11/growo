from datetime import UTC, date, datetime

import pandas as pd

from app.schemas.ai import HabitInput, HabitLogInput
from app.schemas.analytics import HabitAnalyticsReport, MoodSummary, WeekdayStat

WEEKDAY_ORDER = [
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
    "Sunday",
]


def _to_utc_date(dt: datetime) -> date:
    """Normalize naive or timezone-aware datetimes to a UTC calendar date."""
    aware = dt if dt.tzinfo is not None else dt.replace(tzinfo=UTC)
    return aware.astimezone(UTC).date()


def build_daily_matrices(
    habits: list[HabitInput],
    logs: list[HabitLogInput],
    window_days: int = 30,
    reference_date: date | None = None,
) -> tuple[pd.DataFrame, pd.DataFrame]:
    """
    Build two aligned Date x Habit DataFrames covering the last `window_days` days:
      1. completion_matrix: 1 if habit completed on that date, else 0
      2. active_mask: True if habit existed on that date (created_at <= date), else False
    """
    end_date = reference_date or datetime.now(UTC).date()
    date_index = pd.date_range(end=pd.Timestamp(end_date), periods=window_days, freq="D")
    habit_ids = [habit.id for habit in habits]

    completion_matrix = pd.DataFrame(0, index=date_index, columns=habit_ids, dtype=int)
    active_mask = pd.DataFrame(False, index=date_index, columns=habit_ids, dtype=bool)

    if not habits:
        return completion_matrix, active_mask

    # Track the earliest log date per habit in case created_at is missing or later than logs
    earliest_log_date: dict[str, date] = {}
    valid_habit_ids = set(habit_ids)
    window_start = date_index[0].date()

    for log in logs:
        if log.habit_id not in valid_habit_ids:
            continue
        log_day = _to_utc_date(log.completed_at)
        if log.habit_id not in earliest_log_date or log_day < earliest_log_date[log.habit_id]:
            earliest_log_date[log.habit_id] = log_day
        if window_start <= log_day <= end_date:
            completion_matrix.at[pd.Timestamp(log_day), log.habit_id] = 1

    # Mark each habit as active starting from min(created_at, earliest_log_date)
    for habit in habits:
        created_day = _to_utc_date(habit.created_at) if habit.created_at else window_start
        start_day = min(created_day, earliest_log_date.get(habit.id, created_day))
        active_mask[habit.id] = date_index.date >= start_day

    return completion_matrix, active_mask


def compute_weekday_stats(
    completion_matrix: pd.DataFrame,
    active_mask: pd.DataFrame,
) -> tuple[list[WeekdayStat], str | None, str | None]:
    """Calculate Mon-Sun completion rates and return (stats, strongest_day, weakest_day)."""
    if completion_matrix.empty or completion_matrix.shape[1] == 0:
        return [], None, None

    weekday_names = completion_matrix.index.day_name()
    stats: list[WeekdayStat] = []

    for day_name in WEEKDAY_ORDER:
        row_selector = weekday_names == day_name
        day_active = active_mask.loc[row_selector]
        day_completed = completion_matrix.loc[row_selector].where(day_active, 0)

        expected_count = int(day_active.to_numpy().sum())
        completed_count = int(day_completed.to_numpy().sum())
        rate = round(completed_count / expected_count, 3) if expected_count > 0 else 0.0

        stats.append(
            WeekdayStat(
                weekday=day_name,
                completed_count=completed_count,
                expected_count=expected_count,
                completion_rate=rate,
            )
        )

    active_days = [s for s in stats if s.expected_count > 0]
    if not active_days:
        return stats, None, None

    strongest = max(active_days, key=lambda s: s.completion_rate).weekday
    weakest = min(active_days, key=lambda s: s.completion_rate).weekday
    return stats, strongest, weakest


def compute_mood_summary(logs: list[HabitLogInput]) -> MoodSummary:
    """Compute average mood (1-5) and highest-mood weekday from check-in logs."""
    mood_rows = [
        {"weekday": _to_utc_date(log.completed_at).strftime("%A"), "mood": log.mood}
        for log in logs
        if log.mood is not None
    ]
    if not mood_rows:
        return MoodSummary(logged_mood_count=0, average_mood=None, best_mood_weekday=None)

    mood_df = pd.DataFrame(mood_rows)
    avg_mood = round(float(mood_df["mood"].mean()), 2)
    best_day = str(mood_df.groupby("weekday")["mood"].mean().idxmax())
    return MoodSummary(
        logged_mood_count=len(mood_rows),
        average_mood=avg_mood,
        best_mood_weekday=best_day,
    )


def analyze_habits(
    habits: list[HabitInput],
    logs: list[HabitLogInput],
    window_days: int = 30,
    reference_date: date | None = None,
) -> HabitAnalyticsReport:
    """Run the full statistical + ML habit analytics pipeline."""
    completion_matrix, active_mask = build_daily_matrices(
        habits=habits,
        logs=logs,
        window_days=window_days,
        reference_date=reference_date,
    )
    weekday_stats, strongest, weakest = compute_weekday_stats(completion_matrix, active_mask)
    mood_summary = compute_mood_summary(logs)

    return HabitAnalyticsReport(
        total_habits=len(habits),
        total_logs=len(logs),
        analysis_window_days=window_days,
        weekday_stats=weekday_stats,
        strongest_weekday=strongest,
        weakest_weekday=weakest,
        keystone_pairs=[],  # Added in Lesson 2
        risk_scores=[],  # Added in Lesson 2
        mood_summary=mood_summary,
    )
