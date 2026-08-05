import random
import datetime
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.user import (
    SendOTPRequest,
    SendOTPResponse,
    VerifyOTPRequest,
    GoogleAuthRequest,
    UserResponse,
    TokenResponse
)
from app.models.db_user import DBUser
from app.crud.user import (
    get_user_by_id,
    get_or_create_user_by_email,
    authenticate_or_link_google_user,
    create_otp,
    hash_otp,
    is_email_locked,
    get_latest_otp_for_email,
    get_active_otp_for_email,
    increment_otp_attempts,
    mark_otp_used,
    cleanup_expired_otps
)
from app.services.email_service import send_otp_email
from app.services.google_auth_service import verify_google_id_token
from app.utils.security import create_access_token, decode_access_token

router = APIRouter(prefix="/auth", tags=["Authentication"])
security_scheme = HTTPBearer(auto_error=False)

def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security_scheme),
    db: Session = Depends(get_db)
) -> DBUser:
    if not credentials:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication credentials were not provided",
            headers={"WWW-Authenticate": "Bearer"}
        )
    
    token = credentials.credentials
    payload = decode_access_token(token)
    if not payload or "sub" not in payload:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired authentication token",
            headers={"WWW-Authenticate": "Bearer"}
        )
    
    user_id = int(payload["sub"])
    user = get_user_by_id(db, user_id)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User associated with token not found"
        )
    
    return user

@router.post("/send-otp", response_model=SendOTPResponse, status_code=status.HTTP_200_OK)
async def send_otp(req: SendOTPRequest, db: Session = Depends(get_db)):
    """
    Generates and dispatches a 6-digit OTP verification code to the requested email.
    Applies a strict 60-second rate limit between OTP requests and 5-minute lockout on repeated failures.
    """
    normalized_email = req.email.lower().strip()
    
    # Check 5-minute brute-force lockout
    if is_email_locked(db, normalized_email):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Too many failed attempts. Please request a new OTP after 5 minutes."
        )

    # Routine cleanup of expired OTPs
    try:
        cleanup_expired_otps(db)
    except Exception:
        pass

    # Check 60-second rate limiting per email
    latest_otp = get_latest_otp_for_email(db, normalized_email)
    if latest_otp:
        time_since_creation = (datetime.datetime.utcnow() - latest_otp.created_at).total_seconds()
        if time_since_creation < 60:
            retry_after = int(60 - time_since_creation)
            raise HTTPException(
                status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                detail=f"Please wait {retry_after} second(s) before requesting a new OTP."
            )

    # Generate 6-digit numeric OTP code
    plain_otp = f"{random.randint(100000, 999999)}"

    # Store SHA-256 hashed OTP in database (expires in 5 minutes)
    create_otp(db, email=normalized_email, code=plain_otp, expires_minutes=5)

    # Dispatch OTP email (sends plain 6-digit code via SMTP)
    try:
        send_otp_email(to_email=normalized_email, otp_code=plain_otp)
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Email delivery failed: {str(e)}"
        )

    return SendOTPResponse(
        message="OTP sent successfully",
        email=normalized_email
    )

@router.post("/verify-otp", response_model=TokenResponse, status_code=status.HTTP_200_OK)
async def verify_otp(req: VerifyOTPRequest, db: Session = Depends(get_db)):
    """
    Verifies the 6-digit OTP code against SHA-256 stored hash.
    Upon successful verification:
    - Invalidates the OTP immediately.
    - Creates the user account if new, or retrieves existing user.
    - Generates and returns a JWT access token.
    """
    normalized_email = req.email.lower().strip()
    otp_input = req.otp.strip()

    # Check 5-minute brute-force lockout
    if is_email_locked(db, normalized_email):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Too many failed attempts. Please request a new OTP after 5 minutes."
        )

    active_otp = get_active_otp_for_email(db, normalized_email)
    if not active_otp:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid or expired OTP code. Please request a new code."
        )

    # Compare SHA-256 hash of user input with DB stored hash
    input_hash = hash_otp(otp_input)
    if active_otp.otp_code != input_hash:
        increment_otp_attempts(db, active_otp)
        remaining = 5 - active_otp.attempts
        if remaining <= 0:
            mark_otp_used(db, active_otp)
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Too many failed attempts. Please request a new OTP after 5 minutes."
            )
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Invalid OTP code. {remaining} attempt(s) remaining."
        )

    # Code matched! Invalidate OTP immediately (single use)
    mark_otp_used(db, active_otp)

    # Log in or create user account automatically
    user = get_or_create_user_by_email(db, email=normalized_email)

    # Issue JWT token
    token = create_access_token({"sub": str(user.id)})

    return TokenResponse(
        access_token=token,
        token_type="bearer",
        user=UserResponse.from_orm(user)
    )

@router.post("/google", response_model=TokenResponse, status_code=status.HTTP_200_OK)
async def google_auth(req: GoogleAuthRequest, db: Session = Depends(get_db)):
    """
    Authenticates a user via Google Sign-In using an OpenID Connect ID token.
    - Verifies Google ID token signature, issuer, audience, and expiration.
    - Automatically links Google ID to existing Email OTP user if email matches.
    - Creates a new user account if email is new.
    - Generates and returns a JWT access token.
    """
    payload = verify_google_id_token(req.id_token)
    user = authenticate_or_link_google_user(
        db,
        google_id=payload["google_id"],
        email=payload["email"],
        name=payload.get("name"),
        picture=payload.get("picture")
    )
    token = create_access_token({"sub": str(user.id)})
    return TokenResponse(
        access_token=token,
        token_type="bearer",
        user=UserResponse.from_orm(user)
    )

@router.get("/me", response_model=UserResponse, status_code=status.HTTP_200_OK)
async def get_me(current_user: DBUser = Depends(get_current_user)):
    """Returns profile details of the currently authenticated user."""
    return current_user
