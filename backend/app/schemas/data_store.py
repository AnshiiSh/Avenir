import json

from pydantic import BaseModel, field_validator
from typing import List, Optional
from datetime import datetime

# Skill Demand Schemas
class SkillDemandBase(BaseModel):
    skill: str
    startups: int
    companies: int
    mncs: int

class SkillDemandCreate(SkillDemandBase):
    pass

class SkillDemand(SkillDemandBase):
    id: int
    created_at: datetime
    updated_at: Optional[datetime] = None
    
    class Config:
        from_attributes = True

# Job Schemas
class JobBase(BaseModel):
    title: str
    company_type: str
    description: Optional[str] = None
    required_skills: List[str]
    experience_level: Optional[str] = None
    salary_min: Optional[int] = None
    salary_max: Optional[int] = None
    location: Optional[str] = None
    remote: bool = False

class JobCreate(JobBase):
    pass

class Job(JobBase):
    id: str
    active: bool
    created_at: datetime
    updated_at: Optional[datetime] = None

    @field_validator("required_skills", mode="before")
    @classmethod
    def parse_required_skills(cls, value):
        if isinstance(value, str):
            return json.loads(value)
        return value
    
    class Config:
        from_attributes = True

# Job Match Schemas
class JobMatchBase(BaseModel):
    job_id: str
    similarity_score: float
    ml_score: float
    final_score: float
    user_skills: List[str]

class JobMatchCreate(JobMatchBase):
    user_id: int

class JobMatch(JobMatchBase):
    id: int
    user_id: int
    created_at: datetime
    job: Job

    @field_validator("user_skills", mode="before")
    @classmethod
    def parse_user_skills(cls, value):
        if isinstance(value, str):
            return json.loads(value)
        return value
    
    class Config:
        from_attributes = True

# Resume Analysis Schemas
class ResumeAnalysisBase(BaseModel):
    resume_text: str
    quality_score: int
    candidate_level: str = "fresher"
    target_role: Optional[str] = None
    detected_skills: List[str]
    highlights: List[str]
    next_steps: List[str]

class ResumeAnalysisCreate(ResumeAnalysisBase):
    user_id: int

class ResumeAnalysis(ResumeAnalysisBase):
    id: int
    user_id: int
    created_at: datetime

    @field_validator("detected_skills", "highlights", "next_steps", mode="before")
    @classmethod
    def parse_json_lists(cls, value):
        if isinstance(value, str):
            return json.loads(value)
        return value
    
    class Config:
        from_attributes = True

# Upgrade Impact Schemas
class UpgradeImpactBase(BaseModel):
    item: str
    impact: int
    category: Optional[str] = None
    description: Optional[str] = None

class UpgradeImpactCreate(UpgradeImpactBase):
    pass

class UpgradeImpact(UpgradeImpactBase):
    id: int
    active: bool
    created_at: datetime
    updated_at: Optional[datetime] = None
    
    class Config:
        from_attributes = True

# Response schemas for API endpoints
class SkillDemandResponse(BaseModel):
    data: List[SkillDemand]

class JobsResponse(BaseModel):
    jobs: List[Job]
    total: int

class JobMatchesResponse(BaseModel):
    matches: List["JobMatchResult"]


class JobMatchResult(BaseModel):
    job_id: str
    title: str
    company_type: str
    similarity_score: float
    ml_score: float
    final_score: float

class ResumeAnalysisResponse(BaseModel):
    analysis: ResumeAnalysis

class UpgradeImpactResponse(BaseModel):
    data: List[UpgradeImpact]
