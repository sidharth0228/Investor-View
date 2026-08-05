from typing import List
from sqlalchemy.orm import Session
from app.models.db_watchlist import DBWatchlist

def get_user_watchlist_symbols(db: Session, user_id: int) -> List[str]:
    items = db.query(DBWatchlist).filter(DBWatchlist.user_id == user_id).all()
    return [i.symbol for i in items]

def add_user_watchlist_symbol(db: Session, user_id: int, symbol: str) -> bool:
    clean_sym = symbol.upper()
    existing = db.query(DBWatchlist).filter(
        DBWatchlist.user_id == user_id,
        DBWatchlist.symbol == clean_sym
    ).first()
    if existing:
        return True
    db_obj = DBWatchlist(user_id=user_id, symbol=clean_sym)
    db.add(db_obj)
    db.commit()
    return True

def remove_user_watchlist_symbol(db: Session, user_id: int, symbol: str) -> bool:
    clean_sym = symbol.upper()
    existing = db.query(DBWatchlist).filter(
        DBWatchlist.user_id == user_id,
        DBWatchlist.symbol == clean_sym
    ).first()
    if not existing:
        return False
    db.delete(existing)
    db.commit()
    return True
