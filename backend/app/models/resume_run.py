from __future__ import annotations

import uuid
from datetime import datetime

from sqlalchemy import DateTime, ForeignKey, Index, Integer, String, Text, func
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import Mapped, mapped_column
from sqlalchemy.types import JSON

from app.db import Base

JSONType = JSON().with_variant(JSONB, "postgresql")


class ResumeRun(Base):
    __tablename__ = "resume_runs"
    __table_args__ = (
        Index("ix_resume_runs_user_id_created_at", "user_id", "created_at"),
    )

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"), index=True)
    resume_text_sanitized: Mapped[str] = mapped_column(Text)
    skills_json: Mapped[list[str]] = mapped_column(JSONType)
    target_role: Mapped[str | None] = mapped_column(String(255), nullable=True)
    candidate_level: Mapped[str] = mapped_column(String(32))
    quality_score: Mapped[int] = mapped_column(Integer)
    detected_skills_json: Mapped[list[str]] = mapped_column(JSONType)
    highlights_json: Mapped[list[str]] = mapped_column(JSONType)
    next_steps_json: Mapped[list[str]] = mapped_column(JSONType)
    matches_json: Mapped[list[dict]] = mapped_column(JSONType)
    source_file_name: Mapped[str | None] = mapped_column(String(255), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(), index=True)
