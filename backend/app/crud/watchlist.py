from typing import List
from sqlalchemy.orm import Session
from app.models.db_watchlist import DBWatchlist

def get_watchlist_symbols(db: Session) -> List[str]:
    if db.query(DBWatchlist).count() == 0:
        # Seed default watchlist tickers
        defaults = ["AAPL", "NVDA", "MSFT", "GOOGL", "AMZN"]
        for sym in defaults:
            db.add(DBWatchlist(symbol=sym))
        db.commit()
    items = db.query(DBWatchlist).all()
    return [i.symbol for i in items]

def add_watchlist_symbol(db: Session, symbol: str) -> bool:
    clean_sym = symbol.upper()
    existing = db.query(DBWatchlist).filter(DBWatchlist.symbol == clean_sym).first()
    if existing:
        return True
    db_obj = DBWatchlist(symbol=clean_sym)
    db.add(db_obj)
    db.commit()
    return True

def remove_watchlist_symbol(db: Session, symbol: str) -> bool:
    clean_sym = symbol.upper()
    existing = db.query(DBWatchlist).filter(DBWatchlist.symbol == clean_sym).first()
    if not existing:
        return False
    db.delete(existing)
    db.commit()
    return True
