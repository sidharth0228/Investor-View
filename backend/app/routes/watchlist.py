from typing import List
from fastapi import APIRouter, Depends, status
from pydantic import BaseModel
from sqlalchemy.orm import Session
from app.database import get_db
from app.crud.watchlist import (
    get_watchlist_symbols,
    add_watchlist_symbol,
    remove_watchlist_symbol
)
from app.services.yahoo_service import get_single_company_summary
from app.models.company import CompanyListItem

router = APIRouter(tags=["Watchlist"])

class WatchlistAddRequest(BaseModel):
    symbol: str

@router.get("/watchlist", response_model=List[CompanyListItem], status_code=status.HTTP_200_OK)
async def get_watchlist(db: Session = Depends(get_db)):
    """Returns detailed market metrics for all companies in user's persistent watchlist."""
    symbols = get_watchlist_symbols(db)
    items = []
    for sym in symbols:
        summary = get_single_company_summary(sym)
        items.append(summary)
    return items

@router.post("/watchlist", status_code=status.HTTP_201_CREATED)
async def add_to_watchlist(req: WatchlistAddRequest, db: Session = Depends(get_db)):
    """Add a company symbol to user's watchlist."""
    add_watchlist_symbol(db, req.symbol)
    return {"message": f"{req.symbol.upper()} added to watchlist"}

@router.delete("/watchlist/{ticker}", status_code=status.HTTP_200_OK)
async def remove_from_watchlist(ticker: str, db: Session = Depends(get_db)):
    """Remove a company symbol from user's watchlist."""
    remove_watchlist_symbol(db, ticker)
    return {"message": f"{ticker.upper()} removed from watchlist"}
