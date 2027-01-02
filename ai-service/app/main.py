import logging
from contextlib import asynccontextmanager
from datetime import UTC, datetime
from typing import Annotated

from fastapi import Depends, FastAPI

from app.core.config import Settings, get_settings
from app.core.security import verify_internal_secret
from app.routers.ai import router as ai_router
from app.routers.analytics import router as analytics_router
from app.schemas.health import HealthResponse, InternalPingResponse

logger = logging.getLogger("growo.ai")


@asynccontextmanager
async def lifespan(app: FastAPI):
    settings = get_settings()
    logging.basicConfig(
        level=getattr(logging, settings.log_level.upper(), logging.INFO),
        format="%(asctime)s | %(levelname)s | %(name)s | %(message)s",
    )
    logger.info(
        "Starting %s v%s (%s)", settings.app_name, settings.app_version, settings.environment
    )
    yield
    logger.info("Shutting down %s", settings.app_name)


def create_app() -> FastAPI:
    settings = get_settings()
    is_prod = settings.environment == "production"

    app = FastAPI(
        title=settings.app_name,
        version=settings.app_version,
        lifespan=lifespan,
        docs_url=None if is_prod else "/docs",
        redoc_url=None if is_prod else "/redoc",
    )

    @app.get("/health", response_model=HealthResponse, tags=["system"])
    async def health_check(
        cfg: Annotated[Settings, Depends(get_settings)],
    ) -> HealthResponse:
        return HealthResponse(
            status="ok",
            service=cfg.app_name,
            version=cfg.app_version,
            environment=cfg.environment,
            timestamp=datetime.now(UTC),
        )

    @app.get(
        "/internal/ping",
        response_model=InternalPingResponse,
        dependencies=[Depends(verify_internal_secret)],
        tags=["internal"],
    )
    async def internal_ping() -> InternalPingResponse:
        return InternalPingResponse(
            success=True,
            message="Authenticated internal connection to GrowO AI Service",
        )

    app.include_router(ai_router)
    app.include_router(analytics_router)

    return app


app = create_app()
