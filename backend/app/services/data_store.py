from sqlalchemy.orm import Session
from sqlalchemy import select, update, delete
from typing import List, Optional
import json
from datetime import datetime
import re

from app.models.data_store import SkillDemand, Job, JobMatch, ResumeAnalysis, UpgradeImpact
from app.schemas.data_store import (
    SkillDemandCreate, JobCreate, JobMatchCreate, 
    ResumeAnalysisCreate, UpgradeImpactCreate, JobMatchResult
)

# Skill Demand Services
def get_skill_demands(db: Session) -> List[SkillDemand]:
    """Get all skill demand data"""
    stmt = select(SkillDemand).order_by(SkillDemand.skill)
    return db.scalars(stmt).all()

def create_skill_demand(db: Session, skill_demand: SkillDemandCreate) -> SkillDemand:
    """Create new skill demand entry"""
    db_skill_demand = SkillDemand(**skill_demand.dict())
    db.add(db_skill_demand)
    db.commit()
    db.refresh(db_skill_demand)
    return db_skill_demand

def update_skill_demand(db: Session, skill_id: int, skill_demand: SkillDemandCreate) -> Optional[SkillDemand]:
    """Update skill demand entry"""
    stmt = update(SkillDemand).where(SkillDemand.id == skill_id).values(**skill_demand.dict())
    db.execute(stmt)
    db.commit()
    
    updated = db.get(SkillDemand, skill_id)
    return updated

def delete_skill_demand(db: Session, skill_id: int) -> bool:
    """Delete skill demand entry"""
    stmt = delete(SkillDemand).where(SkillDemand.id == skill_id)
    result = db.execute(stmt)
    db.commit()
    return result.rowcount > 0

# Job Services
def get_jobs(db: Session, active_only: bool = True, company_type: Optional[str] = None) -> List[Job]:
    """Get jobs with optional filters"""
    stmt = select(Job)
    
    if active_only:
        stmt = stmt.where(Job.active == True)
    
    if company_type:
        stmt = stmt.where(Job.company_type == company_type)
    
    return db.scalars(stmt).all()

def get_job_by_id(db: Session, job_id: str) -> Optional[Job]:
    """Get job by ID"""
    return db.get(Job, job_id)

def create_job(db: Session, job: JobCreate) -> Job:
    """Create new job"""
    db_job = Job(
        id=f"job-{datetime.now().strftime('%Y%m%d')}-{len(db.query(Job).all()) + 1:03d}",
        required_skills=json.dumps(job.required_skills),
        **job.dict(exclude={'required_skills'})
    )
    db.add(db_job)
    db.commit()
    db.refresh(db_job)
    return db_job

def update_job(db: Session, job_id: str, job: JobCreate) -> Optional[Job]:
    """Update job"""
    stmt = update(Job).where(Job.id == job_id).values(
        required_skills=json.dumps(job.required_skills),
        **job.dict(exclude={'required_skills'})
    )
    db.execute(stmt)
    db.commit()
    
    updated = db.get(Job, job_id)
    return updated

# Job Match Services
def get_job_matches_for_user(db: Session, user_id: int) -> List[JobMatchResult]:
    """Get flattened job matches for a user"""
    stmt = (
        select(JobMatch, Job)
        .join(Job, Job.id == JobMatch.job_id)
        .where(JobMatch.user_id == user_id)
        .order_by(JobMatch.final_score.desc())
    )
    rows = db.execute(stmt).all()
    return [
        JobMatchResult(
            job_id=match.job_id,
            title=job.title,
            company_type=job.company_type,
            similarity_score=match.similarity_score,
            ml_score=match.ml_score,
            final_score=match.final_score,
        )
        for match, job in rows
    ]

def create_job_match(db: Session, job_match: JobMatchCreate) -> JobMatch:
    """Create new job match"""
    db_job_match = JobMatch(
        user_skills=json.dumps(job_match.user_skills),
        **job_match.dict(exclude={'user_skills'})
    )
    db.add(db_job_match)
    db.commit()
    db.refresh(db_job_match)
    return db_job_match

def _normalize_skill(skill: str) -> str:
    return skill.strip().lower()


def _tokenize_resume_text(resume_text: str) -> set[str]:
    return set(re.findall(r"[a-z0-9\+\#\.]+", resume_text.lower()))


def calculate_job_matches(db: Session, user_id: int, user_skills: List[str], resume_text: str = "") -> List[JobMatch]:
    """Calculate job matches for user skills and resume evidence"""
    jobs = get_jobs(db, active_only=True)
    matches = []
    normalized_user_skills = [_normalize_skill(skill) for skill in user_skills if skill.strip()]
    resume_tokens = _tokenize_resume_text(resume_text)
    resume_length = len(resume_text.split())
    
    for job in jobs:
        required_skills = json.loads(job.required_skills) if job.required_skills else []
        normalized_required_skills = [_normalize_skill(skill) for skill in required_skills]
        
        # Calculate similarity score
        if len(normalized_required_skills) == 0:
            similarity = 0.0
        else:
            overlap = len(set(normalized_user_skills) & set(normalized_required_skills))
            similarity = overlap / len(normalized_required_skills)
        
        # Resume evidence boosts roles whose required skills are actually mentioned in the profile summary.
        resume_overlap = sum(
            1 for skill in normalized_required_skills
            if skill in resume_tokens or skill.replace(" ", "") in "".join(resume_tokens)
        )
        resume_signal = (
            resume_overlap / len(normalized_required_skills)
            if normalized_required_skills else 0.0
        )
        breadth_signal = min(1.0, len(normalized_user_skills) / 10)
        length_signal = min(1.0, resume_length / 180)
        ml_score = min(1.0, 0.2 + 0.45 * resume_signal + 0.2 * breadth_signal + 0.15 * length_signal)
        
        # Calculate final score
        final_score = round(0.6 * similarity + 0.4 * ml_score, 4)
        
        match_data = JobMatchCreate(
            user_id=user_id,
            job_id=job.id,
            similarity_score=round(similarity, 4),
            ml_score=round(ml_score, 4),
            final_score=final_score,
            user_skills=user_skills
        )
        
        match = create_job_match(db, match_data)
        matches.append(match)
    
    return matches

# Resume Analysis Services
def get_resume_analyses_for_user(db: Session, user_id: int) -> List[ResumeAnalysis]:
    """Get all resume analyses for a user"""
    stmt = select(ResumeAnalysis).where(ResumeAnalysis.user_id == user_id).order_by(ResumeAnalysis.created_at.desc())
    return db.scalars(stmt).all()

def create_resume_analysis(db: Session, analysis: ResumeAnalysisCreate) -> ResumeAnalysis:
    """Create new resume analysis"""
    db_analysis = ResumeAnalysis(
        detected_skills=json.dumps(analysis.detected_skills),
        highlights=json.dumps(analysis.highlights),
        next_steps=json.dumps(analysis.next_steps),
        **analysis.dict(exclude={'detected_skills', 'highlights', 'next_steps'})
    )
    db.add(db_analysis)
    db.commit()
    db.refresh(db_analysis)
    return db_analysis

def analyze_resume(db: Session, user_id: int, resume_text: str, skills: List[str], 
                  target_role: Optional[str] = None, candidate_level: str = "fresher") -> ResumeAnalysis:
    """Analyze resume and store results"""
    normalized_skills = [skill.strip() for skill in skills if skill.strip()]
    base_score = min(92, 55 + len(normalized_skills) * 5)
    
    role_line = f"Tailor bullets toward {target_role} responsibilities." if target_role else "Define a target role for sharper positioning."
    
    highlights = [
        "Concise structure detected with clear sectioning.",
        "Project statements can include stronger measurable outcomes.",
        "Technical stack coverage is competitive for early-career roles.",
    ]
    
    next_steps = [
        "Add at least two quantified achievements in experience bullets.",
        role_line,
        "Align keywords to top 3 target job postings before applying.",
    ]
    
    analysis_data = ResumeAnalysisCreate(
        user_id=user_id,
        resume_text=resume_text,
        quality_score=base_score,
        candidate_level=candidate_level,
        target_role=target_role,
        detected_skills=normalized_skills if normalized_skills else ["Communication", "Problem Solving"],
        highlights=highlights,
        next_steps=next_steps
    )
    
    return create_resume_analysis(db, analysis_data)

# Upgrade Impact Services
def get_upgrade_impacts(db: Session, active_only: bool = True) -> List[UpgradeImpact]:
    """Get upgrade impact data"""
    stmt = select(UpgradeImpact)
    if active_only:
        stmt = stmt.where(UpgradeImpact.active == True)
    return db.scalars(stmt).all()

def create_upgrade_impact(db: Session, impact: UpgradeImpactCreate) -> UpgradeImpact:
    """Create new upgrade impact entry"""
    db_impact = UpgradeImpact(**impact.dict())
    db.add(db_impact)
    db.commit()
    db.refresh(db_impact)
    return db_impact

# Data Initialization Services
def initialize_skill_demands(db: Session):
    """Initialize skill demand data with default values"""
    default_data = [
        {"skill": "Python", "startups": 40, "companies": 72, "mncs": 66},
        {"skill": "React", "startups": 55, "companies": 68, "mncs": 59},
        {"skill": "SQL", "startups": 37, "companies": 76, "mncs": 81},
        {"skill": "ML", "startups": 48, "companies": 62, "mncs": 57},
        {"skill": "DevOps", "startups": 33, "companies": 58, "mncs": 64},
    ]
    
    for data in default_data:
        existing = db.execute(select(SkillDemand).where(SkillDemand.skill == data["skill"])).scalar_one_or_none()
        if not existing:
            create_skill_demand(db, SkillDemandCreate(**data))

def initialize_jobs(db: Session):
    """Initialize default job listings"""
    default_jobs = [
        {
            "title": "AI Intern",
            "company_type": "Startup",
            "required_skills": ["Python", "ML", "NLP"],
            "experience_level": "fresher",
            "description": "Join our AI team to work on cutting-edge machine learning projects."
        },
        {
            "title": "Backend Engineer",
            "company_type": "Company",
            "required_skills": ["Python", "FastAPI", "SQL"],
            "experience_level": "experienced",
            "description": "Build scalable backend systems and APIs for our growing platform."
        },
        {
            "title": "Data Analyst",
            "company_type": "MNC",
            "required_skills": ["SQL", "Python", "Tableau"],
            "experience_level": "fresher",
            "description": "Analyze complex datasets and provide insights to drive business decisions."
        },
        {
            "title": "Frontend Intern",
            "company_type": "Startup",
            "required_skills": ["React", "TypeScript", "CSS"],
            "experience_level": "fresher",
            "description": "Help build beautiful, responsive user interfaces for our web applications."
        },
    ]
    
    for job_data in default_jobs:
        existing = db.query(Job).filter(Job.title == job_data["title"]).first()
        if not existing:
            create_job(db, JobCreate(**job_data))

def initialize_upgrade_impacts(db: Session):
    """Initialize upgrade impact data"""
    default_impacts = [
        {"item": "Resume Optimization", "impact": 18, "category": "resume", "description": "Improve resume structure and content"},
        {"item": "Portfolio Projects", "impact": 24, "category": "portfolio", "description": "Add relevant projects to showcase skills"},
        {"item": "Certifications", "impact": 21, "category": "certification", "description": "Obtain industry-recognized certifications"},
        {"item": "Mock Interviews", "impact": 16, "category": "interview", "description": "Practice with mock interviews"},
        {"item": "GitHub Activity", "impact": 12, "category": "portfolio", "description": "Maintain active GitHub profile"},
    ]
    
    for impact_data in default_impacts:
        existing = db.execute(select(UpgradeImpact).where(UpgradeImpact.item == impact_data["item"])).scalar_one_or_none()
        if not existing:
            create_upgrade_impact(db, UpgradeImpactCreate(**impact_data))
