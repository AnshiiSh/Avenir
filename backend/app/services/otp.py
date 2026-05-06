from __future__ import annotations

import hashlib
import secrets
from dataclasses import dataclass
from datetime import datetime, timedelta, timezone
from threading import Lock

from app.core.config import settings


@dataclass
class OtpRecord:
    code_hash: str
    expires_at: datetime
    available_at: datetime
    attempts_left: int


_otp_store: dict[str, OtpRecord] = {}
_store_lock = Lock()


def _now() -> datetime:
    return datetime.now(timezone.utc)


def _cleanup_expired(now: datetime) -> None:
    stale_keys = [email for email, record in _otp_store.items() if record.expires_at <= now]
    for email in stale_keys:
        _otp_store.pop(email, None)


def _hash_code(email: str, code: str) -> str:
    payload = f"{email}:{code}:{settings.jwt_secret}".encode("utf-8")
    return hashlib.sha256(payload).hexdigest()


def create_login_otp(email: str) -> tuple[str, int]:
    now = _now()
    code = "".join(str(secrets.randbelow(10)) for _ in range(settings.otp_length))
    expires_at = now + timedelta(minutes=settings.otp_expire_minutes)
    available_at = now + timedelta(seconds=settings.otp_resend_cooldown_seconds)
    record = OtpRecord(
        code_hash=_hash_code(email, code),
        expires_at=expires_at,
        available_at=available_at,
        attempts_left=settings.otp_max_attempts,
    )
    with _store_lock:
        _cleanup_expired(now)
        _otp_store[email] = record
    return code, int((expires_at - now).total_seconds())


def can_resend_otp(email: str) -> tuple[bool, int]:
    now = _now()
    with _store_lock:
        _cleanup_expired(now)
        record = _otp_store.get(email)
        if not record:
            return True, 0
        remaining = int((record.available_at - now).total_seconds())
        return remaining <= 0, max(remaining, 0)


def verify_login_otp(email: str, code: str) -> tuple[bool, str]:
    now = _now()
    with _store_lock:
        _cleanup_expired(now)
        record = _otp_store.get(email)
        if not record:
            return False, "OTP not found or expired"
        if record.expires_at <= now:
            _otp_store.pop(email, None)
            return False, "OTP expired"
        if record.attempts_left <= 0:
            _otp_store.pop(email, None)
            return False, "OTP attempts exceeded"
        if record.code_hash != _hash_code(email, code):
            record.attempts_left -= 1
            return False, "Invalid OTP"

        _otp_store.pop(email, None)
        return True, "OTP verified"
