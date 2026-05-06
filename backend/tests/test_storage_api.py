from unittest.mock import patch

from fastapi.testclient import TestClient

from app.db import Base, SessionLocal, engine
from app.main import app
from app.models.resume_run import ResumeRun
from app.models.user import User
from app.models.user_file import UserFile


client = TestClient(app)


def setup_module() -> None:
    Base.metadata.create_all(bind=engine)


def setup_function() -> None:
    db = SessionLocal()
    try:
        db.query(UserFile).delete()
        db.query(ResumeRun).delete()
        db.query(User).delete()
        db.commit()
    finally:
        db.close()


def create_auth_headers() -> dict[str, str]:
    signup_response = client.post(
        "/auth/signup",
        json={
            "email": "storage@example.com",
            "full_name": "Storage User",
            "password": "secret123",
        },
    )
    token = signup_response.json()["access_token"]
    return {"Authorization": f"Bearer {token}"}


@patch("app.services.storage._get_supabase_client")
def test_storage_upload_download_and_delete_flow(mock_client_factory):
    fake_bucket = mock_client_factory.return_value.storage.from_.return_value
    fake_bucket.create_signed_upload_url.return_value = {
        "signedURL": "https://example.supabase.co/upload",
        "token": "upload-token",
    }
    fake_bucket.create_signed_url.return_value = {
        "signedURL": "https://example.supabase.co/download"
    }
    fake_bucket.remove.return_value = {}

    headers = create_auth_headers()

    create_response = client.post(
        "/files/upload-url",
        headers=headers,
        json={
            "file_name": "resume.pdf",
            "content_type": "application/pdf",
            "size_bytes": 12345,
            "kind": "resume",
        },
    )
    assert create_response.status_code == 200
    create_payload = create_response.json()
    assert create_payload["signed_upload_url"] == "https://example.supabase.co/upload"
    assert create_payload["upload_token"] == "upload-token"
    file_id = create_payload["file"]["id"]

    complete_response = client.post(f"/files/{file_id}/complete", headers=headers, json={})
    assert complete_response.status_code == 200
    assert complete_response.json()["status"] == "uploaded"

    list_response = client.get("/files", headers=headers)
    assert list_response.status_code == 200
    assert len(list_response.json()) == 1

    download_response = client.get(f"/files/{file_id}/download-url", headers=headers)
    assert download_response.status_code == 200
    assert download_response.json()["signed_url"] == "https://example.supabase.co/download"

    delete_response = client.delete(f"/files/{file_id}", headers=headers)
    assert delete_response.status_code == 204


def test_storage_requires_auth():
    response = client.get("/files")
    assert response.status_code == 401
