"""Protected admin API: full CRUD for every content type, inbox, uploads, backup."""

from __future__ import annotations

import re
import uuid
from typing import Any

from fastapi import APIRouter, Depends, File, HTTPException, Query, Response, UploadFile, status
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from ..config import settings
from ..database import get_db
from ..deps import get_current_admin
from ..models import (
    Certification,
    ContactMessage,
    Education,
    Experience,
    Profile,
    Project,
    Skill,
)
from ..schemas import (
    CertificationCreate,
    CertificationOut,
    CertificationUpdate,
    ContactMessageOut,
    ContactMessageUpdate,
    EducationCreate,
    EducationOut,
    EducationUpdate,
    ExperienceCreate,
    ExperienceOut,
    ExperienceUpdate,
    MessageResponse,
    ProfileOut,
    ProfileUpdate,
    ProjectCreate,
    ProjectOut,
    ProjectUpdate,
    ReorderIn,
    SkillCreate,
    SkillOut,
    SkillUpdate,
)

router = APIRouter(prefix="/api/admin", tags=["admin"], dependencies=[Depends(get_current_admin)])

IMAGE_TYPES = {
    "image/jpeg": ".jpg",
    "image/png": ".png",
    "image/webp": ".webp",
    "image/gif": ".gif",
}


# ------------------------------------------------------------------ helpers
def _next_sort(db: Session, model) -> int:
    current = db.scalar(select(func.max(model.sort_order)))
    return int(current or 0) + 10


def _slugify(value: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", value.lower()).strip("-")[:120] or "project"


def _unique_slug(db: Session, base: str, exclude_id: int | None = None) -> str:
    slug = _slugify(base)
    candidate = slug
    counter = 2
    while True:
        stmt = select(Project.id).where(Project.slug == candidate)
        if exclude_id is not None:
            stmt = stmt.where(Project.id != exclude_id)
        if db.scalar(stmt) is None:
            return candidate
        candidate = f"{slug}-{counter}"
        counter += 1


def _commit(db: Session, obj):
    db.add(obj)
    db.commit()
    db.refresh(obj)
    return obj


def _apply(db: Session, obj, payload) -> Any:
    for key, value in payload.model_dump(exclude_unset=True).items():
        setattr(obj, key, value)
    return _commit(db, obj)


def _get_or_404(db: Session, model, item_id: int):
    obj = db.get(model, item_id)
    if obj is None:
        raise HTTPException(status_code=404, detail="Item not found")
    return obj


# ------------------------------------------------------------------ profile
@router.get("/profile", response_model=ProfileOut)
def get_profile(db: Session = Depends(get_db)):
    return _get_or_404(db, Profile, 1)


@router.put("/profile", response_model=ProfileOut)
def update_profile(payload: ProfileUpdate, db: Session = Depends(get_db)):
    profile = _get_or_404(db, Profile, 1)
    return _apply(db, profile, payload)


# ------------------------------------------------------------------ skills
@router.get("/skills", response_model=list[SkillOut])
def list_skills(db: Session = Depends(get_db)):
    return db.scalars(select(Skill).order_by(Skill.sort_order, Skill.id)).all()


@router.post("/skills", response_model=SkillOut, status_code=status.HTTP_201_CREATED)
def create_skill(payload: SkillCreate, db: Session = Depends(get_db)):
    data = payload.model_dump()
    if not data.get("sort_order"):
        data["sort_order"] = _next_sort(db, Skill)
    return _commit(db, Skill(**data))


@router.put("/skills/{item_id:int}", response_model=SkillOut)
def update_skill(item_id: int, payload: SkillUpdate, db: Session = Depends(get_db)):
    return _apply(db, _get_or_404(db, Skill, item_id), payload)


@router.delete("/skills/{item_id:int}", status_code=status.HTTP_204_NO_CONTENT)
def delete_skill(item_id: int, db: Session = Depends(get_db)):
    db.delete(_get_or_404(db, Skill, item_id))
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)


# ------------------------------------------------------------------ projects
@router.get("/projects", response_model=list[ProjectOut])
def list_projects(db: Session = Depends(get_db)):
    return db.scalars(select(Project).order_by(Project.sort_order, Project.id)).all()


@router.post("/projects", response_model=ProjectOut, status_code=status.HTTP_201_CREATED)
def create_project(payload: ProjectCreate, db: Session = Depends(get_db)):
    data = payload.model_dump()
    data["slug"] = _unique_slug(db, data.get("slug") or data["title"])
    if not data.get("sort_order"):
        data["sort_order"] = _next_sort(db, Project)
    return _commit(db, Project(**data))


@router.put("/projects/{item_id:int}", response_model=ProjectOut)
def update_project(item_id: int, payload: ProjectUpdate, db: Session = Depends(get_db)):
    project = _get_or_404(db, Project, item_id)
    data = payload.model_dump(exclude_unset=True)
    if "slug" in data or "title" in data:
        base = data.get("slug") or data.get("title") or project.title
        data["slug"] = _unique_slug(db, base, exclude_id=project.id)
    return _apply(db, project, ProjectUpdate(**data))


@router.delete("/projects/{item_id:int}", status_code=status.HTTP_204_NO_CONTENT)
def delete_project(item_id: int, db: Session = Depends(get_db)):
    db.delete(_get_or_404(db, Project, item_id))
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)


# ------------------------------------------------------------------ experience
@router.get("/experience", response_model=list[ExperienceOut])
def list_experience(db: Session = Depends(get_db)):
    return db.scalars(select(Experience).order_by(Experience.sort_order, Experience.id)).all()


@router.post("/experience", response_model=ExperienceOut, status_code=status.HTTP_201_CREATED)
def create_experience(payload: ExperienceCreate, db: Session = Depends(get_db)):
    data = payload.model_dump()
    if not data.get("sort_order"):
        data["sort_order"] = _next_sort(db, Experience)
    return _commit(db, Experience(**data))


@router.put("/experience/{item_id:int}", response_model=ExperienceOut)
def update_experience(item_id: int, payload: ExperienceUpdate, db: Session = Depends(get_db)):
    return _apply(db, _get_or_404(db, Experience, item_id), payload)


@router.delete("/experience/{item_id:int}", status_code=status.HTTP_204_NO_CONTENT)
def delete_experience(item_id: int, db: Session = Depends(get_db)):
    db.delete(_get_or_404(db, Experience, item_id))
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)


# ------------------------------------------------------------------ education
@router.get("/education", response_model=list[EducationOut])
def list_education(db: Session = Depends(get_db)):
    return db.scalars(select(Education).order_by(Education.sort_order, Education.id)).all()


@router.post("/education", response_model=EducationOut, status_code=status.HTTP_201_CREATED)
def create_education(payload: EducationCreate, db: Session = Depends(get_db)):
    data = payload.model_dump()
    if not data.get("sort_order"):
        data["sort_order"] = _next_sort(db, Education)
    return _commit(db, Education(**data))


@router.put("/education/{item_id:int}", response_model=EducationOut)
def update_education(item_id: int, payload: EducationUpdate, db: Session = Depends(get_db)):
    return _apply(db, _get_or_404(db, Education, item_id), payload)


@router.delete("/education/{item_id:int}", status_code=status.HTTP_204_NO_CONTENT)
def delete_education(item_id: int, db: Session = Depends(get_db)):
    db.delete(_get_or_404(db, Education, item_id))
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)


# ------------------------------------------------------------------ certifications
@router.get("/certifications", response_model=list[CertificationOut])
def list_certifications(db: Session = Depends(get_db)):
    return db.scalars(select(Certification).order_by(Certification.sort_order, Certification.id)).all()


@router.post("/certifications", response_model=CertificationOut, status_code=status.HTTP_201_CREATED)
def create_certification(payload: CertificationCreate, db: Session = Depends(get_db)):
    data = payload.model_dump()
    if not data.get("sort_order"):
        data["sort_order"] = _next_sort(db, Certification)
    return _commit(db, Certification(**data))


@router.put("/certifications/{item_id:int}", response_model=CertificationOut)
def update_certification(item_id: int, payload: CertificationUpdate, db: Session = Depends(get_db)):
    return _apply(db, _get_or_404(db, Certification, item_id), payload)


@router.delete("/certifications/{item_id:int}", status_code=status.HTTP_204_NO_CONTENT)
def delete_certification(item_id: int, db: Session = Depends(get_db)):
    db.delete(_get_or_404(db, Certification, item_id))
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)


# ------------------------------------------------------------------ reorder
_REORDER_MODELS = {
    "skills": Skill,
    "projects": Project,
    "experience": Experience,
    "education": Education,
    "certifications": Certification,
}


@router.put("/{resource}/reorder", response_model=MessageResponse)
def reorder(resource: str, payload: ReorderIn, db: Session = Depends(get_db)):
    model = _REORDER_MODELS.get(resource)
    if model is None:
        raise HTTPException(status_code=404, detail="Unknown resource")
    items = db.scalars(select(model).where(model.id.in_(payload.ids))).all()
    by_id = {item.id: item for item in items}
    for index, item_id in enumerate(payload.ids):
        if item_id in by_id:
            by_id[item_id].sort_order = (index + 1) * 10
    db.commit()
    return MessageResponse(detail="Order saved.")


# ------------------------------------------------------------------ inbox
@router.get("/messages", response_model=list[ContactMessageOut])
def list_messages(
    unread_only: bool = Query(False), db: Session = Depends(get_db)
):
    stmt = select(ContactMessage).order_by(ContactMessage.created_at.desc()).limit(200)
    if unread_only:
        stmt = stmt.where(ContactMessage.is_read.is_(False))
    return db.scalars(stmt).all()


@router.patch("/messages/{item_id:int}", response_model=ContactMessageOut)
def update_message(item_id: int, payload: ContactMessageUpdate, db: Session = Depends(get_db)):
    return _apply(db, _get_or_404(db, ContactMessage, item_id), payload)


@router.post("/messages/read-all", response_model=MessageResponse)
def read_all(db: Session = Depends(get_db)):
    for message in db.scalars(select(ContactMessage).where(ContactMessage.is_read.is_(False))):
        message.is_read = True
    db.commit()
    return MessageResponse(detail="All messages marked as read.")


@router.delete("/messages/{item_id:int}", status_code=status.HTTP_204_NO_CONTENT)
def delete_message(item_id: int, db: Session = Depends(get_db)):
    db.delete(_get_or_404(db, ContactMessage, item_id))
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)


@router.get("/stats")
def stats(db: Session = Depends(get_db)):
    return {
        "skills": db.scalar(select(func.count()).select_from(Skill)) or 0,
        "projects": db.scalar(select(func.count()).select_from(Project)) or 0,
        "experience": db.scalar(select(func.count()).select_from(Experience)) or 0,
        "education": db.scalar(select(func.count()).select_from(Education)) or 0,
        "certifications": db.scalar(select(func.count()).select_from(Certification)) or 0,
        "messages": db.scalar(select(func.count()).select_from(ContactMessage)) or 0,
        "unread": db.scalar(
            select(func.count()).select_from(ContactMessage).where(ContactMessage.is_read.is_(False))
        )
        or 0,
        "mail_configured": bool(settings.smtp_host and settings.admin_email),
    }


# ------------------------------------------------------------------ uploads
def _sniff_image(head: bytes) -> bool:
    return (
        head.startswith(b"\xff\xd8\xff")
        or head.startswith(b"\x89PNG\r\n\x1a\n")
        or head.startswith(b"GIF87a")
        or head.startswith(b"GIF89a")
        or (head.startswith(b"RIFF") and head[8:12] == b"WEBP")
    )


@router.post("/upload")
async def upload_image(file: UploadFile = File(...)):
    if file.content_type not in IMAGE_TYPES:
        raise HTTPException(status_code=415, detail="Only JPG, PNG, WEBP or GIF images are allowed.")
    limit = settings.max_upload_mb * 1024 * 1024
    content = await file.read(limit + 1)
    if len(content) > limit:
        raise HTTPException(status_code=413, detail=f"Image must be smaller than {settings.max_upload_mb} MB.")
    if not content or not _sniff_image(content[:16]):
        raise HTTPException(status_code=415, detail="That file does not look like a valid image.")

    settings.media_dir.mkdir(parents=True, exist_ok=True)
    filename = f"{uuid.uuid4().hex}{IMAGE_TYPES[file.content_type]}"
    (settings.media_dir / filename).write_bytes(content)
    return {"url": f"/media/{filename}"}


# ------------------------------------------------------------------ backup
@router.get("/export")
def export_content(db: Session = Depends(get_db)):
    profile = _get_or_404(db, Profile, 1)
    return {
        "profile": ProfileOut.model_validate(profile).model_dump(mode="json"),
        "skills": [SkillOut.model_validate(s).model_dump(mode="json") for s in list_skills(db)],
        "projects": [ProjectOut.model_validate(p).model_dump(mode="json") for p in list_projects(db)],
        "experience": [ExperienceOut.model_validate(e).model_dump(mode="json") for e in list_experience(db)],
        "education": [EducationOut.model_validate(e).model_dump(mode="json") for e in list_education(db)],
        "certifications": [
            CertificationOut.model_validate(c).model_dump(mode="json") for c in list_certifications(db)
        ],
    }
