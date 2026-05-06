from sqlalchemy import Column, Integer, String, Float, DateTime, Text, Boolean, ForeignKey
from sqlalchemy.sql import func
from datetime import datetime
from app.db import Base

class SkillDemand(Base):
    __tablename__ = "skill_demands"
    
    id = Column(Integer, primary_key=True, index=True)
    skill = Column(String(100), nullable=False, index=True)
    startups = Column(Integer, default=0)
    companies = Column(Integer, default=0)
    mncs = Column(Integer, default=0)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

class Job(Base):
    __tablename__ = "jobs"
    
    id = Column(String(50), primary_key=True, index=True)
    title = Column(String(200), nullable=False)
    company_type = Column(String(50), nullable=False)  # Startup, Company, MNC
    description = Column(Text)
    required_skills = Column(Text)  # JSON string of skills
    experience_level = Column(String(50))  # fresher, experienced, veteran
    salary_min = Column(Integer)
    salary_max = Column(Integer)
    location = Column(String(200))
    remote = Column(Boolean, default=False)
    active = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

class JobMatch(Base):
    __tablename__ = "job_matches"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    job_id = Column(String(50), ForeignKey("jobs.id"), nullable=False)
    similarity_score = Column(Float, default=0.0)
    ml_score = Column(Float, default=0.0)
    final_score = Column(Float, default=0.0)
    user_skills = Column(Text)  # JSON string of user skills at time of match
    created_at = Column(DateTime(timezone=True), server_default=func.now())

class ResumeAnalysis(Base):
    __tablename__ = "resume_analyses"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    resume_text = Column(Text, nullable=False)
    quality_score = Column(Integer, default=0)
    candidate_level = Column(String(50), default="fresher")
    target_role = Column(String(200))
    detected_skills = Column(Text)  # JSON string
    highlights = Column(Text)  # JSON string
    next_steps = Column(Text)  # JSON string
    created_at = Column(DateTime(timezone=True), server_default=func.now())

class UpgradeImpact(Base):
    __tablename__ = "upgrade_impacts"
    
    id = Column(Integer, primary_key=True, index=True)
    item = Column(String(200), nullable=False)
    impact = Column(Integer, default=0)  # Percentage impact
    category = Column(String(100))  # resume, portfolio, certification, etc.
    description = Column(Text)
    active = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
