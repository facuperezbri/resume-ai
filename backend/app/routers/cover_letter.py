import logging
import re
import traceback

from fastapi import APIRouter, HTTPException
from fastapi.responses import Response

from app.models.requests import (
    CoverLetterPdfRequest,
    CoverLetterRequest,
    CoverLetterResponse,
)
from app.services.openai_client import generate_cover_letter
from app.services.pdf_generator import generate_cover_letter_pdf

logger = logging.getLogger(__name__)
router = APIRouter()

HEX_COLOR_RE = re.compile(r"^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$")


@router.post("/cover-letter", response_model=CoverLetterResponse)
async def cover_letter(body: CoverLetterRequest):
    try:
        text = await generate_cover_letter(
            sections=body.sections,
            job_description=body.job_description,
            user_prompt=body.user_prompt,
            language=body.language,
        )
        return CoverLetterResponse(success=True, text=text)
    except Exception as e:
        return CoverLetterResponse(success=False, error=str(e))


@router.post("/cover-letter/pdf")
async def cover_letter_pdf(body: CoverLetterPdfRequest):
    accent = body.accent_color
    if accent is not None and accent.strip() and not HEX_COLOR_RE.match(accent.strip()):
        raise HTTPException(
            status_code=400,
            detail=f"Invalid accent color: {accent!r}. Expected hex like #2563eb.",
        )

    try:
        pdf_bytes = generate_cover_letter_pdf(
            text=body.text,
            contact=body.contact,
            accent_color=accent,
            language=body.language,
        )
        return Response(
            content=pdf_bytes,
            media_type="application/pdf",
            headers={"Content-Disposition": "attachment; filename=cover_letter.pdf"},
        )
    except Exception as e:
        logger.error("Cover letter PDF failed:\n%s", traceback.format_exc())
        raise HTTPException(status_code=500, detail=f"{type(e).__name__}: {e}")
