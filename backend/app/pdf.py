from __future__ import annotations

import re
from html import escape
from io import BytesIO

from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.units import mm
from reportlab.platypus import Flowable, HRFlowable, Paragraph, SimpleDocTemplate, Spacer, Table, TableStyle

NAVY = colors.HexColor("#101D32")
BLUE = colors.HexColor("#255BA1")
SKY = colors.HexColor("#BBD7FF")
SLATE = colors.HexColor("#344256")
MUTED = colors.HexColor("#65748A")
LINE = colors.HexColor("#DEE5EF")
PALE = colors.HexColor("#F3F6FA")


def _text(value: str | None) -> str:
    value = str(value or "")
    value = value.replace("\u2019", "'").replace("\u2018", "'")
    value = value.replace("\u201c", '"').replace("\u201d", '"')
    value = value.replace("\u2013", "-").replace("\u2014", "-").replace("\u00b7", "|")
    value = value.encode("cp1252", "replace").decode("cp1252")
    return escape(value)


def _display_url(url: str) -> str:
    return re.sub(r"^https?://(www\.)?", "", url).rstrip("/")


class _Heading(Flowable):
    def __init__(self, label: str, width: float) -> None:
        super().__init__()
        self.label = label.upper()
        self.width = width
        self.height = 39
        self.keepWithNext = True

    def draw(self) -> None:
        self.canv.saveState()
        self.canv.setFillColor(BLUE)
        self.canv.setFont("Helvetica-Bold", 10.5)
        self.canv.drawString(0, 12, self.label)
        label_width = self.canv.stringWidth(self.label, "Helvetica-Bold", 10.5)
        self.canv.setStrokeColor(LINE)
        self.canv.setLineWidth(0.7)
        self.canv.line(label_width + 14, 15, self.width, 15)
        self.canv.restoreState()


def _styles() -> dict[str, ParagraphStyle]:
    return {
        "name": ParagraphStyle("name", fontName="Helvetica-Bold", fontSize=34, leading=40, textColor=colors.white, spaceAfter=5),
        "role": ParagraphStyle("role", fontName="Helvetica", fontSize=14, leading=20, textColor=SKY),
        "contact": ParagraphStyle("contact", fontName="Helvetica", fontSize=10, leading=15, textColor=SLATE),
        "body": ParagraphStyle("body", fontName="Helvetica", fontSize=10.4, leading=15.5, textColor=SLATE, spaceAfter=4),
        "approach": ParagraphStyle("approach", fontName="Helvetica", fontSize=10.2, leading=15, textColor=SLATE, spaceAfter=8),
        "skill": ParagraphStyle("skill", fontName="Helvetica-Bold", fontSize=10.5, leading=15, textColor=NAVY),
        "score": ParagraphStyle("score", fontName="Helvetica-Bold", fontSize=10.5, leading=15, textColor=BLUE, alignment=2),
        "item": ParagraphStyle("item", fontName="Helvetica-Bold", fontSize=11, leading=15, textColor=NAVY, spaceBefore=7, keepWithNext=True),
        "meta": ParagraphStyle("meta", fontName="Helvetica", fontSize=8.7, leading=12, textColor=MUTED, spaceAfter=5),
        "bullet": ParagraphStyle("bullet", fontName="Helvetica", fontSize=10.2, leading=15, textColor=SLATE, leftIndent=11, firstLineIndent=-9, spaceAfter=3),
    }


def _link(url: str) -> str:
    return f'<link href="{escape(url, quote=True)}" color="#255BA1">{_text(_display_url(url))}</link>'


def build_resume(
    profile,
    skills: list,
    projects: list,
    experience: list,
    education: list,
    certifications: list,
) -> bytes:
    buffer = BytesIO()
    doc = SimpleDocTemplate(
        buffer,
        pagesize=A4,
        leftMargin=19 * mm,
        rightMargin=19 * mm,
        topMargin=16 * mm,
        bottomMargin=17 * mm,
        title=f"{profile.full_name} - Resume",
        author=profile.full_name,
        subject=profile.role,
    )
    width = doc.width - 12
    story_width = width + 12
    st = _styles()
    story: list = []

    def draw_page(canvas, document) -> None:
        canvas.saveState()
        page_width, page_height = A4
        if document.page == 1:
            canvas.setFillColor(NAVY)
            canvas.rect(0, page_height - 128, page_width, 128, fill=1, stroke=0)
            canvas.setFillColor(BLUE)
            canvas.rect(0, page_height - 131, page_width, 3, fill=1, stroke=0)
        else:
            canvas.setFillColor(MUTED)
            canvas.setFont("Helvetica", 8)
            canvas.drawRightString(page_width - doc.rightMargin, page_height - 28, f"{profile.full_name} / {profile.role}")
        canvas.restoreState()

    story.append(Paragraph(_text(profile.full_name), st["name"]))
    story.append(Paragraph(_text(profile.role), st["role"]))
    story.append(Spacer(1, 28))

    contacts = []
    contact_widths = []
    if profile.email:
        contacts.append(Paragraph(
            '<font size="7.5" color="#65748A"><b>EMAIL</b></font><br/>'
            f'<link href="mailto:{escape(profile.email, quote=True)}" color="#344256">{_text(profile.email)}</link>',
            st["contact"],
        ))
        contact_widths.append(width * 0.48)
    if profile.phone:
        phone = re.sub(r"\D", "", profile.phone)
        if phone.startswith("0") and profile.location == "Pakistan":
            phone = "92" + phone[1:]
        contacts.append(Paragraph(
            '<font size="7.5" color="#65748A"><b>PHONE</b></font><br/>'
            f'<link href="tel:+{phone}" color="#344256">{_text(profile.phone)}</link>',
            st["contact"],
        ))
        contact_widths.append(width * 0.29)
    if profile.location:
        contacts.append(Paragraph(
            '<font size="7.5" color="#65748A"><b>LOCATION</b></font><br/>' + _text(profile.location),
            st["contact"],
        ))
        contact_widths.append(width * 0.23)
    if contacts:
        scale = width / sum(contact_widths)
        contact_table = Table([contacts], colWidths=[value * scale for value in contact_widths], hAlign="LEFT")
        contact_table.setStyle(TableStyle([
            ("BACKGROUND", (0, 0), (-1, -1), PALE),
            ("VALIGN", (0, 0), (-1, -1), "TOP"),
            ("LEFTPADDING", (0, 0), (-1, -1), 12),
            ("RIGHTPADDING", (0, 0), (-1, -1), 10),
            ("TOPPADDING", (0, 0), (-1, -1), 10),
            ("BOTTOMPADDING", (0, 0), (-1, -1), 11),
        ]))
        story.append(contact_table)
    social_links = [url for url in (profile.github_url, profile.linkedin_url, profile.website_url) if url]
    if social_links:
        story.append(Spacer(1, 8))
        story.append(Paragraph(" &nbsp;|&nbsp; ".join(_link(url) for url in social_links), st["meta"]))

    summary = profile.hero_intro or profile.resume_summary
    if summary:
        story.append(_Heading("Profile", story_width))
        story.append(Paragraph(_text(summary), st["body"]))

    if skills:
        story.append(_Heading("Technical skills", story_width))
        ordered = sorted(skills, key=lambda skill: (skill.sort_order, skill.name))
        scored = [skill for skill in ordered if skill.progress > 0]
        unscored = [skill for skill in ordered if skill.progress <= 0]
        if scored:
            story.append(Paragraph("Self-assessed proficiency", st["meta"]))
            rows = [[Paragraph(_text(skill.name), st["skill"]), Paragraph(f"{skill.progress}%", st["score"])] for skill in scored]
            skill_table = Table(rows, colWidths=[width * 0.8, width * 0.2], hAlign="LEFT")
            skill_table.setStyle(TableStyle([
                ("LINEBELOW", (0, 0), (-1, -1), 0.5, LINE),
                ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
                ("LEFTPADDING", (0, 0), (-1, -1), 0),
                ("RIGHTPADDING", (0, 0), (-1, -1), 0),
                ("TOPPADDING", (0, 0), (-1, -1), 6.5),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 6.5),
            ]))
            story.append(skill_table)
        if unscored:
            story.append(Spacer(1, 11))
            story.append(Paragraph('<b>Additional focus:</b> ' + " &nbsp;/&nbsp; ".join(_text(skill.name) for skill in unscored), st["body"]))

    about = getattr(profile, "about_body", [])
    if about:
        story.append(_Heading("Approach & interests", story_width))
        for item in about:
            heading = f'<b>{_text(item["heading"])}.</b> ' if item.get("heading") else ""
            if item.get("text"):
                story.append(Paragraph(heading + _text(item["text"]), st["approach"]))

    if experience:
        story.append(_Heading("Experience", story_width))
        for exp in sorted(experience, key=lambda item: item.sort_order):
            story.append(Paragraph(f"{_text(exp.role)} - {_text(exp.company)}", st["item"]))
            meta = " | ".join(part for part in [
                f"{_text(exp.start_date)} - {_text('Present' if exp.is_current or not exp.end_date else exp.end_date)}",
                _text(exp.location) if exp.location else "",
                _text(exp.employment_type) if exp.employment_type else "",
            ] if part)
            story.append(Paragraph(meta, st["meta"]))
            if exp.summary:
                story.append(Paragraph(_text(exp.summary), st["body"]))
            for point in exp.highlights:
                story.append(Paragraph(f"• {_text(point)}", st["bullet"]))

    if projects:
        story.append(_Heading("Projects", story_width))
        for project in sorted(projects, key=lambda item: item.sort_order):
            story.append(Paragraph(_text(project.title), st["item"]))
            meta_parts = [_text(" · ".join(project.tech))] if project.tech else []
            meta_parts.extend(_link(url) for url in (project.live_url, project.github_url) if url)
            if meta_parts:
                story.append(Paragraph(" | ".join(meta_parts), st["meta"]))
            if project.summary:
                story.append(Paragraph(_text(project.summary), st["body"]))
            elif project.description:
                story.append(Paragraph(_text(project.description[:400]), st["body"]))

    if education:
        story.append(_Heading("Education", story_width))
        for edu in sorted(education, key=lambda item: item.sort_order):
            title = " - ".join(part for part in [edu.degree, edu.field] if part)
            story.append(Paragraph(_text(title or edu.institution), st["item"]))
            meta = " | ".join(part for part in [
                _text(edu.institution),
                f"{_text(edu.start_year)} - {_text(edu.end_year)}" if edu.start_year or edu.end_year else "",
                _text(edu.grade) if edu.grade else "",
            ] if part)
            story.append(Paragraph(meta, st["meta"]))
            if edu.details:
                story.append(Paragraph(_text(edu.details), st["body"]))

    if certifications:
        story.append(_Heading("Certifications", story_width))
        for cert in sorted(certifications, key=lambda item: item.sort_order):
            meta = " | ".join(part for part in [
                _text(cert.issuer) if cert.issuer else "",
                _text(cert.issue_date) if cert.issue_date else "",
                _link(cert.credential_url) if cert.credential_url else "",
            ] if part)
            story.append(Paragraph(f"• <b>{_text(cert.title)}</b>" + (f" - {meta}" if meta else ""), st["bullet"]))

    career_goals = getattr(profile, "career_goals", "")
    if career_goals:
        story.append(Spacer(1, 4))
        objective_table = Table([[Paragraph(_text(career_goals), st["body"])]], colWidths=[story_width], hAlign="LEFT")
        objective_table.setStyle(TableStyle([
            ("BACKGROUND", (0, 0), (-1, -1), PALE),
            ("LINEBEFORE", (0, 0), (0, -1), 3, BLUE),
            ("LEFTPADDING", (0, 0), (-1, -1), 14),
            ("RIGHTPADDING", (0, 0), (-1, -1), 14),
            ("TOPPADDING", (0, 0), (-1, -1), 12),
            ("BOTTOMPADDING", (0, 0), (-1, -1), 9),
        ]))
        story.append(_Heading("Career objective", story_width))
        story.append(objective_table)

    story.append(Spacer(1, 20))
    story.append(HRFlowable(width="100%", thickness=0.6, color=LINE))

    doc.build(story, onFirstPage=draw_page, onLaterPages=draw_page)
    return buffer.getvalue()


def resume_filename(full_name: str) -> str:
    slug = re.sub(r"[^a-zA-Z0-9]+", "-", full_name).strip("-")
    return f"{slug or 'Resume'}-Resume.pdf"
