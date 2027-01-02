from fastapi import APIRouter, Depends

from app.core.security import verify_internal_secret
from app.schemas.analytics import AnalyticsRequest, HabitAnalyticsReport
from app.services.analytics_engine import analyze_habits

router = APIRouter(
    prefix="/v1/analytics",
    tags=["analytics"],
    dependencies=[Depends(verify_internal_secret)],
)


@router.post("/patterns", response_model=HabitAnalyticsReport)
def compute_patterns(payload: AnalyticsRequest) -> HabitAnalyticsReport:
    """Compute deterministic weekday stats, keystone habit lift, mood, and ML break risk."""
    return analyze_habits(
        habits=payload.habits,
        logs=payload.logs,
        window_days=payload.window_days,
    )
