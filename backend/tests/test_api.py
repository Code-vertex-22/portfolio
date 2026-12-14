from __future__ import annotations

import pytest
from pypdf import PdfReader
from io import BytesIO


def test_health(client):
    assert client.get("/api/health").json() == {"status": "ok"}


def test_public_identity(client):
    response = client.get("/api/portfolio")
    assert response.status_code == 200
    profile = response.json()["profile"]
    assert profile["full_name"] == "Ateeb Asif"
    assert profile["role"] == "Frontend Developer"
    for claim in ("React", "FastAPI", "Python", "Flask", "back end", "backend"):
        assert claim not in str(profile)


def test_confirmed_skills(client):
    skills = client.get("/api/portfolio").json()["skills"]
    assert {skill["name"]: skill["progress"] for skill in skills} == {
        "HTML": 95, "CSS": 93, "JavaScript": 68, "Tailwind CSS": 72,
        "AI Intelligence": 0, "UI/UX Design": 0, "Frontend Development": 0,
    }
    assert all(skill["level"] == "" for skill in skills)


def test_no_invented_projects_or_qualifications(client):
    data = client.get("/api/portfolio").json()
    for section in ("projects", "experience", "education", "certifications"):
        assert data[section] == []


def test_resume_pdf(client):
    response = client.get("/api/resume.pdf")
    assert response.status_code == 200
    assert response.headers["content-type"] == "application/pdf"
    assert "attachment" in response.headers["content-disposition"]
    assert response.content.startswith(b"%PDF")
    assert len(response.content) > 1500
    document = PdfReader(BytesIO(response.content))
    assert len(document.pages) == 1
    text = " ".join(document.pages[0].extract_text().split())
    for expected in (
        "Ateeb Asif", "Frontend Developer", "ateebasif986@gmail.com", "03246604548",
        "HTML", "95%", "CSS", "93%", "JavaScript", "68%", "Tailwind CSS", "72%",
        "Additional focus: AI Intelligence / UI/UX Design / Frontend Development",
        "PROFILE", "TECHNICAL SKILLS", "CAREER OBJECTIVE",
    ):
        assert expected in text
    for claim in ("React", "FastAPI", "Python", "Flask", "backend", "back end", "Generated from"):
        assert claim not in text
    links = [
        annotation.get_object().get("/A", {}).get("/URI", "")
        for annotation in document.pages[0].get("/Annots", [])
    ]
    assert "mailto:ateebasif986@gmail.com" in links
    assert "tel:+923246604548" in links


@pytest.mark.parametrize("path", ["/api/auth/login", "/api/auth/me", "/api/auth/logout", "/api/admin/stats", "/api/admin/profile"])
def test_sign_in_and_admin_are_unavailable(client, path):
    assert client.get(path).status_code == 404
    assert client.post(path, json={"username": "admin", "password": "TestAdmin123!"}).status_code == 404


def test_contact_details_and_external_form_delivery(client):
    profile = client.get("/api/portfolio").json()["profile"]
    assert profile["email"] == "ateebasif986@gmail.com"
    assert profile["phone"] == "03246604548"
    assert profile["show_contact_form"] is True
    assert client.post("/api/contact", json={}).status_code == 404


def test_security_headers(client):
    response = client.get("/api/health")
    assert response.headers["x-content-type-options"] == "nosniff"
    assert response.headers["x-frame-options"] == "DENY"
    assert "content-security-policy" in response.headers


def test_unknown_api_route_not_swallowed_by_spa(client):
    assert client.get("/api/does-not-exist").status_code == 404
