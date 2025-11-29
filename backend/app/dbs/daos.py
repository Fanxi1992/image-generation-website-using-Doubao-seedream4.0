from typing import List, Optional

from sqlmodel import Session, select

from app.dbs.models import User


class UserDAO:
    @staticmethod
    def get_by_username(username: str, db: Session) -> Optional[User]:
        return db.exec(select(User).where(User.username == username)).first()

    @staticmethod
    def get_by_email(email: str, db: Session) -> Optional[User]:
        return db.exec(select(User).where(User.email == email)).first()

    @staticmethod
    def get_by_id(user_id: int, db: Session) -> Optional[User]:
        return db.get(User, user_id)

    @staticmethod
    def create_user(username: str, password_hash: str, db: Session, email: str | None = None) -> User:
        user = User(username=username, password_hash=password_hash, email=email)
        db.add(user)
        db.commit()
        db.refresh(user)
        return user

    @staticmethod
    def update_password(user_id: int, new_password_hash: str, db: Session) -> Optional[User]:
        user = db.get(User, user_id)
        if user:
            user.password_hash = new_password_hash
            db.add(user)
            db.commit()
            db.refresh(user)
        return user

    @staticmethod
    def delete_user(user_id: int, db: Session) -> bool:
        user = db.get(User, user_id)
        if user:
            db.delete(user)
            db.commit()
            return True
        return False

    @staticmethod
    def list_users(offset: int, limit: int, db: Session) -> List[User]:
        return db.exec(select(User).offset(offset).limit(limit)).all()

