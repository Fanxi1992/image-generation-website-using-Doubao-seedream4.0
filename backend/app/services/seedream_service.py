from typing import Any, Dict, List, Optional

from fastapi import HTTPException, status

from app.core.config import settings
from app.schemas.seedream import SeedreamGenerateRequest
from app.utils.logger import get_logger

logger = get_logger(__name__)


class SeedreamService:
    """Service wrapper around the Volcengine Ark Seedream 4.0 image generation API."""

    def __init__(self) -> None:
        if not settings.ark_api_key:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="ARK_API_KEY is not configured",
            )
        try:
            from volcenginesdkarkruntime import Ark
            from volcenginesdkarkruntime.types.images.images import OptimizePromptOptions
            from volcenginesdkarkruntime.types.images.images import SequentialImageGenerationOptions
        except Exception as exc:  # pragma: no cover - import-time failure
            logger.error("Failed to import Volcengine SDK: %s", exc)
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Volcengine SDK not installed",
            ) from exc

        self._Ark = Ark
        self._SequentialImageGenerationOptions = SequentialImageGenerationOptions
        self._OptimizePromptOptions = OptimizePromptOptions

        self.client = self._Ark(base_url=settings.ark_base_url, api_key=settings.ark_api_key)

    def generate(self, req: SeedreamGenerateRequest) -> List[Dict[str, Any]]:
        images = req.images
        sequential_mode = req.sequential_image_generation
        seq_options: Optional[Any] = None
        if sequential_mode == "auto":
            max_images = req.max_images or 4
            seq_options = self._SequentialImageGenerationOptions(max_images=max_images)

        optimize_options = self._OptimizePromptOptions(mode=req.optimize_prompt_mode)

        # Ark API accepts a str or list for image input; pass through as-is.
        image_payload: Any
        if images is None:
            image_payload = None
        elif len(images) == 1:
            image_payload = images[0]
        else:
            image_payload = images

        try:
            response = self.client.images.generate(
                model=settings.ark_model_id,
                prompt=req.prompt,
                image=image_payload,
                size=req.size,
                sequential_image_generation=sequential_mode,
                sequential_image_generation_options=seq_options,
                response_format="url",
                stream=False,
                watermark=False,
                optimize_prompt_options=optimize_options,
            )
        except Exception as exc:
            logger.error("Seedream generation failed: %s", exc, exc_info=True)
            raise HTTPException(
                status_code=status.HTTP_502_BAD_GATEWAY,
                detail="Seedream generation request failed",
            ) from exc

        print(
            "[seedream][service] completed",
            {"count": len(response.data or []), "size": req.size, "mode": sequential_mode},
        )
        return [{"url": img.url, "size": getattr(img, "size", None)} for img in response.data]
