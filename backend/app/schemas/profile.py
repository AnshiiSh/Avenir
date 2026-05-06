from pydantic import BaseModel


class ProfileResponse(BaseModel):
    email: str
    full_name: str
    profession: str | None = None
    is_working: bool = False
    seeking_reason: str | None = None
    age: int | None = None
    course: str | None = None
    internships: str | None = None
    projects: str | None = None
    other_activities: str | None = None
    personal_details: str | None = None
    professional_details: str | None = None

    model_config = {"from_attributes": True}


class ProfileUpdateRequest(BaseModel):
    full_name: str | None = None
    profession: str | None = None
    is_working: bool | None = None
    seeking_reason: str | None = None
    age: int | None = None
    course: str | None = None
    internships: str | None = None
    projects: str | None = None
    other_activities: str | None = None
    personal_details: str | None = None
    professional_details: str | None = None
