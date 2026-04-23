import json

from fastapi import APIRouter, File, Form, HTTPException, UploadFile
from pydantic import ValidationError

from app.models.cv_data import ExperienceEntry
from app.models.requests import (
    AnalyzeResponse,
    EnhanceExperienceRequest,
    EnhanceExperienceResponse,
    RescoreRequest,
    RescoreResponse,
)
from app.services.openai_client import analyze_cv, enhance_experience, rescore_cv

router = APIRouter()

MAX_FILE_SIZE = 10 * 1024 * 1024  # 10MB


def _parse_json_list(raw: str, field_name: str) -> list:
    if not raw.strip():
        return []
    try:
        value = json.loads(raw)
    except json.JSONDecodeError as e:
        raise ValueError(f"Invalid JSON in '{field_name}': {e}")
    if not isinstance(value, list):
        raise ValueError(f"'{field_name}' must be a JSON array")
    return value


@router.post("/analyze", response_model=AnalyzeResponse)
async def analyze(
    file: UploadFile = File(...),
    job_description: str = Form(""),
    user_prompt: str = Form(""),
    target_positions: str = Form(""),
    additional_experiences: str = Form(""),
    output_languages: str = Form(""),
):
    if not file.filename or not file.filename.lower().endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Only PDF files are accepted")

    content = await file.read()
    if len(content) > MAX_FILE_SIZE:
        raise HTTPException(status_code=400, detail="File size exceeds 10MB limit")

    try:
        target_positions_list = [
            str(p).strip()
            for p in _parse_json_list(target_positions, "target_positions")
            if str(p).strip()
        ]

        additional_exp_raw = _parse_json_list(additional_experiences, "additional_experiences")
        try:
            additional_experiences_list = [
                ExperienceEntry.model_validate(item) for item in additional_exp_raw
            ]
        except ValidationError as e:
            raise ValueError(f"Invalid additional_experiences: {e}")

        output_languages_list = [
            str(lang).strip().lower()
            for lang in _parse_json_list(output_languages, "output_languages")
            if str(lang).strip()
        ]
    except ValueError as e:
        return AnalyzeResponse(success=False, error=str(e))

    try:
        analysis = await analyze_cv(
            content,
            job_description=job_description or None,
            user_prompt=user_prompt or None,
            target_positions=target_positions_list or None,
            additional_experiences=additional_experiences_list or None,
            output_languages=output_languages_list or None,
        )
        return AnalyzeResponse(success=True, data=analysis)
    except Exception as e:
        return AnalyzeResponse(success=False, error=str(e))


@router.post("/rescore", response_model=RescoreResponse)
async def rescore(body: RescoreRequest):
    try:
        score = await rescore_cv(
            body.sections,
            body.job_description,
            body.user_prompt,
        )
        return RescoreResponse(success=True, data=score)
    except Exception as e:
        return RescoreResponse(success=False, error=str(e))


@router.post("/enhance-experience", response_model=EnhanceExperienceResponse)
async def enhance_experience_endpoint(body: EnhanceExperienceRequest):
    try:
        enhanced = await enhance_experience(
            entry=body.entry,
            job_description=body.job_description,
            user_prompt=body.user_prompt,
            target_positions=body.target_positions,
            language=body.language,
        )
        return EnhanceExperienceResponse(success=True, data=enhanced)
    except Exception as e:
        return EnhanceExperienceResponse(success=False, error=str(e))
