"""Test bootstrap: isolated temp database/media before the app is imported."""

from __future__ import annotations

import os
import tempfile
from pathlib import Path

import pytest

_TMP = Path(tempfile.mkdtemp(prefix="portfolio-tests-"))
os.environ["DATABASE_URL"] = f"sqlite:///{(_TMP / 'test.db').as_posix()}"
os.environ["SECRET_KEY"] = "test-only-secret-key-please-do-not-reuse"
os.environ["ENV"] = "test"
os.environ["ADMIN_USERNAME"] = "admin"
os.environ["ADMIN_PASSWORD"] = "TestAdmin123!"
os.environ["ADMIN_EMAIL"] = ""
os.environ["SMTP_HOST"] = ""
os.environ["MEDIA_DIR"] = str(_TMP / "media")
os.environ["FRONTEND_DIST"] = str(_TMP / "no-dist")
os.environ["CORS_ORIGINS"] = "http://localhost:5173"


@pytest.fixture(scope="session")
def client():
    from fastapi.testclient import TestClient

    from app.main import app

    with TestClient(app) as test_client:
        yield test_client
