import pytest
from fastapi.testclient import TestClient
from app.main import app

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

def test_get_market_movers():
    response = client.get("/api/v1/market-movers")
    assert response.status_code == 200
    data = response.json()
    assert "topGainers" in data
    assert "topLosers" in data

def test_get_currency_rates():
    response = client.get("/api/v1/currency/rates")
    assert response.status_code == 200
    data = response.json()
    assert data["base"] == "USD"
    assert "rates" in data
    assert "INR" in data["rates"]

def test_get_watchlist():
    response = client.get("/api/v1/watchlist")
    assert response.status_code == 200
    data = response.json()
    assert isinstance(data, list)
