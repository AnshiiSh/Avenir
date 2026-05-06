from app.schemas.matching import CandidateProfile, JobSpec, ResumeAnalyzeRequest, ResumeTailorRequest
from app.main import app
from app.services.matching import analyze_resume, compute_matches, tailor_resume
from fastapi.testclient import TestClient

client = TestClient(app)


def test_compute_matches_sorted_descending():
    candidate = CandidateProfile(resume_text="python sql api", skills=["Python", "SQL"])
    jobs = [
        JobSpec(id="1", title="A", required_skills=["Python"], company_type="Startup"),
        JobSpec(id="2", title="B", required_skills=["Java"], company_type="MNC"),
    ]

    result = compute_matches(candidate, jobs)
    assert len(result) == 2
    assert result[0].final_score >= result[1].final_score


def test_analyze_resume_returns_reasonable_score():
    response = analyze_resume(
        ResumeAnalyzeRequest(
            resume_text="Built APIs, improved latency by 25%, deployed services", skills=["Python", "FastAPI"]
        )
    )

    assert 35 <= response.quality_score <= 96
    assert len(response.next_steps) > 0
    assert response.candidate_level in {"fresher", "experienced", "veteran"}


def test_analyze_resume_infers_level_from_experience_years():
    response = analyze_resume(
        ResumeAnalyzeRequest(
            resume_text="11 years of backend engineering with distributed systems and mentoring ownership",
            skills=["Python", "PostgreSQL"],
            target_role="Staff Backend Engineer",
        )
    )

    assert response.candidate_level == "veteran"
    assert any("leadership" in step.lower() for step in response.next_steps)


def test_tailor_resume_builds_job_targeted_draft():
    response = tailor_resume(
        ResumeTailorRequest(
            resume_text="Built Python FastAPI APIs and SQL dashboards. Created React project UI.",
            job_requirement="Role: Backend Engineer. Requirements: Python, FastAPI, SQL, AWS, Docker.",
            skills=["Python", "FastAPI", "SQL"],
            target_role="Backend Engineer",
        )
    )

    assert response.target_role == "Backend Engineer"
    assert response.match_score > 0
    assert "Python" in response.matched_keywords
    assert "AWS" in response.missing_keywords
    assert "TARGETED SUMMARY" in response.improved_resume


def test_tailor_endpoint_returns_improved_resume():
    response = client.post(
        "/matching/tailor",
        json={
            "resume_text": "Built Python APIs and SQL reports.",
            "job_requirement": "Role: Backend Engineer. Requirements: Python, FastAPI, SQL, Docker.",
            "skills": ["Python", "SQL"],
            "target_role": "Backend Engineer",
            "candidate_level": "fresher",
        },
    )

    assert response.status_code == 200
    payload = response.json()
    assert payload["target_role"] == "Backend Engineer"
    assert "improved_resume" in payload
    assert isinstance(payload["matched_keywords"], list)
