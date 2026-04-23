from pathlib import Path

from jinja2 import Environment, FileSystemLoader
from weasyprint import HTML

from app.models.cv_data import ContactInfo, CVSections

TEMPLATES_DIR = Path(__file__).parent.parent / "templates"
STATIC_DIR = Path(__file__).parent.parent / "static"

env = Environment(loader=FileSystemLoader(str(TEMPLATES_DIR)))


DEFAULT_ACCENTS = {
    "classic": "#1a365d",
    "modern": "#2563eb",
    "minimal": "#374151",
    "creative": "#7c3aed",
    "executive": "#0f172a",
}

SECTION_HEADERS: dict[str, dict[str, str]] = {
    "en": {
        "summary": "Professional Summary",
        "experience": "Experience",
        "education": "Education",
        "skills": "Skills",
        "certifications": "Certifications",
        "languages": "Languages",
        "additional": "Additional Information",
    },
    "es": {
        "summary": "Perfil Profesional",
        "experience": "Experiencia",
        "education": "Educación",
        "skills": "Habilidades",
        "certifications": "Certificaciones",
        "languages": "Idiomas",
        "additional": "Información Adicional",
    },
    "pt": {
        "summary": "Perfil Profissional",
        "experience": "Experiência",
        "education": "Educação",
        "skills": "Habilidades",
        "certifications": "Certificações",
        "languages": "Idiomas",
        "additional": "Informações Adicionais",
    },
    "fr": {
        "summary": "Profil Professionnel",
        "experience": "Expérience",
        "education": "Formation",
        "skills": "Compétences",
        "certifications": "Certifications",
        "languages": "Langues",
        "additional": "Informations Complémentaires",
    },
    "de": {
        "summary": "Berufsprofil",
        "experience": "Berufserfahrung",
        "education": "Ausbildung",
        "skills": "Fähigkeiten",
        "certifications": "Zertifizierungen",
        "languages": "Sprachen",
        "additional": "Weitere Informationen",
    },
}


COVER_LETTER_STRINGS: dict[str, dict[str, str]] = {
    "en": {"greeting": "Dear Hiring Manager,", "closing": "Sincerely,"},
    "es": {"greeting": "Estimado/a responsable de selección:", "closing": "Atentamente,"},
    "pt": {"greeting": "Prezado(a) responsável pela seleção,", "closing": "Atenciosamente,"},
    "fr": {"greeting": "Madame, Monsieur,", "closing": "Cordialement,"},
    "de": {"greeting": "Sehr geehrte Damen und Herren,", "closing": "Mit freundlichen Grüßen,"},
    "it": {"greeting": "Gentile Responsabile delle Assunzioni,", "closing": "Cordiali saluti,"},
}


def generate_cover_letter_pdf(
    text: str,
    contact: ContactInfo,
    accent_color: str | None = None,
    language: str = "en",
) -> bytes:
    accent = accent_color or "#2563eb"
    strings = COVER_LETTER_STRINGS.get(language, COVER_LETTER_STRINGS["en"])
    paragraphs = [p.strip() for p in text.split("\n\n") if p.strip()]

    template = env.get_template("cover_letter.html")
    html_content = template.render(
        contact=contact,
        paragraphs=paragraphs,
        accent_color=accent,
        greeting=strings["greeting"],
        closing=strings["closing"],
    )

    return HTML(string=html_content).write_pdf()


def generate_pdf(
    sections: CVSections,
    template_name: str,
    accent_color: str | None = None,
    language: str = "en",
) -> bytes:
    accent = accent_color or DEFAULT_ACCENTS.get(template_name, "#2563eb")
    headers = SECTION_HEADERS.get(language, SECTION_HEADERS["en"])
    template = env.get_template(f"{template_name}.html")

    html_content = template.render(
        cv=sections,
        accent_color=accent,
        fonts_dir=str(STATIC_DIR / "fonts"),
        headers=headers,
    )

    pdf = HTML(string=html_content).write_pdf()
    return pdf
