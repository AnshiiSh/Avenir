from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def test_analyze_gap_rejects_unknown_role_with_400():
    response = client.post(
        "/skills/analyze-gap",
        json={
            "target_role": "Unknown Role",
            "current_skills": ["Python", "SQL"],
            "experience_level": "fresher",
        },
    )

    assert response.status_code == 400
    payload = response.json()
    assert "not supported" in payload["detail"]


def test_available_roles_and_analyze_gap_success():
    roles_response = client.get("/skills/available-roles")
    assert roles_response.status_code == 200
    roles = roles_response.json()
    assert len(roles) > 0

    analyze_response = client.post(
        "/skills/analyze-gap",
        json={
            "target_role": roles[0],
            "current_skills": ["Python", "SQL"],
            "experience_level": "fresher",
        },
    )
    assert analyze_response.status_code == 200
    assert analyze_response.json()["target_role"] == roles[0]
