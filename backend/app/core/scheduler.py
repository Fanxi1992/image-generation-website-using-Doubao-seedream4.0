from apscheduler.schedulers.asyncio import AsyncIOScheduler

from app.core.config import settings
from app.utils.logger import get_logger

logger = get_logger(__name__)
scheduler = AsyncIOScheduler()


def start_scheduler() -> None:
    if not settings.enable_scheduler:
        logger.info("Scheduler not started (ENABLE_SCHEDULER is False).")
        return
    if scheduler.running:
        logger.info("Scheduler already running.")
        return
    scheduler.start()
    logger.info("Scheduler started.")


def shutdown_scheduler() -> None:
    if scheduler.running:
        scheduler.shutdown(wait=False)
        logger.info("Scheduler stopped.")

