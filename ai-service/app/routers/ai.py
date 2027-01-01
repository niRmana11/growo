import logging
from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import ValidationError

from app.core.config import Settings, get_settings
from app.core.security import verify_internal_secret
from app.schemas.ai import (
    CoachChatRequest,
    CoachChatResponse,
    InsightsPayload,
    InsightsRequest,
    InsightsResponse,
    WeeklySummaryRequest,
    WeeklySummaryResponse,
)
from app.services.llm_router import LLMRouter, LLMUnavailableError
from app.services.prompts import (
    build_coach_chat_prompts,
    build_insights_prompts,
    build_weekly_summary_prompts,
)

logger = logging.getLogger("growo.ai.routes")

FALLBACK_INSIGHTS = [
    "Keep logging your habits daily so GrowO can uncover deeper consistency patterns.",
    "Focus on completing your highest-priority habit first thing in the day.",
    "Review your weekly streaks regularly to spot which days need extra structure.",
]

router = APIRouter(
    prefix="/v1/ai",
    tags=["ai"],
    dependencies=[Depends(verify_internal_secret)],
)


def get_llm_router(settings: Annotated[Settings, Depends(get_settings)]) -> LLMRouter:
    """FastAPI dependency that provides an LLMRouter instance."""
    return LLMRouter(settings)


@router.post("/weekly-summary", response_model=WeeklySummaryResponse)
async def weekly_summary(
    payload: WeeklySummaryRequest,
    llm_router: Annotated[LLMRouter, Depends(get_llm_router)],
) -> WeeklySummaryResponse:
    system_prompt, user_prompt = build_weekly_summary_prompts(
        payload.user_name, payload.habits, payload.logs
    )
    try:
        result = await llm_router.generate(system_prompt, user_prompt)
    except LLMUnavailableError as exc:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="AI service is temporarily experiencing high demand. Please retry shortly.",
        ) from exc

    return WeeklySummaryResponse(summary=result.text, telemetry=result.telemetry)


@router.post("/coach/chat", response_model=CoachChatResponse)
async def coach_chat(
    payload: CoachChatRequest,
    llm_router: Annotated[LLMRouter, Depends(get_llm_router)],
) -> CoachChatResponse:
    system_prompt, user_prompt = build_coach_chat_prompts(
        payload.user_name, payload.message, payload.habits, payload.logs
    )
    try:
        result = await llm_router.generate(system_prompt, user_prompt)
    except LLMUnavailableError as exc:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="AI coach is temporarily unavailable. Please try again in a moment.",
        ) from exc

    return CoachChatResponse(reply=result.text, telemetry=result.telemetry)


@router.post("/insights", response_model=InsightsResponse)
async def pattern_insights(
    payload: InsightsRequest,
    llm_router: Annotated[LLMRouter, Depends(get_llm_router)],
) -> InsightsResponse:
    system_prompt, user_prompt = build_insights_prompts(
        payload.user_name, payload.habits, payload.logs
    )
    try:
        result = await llm_router.generate(system_prompt, user_prompt, json_mode=True)
    except LLMUnavailableError as exc:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="AI insights are temporarily unavailable. Please try again shortly.",
        ) from exc

    # Validate structured JSON response against Pydantic schema (safe fallback if malformed)
    clean_json = result.text.replace("```json", "").replace("```", "").strip()
    try:
        parsed = InsightsPayload.model_validate_json(clean_json)
        insights = parsed.insights[:3]
    except (ValidationError, ValueError) as exc:
        logger.warning("Structured insights validation failed, using fallback: %s", exc)
        insights = FALLBACK_INSIGHTS

    return InsightsResponse(insights=insights, telemetry=result.telemetry)
