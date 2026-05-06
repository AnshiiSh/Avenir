from sqlalchemy import select
from sqlalchemy.orm import Session
from fastapi import APIRouter, Depends, HTTPException

from app.core.config import settings
from app.core.deps import get_current_user
from app.core.security import create_access_token, hash_password, verify_password
from app.db import get_db
from app.models.user import User
from app.schemas.auth import (
    LoginOtpRequest,
    LoginOtpVerifyRequest,
    LoginRequest,
    OtpChallengeResponse,
    SignUpRequest,
    TokenResponse,
)
from app.schemas.profile import ProfileResponse, ProfileUpdateRequest
from app.services.otp import can_resend_otp, create_login_otp, verify_login_otp

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/signup", response_model=TokenResponse)
def signup(payload: SignUpRequest, db: Session = Depends(get_db)):
    existing_user = db.scalar(select(User).where(User.email == payload.email))
    if existing_user:
        raise HTTPException(status_code=400, detail="Email already exists")

    user = User(
        email=payload.email,
        full_name=payload.full_name,
        hashed_password=hash_password(payload.password),
        profession=payload.profession,
        is_working=payload.is_working,
        seeking_reason=payload.seeking_reason,
        age=payload.age,
        personal_details=payload.personal_details,
        professional_details=payload.professional_details,
    )
    db.add(user)
    db.commit()
    token = create_access_token(subject=payload.email)
    return TokenResponse(access_token=token)


@router.post("/login", response_model=TokenResponse)
def login(payload: LoginRequest, db: Session = Depends(get_db)):
    user = db.scalar(select(User).where(User.email == payload.email))
    if not user or not verify_password(payload.password, user.hashed_password):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    token = create_access_token(subject=payload.email)
    return TokenResponse(access_token=token)


@router.post("/login/request-otp", response_model=OtpChallengeResponse)
def request_login_otp(payload: LoginOtpRequest, db: Session = Depends(get_db)):
    user = db.scalar(select(User).where(User.email == payload.email))
    if not user or not verify_password(payload.password, user.hashed_password):
        raise HTTPException(status_code=401, detail="Invalid credentials")

    can_resend, wait_seconds = can_resend_otp(payload.email)
    if not can_resend:
        raise HTTPException(
            status_code=429,
            detail=f"Please wait {wait_seconds}s before requesting another OTP",
        )

    otp_code, expires_in = create_login_otp(payload.email)
    response = OtpChallengeResponse(
        message="OTP sent successfully",
        expires_in_seconds=expires_in,
    )
    if settings.otp_debug_return_code:
        response.dev_otp = otp_code
    return response


@router.post("/login/verify-otp", response_model=TokenResponse)
def verify_login_otp_code(payload: LoginOtpVerifyRequest, db: Session = Depends(get_db)):
    user = db.scalar(select(User).where(User.email == payload.email))
    if not user:
        raise HTTPException(status_code=401, detail="Invalid credentials")

    is_valid, reason = verify_login_otp(payload.email, payload.otp_code.strip())
    if not is_valid:
        raise HTTPException(status_code=401, detail=reason)

    token = create_access_token(subject=payload.email)
    return TokenResponse(access_token=token)


@router.get("/me", response_model=ProfileResponse)
def get_profile(user: User = Depends(get_current_user)):
    return ProfileResponse.model_validate(user)


@router.put("/me", response_model=ProfileResponse)
def update_profile(
    payload: ProfileUpdateRequest,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    update_data = payload.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(user, field, value)
    db.commit()
    db.refresh(user)
    return ProfileResponse.model_validate(user)
