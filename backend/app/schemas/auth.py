from pydantic import BaseModel, EmailStr


class SignUpRequest(BaseModel):
    email: EmailStr
    full_name: str
    password: str
    profession: str | None = None
    is_working: bool = False
    seeking_reason: str | None = None
    age: int | None = None
    personal_details: str | None = None
    professional_details: str | None = None


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class LoginOtpRequest(BaseModel):
    email: EmailStr
    password: str


class LoginOtpVerifyRequest(BaseModel):
    email: EmailStr
    otp_code: str


class OtpChallengeResponse(BaseModel):
    message: str
    expires_in_seconds: int
    dev_otp: str | None = None


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
