from typing import List
from fastapi import APIRouter, Depends, status
from pydantic import BaseModel
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.db_user import DBUser
from app.routes.auth import get_current_user
from app.crud.watchlist import (
    get_user_watchlist_symbols,
    add_user_watchlist_symbol,
    remove_user_watchlist_symbol
)
from app.services.yahoo_service import get_single_company_summary
from app.models.company import CompanyListItem

router = APIRouter(tags=["Watchlist"])

class WatchlistAddRequest(BaseModel):
    symbol: str

@router.get("/watchlist", response_model=List[CompanyListItem], status_code=status.HTTP_200_OK)
async def get_watchlist(
    db: Session = Depends(get_db),
    current_user: DBUser = Depends(get_current_user)
):
    """Returns market metrics for all companies in user's persistent watchlist."""
    symbols = get_user_watchlist_symbols(db, current_user.id)
    items = []
    for sym in symbols:
        summary = get_single_company_summary(sym)
        items.append(summary)
    return items

@router.post("/watchlist", status_code=status.HTTP_201_CREATED)
async def add_to_watchlist(
    req: WatchlistAddRequest,
    db: Session = Depends(get_db),
    current_user: DBUser = Depends(get_current_user)
):
    """Add a company symbol to current user's watchlist."""
    add_user_watchlist_symbol(db, current_user.id, req.symbol)
    return {"message": f"{req.symbol.upper()} added to watchlist"}

@router.delete("/watchlist/{ticker}", status_code=status.HTTP_200_OK)
async def remove_from_watchlist(
    ticker: str,
    db: Session = Depends(get_db),
    current_user: DBUser = Depends(get_current_user)
):
    """Remove a company symbol from current user's watchlist."""
    remove_user_watchlist_symbol(db, current_user.id, ticker)
    return {"message": f"{ticker.upper()} removed from watchlist"}
