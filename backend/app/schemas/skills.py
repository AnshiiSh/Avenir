from pydantic import BaseModel, Field
from typing import List, Dict, Optional, Literal
from enum import Enum

class SkillLevel(str, Enum):
    BEGINNER = "beginner"
    INTERMEDIATE = "intermediate"
    ADVANCED = "advanced"
    EXPERT = "expert"

class SkillGapItem(BaseModel):
    skill_name: str
    current_level: Optional[SkillLevel] = None
    required_level: SkillLevel
    gap_level: int = Field(description="Gap size from 0-3 where 0=no gap, 3=large gap")
    priority: Literal["high", "medium", "low"]
    learning_resources: List[str] = []
    estimated_time: str = Field(description="Estimated time to bridge gap")

class SkillGapAnalysis(BaseModel):
    target_role: str
    current_skills: List[Dict[str, str]]
    required_skills: List[Dict[str, str]]
    skill_gaps: List[SkillGapItem]
    overall_readiness_score: float = Field(ge=0, le=100, description="Readiness percentage")
    development_plan: List[str]
    next_steps: List[str]

class SkillAnalysisRequest(BaseModel):
    target_role: str
    current_skills: List[str]
    experience_level: Literal["fresher", "experienced", "veteran"]

class LearningResource(BaseModel):
    title: str
    type: Literal["course", "tutorial", "book", "certification", "project"]
    provider: str
    url: Optional[str] = None
    difficulty: SkillLevel
    duration: str
    rating: Optional[float] = None
