from fastapi import APIRouter, File, HTTPException, UploadFile

from app.schemas.matching import (
    CandidateProfile,
    JobSpec,
    MatchResponse,
    ResumeAnalyzeRequest,
    ResumeAnalyzeResponse,
    ResumeParseResponse,
    ResumeTailorRequest,
    ResumeTailorResponse,
)
from app.services.matching import analyze_resume, compute_matches, tailor_resume
from app.services.resume_parser import infer_level_from_text, parse_resume_file

router = APIRouter(prefix="/matching", tags=["matching"])


@router.post("/score", response_model=list[MatchResponse])
def score_candidate(candidate: CandidateProfile):
    jobs = [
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
    return compute_matches(candidate, jobs)


@router.post("/analyze", response_model=ResumeAnalyzeResponse)
def analyze(payload: ResumeAnalyzeRequest):
    return analyze_resume(payload)


@router.post("/tailor", response_model=ResumeTailorResponse)
def tailor(payload: ResumeTailorRequest):
    try:
        return tailor_resume(payload)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@router.post("/parse-file", response_model=ResumeParseResponse)
async def parse_file(file: UploadFile = File(...)):
    filename = file.filename or "resume.txt"
    try:
        content = await file.read()
        text = parse_resume_file(filename, content).strip()
    except Exception as exc:
        raise HTTPException(status_code=400, detail=f"Failed to parse {filename}") from exc

    if not text:
        raise HTTPException(status_code=400, detail="No readable text detected in uploaded file")

    return ResumeParseResponse(
        resume_text=text[:20000],
        inferred_level=infer_level_from_text(text),
        extracted_chars=min(len(text), 20000),
    )
