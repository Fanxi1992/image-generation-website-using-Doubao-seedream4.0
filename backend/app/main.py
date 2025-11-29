from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.routes import api_router
from app.core.config import settings
from app.core.redis_core import close_redis, init_redis
from app.core.scheduler import shutdown_scheduler, start_scheduler
from app.dbs.session import init_db
from app.utils.logger import configure_logging, get_logger

configure_logging()
logger = get_logger(__name__)

app = FastAPI(
    title=settings.project_name,
    version="0.1.0",
    openapi_url=f"{settings.api_v1_str}/openapi.json",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # tighten later
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
async def on_startup() -> None:
    init_db()
    start_scheduler()
    try:
        await init_redis()
    except Exception as exc:
        logger.warning("Redis init skipped: %s", exc)


@app.on_event("shutdown")
async def on_shutdown() -> None:
    try:
        await close_redis()
    except Exception:
        logger.warning("Redis close encountered an issue", exc_info=True)
    shutdown_scheduler()


@app.get("/health")
async def health() -> dict[str, str]:
    return {"status": "ok"}


app.include_router(api_router, prefix=settings.api_v1_str)
