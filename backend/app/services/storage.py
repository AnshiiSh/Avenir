from __future__ import annotations

from datetime import datetime, timezone
from pathlib import Path
from typing import Any
from uuid import uuid4

from fastapi import HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.config import settings
from app.models.user import User
from app.models.user_file import UserFile
from app.schemas.storage import FileUploadInitRequest

_KIND_PREFIXES = {
    "resume": "resumes",
    "photo": "photos",
    "certificate": "certificates",
    "document": "documents",
}


def _get_supabase_client():
    if not settings.supabase_url or not settings.supabase_service_role_key:
        raise HTTPException(
            status_code=503,
            detail="Supabase storage is not configured. Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.",
        )

    try:
        from supabase import create_client
    except ImportError as exc:
        raise HTTPException(
            status_code=503,
            detail="Supabase client dependency is not installed on the backend.",
        ) from exc

    return create_client(settings.supabase_url, settings.supabase_service_role_key)


def _response_to_dict(response: Any) -> dict[str, Any]:
    if isinstance(response, dict):
        return response
    if hasattr(response, "model_dump"):
        return response.model_dump()
    if hasattr(response, "dict"):
        return response.dict()
    if hasattr(response, "json"):
        maybe_json = response.json()
        if isinstance(maybe_json, dict):
            return maybe_json
    data = getattr(response, "data", None)
    if isinstance(data, dict):
        return data
    raise HTTPException(status_code=502, detail="Unexpected response from Supabase storage")


def _safe_extension(file_name: str) -> str:
    suffix = Path(file_name).suffix.lower()
    return suffix[:16]


def _build_storage_path(user_id: int, kind: str, file_id: str, file_name: str) -> str:
    prefix = _KIND_PREFIXES.get(kind, "documents")
    return f"{prefix}/{user_id}/{file_id}{_safe_extension(file_name)}"


def create_upload_slot(db: Session, user: User, payload: FileUploadInitRequest) -> tuple[UserFile, str, str]:
    file_id = str(uuid4())
    storage_path = _build_storage_path(user.id, payload.kind, file_id, payload.file_name)
    user_file = UserFile(
        id=file_id,
        user_id=user.id,
        kind=payload.kind,
        status="pending",
        bucket=settings.supabase_storage_bucket,
        storage_path=storage_path,
        original_name=payload.file_name,
        mime_type=payload.content_type,
        size_bytes=payload.size_bytes,
    )
    db.add(user_file)
    db.commit()
    db.refresh(user_file)

    try:
        response = (
            _get_supabase_client()
            .storage.from_(settings.supabase_storage_bucket)
            .create_signed_upload_url(
                storage_path,
                options={"upsert": "false"},
            )
        )
        payload_data = _response_to_dict(response)
        signed_upload_url = payload_data.get("signedURL") or payload_data.get("signed_url")
        upload_token = payload_data.get("token")

        if not signed_upload_url or not upload_token:
            raise HTTPException(status_code=502, detail="Supabase did not return a signed upload URL")
    except Exception:
        db.delete(user_file)
        db.commit()
        raise

    return user_file, signed_upload_url, upload_token


def list_files_for_user(db: Session, user_id: int, kind: str | None = None) -> list[UserFile]:
    query = select(UserFile).where(UserFile.user_id == user_id, UserFile.deleted_at.is_(None))
    if kind:
        query = query.where(UserFile.kind == kind)
    return list(db.scalars(query.order_by(UserFile.created_at.desc())))


def get_file_for_user(db: Session, user_id: int, file_id: str) -> UserFile:
    user_file = db.scalar(
        select(UserFile).where(
            UserFile.id == file_id,
            UserFile.user_id == user_id,
            UserFile.deleted_at.is_(None),
        )
    )
    if not user_file:
        raise HTTPException(status_code=404, detail="File not found")
    return user_file


def mark_file_uploaded(db: Session, user_id: int, file_id: str) -> UserFile:
    user_file = get_file_for_user(db, user_id, file_id)
    user_file.status = "uploaded"
    user_file.uploaded_at = datetime.now(timezone.utc)
    db.commit()
    db.refresh(user_file)
    return user_file


def create_download_url(db: Session, user_id: int, file_id: str) -> tuple[UserFile, str]:
    user_file = get_file_for_user(db, user_id, file_id)
    response = (
        _get_supabase_client()
        .storage.from_(user_file.bucket)
        .create_signed_url(user_file.storage_path, settings.supabase_signed_url_ttl_seconds)
    )
    payload_data = _response_to_dict(response)
    signed_url = payload_data.get("signedURL") or payload_data.get("signed_url")
    if not signed_url:
        raise HTTPException(status_code=502, detail="Supabase did not return a signed download URL")
    return user_file, signed_url


def delete_file_for_user(db: Session, user_id: int, file_id: str) -> None:
    user_file = get_file_for_user(db, user_id, file_id)
    _get_supabase_client().storage.from_(user_file.bucket).remove([user_file.storage_path])
    user_file.status = "deleted"
    user_file.deleted_at = datetime.now(timezone.utc)
    db.commit()
