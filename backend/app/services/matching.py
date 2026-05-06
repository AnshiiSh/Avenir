from __future__ import annotations

import math
import re

import numpy as np

from app.schemas.matching import (
    CandidateProfile,
    JobSpec,
    MatchResponse,
    ResumeAnalyzeRequest,
    ResumeAnalyzeResponse,
    ResumeTailorRequest,
    ResumeTailorResponse,
)

VALID_LEVELS = {"fresher", "experienced", "veteran"}
COMMON_SKILLS = {
    "python",
    "sql",
    "react",
    "typescript",
    "fastapi",
    "docker",
    "kubernetes",
    "aws",
    "java",
    "javascript",
    "node",
    "ml",
    "machine learning",
    "nlp",
    "tableau",
    "pandas",
    "numpy",
    "postgresql",
}


def _safe_embed_mean(skills: list[str]) -> np.ndarray:
    try:
        from app.services.ai_pipeline import ai_pipeline

        return ai_pipeline.embed_skills(skills).mean(axis=0)
    except Exception:
        # Fallback avoids hard-failing when heavy ML deps/models are unavailable.
        vec = np.zeros((384,), dtype="float32")
        vec[: min(len(skills), 20)] = 1.0
        return vec


def _safe_similarity(candidate_vec: np.ndarray, job_vec: np.ndarray) -> float:
    candidate_norm = np.linalg.norm(candidate_vec)
    job_norm = np.linalg.norm(job_vec)
    if candidate_norm == 0 or job_norm == 0:
        return 0.0
    score = float(np.dot(candidate_vec, job_vec) / (candidate_norm * job_norm))
    return max(0.0, min(score, 1.0))


def _fallback_ml_score(skill_count: int, resume_length: int) -> float:
    score = 0.45 + min(skill_count / 12, 0.35) + min(resume_length / 3000, 0.2)
    return max(0.0, min(score, 1.0))


def _infer_experience_years(text: str) -> float:
    lowered = text.lower()
    matches = re.findall(r"(\d+(?:\.\d+)?)\+?\s*(?:years|yrs)", lowered)
    if matches:
        return max(float(item) for item in matches)

    duration_matches = re.findall(r"(\d+)\s*(?:months|mos)", lowered)
    if duration_matches:
        return max(float(item) for item in duration_matches) / 12.0

    return 0.0


def _normalize_level(candidate_level: str | None, inferred_years: float) -> str:
    if candidate_level:
        normalized = candidate_level.strip().lower()
        if normalized in VALID_LEVELS:
            return normalized

    if inferred_years >= 8:
        return "veteran"
    if inferred_years >= 2:
        return "experienced"
    return "fresher"


def _extract_skills_from_text(text: str) -> list[str]:
    lowered = text.lower()
    detected = [skill for skill in COMMON_SKILLS if skill in lowered]
    return sorted({skill.title() for skill in detected})


def _display_skill(skill: str) -> str:
    canonical = {
        "aws": "AWS",
        "fastapi": "FastAPI",
        "javascript": "JavaScript",
        "ml": "ML",
        "nlp": "NLP",
        "postgresql": "PostgreSQL",
        "sql": "SQL",
        "typescript": "TypeScript",
    }
    lowered = skill.strip().lower()
    return canonical.get(lowered, skill.strip().title())


def _extract_job_keywords(job_requirement: str) -> list[str]:
    lowered = job_requirement.lower()
    keyword_set = {skill for skill in COMMON_SKILLS if skill in lowered}

    phrase_matches = re.findall(
        r"\b(?:experience with|knowledge of|skills?:|requirements?:|must have|preferred)[:\s-]+([^.;\n]+)",
        job_requirement,
        flags=re.IGNORECASE,
    )
    for phrase in phrase_matches:
        for item in re.split(r",|/|\band\b|\bor\b", phrase):
            cleaned = re.sub(r"[^A-Za-z0-9+#.\s-]", "", item).strip()
            if 2 <= len(cleaned) <= 32:
                keyword_set.add(cleaned.lower())

    return sorted({_display_skill(skill) for skill in keyword_set})[:18]


def _infer_role_from_requirement(target_role: str | None, job_requirement: str) -> str:
    if target_role and target_role.strip():
        return target_role.strip()

    title_match = re.search(r"(?:title|role|position)\s*[:\-]\s*([^\n.;]+)", job_requirement, re.IGNORECASE)
    if title_match:
        return title_match.group(1).strip()[:80]

    return "Target Role"


def tailor_resume(payload: ResumeTailorRequest) -> ResumeTailorResponse:
    resume_text = payload.resume_text.strip()
    job_requirement = payload.job_requirement.strip()
    if not resume_text:
        raise ValueError("Resume text is required")
    if not job_requirement:
        raise ValueError("Job requirement is required")

    role = _infer_role_from_requirement(payload.target_role, job_requirement)
    experience_years = _infer_experience_years(resume_text)
    level = _normalize_level(payload.candidate_level, experience_years)
    detected_skills = _extract_skills_from_text(resume_text)
    candidate_skills = sorted({*payload.skills, *detected_skills})
    required_keywords = _extract_job_keywords(job_requirement)

    resume_lookup = {skill.lower() for skill in candidate_skills}
    resume_lower = resume_text.lower()
    matched_keywords = [
        keyword
        for keyword in required_keywords
        if keyword.lower() in resume_lookup or keyword.lower() in resume_lower
    ]
    missing_keywords = [keyword for keyword in required_keywords if keyword not in matched_keywords]
    match_score = int(round((len(matched_keywords) / max(len(required_keywords), 1)) * 100))

    matched_phrase = ", ".join(matched_keywords[:5]) if matched_keywords else "transferable project experience"
    missing_phrase = ", ".join(missing_keywords[:4]) if missing_keywords else "role-specific evidence"
    level_phrase = {
        "fresher": "early-career",
        "experienced": "experienced",
        "veteran": "senior",
    }[level]

    tailored_headline = f"{level_phrase.title()} {role} candidate focused on {matched_phrase}"
    tailored_summary = (
        f"Resume positioned for {role} requirements around {matched_phrase}. "
        f"Strengthen the application by adding concrete evidence for {missing_phrase}."
    )
    tailored_bullets = [
        f"Reframe project experience to lead with {role} outcomes, then name the stack: {matched_phrase}.",
        "Convert responsibilities into outcome bullets using action, scope, technical choice, and measurable result.",
        f"Add a keyword-ready skills line that includes matched requirements: {', '.join(matched_keywords[:8]) or matched_phrase}.",
    ]
    if missing_keywords:
        tailored_bullets.append(
            f"Add proof, coursework, or a focused project for missing requirements: {', '.join(missing_keywords[:6])}."
        )

    rewrite_notes = [
        "Keep only claims that are backed by your real resume, project, internship, coursework, or work history.",
        "Mirror the job language in section headings and bullets so ATS filters can connect the resume to the role.",
        "Put the strongest matching skills in the top third of the resume.",
    ]

    improved_resume = "\n".join(
        [
            tailored_headline,
            "",
            "TARGETED SUMMARY",
            tailored_summary,
            "",
            "CORE SKILLS FOR THIS ROLE",
            ", ".join(matched_keywords + missing_keywords[:4]) or "Add role-specific skills from the job requirement.",
            "",
            "TAILORED EXPERIENCE BULLETS",
            *[f"- {bullet}" for bullet in tailored_bullets],
            "",
            "KEYWORD GAPS TO ADDRESS",
            ", ".join(missing_keywords) if missing_keywords else "No major keyword gaps found from the supplied job requirement.",
            "",
            "ORIGINAL RESUME TEXT",
            resume_text,
        ]
    )

    return ResumeTailorResponse(
        target_role=role,
        match_score=match_score,
        matched_keywords=matched_keywords,
        missing_keywords=missing_keywords,
        tailored_headline=tailored_headline,
        tailored_summary=tailored_summary,
        tailored_bullets=tailored_bullets,
        rewrite_notes=rewrite_notes,
        improved_resume=improved_resume,
    )


def _build_highlights(level: str, role: str | None, has_metrics: bool) -> list[str]:
    role_line = f"Profile alignment for {role} is visible." if role else "Role positioning can be sharper with one clear target role."
    metric_line = (
        "Resume includes measurable impact statements."
        if has_metrics
        else "Impact statements are present but need stronger metrics."
    )

    level_line_map = {
        "fresher": "Foundations are strong for early-career hiring filters.",
        "experienced": "Ownership and delivery signals are present for mid-level roles.",
        "veteran": "Leadership scope appears suitable for senior-level discussions.",
    }
    return [role_line, metric_line, level_line_map[level]]


def _build_next_steps(level: str, role: str | None) -> list[str]:
    role_phrase = role or "your target role"
    common = f"Mirror top keywords from 3 active {role_phrase} job descriptions."

    if level == "fresher":
        return [
            "Add 2 project bullets with stack + outcome + metric.",
            f"Emphasize internship/coursework relevance for {role_phrase}.",
            common,
        ]
    if level == "experienced":
        return [
            "Quantify ownership (service size, SLA, team coordination).",
            f"Highlight architecture and delivery decisions tied to {role_phrase}.",
            common,
        ]
    return [
        "Add strategic outcomes (revenue, reliability, cost optimization).",
        f"Show leadership scope and mentoring impact for {role_phrase}.",
        common,
    ]


def compute_matches(candidate: CandidateProfile, jobs: list[JobSpec]) -> list[MatchResponse]:
    candidate_vector = _safe_embed_mean(candidate.skills)
    responses: list[MatchResponse] = []

    for job in jobs:
        job_vector = _safe_embed_mean(job.required_skills)
        similarity = _safe_similarity(candidate_vector, job_vector)
        ml_score = _fallback_ml_score(len(candidate.skills), len(candidate.resume_text))
        final_score = round(0.7 * similarity + 0.3 * ml_score, 4)
        responses.append(
            MatchResponse(
                job_id=job.id,
                title=job.title,
                company_type=job.company_type,
                similarity_score=round(similarity, 4),
                ml_score=round(ml_score, 4),
                final_score=final_score,
            )
        )

    return sorted(responses, key=lambda item: item.final_score, reverse=True)


def analyze_resume(payload: ResumeAnalyzeRequest) -> ResumeAnalyzeResponse:
    text = payload.resume_text.strip()
    words = [token for token in text.split() if token]
    experience_years = _infer_experience_years(text)
    level = _normalize_level(payload.candidate_level, experience_years)

    provided_skills = [item.strip() for item in payload.skills if item.strip()]
    detected_from_text = _extract_skills_from_text(text)
    detected_skills = sorted({*provided_skills, *detected_from_text})[:12]

    has_metrics = bool(re.search(r"\b\d+%|\b\d+\s*(?:ms|x|k|m)\b", text.lower()))
    density_bonus = min(len(detected_skills) * 2.2, 20)
    length_bonus = min(math.log1p(len(words)) * 4.5, 18)
    metrics_bonus = 10 if has_metrics else 2
    level_bonus = {"fresher": 0, "experienced": 3, "veteran": 5}[level]
    quality_score = int(max(35, min(96, 38 + density_bonus + length_bonus + metrics_bonus + level_bonus)))

    return ResumeAnalyzeResponse(
        quality_score=quality_score,
        detected_skills=detected_skills or ["Communication", "Problem Solving"],
        candidate_level=level,
        target_role=payload.target_role,
        highlights=_build_highlights(level, payload.target_role, has_metrics),
        next_steps=_build_next_steps(level, payload.target_role),
    )
