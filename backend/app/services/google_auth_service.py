import time
import httpx
from fastapi import HTTPException, status
from app.config import settings
from app.utils.logger import logger

def verify_google_id_token(id_token: str) -> dict:
    """
    Verifies a Google ID Token on the backend using Google's OAuth2 tokeninfo endpoint.
    Strictly validates:
    - Signature & token integrity via Google endpoint
    - Token issuer ('accounts.google.com' or 'https://accounts.google.com')
    - Token expiration
    - Target audience (settings.GOOGLE_CLIENT_ID if configured)
    """
    if not id_token or not id_token.strip():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Google ID token is required"
        )

    clean_token = id_token.strip()

    try:
        # Query Google's tokeninfo API endpoint
        with httpx.Client(timeout=10.0) as client:
            response = client.get(
                "https://oauth2.googleapis.com/tokeninfo",
                params={"id_token": clean_token}
            )

        if response.status_code != 200:
            logger.warning(f"Google ID token verification failed with status {response.status_code}")
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid or expired Google ID token"
            )

        payload = response.json()

        # 1. Verify Issuer
        issuer = payload.get("iss", "")
        if issuer not in ["accounts.google.com", "https://accounts.google.com"]:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid Google token issuer"
            )

        # 2. Verify Expiration
        exp = int(payload.get("exp", 0))
        if exp <= time.time():
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Google ID token has expired"
            )

        # 3. Verify Audience (if GOOGLE_CLIENT_ID is configured)
        if settings.GOOGLE_CLIENT_ID:
            aud = payload.get("aud", "")
            if aud != settings.GOOGLE_CLIENT_ID:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="Google ID token audience mismatch"
                )

        # 4. Verify Email & Google ID presence
        email = payload.get("email", "").lower().strip()
        google_id = payload.get("sub", "").strip()

        if not email or not google_id:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Google ID token missing email or user identifier"
            )

        name = payload.get("name") or payload.get("given_name") or email.split("@")[0].capitalize()
        picture = payload.get("picture")

        return {
            "google_id": google_id,
            "email": email,
            "name": name,
            "picture": picture
        }

    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error verifying Google ID token: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Failed to verify Google ID token with authentication server"
        )
