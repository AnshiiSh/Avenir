from typing import List, Dict, Literal
from app.schemas.skills import SkillAnalysisRequest, SkillGapAnalysis, SkillGapItem, SkillLevel

# Role-based skill requirements database
ROLE_SKILL_REQUIREMENTS = {
    "AI Intern": {
        "required_skills": {
            "Python": SkillLevel.INTERMEDIATE,
            "Machine Learning": SkillLevel.BEGINNER,
            "NLP": SkillLevel.BEGINNER,
            "Data Structures": SkillLevel.INTERMEDIATE,
            "Statistics": SkillLevel.INTERMEDIATE
        },
        "preferred_skills": {
            "Deep Learning": SkillLevel.BEGINNER,
            "TensorFlow": SkillLevel.BEGINNER,
            "Git": SkillLevel.INTERMEDIATE
        }
    },
    "Backend Engineer": {
        "required_skills": {
            "Python": SkillLevel.ADVANCED,
            "FastAPI": SkillLevel.INTERMEDIATE,
            "PostgreSQL": SkillLevel.INTERMEDIATE,
            "API Design": SkillLevel.INTERMEDIATE,
            "Git": SkillLevel.INTERMEDIATE
        },
        "preferred_skills": {
            "Docker": SkillLevel.BEGINNER,
            "AWS": SkillLevel.BEGINNER,
            "Redis": SkillLevel.BEGINNER,
            "Testing": SkillLevel.INTERMEDIATE
        }
    },
    "Data Analyst": {
        "required_skills": {
            "SQL": SkillLevel.ADVANCED,
            "Python": SkillLevel.INTERMEDIATE,
            "Excel": SkillLevel.ADVANCED,
            "Statistics": SkillLevel.INTERMEDIATE,
            "Data Visualization": SkillLevel.INTERMEDIATE
        },
        "preferred_skills": {
            "Tableau": SkillLevel.INTERMEDIATE,
            "Power BI": SkillLevel.BEGINNER,
            "R": SkillLevel.BEGINNER,
            "Business Acumen": SkillLevel.INTERMEDIATE
        }
    },
    "Frontend Developer": {
        "required_skills": {
            "JavaScript": SkillLevel.ADVANCED,
            "React": SkillLevel.INTERMEDIATE,
            "HTML/CSS": SkillLevel.ADVANCED,
            "TypeScript": SkillLevel.INTERMEDIATE,
            "Git": SkillLevel.INTERMEDIATE
        },
        "preferred_skills": {
            "Next.js": SkillLevel.BEGINNER,
            "Tailwind CSS": SkillLevel.BEGINNER,
            "State Management": SkillLevel.INTERMEDIATE,
            "Testing": SkillLevel.BEGINNER
        }
    },
    "DevOps Engineer": {
        "required_skills": {
            "Linux": SkillLevel.INTERMEDIATE,
            "Docker": SkillLevel.INTERMEDIATE,
            "CI/CD": SkillLevel.INTERMEDIATE,
            "Cloud Platforms": SkillLevel.INTERMEDIATE,
            "Scripting": SkillLevel.INTERMEDIATE
        },
        "preferred_skills": {
            "Kubernetes": SkillLevel.BEGINNER,
            "Terraform": SkillLevel.BEGINNER,
            "Monitoring": SkillLevel.INTERMEDIATE,
            "Security": SkillLevel.INTERMEDIATE
        }
    }
}

# Learning resources database
LEARNING_RESOURCES = {
    "Python": [
        {"title": "Python for Data Science", "type": "course", "provider": "Coursera", "url": "https://coursera.org/python-ds", "difficulty": SkillLevel.BEGINNER, "duration": "4 weeks", "rating": 4.8},
        {"title": "Advanced Python", "type": "course", "provider": "Udemy", "url": "https://udemy.com/advanced-python", "difficulty": SkillLevel.ADVANCED, "duration": "6 weeks", "rating": 4.7}
    ],
    "Machine Learning": [
        {"title": "Machine Learning A-Z", "type": "course", "provider": "Udemy", "url": "https://udemy.com/ml-a-z", "difficulty": SkillLevel.INTERMEDIATE, "duration": "8 weeks", "rating": 4.6},
        {"title": "Andrew Ng's ML Course", "type": "course", "provider": "Coursera", "url": "https://coursera.org/ml", "difficulty": SkillLevel.BEGINNER, "duration": "11 weeks", "rating": 4.9}
    ],
    "FastAPI": [
        {"title": "FastAPI Complete Guide", "type": "tutorial", "provider": "YouTube", "url": "https://youtube.com/fastapi-tutorial", "difficulty": SkillLevel.INTERMEDIATE, "duration": "2 weeks", "rating": 4.5},
        {"title": "Building APIs with FastAPI", "type": "course", "provider": "Udemy", "url": "https://udemy.com/fastapi", "difficulty": SkillLevel.BEGINNER, "duration": "3 weeks", "rating": 4.7}
    ],
    "SQL": [
        {"title": "SQL for Data Analysis", "type": "course", "provider": "Khan Academy", "url": "https://khanacademy.org/sql", "difficulty": SkillLevel.BEGINNER, "duration": "2 weeks", "rating": 4.8},
        {"title": "Advanced SQL Mastery", "type": "course", "provider": "Udemy", "url": "https://udemy.com/advanced-sql", "difficulty": SkillLevel.ADVANCED, "duration": "4 weeks", "rating": 4.6}
    ],
    "React": [
        {"title": "React - The Complete Guide", "type": "course", "provider": "Udemy", "url": "https://udemy.com/react-complete", "difficulty": SkillLevel.INTERMEDIATE, "duration": "8 weeks", "rating": 4.8},
        {"title": "React Documentation", "type": "tutorial", "provider": "React.dev", "url": "https://react.dev/learn", "difficulty": SkillLevel.BEGINNER, "duration": "3 weeks", "rating": 4.9}
    ]
}

def estimate_time_to_bridging(gap_level: int, skill: str) -> str:
    """Estimate time required to bridge skill gap based on gap level"""
    time_mapping = {
        1: "2-4 weeks",
        2: "1-2 months", 
        3: "3-4 months"
    }
    return time_mapping.get(gap_level, "1-2 months")

def determine_priority(gap_level: int, skill_importance: str) -> Literal["high", "medium", "low"]:
    """Determine priority based on gap level and skill importance"""
    if gap_level >= 2 and skill_importance == "required":
        return "high"
    elif gap_level >= 2:
        return "medium"
    elif gap_level == 1:
        return "medium"
    else:
        return "low"

def analyze_skill_gaps(request: SkillAnalysisRequest) -> SkillGapAnalysis:
    """Analyze skill gaps for a given role and current skills"""
    
    # Get role requirements
    role_requirements = ROLE_SKILL_REQUIREMENTS.get(request.target_role, {
        "required_skills": {},
        "preferred_skills": {}
    })
    
    all_required_skills = {**role_requirements["required_skills"], **role_requirements["preferred_skills"]}
    
    # Analyze gaps
    skill_gaps = []
    current_skill_set = set(skill.lower() for skill in request.current_skills)
    
    for skill, required_level in all_required_skills.items():
        skill_lower = skill.lower()
        has_skill = skill_lower in current_skill_set
        
        # Determine current level (simplified - in real app, this would come from user assessment)
        current_level = SkillLevel.INTERMEDIATE if has_skill else None
        
        # Calculate gap
        if not has_skill:
            gap_level = 3  # Large gap - skill missing
        else:
            # Simplified gap calculation
            level_values = {SkillLevel.BEGINNER: 1, SkillLevel.INTERMEDIATE: 2, SkillLevel.ADVANCED: 3, SkillLevel.EXPERT: 4}
            required_val = level_values[required_level]
            current_val = level_values.get(current_level, 0)
            gap_level = max(0, required_val - current_val)
        
        if gap_level > 0:
            importance = "required" if skill in role_requirements["required_skills"] else "preferred"
            priority = determine_priority(gap_level, importance)
            
            # Get learning resources
            resources = LEARNING_RESOURCES.get(skill, [])
            resource_titles = [r["title"] for r in resources[:2]]  # Top 2 resources
            
            skill_gap = SkillGapItem(
                skill_name=skill,
                current_level=current_level,
                required_level=required_level,
                gap_level=gap_level,
                priority=priority,
                learning_resources=resource_titles,
                estimated_time=estimate_time_to_bridging(gap_level, skill)
            )
            skill_gaps.append(skill_gap)
    
    # Calculate readiness score
    total_skills = len(all_required_skills)
    skills_with_gaps = len(skill_gaps)
    readiness_score = max(0, 100 - (skills_with_gaps / total_skills * 100))
    
    # Generate development plan
    high_priority_gaps = [gap for gap in skill_gaps if gap.priority == "high"]
    development_plan = [
        f"Focus on {len(high_priority_gaps)} high-priority skills first",
        "Complete 1-2 learning resources per skill",
        "Practice with real-world projects",
        "Get feedback from mentors or peers"
    ]
    
    # Next steps
    next_steps = []
    if high_priority_gaps:
        next_steps.append(f"Start with {high_priority_gaps[0].skill_name} - {high_priority_gaps[0].learning_resources[0] if high_priority_gaps[0].learning_resources else 'Find learning resources'}")
    
    next_steps.extend([
        "Set weekly learning goals",
        "Track progress in dashboard",
        "Join relevant communities"
    ])
    
    return SkillGapAnalysis(
        target_role=request.target_role,
        current_skills=[{"skill": skill, "level": "intermediate"} for skill in request.current_skills],
        required_skills=[{"skill": skill, "level": level.value} for skill, level in all_required_skills.items()],
        skill_gaps=skill_gaps,
        overall_readiness_score=round(readiness_score, 1),
        development_plan=development_plan,
        next_steps=next_steps[:3]
    )
