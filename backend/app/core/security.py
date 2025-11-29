from datetime import datetime, timedelta
from typing import Any, Dict

from fastapi import HTTPException, status
from jose import JWTError, jwt
from passlib.context import CryptContext

from app.core.config import settings

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")


class SecurityUtils:
    @staticmethod
    def verify_password(plain_password: str, hashed_password: str) -> bool:
        return pwd_context.verify(plain_password, hashed_password)

    @staticmethod
    def get_password_hash(password: str) -> str:
        return pwd_context.hash(password)

    @staticmethod
    def _build_token(subject: str, expires_delta: timedelta, token_type: str) -> str:
        expire = datetime.utcnow() + expires_delta
        payload = {"exp": expire, "sub": subject, "type": token_type}
        return jwt.encode(payload, settings.secret_key, algorithm=settings.jwt_algorithm)

    @staticmethod
    def create_access_token(subject: str | int, minutes: int | None = None) -> str:
        expires = minutes or settings.access_token_expire_minutes
        return SecurityUtils._build_token(str(subject), timedelta(minutes=expires), "access")

    @staticmethod
    def create_refresh_token(subject: str | int, days: int | None = None) -> str:
        expires = days or settings.refresh_token_expire_days
        return SecurityUtils._build_token(str(subject), timedelta(days=expires), "refresh")

    @staticmethod
    def decode_token(token: str, token_type: str | None = None) -> Dict[str, Any]:
        try:
            payload = jwt.decode(token, settings.secret_key, algorithms=[settings.jwt_algorithm])
        except JWTError as exc:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid token",
            ) from exc

        if token_type is not None and payload.get("type") != token_type:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid token type",
            )
        return payload

