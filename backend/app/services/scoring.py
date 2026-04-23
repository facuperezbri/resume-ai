"""Server-side score validation and correction."""

from app.models.cv_data import CVAnalysis

SECTION_WEIGHTS = {
    "summary": 0.15,
    "skills": 0.15,
    "experience": 0.40,
    "education": 0.10,
    "overall_formatting": 0.10,
    "contact": 0.10,
}


def _clamp(value: int, lo: int = 0, hi: int = 100) -> int:
    return max(lo, min(hi, value))


def validate_and_fix_scores(analysis: CVAnalysis) -> CVAnalysis:
    """Clamp all scores to 0-100 and recalculate overall if it deviates too much."""
    score = analysis.score

    # Clamp section scores
    for fb in score.section_scores:
        fb.score = _clamp(fb.score)

    # Clamp ATS and keyword scores
    score.ats.score = _clamp(score.ats.score)
    score.keywords.keyword_density_score = _clamp(score.keywords.keyword_density_score)

    # Recalculate weighted overall
    section_map: dict[str, int] = {}
    for fb in score.section_scores:
        section_map[fb.section_name.lower()] = fb.score

    weighted_sum = 0.0
    total_weight = 0.0
    for name, weight in SECTION_WEIGHTS.items():
        if name in section_map:
            weighted_sum += section_map[name] * weight
            total_weight += weight

    if total_weight > 0:
        calculated = round(weighted_sum / total_weight)
        claimed = _clamp(score.overall)

        # If the AI's overall deviates more than 10 points from the weighted average, correct it
        if abs(claimed - calculated) > 10:
            score.overall = calculated
        else:
            score.overall = claimed
    else:
        score.overall = _clamp(score.overall)

    analysis.score = score
    return analysis
