from fastapi import APIRouter, HTTPException
from typing import List

from app.schemas.skills import SkillAnalysisRequest, SkillGapAnalysis
from app.services.skill_gap import analyze_skill_gaps, ROLE_SKILL_REQUIREMENTS

router = APIRouter(prefix="/skills", tags=["skills"])

@router.post("/analyze-gap", response_model=SkillGapAnalysis)
def analyze_skill_gap(request: SkillAnalysisRequest):
    """
    Analyze skill gaps for a target role based on current skills.
    Returns detailed gap analysis with learning recommendations.
    """
    # Validate target role
    if request.target_role not in ROLE_SKILL_REQUIREMENTS:
        available_roles = list(ROLE_SKILL_REQUIREMENTS.keys())
        raise HTTPException(
            status_code=400,
            detail=f"Role '{request.target_role}' not supported. Available roles: {', '.join(available_roles)}",
        )

    try:
        return analyze_skill_gaps(request)
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Analysis failed: {str(exc)}") from exc

@router.get("/available-roles", response_model=List[str])
def get_available_roles():
    """Get list of available target roles for skill gap analysis"""
    return list(ROLE_SKILL_REQUIREMENTS.keys())

@router.get("/role-requirements/{role_name}")
def get_role_requirements(role_name: str):
    """Get skill requirements for a specific role"""
    if role_name not in ROLE_SKILL_REQUIREMENTS:
        raise HTTPException(status_code=404, detail=f"Role '{role_name}' not found")
    
    requirements = ROLE_SKILL_REQUIREMENTS[role_name]
    return {
        "role": role_name,
        "required_skills": [{"skill": skill, "level": level.value} for skill, level in requirements["required_skills"].items()],
        "preferred_skills": [{"skill": skill, "level": level.value} for skill, level in requirements["preferred_skills"].items()]
    }
