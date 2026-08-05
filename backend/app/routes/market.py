from typing import List
from fastapi import APIRouter, status
from app.models.company import MarketMoversResponse, MarketIndexItem
from app.services.yahoo_service import get_market_movers, fetch_market_indices

router = APIRouter(tags=["Market"])

@router.get("/market-movers", response_model=MarketMoversResponse, status_code=status.HTTP_200_OK)
async def get_market_movers_endpoint():
    """Returns Top 5 Gainers and Top 5 Losers."""
    return get_market_movers()

@router.get("/market/indices", response_model=List[MarketIndexItem], status_code=status.HTTP_200_OK)
async def get_market_indices_endpoint():
    """Returns S&P 500, NASDAQ, Dow Jones, VIX, and US 10Y Yield indices."""
    return fetch_market_indices()
