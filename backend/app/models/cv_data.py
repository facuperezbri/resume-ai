from pydantic import BaseModel


class ContactInfo(BaseModel):
    full_name: str
    email: str | None = None
    phone: str | None = None
    location: str | None = None
    linkedin: str | None = None
    website: str | None = None
    github: str | None = None


class ExperienceEntry(BaseModel):
    job_title: str
    company: str
    location: str | None = None
    start_date: str
    end_date: str | None = None  # None = "Present"
    bullets: list[str]


class EducationEntry(BaseModel):
    degree: str
    institution: str
    location: str | None = None
    start_date: str | None = None
    end_date: str | None = None
    gpa: str | None = None
    details: list[str] = []


class CertificationEntry(BaseModel):
    name: str
    issuer: str | None = None
    date: str | None = None


class CVSections(BaseModel):
    contact: ContactInfo
    summary: str
    skills: list[str]
    experience: list[ExperienceEntry]
    education: list[EducationEntry]
    certifications: list[CertificationEntry] = []
    languages: list[str] = []
    additional: str | None = None


class SectionFeedback(BaseModel):
    section_name: str
    score: int  # 0-100
    feedback: str
    suggestions: list[str]


class KeywordAnalysis(BaseModel):
    found_keywords: list[str]
    missing_keywords: list[str]
    keyword_density_score: int


class ATSAnalysis(BaseModel):
    score: int
    issues: list[str]
    passed_checks: list[str]


class CVScore(BaseModel):
    overall: int
    section_scores: list[SectionFeedback]
    ats: ATSAnalysis
    keywords: KeywordAnalysis
    top_suggestions: list[str]


class CVAnalysis(BaseModel):
    language: str  # primary output language ("en", "es", "pt", etc.)
    original: CVSections
    optimized: CVSections
    optimized_translations: dict[str, CVSections] = {}
    score: CVScore
