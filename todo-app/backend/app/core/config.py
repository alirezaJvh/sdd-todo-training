from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8")

    DATABASE_URL: str
    SECRET_KEY: str
    PASSWORD_PEPPER: str
    ACCESS_TOKEN_EXPIRE_DAYS: int = 30
    ENVIRONMENT: str = "development"


settings = Settings()
