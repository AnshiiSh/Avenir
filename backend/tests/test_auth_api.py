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


def test_signup_and_login_success():
    signup_response = client.post(
        "/auth/signup",
        json={
            "email": "alex@example.com",
            "full_name": "Alex Doe",
            "password": "secret123",
        },
    )
    assert signup_response.status_code == 200
    token_payload = signup_response.json()
    assert token_payload["access_token"]
    assert token_payload["token_type"] == "bearer"

    login_response = client.post(
        "/auth/login",
        json={"email": "alex@example.com", "password": "secret123"},
    )
    assert login_response.status_code == 200
    assert login_response.json()["access_token"]


def test_signup_rejects_duplicate_email():
    payload = {
        "email": "duplicate@example.com",
        "full_name": "Duplicate User",
        "password": "secret123",
    }
    first_signup = client.post("/auth/signup", json=payload)
    second_signup = client.post("/auth/signup", json=payload)

    assert first_signup.status_code == 200
    assert second_signup.status_code == 400
    assert second_signup.json()["detail"] == "Email already exists"


def test_login_rejects_invalid_credentials():
    client.post(
        "/auth/signup",
        json={
            "email": "wrongpass@example.com",
            "full_name": "Wrong Password",
            "password": "secret123",
        },
    )

    bad_login = client.post(
        "/auth/login",
        json={"email": "wrongpass@example.com", "password": "not-right"},
    )
    assert bad_login.status_code == 401
    assert bad_login.json()["detail"] == "Invalid credentials"
