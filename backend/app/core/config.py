from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    database_url: str = "postgresql+psycopg://road_app:change_this_password@localhost:5432/road_incidents_db"
    app_name: str = "Road Incident AI Dashboard API"
    app_env: str = "development"
    openai_api_key: str | None = None
    openai_model: str = "gpt-5.2"

    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8")


settings = Settings()
