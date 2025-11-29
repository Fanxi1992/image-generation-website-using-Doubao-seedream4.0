from typing import List, Literal, Optional

from pydantic import BaseModel, Field, ConfigDict, field_validator
from pydantic import ValidationInfo

# Recommended size presets for front-end selection.
SIZE_PRESETS = {
    "2048x2048",
    "2304x1728",
    "1728x2304",
    "2560x1440",
    "1440x2560",
    "2496x1664",
    "1664x2496",
    "3024x1296",
}


class SeedreamGenerateRequest(BaseModel):
    model_config = ConfigDict(arbitrary_types_allowed=True)
    prompt: str = Field(..., min_length=1, description="Text prompt to drive generation")
    images: Optional[List[str]] = Field(
        default=None,
        description="Optional list of reference images as data URIs (preferred) or URLs; jpg/png only",
        max_items=10,
    )
    size: Literal[
        "2048x2048",
        "2304x1728",
        "1728x2304",
        "2560x1440",
        "1440x2560",
        "2496x1664",
        "1664x2496",
        "3024x1296",
    ] = Field(
        "2048x2048",
        description="Output resolution preset; fixed set to align with recommended ratios",
    )
    sequential_image_generation: Literal["disabled", "auto"] = Field(
        "disabled", description="Use 'auto' to enable multi-image storyboard output"
    )
    max_images: Optional[int] = Field(
        default=None,
        ge=1,
        le=15,
        description="When sequential_image_generation=auto, cap generated images (subject to 15-total rule)",
    )
    optimize_prompt_mode: Literal["standard", "fast"] = Field(
        "standard", description="Prompt optimization mode; 'fast' trades quality for speed"
    )

    @field_validator("images")
    def validate_images(cls, value: Optional[List[str]]) -> Optional[List[str]]:
        if value is None:
            return value
        if len(value) > 10:
            raise ValueError("At most 10 reference images are allowed")
        for img in value:
            if img.startswith("data:image/"):
                fmt = img.split(";")[0].split("/")[-1].lower()
                if fmt not in {"jpeg", "jpg", "png"}:
                    raise ValueError("Only jpeg or png data URIs are supported")
            elif img.startswith("http://") or img.startswith("https://"):
                continue
            else:
                raise ValueError("Image must be a data URI or an http(s) URL")
        return value

    @field_validator("max_images")
    def validate_max_images(cls, value, info: ValidationInfo):
        images = (info.data or {}).get("images") or []
        if value is None:
            return value
        if len(images) + value > 15:
            raise ValueError("Reference images + generated images must be <= 15")
        return value


class GeneratedImage(BaseModel):
    url: str
    size: Optional[str] = None


class SeedreamGenerateResponse(BaseModel):
    data: List[GeneratedImage]
