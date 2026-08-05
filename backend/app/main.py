from fastapi import FastAPI, APIRouter, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.trustedhost import TrustedHostMiddleware
from app.config import settings
from app.database import engine, Base
from app.models import db_user, db_portfolio, db_watchlist, db_otp
from app.exceptions import AppException, app_exception_handler, global_exception_handler
from app.routes import health, companies, market, portfolio, currency, watchlist, auth

from sqlalchemy import text

# Automatically initialize database tables on startup
Base.metadata.create_all(bind=engine)

def ensure_schema_updates():
    try:
        with engine.connect() as conn:
            # Safely check existing columns on users table
            result = conn.execute(text("PRAGMA table_info(users)")).fetchall()
            existing_cols = [row[1] for row in result]
            if existing_cols:
                if "google_id" not in existing_cols:
                    conn.execute(text("ALTER TABLE users ADD COLUMN google_id VARCHAR"))
                if "auth_provider" not in existing_cols:
                    conn.execute(text("ALTER TABLE users ADD COLUMN auth_provider VARCHAR DEFAULT 'otp'"))
                if "profile_picture" not in existing_cols:
                    conn.execute(text("ALTER TABLE users ADD COLUMN profile_picture VARCHAR"))
                conn.commit()
    except Exception:
        pass

ensure_schema_updates()

app = FastAPI(
    title=settings.PROJECT_NAME,
    description=f"FastAPI Backend for Investor View - {settings.TAGLINE}",
    version=settings.VERSION,
    openapi_url=f"{settings.API_V1_STR}/openapi.json",
    docs_url=f"{settings.API_V1_STR}/docs"
)

# Trusted Host Protection
app.add_middleware(
    TrustedHostMiddleware,
    allowed_hosts=["*"] if settings.ENVIRONMENT == "development" else ["*.onrender.com", "localhost", "127.0.0.1", "*"]
)

# Security Headers Middleware
@app.middleware("http")
async def add_security_headers(request: Request, call_next):
    response = await call_next(request)
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["X-XSS-Protection"] = "1; mode=block"
    response.headers["Strict-Transport-Security"] = "max-age=31536000; includeSubDomains"
    return response

# CORS Cross-Origin Middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Custom Exception Handlers
app.add_exception_handler(AppException, app_exception_handler)
app.add_exception_handler(Exception, global_exception_handler)

# Register API v1 Routers
api_v1_router = APIRouter(prefix=settings.API_V1_STR)
api_v1_router.include_router(health.router)
api_v1_router.include_router(auth.router)
api_v1_router.include_router(companies.router)
api_v1_router.include_router(market.router)
api_v1_router.include_router(portfolio.router)
api_v1_router.include_router(currency.router)
api_v1_router.include_router(watchlist.router)

app.include_router(api_v1_router)
