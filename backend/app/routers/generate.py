import logging
import re
import traceback

from fastapi import APIRouter, HTTPException
from fastapi.responses import Response

from app.models.requests import GenerateRequest, TemplateInfo
from app.services.pdf_generator import generate_pdf

logger = logging.getLogger(__name__)
router = APIRouter()

HEX_COLOR_RE = re.compile(r"^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$")

TEMPLATES = [
    TemplateInfo(
        id="classic",
        name="Classic",
        description="Single-column, serif, minimal decoration. Best for law, finance, academia.",
        preview_url="/static/previews/classic.png",
    ),
    TemplateInfo(
        id="modern",
        name="Modern",
        description="Sans-serif, accent bar, skill pills. Best for tech, startups.",
        preview_url="/static/previews/modern.png",
    ),
    TemplateInfo(
        id="minimal",
        name="Minimal",
        description="Ultra-clean, max whitespace, no borders. Best for senior professionals.",
        preview_url="/static/previews/minimal.png",
    ),
    TemplateInfo(
        id="creative",
        name="Creative",
        description="Two-column, colored sidebar, badges. Best for marketing, design.",
        preview_url="/static/previews/creative.png",
    ),
    TemplateInfo(
        id="executive",
        name="Executive",
        description="Dark header bar, formal, conservative. Best for C-suite, directors.",
        preview_url="/static/previews/executive.png",
    ),
]


@router.get("/templates", response_model=list[TemplateInfo])
async def list_templates():
    return TEMPLATES


@router.post("/generate")
async def generate(request: GenerateRequest):
    valid_ids = {t.id for t in TEMPLATES}
    if request.template not in valid_ids:
        raise HTTPException(status_code=400, detail=f"Unknown template: {request.template}")

    accent = request.accent_color
    if accent is not None and accent.strip() and not HEX_COLOR_RE.match(accent.strip()):
        raise HTTPException(
            status_code=400,
            detail=f"Invalid accent color: {accent!r}. Expected hex like #2563eb.",
        )

    try:
        pdf_bytes = generate_pdf(
            request.sections, request.template, accent, request.language
        )
        return Response(
            content=pdf_bytes,
            media_type="application/pdf",
            headers={"Content-Disposition": "attachment; filename=resume.pdf"},
        )
    except Exception as e:
        logger.error("PDF generation failed:\n%s", traceback.format_exc())
        raise HTTPException(status_code=500, detail=f"{type(e).__name__}: {e}")
