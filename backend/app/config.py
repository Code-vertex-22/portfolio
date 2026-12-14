"""Application settings loaded from environment variables / backend/.env."""

from __future__ import annotations

import os
import secrets
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent          # backend/
ROOT_DIR = BASE_DIR.parent                                 # project root
DATA_DIR = BASE_DIR / "data"


def _load_env_file(path: Path) -> None:
    """Tiny .env loader so the app has zero extra runtime dependencies."""
    if not path.exists():
        return
    for raw in path.read_text(encoding="utf-8").splitlines():
        line = raw.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, value = line.split("=", 1)
        value = value.strip()
        if len(value) >= 2 and value[0] == value[-1] and value[0] in {'"', "'"}:
            value = value[1:-1]
        os.environ.setdefault(key.strip(), value)


_load_env_file(BASE_DIR / ".env")


def _persistent_secret() -> str:
    """Generate a secret once and keep it on disk so sessions survive restarts."""
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    secret_file = DATA_DIR / ".secret_key"
    if secret_file.exists():
        value = secret_file.read_text(encoding="utf-8").strip()
        if value:
            return value
    value = secrets.token_urlsafe(48)
    secret_file.write_text(value, encoding="utf-8")
    return value


def _env_bool(name: str, default: bool = False) -> bool:
    raw = os.getenv(name)
    if raw is None:
        return default
    return raw.strip().lower() in {"1", "true", "yes", "on"}


def _env_list(name: str, default: list[str]) -> list[str]:
    raw = os.getenv(name)
    if not raw:
        return default
    return [item.strip() for item in raw.split(",") if item.strip()]


class Settings:
    def __init__(self) -> None:
        self.app_name: str = os.getenv("APP_NAME", "Ateeb Asif — Portfolio")
        self.env: str = os.getenv("ENV", "development")
        self.is_production: bool = self.env.lower() == "production"

        self.secret_key: str = os.getenv("SECRET_KEY") or _persistent_secret()
        self.jwt_algorithm = "HS256"
        self.session_hours: int = int(os.getenv("SESSION_HOURS", "12"))
        self.cookie_name: str = os.getenv("SESSION_COOKIE", "portfolio_session")
        self.cookie_secure: bool = _env_bool("COOKIE_SECURE", self.is_production)

        self.database_url: str = os.getenv(
            "DATABASE_URL", f"sqlite:///{(DATA_DIR / 'portfolio.db').as_posix()}"
        )

        self.cors_origins: list[str] = _env_list(
            "CORS_ORIGINS",
            ["http://localhost:5173", "http://127.0.0.1:5173", "http://localhost:4173"],
        )

        self.admin_username: str = os.getenv("ADMIN_USERNAME", "admin")
        self.admin_password: str = os.getenv("ADMIN_PASSWORD", "")
        self.admin_email: str = os.getenv("ADMIN_EMAIL", "")

        self.smtp_host: str = os.getenv("SMTP_HOST", "")
        self.smtp_port: int = int(os.getenv("SMTP_PORT", "587"))
        self.smtp_user: str = os.getenv("SMTP_USER", "")
        self.smtp_password: str = os.getenv("SMTP_PASSWORD", "")
        self.smtp_from: str = os.getenv("SMTP_FROM", "")
        self.smtp_tls: bool = _env_bool("SMTP_TLS", True)

        self.media_dir: Path = Path(os.getenv("MEDIA_DIR", str(BASE_DIR / "media")))
        self.frontend_dist: Path = Path(
            os.getenv("FRONTEND_DIST", str(ROOT_DIR / "frontend" / "dist"))
        )

        self.max_upload_mb: int = int(os.getenv("MAX_UPLOAD_MB", "6"))
        self.trusted_proxy: bool = _env_bool("TRUSTED_PROXY", False)


settings = Settings()
