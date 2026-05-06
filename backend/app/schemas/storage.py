from __future__ import annotations

from datetime import datetime
from typing import Literal

from pydantic import BaseModel, Field

FileKind = Literal["resume", "photo", "certificate", "document"]
FileStatus = Literal["pending", "uploaded", "deleted"]


class FileUploadInitRequest(BaseModel):
    file_name: str = Field(min_length=1, max_length=255)
    content_type: str = Field(min_length=1, max_length=255)
    size_bytes: int = Field(gt=0, le=20 * 1024 * 1024)
    kind: FileKind


class FileCompleteRequest(BaseModel):
    status: Literal["uploaded"] = "uploaded"


class UserFileResponse(BaseModel):
    id: str
    kind: FileKind
    status: FileStatus
    bucket: str
    storage_path: str
    original_name: str
    mime_type: str
    size_bytes: int
    created_at: datetime
    uploaded_at: datetime | None = None
    deleted_at: datetime | None = None

    class Config:
        from_attributes = True


class FileUploadInitResponse(BaseModel):
    file: UserFileResponse
    signed_upload_url: str
    upload_token: str
    expires_in_seconds: int


class FileDownloadResponse(BaseModel):
    file: UserFileResponse
    signed_url: str
    expires_in_seconds: int
