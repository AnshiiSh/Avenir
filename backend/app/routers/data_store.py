from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import List, Optional
from pydantic import BaseModel

from app.db import get_db
from app.schemas.data_store import (
    SkillDemandResponse, Job, JobsResponse, JobMatchesResponse,
    ResumeAnalysisResponse, UpgradeImpactResponse
)
from app.services.data_store import (
    get_skill_demands, get_jobs, get_job_by_id, calculate_job_matches,
    get_job_matches_for_user, get_resume_analyses_for_user, analyze_resume, get_upgrade_impacts,
    initialize_skill_demands, initialize_jobs, initialize_upgrade_impacts
)
from app.models.user import User
from app.core.deps import get_current_user

router = APIRouter(prefix="/data", tags=["data-store"])


class ResumeAnalyzeRequestBody(BaseModel):
    resume_text: str
    skills: List[str]
    target_role: Optional[str] = None
    candidate_level: str = "fresher"


class MatchCalculateRequestBody(BaseModel):
    resume_text: str
    skills: List[str]

# Skill Demand Endpoints
@router.get("/skill-demands", response_model=SkillDemandResponse)
def get_skill_demands_endpoint(db: Session = Depends(get_db)):
    """Get all skill demand data"""
    demands = get_skill_demands(db)
    return SkillDemandResponse(data=demands)

@router.post("/skill-demands/initialize")
def initialize_skill_demands_endpoint(db: Session = Depends(get_db)):
    """Initialize skill demand data with default values"""
    initialize_skill_demands(db)
    return {"message": "Skill demands initialized successfully"}

# Job Endpoints
@router.get("/jobs", response_model=JobsResponse)
def get_jobs_endpoint(
    active_only: bool = Query(True, description="Get only active jobs"),
    company_type: Optional[str] = Query(None, description="Filter by company type"),
    db: Session = Depends(get_db)
):
    """Get jobs with optional filters"""
    jobs = get_jobs(db, active_only=active_only, company_type=company_type)
    return JobsResponse(jobs=jobs, total=len(jobs))

@router.get("/jobs/{job_id}", response_model=Job)
def get_job_endpoint(job_id: str, db: Session = Depends(get_db)):
    """Get job by ID"""
    job = get_job_by_id(db, job_id)
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    return job

# Job Matching Endpoints
@router.get("/matches", response_model=JobMatchesResponse)
def get_job_matches_endpoint(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get job matches for current user"""
    matches = get_job_matches_for_user(db, current_user.id)
    return JobMatchesResponse(matches=matches)

@router.post("/matches/calculate")
def calculate_matches_endpoint(
    payload: MatchCalculateRequestBody,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Calculate job matches for user skills and resume context"""
    matches = calculate_job_matches(db, current_user.id, payload.skills, payload.resume_text)
    return {"message": f"Calculated {len(matches)} job matches", "matches": len(matches)}

# Resume Analysis Endpoints
@router.get("/resume-analyses", response_model=ResumeAnalysisResponse)
def get_resume_analyses_endpoint(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get resume analyses for current user"""
    analyses = get_resume_analyses_for_user(db, current_user.id)
    if not analyses:
        raise HTTPException(status_code=404, detail="No resume analyses found")
    return ResumeAnalysisResponse(analysis=analyses[0])  # Return most recent

@router.post("/resume-analyze")
def analyze_resume_endpoint(
    payload: ResumeAnalyzeRequestBody,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Analyze resume and store results"""
    analysis = analyze_resume(
        db,
        current_user.id,
        payload.resume_text,
        payload.skills,
        payload.target_role,
        payload.candidate_level,
    )
    return ResumeAnalysisResponse(analysis=analysis)

# Upgrade Impact Endpoints
@router.get("/upgrade-impacts", response_model=UpgradeImpactResponse)
def get_upgrade_impacts_endpoint(
    active_only: bool = Query(True, description="Get only active impacts"),
    db: Session = Depends(get_db)
):
    """Get upgrade impact data"""
    impacts = get_upgrade_impacts(db, active_only=active_only)
    return UpgradeImpactResponse(data=impacts)

@router.post("/upgrade-impacts/initialize")
def initialize_upgrade_impacts_endpoint(db: Session = Depends(get_db)):
    """Initialize upgrade impact data with default values"""
    initialize_upgrade_impacts(db)
    return {"message": "Upgrade impacts initialized successfully"}

# Data Initialization Endpoint
@router.post("/initialize")
def initialize_all_data(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Initialize all data with default values"""
    initialize_skill_demands(db)
    initialize_jobs(db)
    initialize_upgrade_impacts(db)
    return {
        "message": "All data initialized successfully",
        "initialized": ["skill_demands", "jobs", "upgrade_impacts"]
    }
