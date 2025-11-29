from typing import Optional

from app.core.config import settings
from app.utils.logger import get_logger

logger = get_logger(__name__)

try:
    from redis.asyncio import Redis
except ImportError:  # redis is optional until enabled
    Redis = None  # type: ignore
    logger.info("redis-py not installed; Redis features disabled until dependency is added.")

redis_client: Optional["Redis"] = None


async def init_redis() -> None:
    """Initialize a global Redis client if explicitly enabled."""
    global redis_client
    if not settings.enable_redis:
        logger.info("Redis initialization skipped (ENABLE_REDIS is False).")
        return
    if Redis is None:
        raise RuntimeError("Redis support requested but redis package is not installed.")

    redis_client = Redis(
        host=settings.redis_host,
        port=settings.redis_port,
        db=settings.redis_db,
        password=settings.redis_password,
    )
    logger.info("Redis client initialized.")


async def get_redis() -> "Redis":
    if redis_client is None:
        raise RuntimeError("Redis is not initialized; ensure init_redis runs at startup.")
    return redis_client


async def close_redis() -> None:
    global redis_client
    if redis_client:
        await redis_client.close()
        redis_client = None
        logger.info("Redis client closed.")

