from pydantic import BaseModel


class CandidateProfile(BaseModel):
    resume_text: str
    skills: list[str]


class JobSpec(BaseModel):
    id: str
    title: str
    required_skills: list[str]
    company_type: str


class MatchResponse(BaseModel):
    job_id: str
    title: str
    company_type: str
    similarity_score: float
    ml_score: float
    final_score: float


class ResumeAnalyzeRequest(BaseModel):
    resume_text: str
    skills: list[str] = []
    target_role: str | None = None
    candidate_level: str | None = None


class ResumeAnalyzeResponse(BaseModel):
    quality_score: int
    detected_skills: list[str]
    candidate_level: str
    target_role: str | None = None
    highlights: list[str]
    next_steps: list[str]


class ResumeTailorRequest(BaseModel):
    resume_text: str
    job_requirement: str
    skills: list[str] = []
    target_role: str | None = None
    candidate_level: str | None = None


class ResumeTailorResponse(BaseModel):
    target_role: str
    match_score: int
    matched_keywords: list[str]
    missing_keywords: list[str]
    tailored_headline: str
    tailored_summary: str
    tailored_bullets: list[str]
    rewrite_notes: list[str]
    improved_resume: str


class ResumeParseResponse(BaseModel):
    resume_text: str
    inferred_level: str
    extracted_chars: int
