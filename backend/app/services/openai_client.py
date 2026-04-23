import asyncio
import base64
import json
import logging
import re

import openai
from openai import AsyncOpenAI
from pydantic import ValidationError

from app.config import settings
from app.models.cv_data import CVAnalysis, CVScore, CVSections, ExperienceEntry
from app.services.prompts import (
    SYSTEM_PROMPT,
    build_analysis_prompt,
    build_cover_letter_prompt,
    build_enhance_experience_prompt,
    build_rescore_prompt,
    build_translation_prompt,
)
from app.services.scoring import validate_and_fix_scores

logger = logging.getLogger(__name__)

MODEL = "gpt-4o"
MAX_RETRIES = 2
TIMEOUT_SECONDS = 120


def _strip_code_fences(text: str) -> str:
    text = text.strip()
    text = re.sub(r"^```(?:json)?\s*", "", text)
    text = re.sub(r"\s*```$", "", text)
    return text.strip()


async def _call_openai(
    client: AsyncOpenAI,
    messages: list[dict],
    temperature: float,
) -> str:
    last_error: Exception | None = None

    for attempt in range(MAX_RETRIES + 1):
        try:
            response = await asyncio.wait_for(
                client.chat.completions.create(
                    model=MODEL,
                    messages=messages,
                    temperature=temperature,
                    response_format={"type": "json_object"},
                ),
                timeout=TIMEOUT_SECONDS,
            )
            return response.choices[0].message.content or ""
        except asyncio.TimeoutError as e:
            last_error = e
            logger.warning("OpenAI timeout on attempt %d/%d", attempt + 1, MAX_RETRIES + 1)
        except (
            openai.RateLimitError,
            openai.APIConnectionError,
            openai.InternalServerError,
        ) as e:
            last_error = e
            logger.warning(
                "OpenAI transient error on attempt %d/%d: %s", attempt + 1, MAX_RETRIES + 1, e
            )

        if attempt < MAX_RETRIES:
            await asyncio.sleep(2 ** attempt)

    raise RuntimeError(f"OpenAI failed after {MAX_RETRIES + 1} attempts: {last_error}")


async def analyze_cv(
    pdf_bytes: bytes,
    job_description: str | None = None,
    user_prompt: str | None = None,
    target_positions: list[str] | None = None,
    additional_experiences: list[ExperienceEntry] | None = None,
    output_languages: list[str] | None = None,
) -> CVAnalysis:
    client = AsyncOpenAI(api_key=settings.openai_api_key)

    primary_language = output_languages[0] if output_languages else None
    prompt = build_analysis_prompt(
        job_description=job_description,
        user_prompt=user_prompt,
        target_positions=target_positions,
        additional_experiences=additional_experiences,
        primary_language=primary_language,
    )

    pdf_b64 = base64.b64encode(pdf_bytes).decode("ascii")
    messages = [
        {"role": "system", "content": SYSTEM_PROMPT},
        {
            "role": "user",
            "content": [
                {
                    "type": "file",
                    "file": {
                        "filename": "cv.pdf",
                        "file_data": f"data:application/pdf;base64,{pdf_b64}",
                    },
                },
                {"type": "text", "text": prompt},
            ],
        },
    ]

    raw = await _call_openai(client, messages, temperature=0.3)
    raw = _strip_code_fences(raw)

    try:
        data = json.loads(raw)
    except json.JSONDecodeError as e:
        logger.error("OpenAI returned invalid JSON: %s\nRaw: %.500s", e, raw)
        raise ValueError(f"AI returned malformed JSON. Please try again. ({e})")

    # Older cached prompts may not include this default field; ensure it exists.
    data.setdefault("optimized_translations", {})

    try:
        analysis = CVAnalysis.model_validate(data)
    except ValidationError as e:
        logger.error("CVAnalysis validation error: %s\nData keys: %s", e, list(data.keys()))
        raise ValueError("AI response did not match expected format. Please try again.")

    analysis = validate_and_fix_scores(analysis)

    # Translate optimized sections to every requested language that isn't the primary one.
    if output_languages:
        extra_langs = [lang for lang in output_languages if lang and lang != analysis.language]
        if extra_langs:
            translations: dict[str, CVSections] = {}
            for lang in extra_langs:
                try:
                    translations[lang] = await translate_sections(
                        analysis.optimized, analysis.language, lang
                    )
                except Exception as e:
                    logger.error("Translation to %s failed: %s", lang, e)
                    # Skip failed languages rather than aborting the whole analysis.
                    continue
            analysis.optimized_translations = translations

    return analysis


async def translate_sections(
    sections: CVSections,
    source_lang: str,
    target_lang: str,
) -> CVSections:
    client = AsyncOpenAI(api_key=settings.openai_api_key)
    prompt = build_translation_prompt(source_lang, target_lang)
    full_prompt = prompt + sections.model_dump_json(indent=2)

    messages = [
        {"role": "system", "content": SYSTEM_PROMPT},
        {"role": "user", "content": full_prompt},
    ]

    raw = await _call_openai(client, messages, temperature=0.2)
    raw = _strip_code_fences(raw)

    try:
        data = json.loads(raw)
    except json.JSONDecodeError as e:
        logger.error("Translation returned invalid JSON (%s → %s): %s", source_lang, target_lang, e)
        raise ValueError("Translation returned malformed JSON.")

    try:
        return CVSections.model_validate(data)
    except ValidationError as e:
        logger.error("Translation validation error (%s → %s): %s", source_lang, target_lang, e)
        raise ValueError("Translation response did not match expected format.")


async def rescore_cv(
    sections: CVSections,
    job_description: str | None = None,
    user_prompt: str | None = None,
) -> CVScore:
    client = AsyncOpenAI(api_key=settings.openai_api_key)
    prompt = build_rescore_prompt(job_description, user_prompt)

    sections_json = sections.model_dump_json(indent=2)
    full_prompt = prompt + sections_json

    messages = [
        {"role": "system", "content": SYSTEM_PROMPT},
        {"role": "user", "content": full_prompt},
    ]

    raw = await _call_openai(client, messages, temperature=0.2)
    raw = _strip_code_fences(raw)

    try:
        data = json.loads(raw)
    except json.JSONDecodeError as e:
        logger.error("OpenAI rescore returned invalid JSON: %s", e)
        raise ValueError("AI returned malformed JSON during re-scoring. Please try again.")

    try:
        score = CVScore.model_validate(data)
    except ValidationError as e:
        logger.error("CVScore validation error: %s", e)
        raise ValueError("AI re-score response did not match expected format.")

    score = _clamp_score(score)
    return score


async def enhance_experience(
    entry: ExperienceEntry,
    job_description: str | None = None,
    user_prompt: str | None = None,
    target_positions: list[str] | None = None,
    language: str | None = None,
) -> ExperienceEntry:
    client = AsyncOpenAI(api_key=settings.openai_api_key)
    prompt = build_enhance_experience_prompt(
        entry=entry,
        job_description=job_description,
        user_prompt=user_prompt,
        target_positions=target_positions,
        language=language,
    )

    messages = [
        {"role": "system", "content": SYSTEM_PROMPT},
        {"role": "user", "content": prompt},
    ]

    raw = await _call_openai(client, messages, temperature=0.3)
    raw = _strip_code_fences(raw)

    try:
        data = json.loads(raw)
    except json.JSONDecodeError as e:
        logger.error("Enhance experience returned invalid JSON: %s", e)
        raise ValueError("AI returned malformed JSON. Please try again.")

    try:
        return ExperienceEntry.model_validate(data)
    except ValidationError as e:
        logger.error("ExperienceEntry validation error: %s", e)
        raise ValueError("AI response did not match expected format. Please try again.")


async def generate_cover_letter(
    sections: CVSections,
    job_description: str | None = None,
    user_prompt: str | None = None,
    language: str | None = None,
) -> str:
    client = AsyncOpenAI(api_key=settings.openai_api_key)
    prompt = build_cover_letter_prompt(
        sections=sections,
        job_description=job_description,
        user_prompt=user_prompt,
        language=language,
    )

    messages = [
        {"role": "system", "content": SYSTEM_PROMPT},
        {"role": "user", "content": prompt},
    ]

    raw = await _call_openai(client, messages, temperature=0.3)
    raw = _strip_code_fences(raw)

    try:
        data = json.loads(raw)
    except json.JSONDecodeError as e:
        logger.error("Cover letter returned invalid JSON: %s", e)
        raise ValueError("AI returned malformed JSON. Please try again.")

    text = data.get("text")
    if not isinstance(text, str) or not text.strip():
        raise ValueError("AI response did not include cover letter text.")

    return text.strip()


def _clamp_score(score: CVScore) -> CVScore:
    from app.services.scoring import _clamp

    score.overall = _clamp(score.overall)
    score.ats.score = _clamp(score.ats.score)
    score.keywords.keyword_density_score = _clamp(score.keywords.keyword_density_score)
    for fb in score.section_scores:
        fb.score = _clamp(fb.score)
    return score
