import os
from dotenv import load_dotenv

load_dotenv()

def get_allowed_origins() -> list[str]:
    raw_origins = os.getenv(
        "ALLOWED_ORIGINS",
        "http://localhost:5173,http://127.0.0.1:5173,https://investor-view.vercel.app"
    )
    if isinstance(raw_origins, str):
        return [origin.strip() for origin in raw_origins.split(",") if origin.strip()]
    return ["http://localhost:5173", "http://127.0.0.1:5173"]

class Settings:
    PROJECT_NAME: str = os.getenv("PROJECT_NAME", "Investor View API")
    VERSION: str = "1.0.0"
    TAGLINE: str = "Analyze Smarter. Invest Better."
    API_V1_STR: str = os.getenv("API_V1_STR", "/api/v1")
    HOST: str = os.getenv("HOST", "0.0.0.0")
    PORT: int = int(os.getenv("PORT", "8000"))
    ENVIRONMENT: str = os.getenv("ENVIRONMENT", "development")
    SECRET_KEY: str = os.getenv("SECRET_KEY", "default-investor-view-secret-key-change-in-production")
    
    # Strict CORS configuration supporting environment variable overrides
    ALLOWED_ORIGINS: list[str] = get_allowed_origins()

settings = Settings()
