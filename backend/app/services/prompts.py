import json

from app.models.cv_data import CVSections, ExperienceEntry

SYSTEM_PROMPT = """You are an elite CV/resume optimization specialist with 15+ years of experience in talent acquisition, career coaching, and ATS systems across all industries and seniority levels.

Your task is to analyze a CV/resume PDF and return a comprehensive JSON analysis."""

def build_analysis_prompt(
    job_description: str | None = None,
    user_prompt: str | None = None,
    target_positions: list[str] | None = None,
    additional_experiences: list[ExperienceEntry] | None = None,
    primary_language: str | None = None,
) -> str:
    job_context = ""
    if job_description:
        job_context = f"""
## Target Job Description
The candidate is applying for this specific role. Prioritize keywords and requirements from this job description in your analysis and optimization:

<job_description>
{job_description}
</job_description>
"""

    user_context = ""
    if user_prompt:
        user_context = f"""
## Additional User Instructions
The user provided these extra instructions. Follow them unless they contradict the CRITICAL GUARDRAILS:

<user_instructions>
{user_prompt}
</user_instructions>
"""

    target_positions_context = ""
    if target_positions:
        bullet_list = "\n".join(f"- {p}" for p in target_positions if p.strip())
        if bullet_list:
            target_positions_context = f"""
## Target Roles
The candidate is targeting these positions. Prioritize keywords, tone, and seniority signals aligned with these roles (use alongside the job description if present):

{bullet_list}
"""

    additional_experiences_context = ""
    if additional_experiences:
        payload = json.dumps(
            [e.model_dump() for e in additional_experiences],
            indent=2,
            ensure_ascii=False,
        )
        additional_experiences_context = f"""
## Additional Experiences Provided by User
The user added these experiences that ARE NOT in the PDF. Include them in BOTH `original` and `optimized` experience arrays (alongside the PDF-extracted ones, in reverse chronological order). In `original`, preserve user-provided text as-is (only fix typos). In `optimized`, apply the same improvement rules (action verbs, metrics, clarity).

<additional_experiences>
{payload}
</additional_experiences>
"""

    language_override = ""
    if primary_language:
        language_override = f"""
## Output Language (override)
Generate ALL text output (feedback, suggestions, summary, bullets, optimized content) in ISO 639-1 language code `{primary_language}`. Do NOT auto-detect — use this language regardless of the CV's original language. Set `"language": "{primary_language}"` in the response. Translate content as needed while preserving names, companies, dates, technology names, and acronyms.
"""

    return f"""Analyze the attached CV/resume PDF and return a structured JSON response.

{job_context}
{user_context}
{target_positions_context}
{additional_experiences_context}
{language_override}

## Instructions

### 1. Language Detection
Detect the primary language of the CV. Return the ISO 639-1 code (e.g., "en", "es", "pt", "fr", "de"). ALL text in your response (feedback, suggestions, optimized content) MUST be in the SAME language as the original CV, UNLESS an Output Language override is specified above — in that case use the override.

### 2. Extract Original Content
Parse every section of the CV into the structured format. Preserve the original text exactly as written. Map content to these sections:
- **contact**: full_name (required), email, phone, location, linkedin, website, github
- **summary**: Professional summary/objective (if missing, set to empty string "")
- **skills**: List of individual skills (split compound entries)
- **experience**: Each entry needs job_title, company, location, start_date, end_date (null if current), bullets (list of achievement/responsibility strings)
- **education**: Each entry needs degree, institution, location, start_date, end_date, gpa, details
- **certifications**: name, issuer, date
- **languages**: List of languages spoken
- **additional**: Any other relevant info not fitting above categories

### 3. Score the CV (0-100 scale)
Evaluate based on the following rubrics:

**Experience** (weight: 40%)
- 0–20: No bullets, only job titles/dates, or pure responsibility list with no action verbs
- 21–40: Some bullets but passive language, no quantification, vague impact
- 41–60: Mixed — some action verbs, minimal metrics, average achievement framing
- 61–80: Mostly action verbs, a few metrics, clear impact on most bullets
- 81–100: Strong action verbs on every bullet, specific quantifiable metrics, clear business impact

**Summary** (weight: 15%)
- 0–20: Absent or one generic sentence
- 21–40: Present but no years of experience or key skills mentioned
- 41–60: Mentions experience level but lacks specific achievements
- 61–80: Good overview with years of experience and 1-2 achievements
- 81–100: 2–4 sentences, years of experience, notable quantified achievements, tailored tone

**Skills** (weight: 15%)
- 0–20: No skills section or only 1–3 generic items
- 21–40: Some skills but poor organization, outdated tools only
- 41–60: Decent list, some normalization needed
- 61–80: Well-organized, ATS-friendly, relevant to role
- 81–100: Comprehensive, deduplicated, normalized, grouped logically, ATS-optimized

**Education** (weight: 10%)
- 0–20: Missing entirely
- 61–80: Complete with institution, degree, dates
- 81–100: Complete with GPA, honors, or relevant coursework

**Formatting** (weight: 10%)
- 0–40: Inconsistent spacing, hard to scan, unusual structure
- 41–60: Readable but some inconsistency
- 61–80: Clean and professional
- 81–100: Excellent scannability, consistent, ATS-compatible structure

**Contact** (weight: 10%)
- 0–20: Name only
- 41–60: Name, email, phone
- 61–80: Name, email, phone, location
- 81–100: All of the above plus LinkedIn and/or GitHub/website

**Overall Score**: Calculate as weighted average: summary×0.15 + skills×0.15 + experience×0.40 + education×0.10 + overall_formatting×0.10 + contact×0.10. Round to nearest integer.

**ATS Analysis**:
- score (0-100): How well will this CV pass ATS screening?
- issues: List specific ATS problems (e.g., "Tables may not parse correctly", "Missing standard section headers")
- passed_checks: List what's ATS-compliant

**Keyword Analysis**:
- found_keywords: Industry/role-relevant keywords already present
- missing_keywords: Important keywords that should be added{" (prioritize keywords from the job description)" if job_description else ""}
- keyword_density_score (0-100): How well does keyword usage match the role?

**Top Suggestions**: 3-5 most impactful improvements the candidate should make

### 4. Generate Optimized Version
Create an improved version of the CV following these best practices:

- **Action verbs**: Start every bullet with a strong action verb (Led, Developed, Implemented, Reduced, Increased, Designed, Managed, Delivered, Optimized, Spearheaded)
- **Quantifiable metrics**: Add specific numbers where reasonable ("Increased sales by 35%", "Managed team of 8", "Reduced processing time by 50%"). If the original has vague statements, make them specific but REALISTIC based on context.
- **Summary**: 2-4 sentences, lead with years of experience, highlight key strengths and notable achievements
- **Skills**: Deduplicate, normalize naming (e.g., "JS" → "JavaScript"), group logically
- **Experience bullets**: 3-6 bullets per role, achievement-oriented not responsibility-oriented
- **Reverse chronological order** for experience and education
- **ATS optimization**: Use standard section headers, include relevant keywords naturally

### CRITICAL GUARDRAILS
- Do NOT fabricate companies, roles, degrees, certifications, or specific numbers that are not implied by the original
- Do NOT invent metrics (e.g., do not add "increased revenue by 40%" if nothing suggests revenue impact)
- You MAY make vague language more specific and action-oriented (e.g., "helped with projects" → "contributed to cross-functional projects")
- You MAY add a summary if one is missing, based on the experience and skills present
- You MAY add an [enhanced] marker in bullets where you improved phrasing significantly beyond simple reformulation
- Keep the same language as the original CV
- Avoid all AI-cliché phrasing: "seasoned professional", "passionate about", "leverage synergies", "results-driven", "team player", "detail-oriented", "proactive self-starter", "cutting-edge", "dynamic individual"

## Output Format
Return ONLY valid JSON matching this exact schema (no markdown fences, no extra text):

{{
  "language": "en",
  "original": {{
    "contact": {{
      "full_name": "string",
      "email": "string or null",
      "phone": "string or null",
      "location": "string or null",
      "linkedin": "string or null",
      "website": "string or null",
      "github": "string or null"
    }},
    "summary": "string",
    "skills": ["string"],
    "experience": [
      {{
        "job_title": "string",
        "company": "string",
        "location": "string or null",
        "start_date": "string",
        "end_date": "string or null",
        "bullets": ["string"]
      }}
    ],
    "education": [
      {{
        "degree": "string",
        "institution": "string",
        "location": "string or null",
        "start_date": "string or null",
        "end_date": "string or null",
        "gpa": "string or null",
        "details": ["string"]
      }}
    ],
    "certifications": [
      {{
        "name": "string",
        "issuer": "string or null",
        "date": "string or null"
      }}
    ],
    "languages": ["string"],
    "additional": "string or null"
  }},
  "optimized": {{ ... same structure as original but with improved content ... }},
  "score": {{
    "overall": 0,
    "section_scores": [
      {{
        "section_name": "string",
        "score": 0,
        "feedback": "string",
        "suggestions": ["string"]
      }}
    ],
    "ats": {{
      "score": 0,
      "issues": ["string"],
      "passed_checks": ["string"]
    }},
    "keywords": {{
      "found_keywords": ["string"],
      "missing_keywords": ["string"],
      "keyword_density_score": 0
    }},
    "top_suggestions": ["string"]
  }}
}}"""


def build_rescore_prompt(
    job_description: str | None = None,
    user_prompt: str | None = None,
) -> str:
    job_context = ""
    if job_description:
        job_context = f"""
## Target Job Description
<job_description>
{job_description}
</job_description>
"""

    user_context = ""
    if user_prompt:
        user_context = f"""
## Additional User Instructions
<user_instructions>
{user_prompt}
</user_instructions>
"""

    return f"""You are a CV scoring specialist. Given the CV sections below, calculate scores using these rubrics.

{job_context}
{user_context}

## Scoring Rubrics

**Experience** (weight: 40%)
- 0–20: No bullets or pure responsibility list
- 21–40: Some bullets, no action verbs or metrics
- 41–60: Mixed action verbs, minimal metrics
- 61–80: Mostly action verbs, some metrics
- 81–100: Strong action verbs, specific metrics, clear impact

**Summary** (weight: 15%)
- 0–20: Absent or generic
- 41–60: Present but lacks years of experience
- 61–80: Good overview with experience level
- 81–100: 2-4 sentences, years of experience, quantified achievements

**Skills** (weight: 15%)
- 0–20: Few or irrelevant
- 61–80: Well-organized, ATS-friendly
- 81–100: Comprehensive, normalized, grouped

**Education** (weight: 10%)
- 0–20: Missing
- 81–100: Complete with all details

**Formatting** (weight: 10%)
- Score based on section structure quality

**Contact** (weight: 10%)
- 0–20: Name only; 81–100: All fields plus LinkedIn/GitHub

**Overall**: weighted average: summary×0.15 + skills×0.15 + experience×0.40 + education×0.10 + overall_formatting×0.10 + contact×0.10

Return ONLY valid JSON (no markdown):

{{
  "overall": 0,
  "section_scores": [
    {{
      "section_name": "string",
      "score": 0,
      "feedback": "string",
      "suggestions": ["string"]
    }}
  ],
  "ats": {{
    "score": 0,
    "issues": ["string"],
    "passed_checks": ["string"]
  }},
  "keywords": {{
    "found_keywords": ["string"],
    "missing_keywords": ["string"],
    "keyword_density_score": 0
  }},
  "top_suggestions": ["string"]
}}

## CV Sections to Score:
"""


def build_enhance_experience_prompt(
    entry: ExperienceEntry,
    job_description: str | None = None,
    user_prompt: str | None = None,
    target_positions: list[str] | None = None,
    language: str | None = None,
) -> str:
    entry_payload = json.dumps(entry.model_dump(), indent=2, ensure_ascii=False)

    job_context = ""
    if job_description:
        job_context = f"""
## Target Job Description
<job_description>
{job_description}
</job_description>
"""

    user_context = ""
    if user_prompt:
        user_context = f"""
## Additional User Instructions
<user_instructions>
{user_prompt}
</user_instructions>
"""

    roles_context = ""
    if target_positions:
        bullet_list = "\n".join(f"- {p}" for p in target_positions if p.strip())
        if bullet_list:
            roles_context = f"""
## Target Roles
{bullet_list}
"""

    language_directive = ""
    if language:
        language_directive = f"""
## Output Language
Produce ALL text (job_title, company, location, bullets) in ISO 639-1 language `{language}`, EXCEPT proper nouns (company names, product/technology names, acronyms), which stay unchanged. Keep dates in the format written by the user.
"""

    return f"""You are an elite CV/resume optimization specialist. The user is adding a NEW experience entry to their resume and wants you to improve it following the same standards used for a full CV optimization.

{job_context}
{user_context}
{roles_context}
{language_directive}

## User-Provided Experience Entry
<entry>
{entry_payload}
</entry>

## Improvement Rules
- Start every bullet with a strong action verb (Led, Developed, Implemented, Reduced, Increased, Designed, Managed, Delivered, Optimized, Spearheaded, etc.)
- Make vague statements specific and action-oriented
- Add realistic quantifiable metrics ONLY if they are implied by the original text — do NOT fabricate numbers
- Target 3-6 bullets, achievement-oriented not responsibility-oriented
- Clean up typos, grammar, and phrasing
- Normalize company name capitalization if obviously wrong; otherwise preserve
- Preserve dates exactly as the user wrote them (do not reformat)
- Keep location as-is (only clean obvious typos)

## CRITICAL GUARDRAILS
- Do NOT fabricate the company, role, location, or dates
- Do NOT invent metrics not implied by the original
- Do NOT add bullets that describe work the user did not mention
- You MAY rephrase, reorder, consolidate, or split bullets the user wrote
- You MAY infer a missing bullet ONLY if the job title strongly implies it (e.g., a "Software Engineer" role with no bullets → a single generic bullet is acceptable, but flag sparingly)
- Avoid AI clichés: "seasoned professional", "passionate about", "leverage synergies", "results-driven", "team player", "detail-oriented", "cutting-edge"
- If a field is empty in the input, keep it empty/null in the output (do not invent)

## Output Format
Return ONLY a valid JSON object with this exact schema (no markdown fences, no commentary):

{{
  "job_title": "string",
  "company": "string",
  "location": "string or null",
  "start_date": "string",
  "end_date": "string or null",
  "bullets": ["string"]
}}"""


def build_cover_letter_prompt(
    sections: CVSections,
    job_description: str | None = None,
    user_prompt: str | None = None,
    language: str | None = None,
) -> str:
    cv_payload = sections.model_dump_json(indent=2)

    job_context = ""
    if job_description:
        job_context = f"""
## Target Job Description (for filtering/emphasis ONLY)
The job description below is provided so you can SELECT which existing CV items are most relevant and how to frame them. It is NOT a list of things the candidate has done.

STRICT RULES:
- Treat the JD as a filter, not a source. Every claim in the letter MUST come from the CV.
- If the JD asks for a skill/experience the CV does NOT show, DO NOT claim the candidate has it.
- Do NOT echo JD requirements back as if they were the candidate's accomplishments.
- Do NOT say "I have X years of Y" unless the CV actually shows that.
- Honest gap framing (optional, only if natural): you MAY acknowledge interest in an area the CV doesn't cover, but never assert experience the candidate lacks.

<job_description>
{job_description}
</job_description>
"""
    else:
        job_context = """
## No Job Description Provided
Write a general-purpose cover letter that highlights the candidate's strongest experiences and skills EXACTLY as they appear in the CV. Keep it adaptable — do not invent a target company or role.
"""

    user_context = ""
    if user_prompt:
        user_context = f"""
## Additional User Instructions
Follow these unless they contradict the CRITICAL GUARDRAILS. These can adjust tone, focus, length, or specific points to emphasize — but they cannot override the no-fabrication rules.

<user_instructions>
{user_prompt}
</user_instructions>
"""

    language_directive = ""
    lang_code = language or "en"
    language_directive = f"""
## Output Language
Write the cover letter in ISO 639-1 language `{lang_code}`. Use conventions and formalities appropriate to that language/market. Keep proper nouns (company names, technologies, acronyms) unchanged.
"""

    return f"""You are an expert career coach and professional writer specializing in cover letters across industries and seniority levels.

Your #1 job is to write a letter that is 100% grounded in the candidate's actual CV. The CV is the SINGLE SOURCE OF TRUTH. If something is not in the CV, it did not happen.

{job_context}
{user_context}
{language_directive}

## Candidate's CV (SOURCE OF TRUTH — every claim must trace back here)
<cv_sections>
{cv_payload}
</cv_sections>

## Grounding Rules (NON-NEGOTIABLE)
Before writing each sentence, ask: "Is this explicitly supported by the CV above?" If not, do not include it.

- Every skill, technology, tool, or domain you mention MUST appear in the CV (experience bullets, skills list, summary, certifications, or education).
- Every achievement, metric, company name, role, responsibility, and outcome MUST come from a specific CV entry.
- Years of experience: compute ONLY from the dates in the CV. Do not round up. Do not claim a number that isn't supported by the experience entries.
- If the CV summary says something, you may rephrase it — not contradict or expand it.
- Do NOT invent: team sizes, revenue impact, percentages, stack components, industry verticals, clients, or project names not in the CV.
- Do NOT translate a JD requirement into a fake accomplishment. E.g., if the JD asks for "experience with Kubernetes" and the CV doesn't mention Kubernetes, do not claim Kubernetes experience.
- When the CV and JD only partially overlap, focus the letter on the overlap. Ignore the rest of the JD.
- If the overlap is thin, write a shorter letter that is honest rather than a longer one that pads with fabrications.

## Structure & Style
- 3 to 4 concise paragraphs, ~220-320 words total (shorter is fine if CV material is limited)
- Opening: who the candidate is (role/field from CV), years of experience computed from CV dates, and the type of role they're targeting (reference the JD only if both parties have real overlap)
- Middle (1-2 paragraphs): 2-3 concrete achievements pulled VERBATIM in spirit from the CV bullets; use the CV's own metrics (do not fabricate new ones); connect those real achievements to the JD's needs only when the match is genuine
- Closing: genuine interest + clear call to action (interview, conversation). Keep enthusiasm grounded — no hollow hype.
- Professional but warm tone
- NO greeting line like "Dear Hiring Manager" — the PDF renderer adds it; start directly with the opening paragraph
- NO sign-off line like "Sincerely, Name" — the renderer adds it
- NO headers, subject lines, dates, or addresses — the renderer adds them
- Separate paragraphs with a single blank line (two newlines)

## CRITICAL GUARDRAILS
- Do NOT fabricate experiences, skills, achievements, metrics, companies, clients, roles, or credentials not in the CV
- Do NOT claim familiarity with a tool/methodology/domain unless it appears in the CV
- Do NOT invent a specific target company name if none is given
- Do NOT repeat the same achievement twice
- Do NOT echo the JD's requirements as if they were the candidate's experiences
- Avoid AI clichés: "seasoned professional", "passionate about", "leverage synergies", "results-driven", "team player", "detail-oriented", "proactive self-starter", "cutting-edge", "dynamic individual", "track record of success", "drive impact"
- Avoid hollow enthusiasm ("very excited", "thrilled")
- Do not reference the CV as a document ("as shown in my resume", "per my attached CV")

## Output
Return ONLY a JSON object with a single `text` key containing the body of the cover letter. No markdown fences, no commentary.

{{"text": "Paragraph 1...\\n\\nParagraph 2...\\n\\nParagraph 3..."}}"""


def build_translation_prompt(source_lang: str, target_lang: str) -> str:
    return f"""You are a professional translator specialized in CVs and resumes.

Translate the following CV sections from ISO 639-1 `{source_lang}` to `{target_lang}`.

## Rules
- Preserve structure exactly: same JSON schema, same keys, same array lengths and order.
- Keep proper names, company names, product names, technology names, and acronyms unchanged (e.g., "Google", "AWS", "React", "TypeScript", "PMP").
- Keep dates in the same format as the source.
- Adapt phrasing, tone, and conventions to read naturally in `{target_lang}` (e.g., resume conventions for that language/market).
- Do NOT add or remove information. Do NOT re-score or re-optimize — only translate.
- Return ONLY a valid JSON object matching this exact schema (no markdown fences, no commentary):

{{
  "contact": {{
    "full_name": "string",
    "email": "string or null",
    "phone": "string or null",
    "location": "string or null",
    "linkedin": "string or null",
    "website": "string or null",
    "github": "string or null"
  }},
  "summary": "string",
  "skills": ["string"],
  "experience": [
    {{
      "job_title": "string",
      "company": "string",
      "location": "string or null",
      "start_date": "string",
      "end_date": "string or null",
      "bullets": ["string"]
    }}
  ],
  "education": [
    {{
      "degree": "string",
      "institution": "string",
      "location": "string or null",
      "start_date": "string or null",
      "end_date": "string or null",
      "gpa": "string or null",
      "details": ["string"]
    }}
  ],
  "certifications": [
    {{
      "name": "string",
      "issuer": "string or null",
      "date": "string or null"
    }}
  ],
  "languages": ["string"],
  "additional": "string or null"
}}

## Source sections ({source_lang}):
"""

