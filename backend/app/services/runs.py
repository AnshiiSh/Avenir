from __future__ import annotations

import json
import re
from datetime import timezone

from sqlalchemy import desc, func, select
from sqlalchemy.orm import Session
from fastapi import HTTPException

from app.core.config import settings
from app.models.resume_run import ResumeRun
from app.models.user import User
from app.schemas.matching import CandidateProfile, JobSpec, MatchResponse, ResumeAnalyzeRequest
from app.schemas.runs import RunCreateRequest, RunDetailResponse, RunListResponse, RunSummaryResponse
from app.services.matching import analyze_resume, compute_matches


def _default_jobs() -> list[JobSpec]:
    return [
        JobSpec(
            id="job-101",
            title="AI Intern",
            required_skills=["Python", "Machine Learning", "NLP"],
            company_type="Startup",
        ),
        JobSpec(
            id="job-102",
            title="Backend Engineer",
            required_skills=["Python", "FastAPI", "PostgreSQL"],
            company_type="Company",
        ),
        JobSpec(
            id="job-103",
            title="Data Analyst",
            required_skills=["SQL", "Python", "Tableau"],
            company_type="MNC",
        ),
    ]


def sanitize_resume_text(text: str) -> str:
    # Remove control chars and collapse whitespace to avoid storing noisy PII-like artifacts.
    cleaned = re.sub(r"[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]", " ", text)
    cleaned = re.sub(r"\s+", " ", cleaned).strip()
    return cleaned[: settings.resume_text_store_max_chars]


def _to_summary(run: ResumeRun) -> RunSummaryResponse:
    matches = [MatchResponse(**item) for item in (run.matches_json or [])]
    return RunSummaryResponse(
        run_id=run.id,
        created_at=run.created_at,
        quality_score=run.quality_score,
        candidate_level=run.candidate_level,
        target_role=run.target_role,
        top_matches=matches[: settings.run_top_matches_limit],
    )


def _to_detail(run: ResumeRun) -> RunDetailResponse:
    matches = [MatchResponse(**item) for item in (run.matches_json or [])]
    summary = _to_summary(run)
    return RunDetailResponse(
        **summary.model_dump(),
        skills=run.skills_json or [],
        detected_skills=run.detected_skills_json or [],
        highlights=run.highlights_json or [],
        next_steps=run.next_steps_json or [],
        matches=matches,
    )


def create_run_for_user(db: Session, user: User, payload: RunCreateRequest) -> RunSummaryResponse:
    if len(payload.resume_text) > settings.resume_text_request_max_chars:
        raise HTTPException(
            status_code=422,
            detail=f"Resume text exceeds max length of {settings.resume_text_request_max_chars} characters",
        )

    sanitized_text = sanitize_resume_text(payload.resume_text)
    analyze_payload = ResumeAnalyzeRequest(
        resume_text=sanitized_text,
        skills=payload.skills,
        target_role=payload.target_role,
        candidate_level=payload.candidate_level,
    )
    analysis = analyze_resume(analyze_payload)
    matches = compute_matches(
        CandidateProfile(resume_text=sanitized_text, skills=payload.skills),
        _default_jobs(),
    )

    run = ResumeRun(
        user_id=user.id,
        resume_text_sanitized=sanitized_text,
        skills_json=payload.skills,
        target_role=analysis.target_role,
        candidate_level=analysis.candidate_level,
        quality_score=analysis.quality_score,
        detected_skills_json=analysis.detected_skills,
        highlights_json=analysis.highlights,
        next_steps_json=analysis.next_steps,
        matches_json=[item.model_dump() for item in matches],
        source_file_name=payload.source_file_name,
    )
    db.add(run)
    db.commit()
    db.refresh(run)
    return _to_summary(run)


def get_latest_run_for_user(db: Session, user_id: int) -> RunSummaryResponse:
    run = db.scalar(select(ResumeRun).where(ResumeRun.user_id == user_id).order_by(desc(ResumeRun.created_at)))
    if not run:
        raise HTTPException(status_code=404, detail="No runs found for this user")
    return _to_summary(run)


def list_runs_for_user(db: Session, user_id: int, page: int, page_size: int) -> RunListResponse:
    if page < 1:
        raise HTTPException(status_code=422, detail="page must be >= 1")
    if page_size < 1 or page_size > 50:
        raise HTTPException(status_code=422, detail="page_size must be between 1 and 50")

    total = db.scalar(select(func.count()).select_from(ResumeRun).where(ResumeRun.user_id == user_id)) or 0
    offset = (page - 1) * page_size
    runs = db.scalars(
        select(ResumeRun)
        .where(ResumeRun.user_id == user_id)
        .order_by(desc(ResumeRun.created_at))
        .offset(offset)
        .limit(page_size)
    ).all()

    return RunListResponse(
        page=page,
        page_size=page_size,
        total=total,
        items=[_to_summary(item) for item in runs],
    )


def get_run_for_user(db: Session, user_id: int, run_id: str) -> RunDetailResponse:
    run = db.scalar(select(ResumeRun).where(ResumeRun.id == run_id, ResumeRun.user_id == user_id))
    if not run:
        raise HTTPException(status_code=404, detail="Run not found")
    return _to_detail(run)


def build_run_export_for_user(db: Session, user_id: int, run_id: str, export_format: str) -> tuple[str, bytes, str]:
    run = db.scalar(select(ResumeRun).where(ResumeRun.id == run_id, ResumeRun.user_id == user_id))
    if not run:
        raise HTTPException(status_code=404, detail="Run not found")

    detail = _to_detail(run)
    role_segment = (detail.target_role or "resume-run").replace(" ", "-").lower()
    export_ts = detail.created_at.astimezone(timezone.utc).strftime("%Y%m%dT%H%M%SZ")
    base_name = f"{role_segment}-{detail.run_id[:8]}-{export_ts}"

    export_payload = {
        "run_id": detail.run_id,
        "created_at": detail.created_at.isoformat(),
        "quality_score": detail.quality_score,
        "candidate_level": detail.candidate_level,
        "target_role": detail.target_role,
        "skills": detail.skills,
        "detected_skills": detail.detected_skills,
        "highlights": detail.highlights,
        "next_steps": detail.next_steps,
        "matches": [match.model_dump() for match in detail.matches],
    }

    if export_format == "json":
        content = json.dumps(export_payload, indent=2, ensure_ascii=False).encode("utf-8")
        return (f"{base_name}.json", content, "application/json")

    if export_format == "txt":
        lines = [
            "Avenir Resume Analysis Export",
            f"Run ID: {detail.run_id}",
            f"Created At: {detail.created_at.isoformat()}",
            f"Quality Score: {detail.quality_score}",
            f"Candidate Level: {detail.candidate_level}",
            f"Target Role: {detail.target_role or 'N/A'}",
            "",
            "Skills:",
            *[f"- {skill}" for skill in detail.skills],
            "",
            "Detected Skills:",
            *[f"- {skill}" for skill in detail.detected_skills],
            "",
            "Highlights:",
            *[f"- {item}" for item in detail.highlights],
            "",
            "Next Steps:",
            *[f"- {item}" for item in detail.next_steps],
            "",
            "Top Matches:",
            *[
                f"- {match.title} ({match.company_type}) | Final: {match.final_score}% | Similarity: {match.similarity_score}%"
                for match in detail.matches
            ],
            "",
        ]
        content = "\n".join(lines).encode("utf-8")
        return (f"{base_name}.txt", content, "text/plain; charset=utf-8")

    raise HTTPException(status_code=400, detail="Unsupported export format. Use 'json' or 'txt'.")
