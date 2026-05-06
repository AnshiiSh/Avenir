from fastapi import APIRouter, Depends, Query, Response
from sqlalchemy.orm import Session

from app.core.deps import get_current_user
from app.db import get_db
from app.models.user import User
from app.schemas.runs import RunCreateRequest, RunDetailResponse, RunListResponse, RunSummaryResponse
from app.services.runs import (
    build_run_export_for_user,
    create_run_for_user,
    get_latest_run_for_user,
    get_run_for_user,
    list_runs_for_user,
)

router = APIRouter(prefix="/runs", tags=["runs"])


@router.post("", response_model=RunSummaryResponse)
def create_run(
    payload: RunCreateRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return create_run_for_user(db, current_user, payload)


@router.get("/latest", response_model=RunSummaryResponse)
def get_latest(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return get_latest_run_for_user(db, current_user.id)


@router.get("", response_model=RunListResponse)
def list_runs(
    page: int = Query(default=1),
    page_size: int = Query(default=10),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return list_runs_for_user(db, current_user.id, page, page_size)


@router.get("/{run_id}", response_model=RunDetailResponse)
def get_run(
    run_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return get_run_for_user(db, current_user.id, run_id)


@router.get("/{run_id}/export")
def export_run(
    run_id: str,
    format: str = Query(default="json"),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    file_name, content, media_type = build_run_export_for_user(db, current_user.id, run_id, format.lower())
    headers = {"Content-Disposition": f'attachment; filename="{file_name}"'}
    return Response(content=content, media_type=media_type, headers=headers)
