"""Contact form: validation, spam protection, DB persistence and email notification."""

from __future__ import annotations

from fastapi import APIRouter, BackgroundTasks, Depends, HTTPException, Request, status
from sqlalchemy.orm import Session

from ..config import settings
from ..database import get_db
from ..emailer import deliver_contact_email
from ..models import ContactMessage, Profile
from ..schemas import ContactCreate, MessageResponse
from ..security import client_ip, limiter

router = APIRouter(prefix="/api", tags=["contact"])

WINDOW_SECONDS = 15 * 60
MAX_PER_WINDOW = 5


@router.post("/contact", response_model=MessageResponse, status_code=status.HTTP_201_CREATED)
def submit_contact(
    payload: ContactCreate,
    request: Request,
    background: BackgroundTasks,
    db: Session = Depends(get_db),
) -> MessageResponse:
    profile = db.get(Profile, 1)
    if profile is not None and not profile.show_contact_form:
        raise HTTPException(status_code=403, detail="The contact form is currently disabled.")

    ip = client_ip(request)
    allowed, retry_after = limiter.check(f"contact:{ip}", MAX_PER_WINDOW, WINDOW_SECONDS)
    if not allowed:
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail="Too many messages. Please try again later.",
            headers={"Retry-After": str(retry_after)},
        )

    # Honeypot: bots fill hidden fields. Pretend success, store nothing.
    if payload.website.strip():
        return MessageResponse(detail="Thanks for reaching out — your message has been sent.")

    message = ContactMessage(
        name=payload.name,
        email=str(payload.email),
        subject=payload.subject,
        message=payload.message,
        ip_address=ip,
        user_agent=request.headers.get("user-agent", "")[:300],
        email_status="queued",
    )
    db.add(message)
    db.commit()
    db.refresh(message)

    background.add_task(deliver_contact_email, message.id)

    return MessageResponse(
        detail="Thanks for reaching out — your message has been sent. I'll get back to you soon."
    )


def mail_configured() -> bool:
    return bool(settings.smtp_host and settings.admin_email)
