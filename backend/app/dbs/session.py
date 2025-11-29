import json
from typing import Generator

from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlmodel import Session, SQLModel

from app.core.config import settings

connect_args = {"check_same_thread": False} if settings.database_url.startswith("sqlite") else {}

engine = create_engine(
    settings.database_url,
    echo=False,
    connect_args=connect_args,
    json_serializer=lambda obj: json.dumps(obj, ensure_ascii=False),
    pool_recycle=7200,
)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine, class_=Session)


def init_db() -> None:
    SQLModel.metadata.create_all(engine)


def get_db_session() -> Generator[Session, None, None]:
    with SessionLocal() as session:
        yield session

