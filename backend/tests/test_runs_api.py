from fastapi.testclient import TestClient

from app.db import Base, SessionLocal, engine
from app.main import app
from app.models.resume_run import ResumeRun
from app.models.user import User

client = TestClient(app)


def setup_module() -> None:
    Base.metadata.create_all(bind=engine)


def setup_function() -> None:
    db = SessionLocal()
    try:
        db.query(ResumeRun).delete()
        db.query(User).delete()
        db.commit()
    finally:
        db.close()


def _signup_and_headers(email: str) -> dict[str, str]:
    response = client.post(
        "/auth/signup",
        json={"email": email, "full_name": "Test User", "password": "secret123"},
    )
    assert response.status_code == 200
    token = response.json()["access_token"]
    return {"Authorization": f"Bearer {token}"}


def _create_run(headers: dict[str, str], role: str = "Backend Engineer"):
    response = client.post(
        "/runs",
        headers=headers,
        json={
            "resume_text": "Built APIs and improved latency by 20% over 3 years.",
            "skills": ["Python", "FastAPI", "SQL"],
            "target_role": role,
            "candidate_level": "experienced",
            "source_file_name": "resume.pdf",
        },
    )
    assert response.status_code == 200
    return response.json()


def test_create_and_get_latest_run():
    headers = _signup_and_headers("runner@example.com")
    created = _create_run(headers)

    assert created["run_id"]
    assert created["quality_score"] >= 35
    assert created["candidate_level"] in {"fresher", "experienced", "veteran"}
    assert isinstance(created["top_matches"], list)

    latest = client.get("/runs/latest", headers=headers)
    assert latest.status_code == 200
    latest_json = latest.json()
    assert latest_json["run_id"] == created["run_id"]


def test_list_runs_and_pagination():
    headers = _signup_and_headers("paging@example.com")
    _create_run(headers, role="Backend Engineer")
    _create_run(headers, role="Data Analyst")

    response = client.get("/runs?page=1&page_size=1", headers=headers)
    assert response.status_code == 200
    payload = response.json()
    assert payload["page"] == 1
    assert payload["page_size"] == 1
    assert payload["total"] == 2
    assert len(payload["items"]) == 1


def test_get_run_detail_and_ownership_guard():
    owner_headers = _signup_and_headers("owner@example.com")
    other_headers = _signup_and_headers("other@example.com")
    created = _create_run(owner_headers)

    detail = client.get(f"/runs/{created['run_id']}", headers=owner_headers)
    assert detail.status_code == 200
    detail_json = detail.json()
    assert "matches" in detail_json
    assert "highlights" in detail_json

    denied = client.get(f"/runs/{created['run_id']}", headers=other_headers)
    assert denied.status_code == 404


def test_export_run_json_and_txt():
    headers = _signup_and_headers("exporter@example.com")
    created = _create_run(headers)

    export_json = client.get(f"/runs/{created['run_id']}/export?format=json", headers=headers)
    assert export_json.status_code == 200
    assert export_json.headers["content-type"].startswith("application/json")
    assert "attachment;" in export_json.headers["content-disposition"]
    assert export_json.json()["run_id"] == created["run_id"]

    export_txt = client.get(f"/runs/{created['run_id']}/export?format=txt", headers=headers)
    assert export_txt.status_code == 200
    assert export_txt.headers["content-type"].startswith("text/plain")
    assert "Avenir Resume Analysis Export" in export_txt.text


def test_export_run_rejects_invalid_format_and_wrong_user():
    owner_headers = _signup_and_headers("owner-export@example.com")
    other_headers = _signup_and_headers("other-export@example.com")
    created = _create_run(owner_headers)

    bad_format = client.get(f"/runs/{created['run_id']}/export?format=csv", headers=owner_headers)
    assert bad_format.status_code == 400

    denied = client.get(f"/runs/{created['run_id']}/export?format=json", headers=other_headers)
    assert denied.status_code == 404


def test_latest_404_and_validation_guards():
    headers = _signup_and_headers("empty@example.com")

    latest = client.get("/runs/latest", headers=headers)
    assert latest.status_code == 404

    bad_page = client.get("/runs?page=0&page_size=99", headers=headers)
    assert bad_page.status_code == 422


def test_invalid_level_and_oversized_resume_rejected():
    headers = _signup_and_headers("limits@example.com")

    bad_level = client.post(
        "/runs",
        headers=headers,
        json={
            "resume_text": "short",
            "skills": ["Python"],
            "candidate_level": "guru",
        },
    )
    assert bad_level.status_code == 422

    too_long = client.post(
        "/runs",
        headers=headers,
        json={
            "resume_text": "a" * 50001,
            "skills": ["Python"],
            "candidate_level": "fresher",
        },
    )
    assert too_long.status_code == 422
