import os
from dotenv import load_dotenv

load_dotenv()

def get_allowed_origins() -> list[str]:
    raw_origins = os.getenv(
        "ALLOWED_ORIGINS",
        "http://localhost:5173,http://127.0.0.1:5173,http://localhost:3000,http://127.0.0.1:3000,https://investor-view.vercel.app"
    )
    if isinstance(raw_origins, str):
        if raw_origins.strip() == "*":
            return ["*"]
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
    
    # SMTP Configuration for Email OTP
    SMTP_HOST: str = os.getenv("SMTP_HOST", "")
    SMTP_PORT: int = int(os.getenv("SMTP_PORT", "587"))
    SMTP_USERNAME: str = os.getenv("SMTP_USERNAME", "")
    SMTP_PASSWORD: str = os.getenv("SMTP_PASSWORD", "")
    EMAIL_FROM: str = os.getenv("EMAIL_FROM", "noreply@investorview.app")

    @property
    def is_smtp_configured(self) -> bool:
        """Returns True if minimum required SMTP credentials exist."""
        return bool(self.SMTP_HOST.strip() and self.SMTP_USERNAME.strip() and self.SMTP_PASSWORD.strip())

    # Google OAuth 2.0 Configuration
    GOOGLE_CLIENT_ID: str = os.getenv("GOOGLE_CLIENT_ID", "")

    # Strict CORS configuration supporting environment variable overrides
    ALLOWED_ORIGINS: list[str] = get_allowed_origins()

settings = Settings()
