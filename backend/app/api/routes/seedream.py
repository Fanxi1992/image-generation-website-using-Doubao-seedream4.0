from fastapi import APIRouter

from app.schemas.seedream import SeedreamGenerateRequest, SeedreamGenerateResponse
from app.services.seedream_service import SeedreamService

router = APIRouter()


@router.post("/generate", response_model=SeedreamGenerateResponse)
def generate_images(payload: SeedreamGenerateRequest):
    """
    Seedream 4.0 image generation endpoint.

    - Supports text-only, single-image, and multi-image inputs (data URIs or URLs).
    - Uses recommended fixed size presets for deterministic output.
    - Group (storyboard) mode via sequential_image_generation='auto'; otherwise single image.
    """
    print(
        "[seedream][route] incoming",
        {
            "prompt_len": len(payload.prompt),
            "images": len(payload.images or []),
            "size": payload.size,
            "mode": payload.sequential_image_generation,
            "max_images": payload.max_images,
            "optimize": payload.optimize_prompt_mode,
        },
    )
    service = SeedreamService()
    data = service.generate(payload)
    return SeedreamGenerateResponse(data=data)
