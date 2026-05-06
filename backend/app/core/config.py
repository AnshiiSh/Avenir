import json

from pydantic import Field, field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    app_name: str = "avenir-api"
    jwt_secret: str = "change-me"
    jwt_algorithm: str = "HS256"
    access_token_expire_minutes: int = 60
    database_url: str = "sqlite:///./avenir.db"
    resume_text_store_max_chars: int = 12000
    resume_text_request_max_chars: int = 50000
    run_top_matches_limit: int = 5
    otp_expire_minutes: int = 5
    otp_length: int = 6
    otp_resend_cooldown_seconds: int = 30
    otp_max_attempts: int = 5
    otp_debug_return_code: bool = True
    supabase_url: str | None = None
    supabase_service_role_key: str | None = None
    supabase_storage_bucket: str = "avenir-private"
    supabase_signed_url_ttl_seconds: int = 900
    cors_allowed_origins: list[str] = Field(
        default_factory=lambda: ["http://localhost:3000", "http://127.0.0.1:3000"]
    )

    model_config = SettingsConfigDict(env_file=".env")

    @field_validator("cors_allowed_origins", mode="before")
    @classmethod
    def parse_cors_origins(cls, value):
        if isinstance(value, str):
            value = value.strip()
            if not value:
                return []
            if value.startswith("["):
                return json.loads(value)
            return [origin.strip() for origin in value.split(",") if origin.strip()]
        return value


settings = Settings()
