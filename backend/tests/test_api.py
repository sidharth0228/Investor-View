import pytest
import uuid
import hashlib
from fastapi.testclient import TestClient
from app.main import app
from app.database import get_db

client = TestClient(app)

def test_health_check():
    response = client.get("/api/v1/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] in ["healthy", "degraded"]
    assert "timestamp" in data

def test_get_companies():
    response = client.get("/api/v1/companies")
    assert response.status_code == 200
    data = response.json()
    assert isinstance(data, list)
    assert len(data) > 0

def test_get_single_company():
    response = client.get("/api/v1/company/AAPL")
    assert response.status_code == 200
    data = response.json()
    assert data["symbol"] == "AAPL"
    assert "currentPrice" in data

def test_get_currency_rates():
    response = client.get("/api/v1/currency/rates")
    assert response.status_code == 200
    data = response.json()
    assert data["base"] == "USD"

def test_otp_auth_flow_and_user_portfolio_isolation(monkeypatch):
    test_email = f"pytest_otp_{uuid.uuid4().hex[:8]}@investorview.app"
    captured_otps = {}

    def mock_send_otp_email(to_email: str, otp_code: str):
        captured_otps[to_email] = otp_code

    monkeypatch.setattr("app.routes.auth.send_otp_email", mock_send_otp_email)

    # 1. Send OTP
    send_resp = client.post("/api/v1/auth/send-otp", json={"email": test_email})
    assert send_resp.status_code == 200
    assert send_resp.json()["email"] == test_email
    assert test_email in captured_otps
    valid_code = captured_otps[test_email]
    
    # 2. Test 60-second rate limiting (Immediate resend should fail with 429)
    resend_resp = client.post("/api/v1/auth/send-otp", json={"email": test_email})
    assert resend_resp.status_code == 429
    assert "Please wait" in resend_resp.json()["detail"]

    # 3. Attempt verification with invalid code
    bad_verify_resp = client.post("/api/v1/auth/verify-otp", json={
        "email": test_email,
        "otp": "000000" if valid_code != "000000" else "111111"
    })
    assert bad_verify_resp.status_code == 400
    assert "Invalid OTP code" in bad_verify_resp.json()["detail"]

    # 4. Verify with correct code
    good_verify_resp = client.post("/api/v1/auth/verify-otp", json={
        "email": test_email,
        "otp": valid_code
    })
    assert good_verify_resp.status_code == 200
    token_data = good_verify_resp.json()
    assert "access_token" in token_data
    assert token_data["user"]["email"] == test_email
    token = token_data["access_token"]

    # 5. Verify single-use (Re-verifying should fail)
    reuse_resp = client.post("/api/v1/auth/verify-otp", json={
        "email": test_email,
        "otp": valid_code
    })
    assert reuse_resp.status_code == 400

    # 6. Test /auth/me with Bearer token
    headers = {"Authorization": f"Bearer {token}"}
    me_resp = client.get("/api/v1/auth/me", headers=headers)
    assert me_resp.status_code == 200
    assert me_resp.json()["email"] == test_email

    # 7. Test authenticated portfolio endpoint
    port_resp = client.get("/api/v1/portfolio", headers=headers)
    assert port_resp.status_code == 200
    assert "summary" in port_resp.json()

    # 8. Test authenticated watchlist endpoint
    watch_resp = client.get("/api/v1/watchlist", headers=headers)
    assert watch_resp.status_code == 200
    assert isinstance(watch_resp.json(), list)

def test_max_otp_attempts_and_lockout():
    test_email = f"pytest_max_attempts_{uuid.uuid4().hex[:8]}@investorview.app"
    client.post("/api/v1/auth/send-otp", json={"email": test_email})

    # Fail 4 consecutive verification attempts (attempts 1 to 4)
    for i in range(4):
        resp = client.post("/api/v1/auth/verify-otp", json={
            "email": test_email,
            "otp": "999999"
        })
        assert resp.status_code == 400
        assert "attempt(s) remaining" in resp.json()["detail"]

    # 5th failed attempt should trigger 5-minute lockout
    fifth_resp = client.post("/api/v1/auth/verify-otp", json={
        "email": test_email,
        "otp": "999999"
    })
    assert fifth_resp.status_code == 400
    assert "Too many failed attempts" in fifth_resp.json()["detail"]

    # Subsequent send-otp request during lockout period should be rejected
    lockout_send_resp = client.post("/api/v1/auth/send-otp", json={"email": test_email})
    assert lockout_send_resp.status_code == 400
    assert "Too many failed attempts" in lockout_send_resp.json()["detail"]

def test_google_auth_and_account_linking(monkeypatch):
    test_email = f"pytest_google_{uuid.uuid4().hex[:8]}@investorview.app"
    google_sub = f"gid_{uuid.uuid4().hex[:12]}"

    def mock_verify_google_token(id_token: str):
        return {
            "google_id": google_sub,
            "email": test_email,
            "name": "Google Test User",
            "picture": "https://lh3.googleusercontent.com/avatar_test.jpg"
        }

    monkeypatch.setattr("app.routes.auth.verify_google_id_token", mock_verify_google_token)

    # 1. First authenticate via Google Sign-In for a new email
    g_resp1 = client.post("/api/v1/auth/google", json={"id_token": "mock_valid_google_token"})
    assert g_resp1.status_code == 200
    user1 = g_resp1.json()["user"]
    assert user1["email"] == test_email
    assert user1["google_id"] == google_sub
    assert user1["auth_provider"] == "google"
    user_id_1 = user1["id"]

    # 2. Authenticate again with same Google account (should return existing user, not create duplicate)
    g_resp2 = client.post("/api/v1/auth/google", json={"id_token": "mock_valid_google_token"})
    assert g_resp2.status_code == 200
    user2 = g_resp2.json()["user"]
    assert user2["id"] == user_id_1

    # 3. Test Account Linking: Create an OTP user first, then link via Google
    otp_email = f"pytest_otp_link_{uuid.uuid4().hex[:8]}@investorview.app"
    
    # Send & Verify OTP to create existing OTP user
    captured_otps = {}
    def mock_send(to_email, otp_code):
        captured_otps[to_email] = otp_code
    monkeypatch.setattr("app.routes.auth.send_otp_email", mock_send)

    client.post("/api/v1/auth/send-otp", json={"email": otp_email})
    otp_code = captured_otps[otp_email]
    otp_verify_resp = client.post("/api/v1/auth/verify-otp", json={"email": otp_email, "otp": otp_code})
    assert otp_verify_resp.status_code == 200
    existing_otp_user = otp_verify_resp.json()["user"]
    assert existing_otp_user["auth_provider"] == "otp"

    # Now sign in via Google with the SAME email address
    link_gid = f"gid_link_{uuid.uuid4().hex[:8]}"
    def mock_verify_link_token(id_token: str):
        return {
            "google_id": link_gid,
            "email": otp_email,
            "name": "Linked Google User",
            "picture": "https://lh3.googleusercontent.com/linked_avatar.jpg"
        }
    monkeypatch.setattr("app.routes.auth.verify_google_id_token", mock_verify_link_token)

    linked_g_resp = client.post("/api/v1/auth/google", json={"id_token": "mock_link_token"})
    assert linked_g_resp.status_code == 200
    linked_user = linked_g_resp.json()["user"]
    assert linked_user["id"] == existing_otp_user["id"]  # Same DB user ID! No duplicate!
    assert linked_user["google_id"] == link_gid
    assert linked_user["auth_provider"] == "otp+google"  # Provider updated to otp+google!
