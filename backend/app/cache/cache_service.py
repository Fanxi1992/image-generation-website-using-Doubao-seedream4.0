from typing import Any, Optional

from app.core.redis_core import get_redis


class CacheService:
    """Lightweight wrapper around Redis for future extension."""

    def __init__(self, redis_client=None):
        self.redis = redis_client

    @classmethod
    async def build(cls) -> "CacheService":
        redis = await get_redis()
        return cls(redis_client=redis)

    async def set(self, key: str, value: Any, ttl: Optional[int] = None) -> None:
        if self.redis is None:
            raise RuntimeError("Redis client unavailable")
        await self.redis.set(key, value, ex=ttl)

    async def get(self, key: str) -> Any:
        if self.redis is None:
            raise RuntimeError("Redis client unavailable")
        return await self.redis.get(key)

