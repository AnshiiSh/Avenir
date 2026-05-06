#!/usr/bin/env python3
"""
Database initialization script for Avenir platform.
Run this script to create tables and populate initial data.
"""

import sys
import os
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from app.db import Base, engine, SessionLocal
# Import all models to ensure they're registered
from app.models.user import User
from app.models.resume_run import ResumeRun
from app.models.data_store import SkillDemand, Job, JobMatch, ResumeAnalysis, UpgradeImpact
from app.models.user_file import UserFile
from app.services.data_store import initialize_skill_demands, initialize_jobs, initialize_upgrade_impacts
from app.core.config import settings

def init_database():
    """Initialize database with tables and sample data"""
    print("🚀 Initializing Avenir database...")
    
    # Create all tables
    print("📋 Creating database tables...")
    Base.metadata.create_all(bind=engine)
    print("✅ Tables created successfully!")
    
    # Initialize data
    db = SessionLocal()
    try:
        print("📊 Initializing skill demands...")
        initialize_skill_demands(db)
        print("✅ Skill demands initialized!")
        
        print("💼 Initializing job listings...")
        initialize_jobs(db)
        print("✅ Job listings initialized!")
        
        print("📈 Initializing upgrade impacts...")
        initialize_upgrade_impacts(db)
        print("✅ Upgrade impacts initialized!")
        
        db.commit()
    except Exception as e:
        print(f"❌ Error initializing data: {e}")
        db.rollback()
        raise
    finally:
        db.close()
    
    print("🎉 Database initialization completed successfully!")

if __name__ == "__main__":
    init_database()
