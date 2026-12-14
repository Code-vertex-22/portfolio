"""Admin authentication: login, logout, session check, password change."""

from __future__ import annotations

from datetime import timedelta

from fastapi import APIRouter, Depends, HTTPException, Request, Response, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from ..config import settings
from ..database import get_db
from ..deps import get_current_admin
from ..models import AdminUser
from ..schemas import AdminOut, LoginIn, MessageResponse, PasswordChangeIn
from ..security import (
    as_aware,
    client_ip,
    create_access_token,
    hash_password,
    limiter,
    utcnow,
    verify_password,
)

router = APIRouter(prefix="/api/auth", tags=["auth"])

DUMMY_HASH = hash_password("dummy-password-for-timing")
MAX_FAILED_ATTEMPTS = 5
LOCK_MINUTES = 15


def _set_session(response: Response, username: str) -> None:
    token = create_access_token(username)
    response.set_cookie(
        key=settings.cookie_name,
        value=token,
        max_age=settings.session_hours * 3600,
        httponly=True,
        samesite="lax",
        secure=settings.cookie_secure,
        path="/",
    )


@router.post("/login", response_model=AdminOut)
def login(payload: LoginIn, request: Request, response: Response, db: Session = Depends(get_db)):
    ip = client_ip(request)
    allowed, retry_after = limiter.check(f"login:{ip}", 10, 15 * 60)
    if not allowed:
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail="Too many login attempts. Please wait a few minutes.",
            headers={"Retry-After": str(retry_after)},
        )

    admin = db.scalar(select(AdminUser).where(AdminUser.username == payload.username.strip()))
    if admin is None:
        verify_password(payload.password, DUMMY_HASH)
        raise HTTPException(status_code=401, detail="Invalid username or password.")

    locked_until = as_aware(admin.locked_until)
    if locked_until and locked_until > utcnow():
        minutes = max(1, int((locked_until - utcnow()).total_seconds() // 60) + 1)
        raise HTTPException(
            status_code=423,
            detail=f"Account temporarily locked. Try again in about {minutes} minute(s).",
        )

    if not verify_password(payload.password, admin.password_hash):
        admin.failed_attempts += 1
        if admin.failed_attempts >= MAX_FAILED_ATTEMPTS:
            admin.locked_until = utcnow() + timedelta(minutes=LOCK_MINUTES)
            admin.failed_attempts = 0
        db.commit()
        raise HTTPException(status_code=401, detail="Invalid username or password.")

    admin.failed_attempts = 0
    admin.locked_until = None
    admin.last_login_at = utcnow()
    db.commit()
    db.refresh(admin)

    _set_session(response, admin.username)
    return admin


@router.post("/logout", response_model=MessageResponse)
def logout(response: Response):
    response.delete_cookie(settings.cookie_name, path="/")
    return MessageResponse(detail="Signed out.")


@router.get("/me", response_model=AdminOut)
def me(admin: AdminUser = Depends(get_current_admin)):
    return admin


@router.post("/password", response_model=MessageResponse)
def change_password(
    payload: PasswordChangeIn,
    admin: AdminUser = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    if not verify_password(payload.current_password, admin.password_hash):
        raise HTTPException(status_code=400, detail="Current password is incorrect.")
    if payload.current_password == payload.new_password:
        raise HTTPException(status_code=400, detail="New password must be different.")
    admin.password_hash = hash_password(payload.new_password)
    db.commit()
    return MessageResponse(detail="Password updated successfully.")
