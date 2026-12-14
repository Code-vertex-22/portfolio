"""Contact-form email delivery via SMTP, executed as a background task."""

from __future__ import annotations

import html
import logging
import smtplib
import ssl
from email.message import EmailMessage
from email.utils import formataddr

from .config import settings
from .database import SessionLocal
from .models import ContactMessage

logger = logging.getLogger("portfolio.mail")


def _send(message: ContactMessage) -> str:
    if not settings.smtp_host or not settings.admin_email:
        logger.info("SMTP not configured — message #%s kept in the dashboard inbox.", message.id)
        return "not_configured"

    from_addr = settings.smtp_from or settings.smtp_user or settings.admin_email
    body_html = (
        "<h2 style='font-family:system-ui,sans-serif'>New portfolio message</h2>"
        f"<p style='font-family:system-ui,sans-serif'><strong>From:</strong> "
        f"{html.escape(message.name)} &lt;{html.escape(message.email)}&gt;<br>"
        f"<strong>Subject:</strong> {html.escape(message.subject)}</p>"
        "<hr>"
        f"<p style='font-family:system-ui,sans-serif;white-space:pre-wrap'>"
        f"{html.escape(message.message)}</p>"
        "<hr>"
        "<p style='font-family:system-ui,sans-serif;color:#64748b;font-size:12px'>"
        "Reply directly to this email to answer the sender. "
        "This message is also stored in your portfolio dashboard inbox.</p>"
    )

    email = EmailMessage()
    email["Subject"] = f"[Portfolio] {message.subject}"[:180]
    email["From"] = formataddr((f"{settings.app_name}", from_addr))
    email["To"] = settings.admin_email
    email["Reply-To"] = formataddr((message.name, message.email))
    email.set_content(message.message)
    email.add_alternative(body_html, subtype="html")

    try:
        if settings.smtp_port == 465:
            context = ssl.create_default_context()
            with smtplib.SMTP_SSL(settings.smtp_host, settings.smtp_port, timeout=20, context=context) as smtp:
                if settings.smtp_user:
                    smtp.login(settings.smtp_user, settings.smtp_password)
                smtp.send_message(email)
        else:
            with smtplib.SMTP(settings.smtp_host, settings.smtp_port, timeout=20) as smtp:
                smtp.ehlo()
                if settings.smtp_tls:
                    smtp.starttls(context=ssl.create_default_context())
                    smtp.ehlo()
                if settings.smtp_user:
                    smtp.login(settings.smtp_user, settings.smtp_password)
                smtp.send_message(email)
        return "sent"
    except Exception as exc:  # network / auth failures must not crash the API
        logger.warning("SMTP delivery failed for message #%s: %s", message.id, exc)
        return "failed"


def deliver_contact_email(message_id: int) -> None:
    with SessionLocal() as db:
        message = db.get(ContactMessage, message_id)
        if message is None:
            return
        message.email_status = _send(message)
        db.commit()
