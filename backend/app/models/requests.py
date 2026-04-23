from pydantic import BaseModel

from app.models.cv_data import CVAnalysis, ContactInfo, CVScore, CVSections, ExperienceEntry


class AnalyzeResponse(BaseModel):
    success: bool
    data: CVAnalysis | None = None
    error: str | None = None


class GenerateRequest(BaseModel):
    sections: CVSections
    template: str = "modern"
    accent_color: str | None = None
    language: str = "en"


class RescoreRequest(BaseModel):
    sections: CVSections
    job_description: str | None = None
    user_prompt: str | None = None


class RescoreResponse(BaseModel):
    success: bool
    data: CVScore | None = None
    error: str | None = None


class TemplateInfo(BaseModel):
    id: str
    name: str
    description: str
    preview_url: str | None = None


class EnhanceExperienceRequest(BaseModel):
    entry: ExperienceEntry
    job_description: str | None = None
    user_prompt: str | None = None
    target_positions: list[str] | None = None
    language: str | None = None


class EnhanceExperienceResponse(BaseModel):
    success: bool
    data: ExperienceEntry | None = None
    error: str | None = None


class CoverLetterRequest(BaseModel):
    sections: CVSections
    job_description: str | None = None
    user_prompt: str | None = None
    language: str | None = None


class CoverLetterResponse(BaseModel):
    success: bool
    text: str | None = None
    error: str | None = None


class CoverLetterPdfRequest(BaseModel):
    text: str
    contact: ContactInfo
    accent_color: str | None = None
    language: str = "en"
