from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    app_name: str = "JapanPath Finance API"
    app_version: str = "1.0.0"
    frontend_url: str = "http://localhost:5173"

    database_url: str
    jwt_secret_key: str
    access_token_expire_minutes: int = 30

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore"
    )

settings = Settings()  # pyright: ignore[reportCallIssue]