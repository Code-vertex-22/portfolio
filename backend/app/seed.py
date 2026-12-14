from __future__ import annotations

import json
from pathlib import Path

from sqlalchemy import select
from sqlalchemy.orm import Session

from .config import settings
from .database import Base, SessionLocal, engine
from .models import Profile, Project, Skill

CONTENT = json.loads(
    (Path(__file__).resolve().parents[2] / "frontend" / "src" / "portfolio.json").read_text(
        encoding="utf-8"
    )
)


def seed_content(db: Session) -> None:
    if db.get(Profile, 1) is None:
        db.add(Profile(id=1, **CONTENT["profile"]))
    if db.scalar(select(Skill).limit(1)) is None:
        db.add_all(Skill(**item) for item in CONTENT["skills"])
    if db.scalar(select(Project).limit(1)) is None:
        db.add_all(Project(**item) for item in CONTENT["projects"])
    db.commit()


def init_db() -> None:
    Base.metadata.create_all(bind=engine)
    with SessionLocal() as db:
        seed_content(db)


if __name__ == "__main__":
    init_db()
    print("Database initialised:", settings.database_url)
