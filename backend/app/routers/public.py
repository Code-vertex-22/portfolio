"""Public, read-only endpoints used by the portfolio site."""

from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException, Response
from sqlalchemy import select
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import Certification, Education, Experience, Profile, Project, Skill
from ..pdf import build_resume, resume_filename
from ..schemas import PortfolioOut

router = APIRouter(prefix="/api", tags=["public"])


def _load(db: Session):
    profile = db.get(Profile, 1)
    if profile is None:
        raise HTTPException(status_code=503, detail="Portfolio content is not initialised yet.")
    skills = db.scalars(
        select(Skill).where(Skill.is_visible.is_(True)).order_by(Skill.sort_order, Skill.id)
    ).all()
    projects = db.scalars(
        select(Project)
        .where(Project.is_visible.is_(True))
        .order_by(Project.featured.desc(), Project.sort_order, Project.id)
    ).all()
    experience = db.scalars(
        select(Experience)
        .where(Experience.is_visible.is_(True))
        .order_by(Experience.sort_order, Experience.id)
    ).all()
    education = db.scalars(
        select(Education)
        .where(Education.is_visible.is_(True))
        .order_by(Education.sort_order, Education.id)
    ).all()
    certifications = db.scalars(
        select(Certification)
        .where(Certification.is_visible.is_(True))
        .order_by(Certification.sort_order, Certification.id)
    ).all()
    return profile, skills, projects, experience, education, certifications


@router.get("/health", tags=["meta"])
def health() -> dict:
    return {"status": "ok"}


@router.get("/portfolio", response_model=PortfolioOut)
def portfolio(response: Response, db: Session = Depends(get_db)) -> PortfolioOut:
    profile, skills, projects, experience, education, certifications = _load(db)
    response.headers["Cache-Control"] = "public, max-age=30, stale-while-revalidate=120"
    return PortfolioOut(
        profile=profile,
        skills=skills,
        projects=projects,
        experience=experience,
        education=education,
        certifications=certifications,
    )


@router.get("/projects/{slug}")
def project_detail(slug: str, db: Session = Depends(get_db)):
    project = db.scalar(
        select(Project).where(Project.slug == slug, Project.is_visible.is_(True))
    )
    if project is None:
        raise HTTPException(status_code=404, detail="Project not found")
    return project


@router.get("/resume.pdf")
def resume(db: Session = Depends(get_db)) -> Response:
    profile, skills, projects, experience, education, certifications = _load(db)
    pdf_bytes = build_resume(profile, skills, projects, experience, education, certifications)
    filename = resume_filename(profile.full_name)
    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={
            "Content-Disposition": f'attachment; filename="{filename}"',
            "Cache-Control": "no-store",
        },
    )
