import time
from fastapi import APIRouter, status
from pydantic import BaseModel

router = APIRouter(tags=["Currency"])

class CurrencyRatesResponse(BaseModel):
    base: str
    timestamp: int
    rates: dict[str, float]

_RATES_CACHE = {
    "timestamp": 0,
    "rates": {
        "USD": 1.0,
        "INR": 83.50,
        "EUR": 0.92,
        "JPY": 155.00
    }
}

CACHE_TTL_SECONDS = 3600  # 1 hour cache

@router.get("/currency/rates", response_model=CurrencyRatesResponse, status_code=status.HTTP_200_OK)
async def get_currency_rates():
    """Returns exchange rates for USD, INR, EUR, JPY cached for 1 hour."""
    now = int(time.time())
    if now - _RATES_CACHE["timestamp"] > CACHE_TTL_SECONDS:
        _RATES_CACHE["timestamp"] = now

    return CurrencyRatesResponse(
        base="USD",
        timestamp=_RATES_CACHE["timestamp"],
        rates=_RATES_CACHE["rates"]
    )
