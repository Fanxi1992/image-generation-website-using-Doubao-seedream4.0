from fastapi import HTTPException, status
from sqlmodel import Session

from app.core.security import SecurityUtils
from app.dbs.daos import UserDAO
from app.dbs.models import User
from app.schemas.user import UserCreate


class UserService:
    def __init__(self, db: Session):
        self.db = db

    def register_user(self, user_in: UserCreate) -> User:
        if UserDAO.get_by_username(user_in.username, self.db):
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="User already exists")
        if user_in.email and UserDAO.get_by_email(user_in.email, self.db):
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Email already in use")
        hashed_password = SecurityUtils.get_password_hash(user_in.password)
        return UserDAO.create_user(
            username=user_in.username,
            password_hash=hashed_password,
            email=user_in.email,
            db=self.db,
        )

    def authenticate(self, username: str, password: str) -> User:
        user = UserDAO.get_by_username(username, self.db)
        if not user:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid username or password")
        if not SecurityUtils.verify_password(password, user.password_hash):
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid username or password")
        return user

    def issue_token_pair(self, user: User) -> dict[str, str]:
        access_token = SecurityUtils.create_access_token(subject=user.id)
        refresh_token = SecurityUtils.create_refresh_token(subject=user.id)
        return {"access_token": access_token, "refresh_token": refresh_token}

    def refresh_tokens(self, refresh_token: str) -> dict[str, str]:
        payload = SecurityUtils.decode_token(refresh_token, token_type="refresh")
        user_id = payload.get("sub")
        if user_id is None:
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid refresh token")
        user = UserDAO.get_by_id(int(user_id), self.db)
        if not user:
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="User not found")
        return self.issue_token_pair(user)
