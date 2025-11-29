from fastapi import APIRouter, Depends
from fastapi.security import OAuth2PasswordRequestForm
from sqlmodel import Session

from app.core.deps import get_current_user, get_db
from app.schemas.token import RefreshRequest, TokenPair
from app.schemas.user import UserCreate, UserRead
from app.services.user_service import UserService

router = APIRouter()


@router.post("/register", response_model=UserRead)
def register(user_in: UserCreate, db: Session = Depends(get_db)):
    service = UserService(db)
    user = service.register_user(user_in)
    return user


@router.post("/login", response_model=TokenPair)
def login(form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    service = UserService(db)
    user = service.authenticate(form_data.username, form_data.password)
    tokens = service.issue_token_pair(user)
    return TokenPair(**tokens, token_type="bearer")


@router.post("/refresh", response_model=TokenPair)
def refresh_tokens(payload: RefreshRequest, db: Session = Depends(get_db)):
    service = UserService(db)
    tokens = service.refresh_tokens(payload.refresh_token)
    return TokenPair(**tokens, token_type="bearer")


@router.get("/me", response_model=UserRead)
def read_profile(current_user=Depends(get_current_user)):
    return current_user

