from pydantic import BaseSettings

class Settings(BaseSettings):
    DATABASE_URL: str
    JWT_SECRET: str
    AI_SERVICE_URL: str = "https://api.openai.com/v1"
    AI_API_KEY: str
    REDIS_URL: str = "redis://localhost:6379/0"
    BACKEND_PORT: int = 8000
    CLIENT_PORT: int = 3000

    class Config:
        env_file = ".env"

settings = Settings()