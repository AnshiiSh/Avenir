from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings
# Import all models to ensure they're registered
from app.models.user import User
from app.models.resume_run import ResumeRun
from app.models.data_store import SkillDemand, Job, JobMatch, ResumeAnalysis, UpgradeImpact
from app.models.user_file import UserFile
from app.routers.auth import router as auth_router
from app.routers.matching import router as matching_router
from app.routers.runs import router as runs_router
from app.routers.skills import router as skills_router
from app.routers.data_store import router as data_store_router
from app.routers.storage import router as storage_router

app = FastAPI(title="avenir API", version="0.1.0")
cors_origins = settings.cors_allowed_origins
allow_any_origin = "*" in cors_origins

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"] if allow_any_origin else cors_origins,
    allow_credentials=not allow_any_origin,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/health")
def health_check():
    return {"status": "ok", "service": "avenir-api"}


app.include_router(auth_router)
app.include_router(matching_router)
app.include_router(runs_router)
app.include_router(skills_router)
app.include_router(data_store_router)
app.include_router(storage_router)
