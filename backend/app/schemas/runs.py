from __future__ import annotations

from datetime import datetime
from typing import Literal

from pydantic import BaseModel, Field

from app.schemas.matching import MatchResponse

CandidateLevel = Literal["fresher", "experienced", "veteran"]


class RunCreateRequest(BaseModel):
    resume_text: str = Field(min_length=1, max_length=50000)
    skills: list[str] = Field(default_factory=list)
    target_role: str | None = Field(default=None, max_length=255)
    candidate_level: CandidateLevel | None = None
    source_file_name: str | None = Field(default=None, max_length=255)


class RunSummaryResponse(BaseModel):
    run_id: str
    created_at: datetime
    quality_score: int
    candidate_level: CandidateLevel
    target_role: str | None = None
    top_matches: list[MatchResponse]


class RunDetailResponse(RunSummaryResponse):
    skills: list[str]
    detected_skills: list[str]
    highlights: list[str]
    next_steps: list[str]
    matches: list[MatchResponse]


class RunListResponse(BaseModel):
    page: int
    page_size: int
    total: int
    items: list[RunSummaryResponse]
