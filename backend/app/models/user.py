from sqlalchemy import Boolean, Integer, String
from sqlalchemy.orm import Mapped, mapped_column

from app.db import Base


class User(Base):
    __tablename__ = "users"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    email: Mapped[str] = mapped_column(String(255), unique=True, index=True)
    full_name: Mapped[str] = mapped_column(String(255))
    hashed_password: Mapped[str] = mapped_column(String(255))
    profession: Mapped[str | None] = mapped_column(String(255), nullable=True)
    is_working: Mapped[bool] = mapped_column(Boolean, default=False)
    seeking_reason: Mapped[str | None] = mapped_column(String(500), nullable=True)
    age: Mapped[int | None] = mapped_column(Integer, nullable=True)
    course: Mapped[str | None] = mapped_column(String(255), nullable=True)
    internships: Mapped[str | None] = mapped_column(String(1000), nullable=True)
    projects: Mapped[str | None] = mapped_column(String(1000), nullable=True)
    other_activities: Mapped[str | None] = mapped_column(String(1000), nullable=True)
    personal_details: Mapped[str | None] = mapped_column(String(1000), nullable=True)
    professional_details: Mapped[str | None] = mapped_column(String(1000), nullable=True)
