import datetime
import hashlib
from typing import Optional
from sqlalchemy.orm import Session
from app.models.db_user import DBUser
from app.models.db_otp import DBOtp

def hash_otp(code: str) -> str:
    """Computes SHA-256 hash of a 6-digit OTP string."""
    return hashlib.sha256(code.strip().encode('utf-8')).hexdigest()

def get_user_by_email(db: Session, email: str) -> Optional[DBUser]:
    return db.query(DBUser).filter(DBUser.email == email.lower().strip()).first()

def get_user_by_id(db: Session, user_id: int) -> Optional[DBUser]:
    return db.query(DBUser).filter(DBUser.id == user_id).first()

def get_user_by_google_id(db: Session, google_id: str) -> Optional[DBUser]:
    return db.query(DBUser).filter(DBUser.google_id == google_id.strip()).first()

def get_or_create_user_by_email(db: Session, email: str, full_name: Optional[str] = None) -> DBUser:
    normalized_email = email.lower().strip()
    user = get_user_by_email(db, normalized_email)
    if not user:
        if not full_name:
            full_name = normalized_email.split('@')[0].capitalize()
        user = DBUser(
            email=normalized_email,
            full_name=full_name,
            password_hash="",
            auth_provider="otp"
        )
        db.add(user)
        db.commit()
        db.refresh(user)
    return user

def authenticate_or_link_google_user(
    db: Session,
    google_id: str,
    email: str,
    name: Optional[str] = None,
    picture: Optional[str] = None
) -> DBUser:
    """
    Authenticates a user via Google Sign-In.
    - If user already exists with matching google_id, updates profile picture & returns.
    - If user exists with matching email (from Email OTP), links google_id and sets auth_provider="otp+google".
    - If email is new, creates a new account with auth_provider="google".
    Never creates duplicate user accounts for the same email address.
    """
    normalized_email = email.lower().strip()
    clean_google_id = google_id.strip()

    # 1. Check if user exists by google_id
    user_by_gid = get_user_by_google_id(db, clean_google_id)
    if user_by_gid:
        if picture and user_by_gid.profile_picture != picture:
            user_by_gid.profile_picture = picture
        if name and not user_by_gid.full_name:
            user_by_gid.full_name = name
        db.commit()
        db.refresh(user_by_gid)
        return user_by_gid

    # 2. Check if user exists by email (Account Linking)
    existing_email_user = get_user_by_email(db, normalized_email)
    if existing_email_user:
        existing_email_user.google_id = clean_google_id
        if picture:
            existing_email_user.profile_picture = picture
        if name and not existing_email_user.full_name:
            existing_email_user.full_name = name
        if existing_email_user.auth_provider == "otp":
            existing_email_user.auth_provider = "otp+google"
        db.commit()
        db.refresh(existing_email_user)
        return existing_email_user

    # 3. Create new user account for new email
    new_user = DBUser(
        email=normalized_email,
        full_name=name or normalized_email.split('@')[0].capitalize(),
        google_id=clean_google_id,
        auth_provider="google",
        profile_picture=picture,
        password_hash=""
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    return new_user

def invalidate_otps_for_email(db: Session, email: str) -> None:
    normalized_email = email.lower().strip()
    db.query(DBOtp).filter(
        DBOtp.email == normalized_email,
        DBOtp.is_used == False
    ).update({"is_used": True}, synchronize_session=False)
    db.commit()

def is_email_locked(db: Session, email: str) -> bool:
    """
    Checks if verification is locked out for 5 minutes after 5 failed attempts.
    """
    normalized_email = email.lower().strip()
    five_minutes_ago = datetime.datetime.utcnow() - datetime.timedelta(minutes=5)
    locked_otp = db.query(DBOtp).filter(
        DBOtp.email == normalized_email,
        DBOtp.attempts >= 5,
        DBOtp.created_at > five_minutes_ago
    ).first()
    return locked_otp is not None

def create_otp(db: Session, email: str, code: str, expires_minutes: int = 5) -> DBOtp:
    normalized_email = email.lower().strip()
    # First invalidate previous unused OTPs for this email
    invalidate_otps_for_email(db, normalized_email)
    
    expires_at = datetime.datetime.utcnow() + datetime.timedelta(minutes=expires_minutes)
    hashed_code = hash_otp(code)
    otp_obj = DBOtp(
        email=normalized_email,
        otp_code=hashed_code,
        expires_at=expires_at,
        attempts=0,
        is_used=False
    )
    db.add(otp_obj)
    db.commit()
    db.refresh(otp_obj)
    return otp_obj

def get_latest_otp_for_email(db: Session, email: str) -> Optional[DBOtp]:
    normalized_email = email.lower().strip()
    return db.query(DBOtp).filter(
        DBOtp.email == normalized_email
    ).order_by(DBOtp.created_at.desc()).first()

def get_active_otp_for_email(db: Session, email: str) -> Optional[DBOtp]:
    normalized_email = email.lower().strip()
    now = datetime.datetime.utcnow()
    return db.query(DBOtp).filter(
        DBOtp.email == normalized_email,
        DBOtp.is_used == False,
        DBOtp.attempts < 5,
        DBOtp.expires_at > now
    ).order_by(DBOtp.created_at.desc()).first()

def increment_otp_attempts(db: Session, otp_obj: DBOtp) -> None:
    otp_obj.attempts += 1
    db.commit()
    db.refresh(otp_obj)

def mark_otp_used(db: Session, otp_obj: DBOtp) -> None:
    otp_obj.is_used = True
    db.commit()
    db.refresh(otp_obj)

def cleanup_expired_otps(db: Session) -> None:
    now = datetime.datetime.utcnow()
    db.query(DBOtp).filter(DBOtp.expires_at < now).delete(synchronize_session=False)
    db.commit()
