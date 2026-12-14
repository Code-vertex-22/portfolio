"""Pydantic schemas: validation for public input and admin payloads."""

from __future__ import annotations

import re
from datetime import datetime
from typing import Annotated, Any, Literal

from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_validator


def _clean_text(value: str) -> str:
    return re.sub(r"\s+", " ", value).strip()


def _clean_multiline(value: str) -> str:
    return value.replace("\r\n", "\n").strip()


def _safe_url(value: str) -> str:
    value = value.strip()
    if not value:
        return value
    if value.startswith("/"):
        if value.startswith("//"):
            raise ValueError("URL must be a site-relative path or http(s) URL")
        return value
    if not (value.startswith("https://") or value.startswith("http://")):
        raise ValueError("URL must start with http://, https:// or /")
    return value


def _clean_list(values: list[str], max_items: int = 20) -> list[str]:
    cleaned = [_clean_multiline(v) for v in values if isinstance(v, str) and v.strip()]
    return cleaned[:max_items]


class ORMModel(BaseModel):
    model_config = ConfigDict(from_attributes=True)


# ---------------------------------------------------------------- profile
class ProfileOut(ORMModel):
    id: int
    full_name: str
    role: str
    eyebrow: str
    tagline: str
    hero_intro: str
    about_title: str
    about_body: list[dict[str, Any]]
    about_highlights: list[str]
    career_goals: str
    location: str
    availability: str
    email: str
    phone: str
    photo_url: str
    github_url: str
    linkedin_url: str
    twitter_url: str
    website_url: str
    meta_title: str
    meta_description: str
    resume_summary: str
    show_contact_form: bool


class ProfileUpdate(BaseModel):
    full_name: str | None = Field(None, min_length=2, max_length=120)
    role: str | None = Field(None, max_length=160)
    eyebrow: str | None = Field(None, max_length=160)
    tagline: str | None = Field(None, max_length=280)
    hero_intro: str | None = Field(None, max_length=2000)
    about_title: str | None = Field(None, max_length=200)
    about_body: list[dict[str, Any]] | None = None
    about_highlights: list[str] | None = None
    career_goals: str | None = Field(None, max_length=2000)
    location: str | None = Field(None, max_length=120)
    availability: str | None = Field(None, max_length=160)
    email: str | None = Field(None, max_length=160)
    phone: str | None = Field(None, max_length=60)
    photo_url: str | None = Field(None, max_length=500)
    github_url: str | None = Field(None, max_length=300)
    linkedin_url: str | None = Field(None, max_length=300)
    twitter_url: str | None = Field(None, max_length=300)
    website_url: str | None = Field(None, max_length=300)
    meta_title: str | None = Field(None, max_length=200)
    meta_description: str | None = Field(None, max_length=320)
    resume_summary: str | None = Field(None, max_length=3000)
    show_contact_form: bool | None = None

    @field_validator("photo_url", "github_url", "linkedin_url", "twitter_url", "website_url")
    @classmethod
    def _urls(cls, v: str | None) -> str | None:
        return _safe_url(v) if v is not None else v

    @field_validator("about_body")
    @classmethod
    def _body(cls, v: list[dict[str, Any]] | None):
        if v is None:
            return v
        return [
            {"heading": str(p.get("heading", ""))[:120], "text": str(p.get("text", ""))[:3000]}
            for p in v
            if isinstance(p, dict) and str(p.get("text", "")).strip()
        ][:8]

    @field_validator("about_highlights")
    @classmethod
    def _highlights(cls, v: list[str] | None):
        return _clean_list(v or [], 8) if v is not None else v

    @field_validator("email")
    @classmethod
    def _email(cls, v: str | None) -> str | None:
        return v.strip() if v else v


# ---------------------------------------------------------------- skills
SkillLevel = Literal["Learning", "Beginner", "Intermediate", "Advanced", "Expert"]


class SkillBase(BaseModel):
    category: Annotated[str, Field(min_length=2, max_length=80)]
    name: Annotated[str, Field(min_length=1, max_length=80)]
    level: SkillLevel = "Intermediate"
    progress: Annotated[int, Field(ge=0, le=100)] = 50
    note: Annotated[str, Field(max_length=160)] = ""
    sort_order: int = 0
    is_visible: bool = True

    @field_validator("category", "name", "note")
    @classmethod
    def _text(cls, v: str) -> str:
        return _clean_text(v)


class SkillCreate(SkillBase):
    pass


class SkillUpdate(BaseModel):
    category: str | None = Field(None, min_length=2, max_length=80)
    name: str | None = Field(None, min_length=1, max_length=80)
    level: SkillLevel | None = None
    progress: int | None = Field(None, ge=0, le=100)
    note: str | None = Field(None, max_length=160)
    sort_order: int | None = None
    is_visible: bool | None = None


class SkillOut(ORMModel):
    id: int
    category: str
    name: str
    level: str
    progress: int
    note: str
    sort_order: int
    is_visible: bool


# ---------------------------------------------------------------- projects
class ProjectBase(BaseModel):
    title: Annotated[str, Field(min_length=2, max_length=140)]
    slug: Annotated[str, Field(max_length=160)] = ""
    summary: Annotated[str, Field(max_length=320)] = ""
    description: Annotated[str, Field(max_length=8000)] = ""
    tech: list[str] = []
    image_url: Annotated[str, Field(max_length=500)] = ""
    github_url: Annotated[str, Field(max_length=300)] = ""
    live_url: Annotated[str, Field(max_length=300)] = ""
    year: Annotated[str, Field(max_length=20)] = ""
    featured: bool = False
    is_visible: bool = True
    sort_order: int = 0

    @field_validator("title")
    @classmethod
    def _title(cls, v: str) -> str:
        return _clean_text(v)

    @field_validator("image_url", "github_url", "live_url")
    @classmethod
    def _urls(cls, v: str) -> str:
        return _safe_url(v) if v else v

    @field_validator("tech")
    @classmethod
    def _tech(cls, v: list[str]) -> list[str]:
        return _clean_list(v or [], 15)


class ProjectCreate(ProjectBase):
    pass


class ProjectUpdate(BaseModel):
    title: str | None = Field(None, min_length=2, max_length=140)
    slug: str | None = Field(None, max_length=160)
    summary: str | None = Field(None, max_length=320)
    description: str | None = Field(None, max_length=8000)
    tech: list[str] | None = None
    image_url: str | None = Field(None, max_length=500)
    github_url: str | None = Field(None, max_length=300)
    live_url: str | None = Field(None, max_length=300)
    year: str | None = Field(None, max_length=20)
    featured: bool | None = None
    is_visible: bool | None = None
    sort_order: int | None = None

    @field_validator("image_url", "github_url", "live_url")
    @classmethod
    def _urls(cls, v: str | None) -> str | None:
        return _safe_url(v) if (v is not None and v) else v

    @field_validator("tech")
    @classmethod
    def _tech(cls, v: list[str] | None):
        return _clean_list(v or [], 15) if v is not None else v


class ProjectOut(ORMModel):
    id: int
    title: str
    slug: str
    summary: str
    description: str
    tech: list[str]
    image_url: str
    github_url: str
    live_url: str
    year: str
    featured: bool
    is_visible: bool
    sort_order: int


# ---------------------------------------------------------------- experience
class ExperienceBase(BaseModel):
    role: Annotated[str, Field(min_length=2, max_length=140)]
    company: Annotated[str, Field(min_length=1, max_length=140)]
    location: Annotated[str, Field(max_length=120)] = ""
    employment_type: Annotated[str, Field(max_length=60)] = "Internship"
    start_date: Annotated[str, Field(max_length=30)] = ""
    end_date: Annotated[str, Field(max_length=30)] = ""
    is_current: bool = False
    summary: Annotated[str, Field(max_length=2000)] = ""
    highlights: list[str] = []
    sort_order: int = 0
    is_visible: bool = True


class ExperienceCreate(ExperienceBase):
    pass


class ExperienceUpdate(BaseModel):
    role: str | None = Field(None, min_length=2, max_length=140)
    company: str | None = Field(None, min_length=1, max_length=140)
    location: str | None = Field(None, max_length=120)
    employment_type: str | None = Field(None, max_length=60)
    start_date: str | None = Field(None, max_length=30)
    end_date: str | None = Field(None, max_length=30)
    is_current: bool | None = None
    summary: str | None = Field(None, max_length=2000)
    highlights: list[str] | None = None
    sort_order: int | None = None
    is_visible: bool | None = None


class ExperienceOut(ExperienceBase, ORMModel):
    id: int


# ---------------------------------------------------------------- education
class EducationBase(BaseModel):
    institution: Annotated[str, Field(min_length=2, max_length=180)]
    degree: Annotated[str, Field(max_length=180)] = ""
    field: Annotated[str, Field(max_length=160)] = ""
    start_year: Annotated[str, Field(max_length=20)] = ""
    end_year: Annotated[str, Field(max_length=20)] = ""
    grade: Annotated[str, Field(max_length=60)] = ""
    details: Annotated[str, Field(max_length=2000)] = ""
    sort_order: int = 0
    is_visible: bool = True


class EducationCreate(EducationBase):
    pass


class EducationUpdate(BaseModel):
    institution: str | None = Field(None, min_length=2, max_length=180)
    degree: str | None = Field(None, max_length=180)
    field: str | None = Field(None, max_length=160)
    start_year: str | None = Field(None, max_length=20)
    end_year: str | None = Field(None, max_length=20)
    grade: str | None = Field(None, max_length=60)
    details: str | None = Field(None, max_length=2000)
    sort_order: int | None = None
    is_visible: bool | None = None


class EducationOut(EducationBase, ORMModel):
    id: int


# ---------------------------------------------------------------- certifications
class CertificationBase(BaseModel):
    title: Annotated[str, Field(min_length=2, max_length=180)]
    issuer: Annotated[str, Field(max_length=160)] = ""
    issue_date: Annotated[str, Field(max_length=40)] = ""
    credential_id: Annotated[str, Field(max_length=120)] = ""
    credential_url: Annotated[str, Field(max_length=400)] = ""
    sort_order: int = 0
    is_visible: bool = True

    @field_validator("credential_url")
    @classmethod
    def _url(cls, v: str) -> str:
        return _safe_url(v) if v else v


class CertificationCreate(CertificationBase):
    pass


class CertificationUpdate(BaseModel):
    title: str | None = Field(None, min_length=2, max_length=180)
    issuer: str | None = Field(None, max_length=160)
    issue_date: str | None = Field(None, max_length=40)
    credential_id: str | None = Field(None, max_length=120)
    credential_url: str | None = Field(None, max_length=400)
    sort_order: int | None = None
    is_visible: bool | None = None

    @field_validator("credential_url")
    @classmethod
    def _url(cls, v: str | None) -> str | None:
        return _safe_url(v) if (v is not None and v) else v


class CertificationOut(CertificationBase, ORMModel):
    id: int


# ---------------------------------------------------------------- contact
class ContactCreate(BaseModel):
    name: Annotated[str, Field(min_length=2, max_length=80)]
    email: EmailStr
    subject: Annotated[str, Field(min_length=3, max_length=160)]
    message: Annotated[str, Field(min_length=10, max_length=4000)]
    website: str = ""  # honeypot: humans never fill this

    @field_validator("name", "subject")
    @classmethod
    def _short_text(cls, v: str) -> str:
        return _clean_text(v)

    @field_validator("message")
    @classmethod
    def _long_text(cls, v: str) -> str:
        return _clean_multiline(v)


class ContactMessageOut(ORMModel):
    id: int
    name: str
    email: str
    subject: str
    message: str
    is_read: bool
    email_status: str
    created_at: datetime


class ContactMessageUpdate(BaseModel):
    is_read: bool


class MessageResponse(BaseModel):
    ok: bool = True
    detail: str


# ---------------------------------------------------------------- auth
class LoginIn(BaseModel):
    username: Annotated[str, Field(min_length=1, max_length=80)]
    password: Annotated[str, Field(min_length=1, max_length=200)]


class AdminOut(ORMModel):
    id: int
    username: str
    last_login_at: datetime | None


class PasswordChangeIn(BaseModel):
    current_password: Annotated[str, Field(min_length=1, max_length=200)]
    new_password: Annotated[str, Field(min_length=10, max_length=200)]

    @field_validator("new_password")
    @classmethod
    def _strength(cls, v: str) -> str:
        if not re.search(r"[A-Za-z]", v) or not re.search(r"\d", v):
            raise ValueError("Password must include at least one letter and one number")
        return v


class ReorderIn(BaseModel):
    ids: list[int] = Field(min_length=1, max_length=500)


# ---------------------------------------------------------------- aggregated
class PortfolioOut(BaseModel):
    profile: ProfileOut
    skills: list[SkillOut]
    projects: list[ProjectOut]
    experience: list[ExperienceOut]
    education: list[EducationOut]
    certifications: list[CertificationOut]
