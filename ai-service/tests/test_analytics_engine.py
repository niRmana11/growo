from datetime import UTC, date, datetime, timedelta

from fastapi.testclient import TestClient

from app.schemas.ai import HabitInput, HabitLogInput
from app.services.analytics_engine import analyze_habits
from tests.conftest import TEST_SECRET


def test_empty_habits_and_logs_safe() -> None:
    report = analyze_habits(habits=[], logs=[], window_days=30, reference_date=date(2026, 12, 31))

    assert report.total_habits == 0
    assert report.total_logs == 0
    assert report.weekday_stats == []
    assert report.strongest_weekday is None
    assert report.weakest_weekday is None
    assert report.keystone_pairs == []
    assert report.risk_scores == []
    assert report.mood_summary.logged_mood_count == 0


def test_weekday_reliability_and_mood_summary() -> None:
    start = datetime(2026, 12, 1, tzinfo=UTC)
    habit = HabitInput(
        id="h1",
        name="Solve 1 LeetCode Problem",
        category="coding",
        current_streak=3,
        best_streak=7,
        created_at=start,
    )
    logs = []
    for i in range(28):
        day = start + timedelta(days=i)
        if day.weekday() != 3:  # Skip every Thursday
            logs.append(
                HabitLogInput(
                    habit_id="h1",
                    completed_at=day,
                    mood=5 if day.weekday() == 0 else 3,
                )
            )

    report = analyze_habits([habit], logs, window_days=28, reference_date=date(2026, 12, 28))

    assert report.weakest_weekday == "Thursday"
    assert report.mood_summary.logged_mood_count == 24
    assert report.mood_summary.best_mood_weekday == "Monday"
    thursday = next(s for s in report.weekday_stats if s.weekday == "Thursday")
    assert thursday.completed_count == 0
    assert thursday.expected_count == 4
    assert thursday.completion_rate == 0.0


def test_keystone_habit_lift_detection() -> None:
    start = datetime(2026, 12, 1, tzinfo=UTC)
    walk = HabitInput(id="h1", name="Morning Walk", category="health", created_at=start)
    leetcode = HabitInput(id="h2", name="LeetCode", category="coding", created_at=start)

    logs = []
    for i in range(20):
        day = start + timedelta(days=i)
        if i % 2 == 0:  # Always complete both together on even days, skip both on odd days
            logs.append(HabitLogInput(habit_id="h1", completed_at=day))
            logs.append(HabitLogInput(habit_id="h2", completed_at=day))

    report = analyze_habits(
        [walk, leetcode], logs, window_days=20, reference_date=date(2026, 12, 20)
    )

    assert len(report.keystone_pairs) == 2
    assert report.keystone_pairs[0].lift == 1.0
    assert report.keystone_pairs[0].rate_when_done == 1.0
    assert report.keystone_pairs[0].rate_when_missed == 0.0


def test_risk_predictor_ml_vs_cold_start_heuristic() -> None:
    start = datetime(2026, 12, 1, tzinfo=UTC)
    mature = HabitInput(
        id="h1", name="LeetCode", category="coding", current_streak=3, created_at=start
    )
    brand_new = HabitInput(
        id="h2",
        name="Read Docs",
        category="learning",
        current_streak=1,
        created_at=datetime(2026, 12, 29, tzinfo=UTC),
    )

    logs = []
    for i in range(30):
        day = start + timedelta(days=i)
        if day.weekday() not in (3, 5):  # Miss Thursdays & Saturdays
            logs.append(HabitLogInput(habit_id="h1", completed_at=day))
    logs.append(HabitLogInput(habit_id="h2", completed_at=datetime(2026, 12, 30, tzinfo=UTC)))

    # 2026-12-31 is Thursday (weak day); 2026-12-28 is Monday (strong day)
    thu_report = analyze_habits(
        [mature, brand_new], logs, window_days=30, reference_date=date(2026, 12, 31)
    )
    mon_report = analyze_habits([mature], logs, window_days=30, reference_date=date(2026, 12, 28))

    mature_thu = next(r for r in thu_report.risk_scores if r.habit_id == "h1")
    new_thu = next(r for r in thu_report.risk_scores if r.habit_id == "h2")
    mature_mon = mon_report.risk_scores[0]

    assert mature_thu.method == "ml_logistic_regression"
    assert new_thu.method == "heuristic"
    assert mature_thu.break_probability > mature_mon.break_probability


def test_analytics_patterns_endpoint_auth_and_schema(client: TestClient) -> None:
    unauth = client.post("/v1/analytics/patterns", json={"habits": [], "logs": []})
    assert unauth.status_code == 401

    res = client.post(
        "/v1/analytics/patterns",
        headers={"X-Internal-Secret": TEST_SECRET},
        json={
            "window_days": 14,
            "habits": [{"id": "h1", "name": "Code Review", "category": "coding"}],
            "logs": [{"habit_id": "h1", "completed_at": "2026-12-30T10:00:00Z", "mood": 4}],
        },
    )
    assert res.status_code == 200
    body = res.json()
    assert body["total_habits"] == 1
    assert body["analysis_window_days"] == 14
    assert len(body["weekday_stats"]) == 7
    assert len(body["risk_scores"]) == 1
    assert body["mood_summary"]["average_mood"] == 4.0
