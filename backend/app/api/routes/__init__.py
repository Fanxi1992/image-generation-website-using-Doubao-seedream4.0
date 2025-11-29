from fastapi import APIRouter

from app.api.routes import auth, seedream

api_router = APIRouter()
api_router.include_router(auth.router, prefix="/auth", tags=["auth"])
api_router.include_router(seedream.router, prefix="/seedream", tags=["seedream"])
