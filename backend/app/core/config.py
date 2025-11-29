from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    project_name: str = Field("Seedream Backend", env="PROJECT_NAME")
    api_v1_str: str = Field("/api/v1", env="API_V1_STR")
    secret_key: str = Field("change-me", env="SECRET_KEY")
    access_token_expire_minutes: int = Field(30, env="ACCESS_TOKEN_EXPIRE_MINUTES")
    refresh_token_expire_days: int = Field(7, env="REFRESH_TOKEN_EXPIRE_DAYS")
    jwt_algorithm: str = Field("HS256", env="JWT_ALGORITHM")

    database_url: str = Field("sqlite:///./app.db", env="DATABASE_URL")

    ark_api_key: str | None = Field(None, env="ARK_API_KEY")
    ark_base_url: str = Field("https://ark.cn-beijing.volces.com/api/v3", env="ARK_BASE_URL")
    ark_model_id: str = Field("doubao-seedream-4-0-250828", env="ARK_MODEL_ID")

    enable_scheduler: bool = Field(False, env="ENABLE_SCHEDULER")
    enable_redis: bool = Field(False, env="ENABLE_REDIS")
    redis_host: str = Field("localhost", env="REDIS_HOST")
    redis_port: int = Field(6379, env="REDIS_PORT")
    redis_db: int = Field(0, env="REDIS_DB")
    redis_password: str | None = Field(None, env="REDIS_PASSWORD")

    oss_access_key_id: str | None = Field(None, env="OSS_ACCESS_KEY_ID")
    oss_access_key_secret: str | None = Field(None, env="OSS_ACCESS_KEY_SECRET")
    oss_bucket_name: str | None = Field(None, env="OSS_BUCKET_NAME")
    oss_endpoint: str | None = Field(None, env="OSS_ENDPOINT")

    log_level: str = Field("INFO", env="LOG_LEVEL")

    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", case_sensitive=False)


settings = Settings()
