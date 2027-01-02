from datetime import UTC, date, datetime

import numpy as np
import pandas as pd
from sklearn.linear_model import LogisticRegression

from app.schemas.ai import HabitInput, HabitLogInput
from app.schemas.analytics import (
    HabitAnalyticsReport,
    HabitRiskScore,
    KeystonePair,
    MoodSummary,
    WeekdayStat,
)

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


def compute_keystone_pairs(
    habits: list[HabitInput],
    completion_matrix: pd.DataFrame,
    active_mask: pd.DataFrame,
    min_overlap_days: int = 5,
    min_lift: float = 0.15,
) -> list[KeystonePair]:
    """
    Find directional keystone habit pairs where doing Trigger Habit A significantly
    raises the completion rate of Target Habit B on the same day.
    """
    if len(habits) < 2 or completion_matrix.empty:
        return []

    pairs: list[KeystonePair] = []

    for trigger in habits:
        for target in habits:
            if trigger.id == target.id:
                continue

            # Only evaluate days when BOTH habits were active
            both_active = active_mask[trigger.id] & active_mask[target.id]
            sample_days = int(both_active.sum())
            if sample_days < min_overlap_days:
                continue

            trigger_vals = completion_matrix.loc[both_active, trigger.id].to_numpy()
            target_vals = completion_matrix.loc[both_active, target.id].to_numpy()

            done_mask = trigger_vals == 1
            missed_mask = trigger_vals == 0

            # Need at least 2 done days AND 2 missed days for a reliable comparison
            if int(done_mask.sum()) < 2 or int(missed_mask.sum()) < 2:
                continue

            rate_when_done = float(target_vals[done_mask].mean())
            rate_when_missed = float(target_vals[missed_mask].mean())
            lift = round(rate_when_done - rate_when_missed, 3)

            if lift >= min_lift:
                pairs.append(
                    KeystonePair(
                        trigger_habit_id=trigger.id,
                        trigger_habit_name=trigger.name,
                        target_habit_id=target.id,
                        target_habit_name=target.name,
                        rate_when_done=round(rate_when_done, 3),
                        rate_when_missed=round(rate_when_missed, 3),
                        lift=lift,
                        sample_days=sample_days,
                    )
                )

    pairs.sort(key=lambda p: (p.lift, p.sample_days), reverse=True)
    return pairs[:5]


def _extract_day_features(
    past_values: np.ndarray,
    past_weekdays: np.ndarray,
    target_weekday: int,
) -> list[float]:
    """
    Build 4 leak-free numerical features using ONLY days strictly before the target day:
      1. weekday_rate: historical completion rate on this exact weekday
      2. recent_3d_rate: momentum across the last 3 days
      3. recent_7d_rate: consistency across the last 7 days
      4. days_since_last_norm: recency gap divided by 7 (capped at 1.0)
    """
    if len(past_values) == 0:
        return [0.5, 0.5, 0.5, 0.5]

    same_weekday = past_values[past_weekdays == target_weekday]
    weekday_rate = (
        float(same_weekday.mean()) if len(same_weekday) > 0 else float(past_values.mean())
    )
    recent_3d_rate = float(past_values[-3:].mean())
    recent_7d_rate = float(past_values[-7:].mean())

    completed_indices = np.flatnonzero(past_values == 1)
    if len(completed_indices) == 0:
        days_since_last_norm = 1.0
    else:
        gap = (len(past_values) - 1) - int(completed_indices[-1])
        days_since_last_norm = min(1.0, gap / 7.0)

    return [weekday_rate, recent_3d_rate, recent_7d_rate, days_since_last_norm]


def compute_risk_scores(
    habits: list[HabitInput],
    completion_matrix: pd.DataFrame,
    active_mask: pd.DataFrame,
    reference_date: date | None = None,
) -> list[HabitRiskScore]:
    """
    Predict today's probability of missing each habit using scikit-learn LogisticRegression
    when sufficient two-class history exists, or a cold-start heuristic fallback otherwise.
    """
    if not habits or completion_matrix.empty:
        return []

    today = reference_date or datetime.now(UTC).date()
    today_weekday_idx = today.weekday()
    today_weekday_name = WEEKDAY_ORDER[today_weekday_idx]
    all_weekdays = completion_matrix.index.day_of_week.to_numpy()

    scores: list[HabitRiskScore] = []

    for habit in habits:
        habit_active = active_mask[habit.id].to_numpy()
        values = completion_matrix[habit.id].to_numpy()[habit_active]
        weekdays = all_weekdays[habit_active]

        # Exclude today's row from training features so we predict today cleanly
        history_values = values[:-1] if len(values) > 1 else values
        history_weekdays = weekdays[:-1] if len(weekdays) > 1 else weekdays

        x_rows: list[list[float]] = []
        y_labels: list[int] = []

        # Start at index 3 so every training row has at least 3 prior days of history
        for idx in range(3, len(history_values)):
            features = _extract_day_features(
                past_values=history_values[:idx],
                past_weekdays=history_weekdays[:idx],
                target_weekday=int(history_weekdays[idx]),
            )
            x_rows.append(features)
            # Label 1 = missed that day (streak break), 0 = completed
            y_labels.append(1 if history_values[idx] == 0 else 0)

        today_features = _extract_day_features(
            past_values=history_values,
            past_weekdays=history_weekdays,
            target_weekday=today_weekday_idx,
        )

        # Cold-start check: LogisticRegression needs >= 10 samples and >= 2 of each class
        missed_count = sum(y_labels)
        completed_count = len(y_labels) - missed_count
        can_train_ml = len(y_labels) >= 10 and missed_count >= 2 and completed_count >= 2

        if can_train_ml:
            model = LogisticRegression(max_iter=200, random_state=42)
            model.fit(np.array(x_rows, dtype=float), np.array(y_labels, dtype=int))
            raw_prob = float(model.predict_proba(np.array([today_features], dtype=float))[0][1])
            method = "ml_logistic_regression"
        else:
            weekday_rate, _recent_3d, recent_7d_rate, days_since_norm = today_features
            raw_prob = (
                0.45 * (1.0 - weekday_rate) + 0.35 * (1.0 - recent_7d_rate) + 0.20 * days_since_norm
            )
            method = "heuristic"

        # Calibrate probability inside [0.05, 0.95] so predictions never claim 0% or 100% certainty
        break_prob = round(float(np.clip(raw_prob, 0.05, 0.95)), 3)
        if break_prob >= 0.65:
            risk_level = "high"
        elif break_prob >= 0.35:
            risk_level = "medium"
        else:
            risk_level = "low"

        scores.append(
            HabitRiskScore(
                habit_id=habit.id,
                habit_name=habit.name,
                break_probability=break_prob,
                risk_level=risk_level,
                method=method,
                current_streak=habit.current_streak,
                today_weekday=today_weekday_name,
            )
        )

    scores.sort(key=lambda s: s.break_probability, reverse=True)
    return scores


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
    keystone_pairs = compute_keystone_pairs(habits, completion_matrix, active_mask)
    risk_scores = compute_risk_scores(
        habits, completion_matrix, active_mask, reference_date=reference_date
    )
    mood_summary = compute_mood_summary(logs)

    return HabitAnalyticsReport(
        total_habits=len(habits),
        total_logs=len(logs),
        analysis_window_days=window_days,
        weekday_stats=weekday_stats,
        strongest_weekday=strongest,
        weakest_weekday=weakest,
        keystone_pairs=keystone_pairs,
        risk_scores=risk_scores,
        mood_summary=mood_summary,
    )
