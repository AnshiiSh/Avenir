from fastapi.testclient import TestClient

from app.db import Base, SessionLocal, engine
from app.main import app
from app.models.data_store import Job
from app.services.data_store import initialize_jobs

client = TestClient(app)


def setup_module() -> None:
    Base.metadata.create_all(bind=engine)


def setup_function() -> None:
    db = SessionLocal()
    try:
        db.query(Job).delete()
        initialize_jobs(db)
    finally:
        db.close()


def test_jobs_endpoint_returns_required_skills_as_lists():
    response = client.get("/data/jobs")

    assert response.status_code == 200
    payload = response.json()
    assert payload["total"] > 0
    assert isinstance(payload["jobs"][0]["required_skills"], list)
    assert payload["jobs"][0]["required_skills"]
