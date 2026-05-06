from __future__ import annotations

from fastapi import APIRouter, Depends, Query, Response
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.deps import get_current_user
from app.db import get_db
from app.models.user import User
from app.schemas.storage import (
    FileCompleteRequest,
    FileDownloadResponse,
    FileUploadInitRequest,
    FileUploadInitResponse,
    UserFileResponse,
)
from app.services.storage import (
    create_download_url,
    create_upload_slot,
    delete_file_for_user,
    list_files_for_user,
    mark_file_uploaded,
)

router = APIRouter(prefix="/files", tags=["storage"])


@router.post("/upload-url", response_model=FileUploadInitResponse)
def create_file_upload_url(
    payload: FileUploadInitRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    user_file, signed_upload_url, upload_token = create_upload_slot(db, current_user, payload)
    return FileUploadInitResponse(
        file=UserFileResponse.model_validate(user_file),
        signed_upload_url=signed_upload_url,
        upload_token=upload_token,
        expires_in_seconds=7200,
    )


@router.post("/{file_id}/complete", response_model=UserFileResponse)
def complete_file_upload(
    file_id: str,
    _: FileCompleteRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    user_file = mark_file_uploaded(db, current_user.id, file_id)
    return UserFileResponse.model_validate(user_file)


@router.get("", response_model=list[UserFileResponse])
def list_user_files(
    kind: str | None = Query(default=None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return [UserFileResponse.model_validate(item) for item in list_files_for_user(db, current_user.id, kind)]


@router.get("/{file_id}/download-url", response_model=FileDownloadResponse)
def get_file_download_url(
    file_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    user_file, signed_url = create_download_url(db, current_user.id, file_id)
    return FileDownloadResponse(
        file=UserFileResponse.model_validate(user_file),
        signed_url=signed_url,
        expires_in_seconds=settings.supabase_signed_url_ttl_seconds,
    )


@router.delete("/{file_id}", status_code=204)
def delete_file(
    file_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    delete_file_for_user(db, current_user.id, file_id)
    return Response(status_code=204)
