from typing import List, Optional
from sqlalchemy.orm import Session
from app.models.db_portfolio import DBHolding
from app.models.portfolio import HoldingCreate, HoldingUpdate

def seed_default_holdings_if_empty(db: Session):
    if db.query(DBHolding).count() == 0:
        default_data = [
            {"symbol": "AAPL", "company_name": "Apple Inc.", "shares": 120, "buy_price": 175.40, "purchase_date": "2024-01-15"},
            {"symbol": "NVDA", "company_name": "NVIDIA Corporation", "shares": 180, "buy_price": 78.50, "purchase_date": "2024-02-10"},
            {"symbol": "MSFT", "company_name": "Microsoft Corporation", "shares": 45, "buy_price": 340.20, "purchase_date": "2023-11-20"},
            {"symbol": "GOOGL", "company_name": "Alphabet Inc.", "shares": 95, "buy_price": 138.60, "purchase_date": "2024-03-05"},
            {"symbol": "AMZN", "company_name": "Amazon.com, Inc.", "shares": 80, "buy_price": 145.20, "purchase_date": "2024-01-22"},
            {"symbol": "META", "company_name": "Meta Platforms, Inc.", "shares": 30, "buy_price": 325.00, "purchase_date": "2023-12-14"},
            {"symbol": "TSLA", "company_name": "Tesla, Inc.", "shares": 70, "buy_price": 242.00, "purchase_date": "2024-02-28"},
        ]
        for item in default_data:
            db_obj = DBHolding(**item)
            db.add(db_obj)
        db.commit()

def get_db_holdings(db: Session) -> List[DBHolding]:
    seed_default_holdings_if_empty(db)
    return db.query(DBHolding).all()

def get_db_holding_by_id(db: Session, holding_id: int) -> Optional[DBHolding]:
    return db.query(DBHolding).filter(DBHolding.id == holding_id).first()

def create_db_holding(db: Session, holding_in: HoldingCreate) -> DBHolding:
    db_obj = DBHolding(
        symbol=holding_in.symbol.upper(),
        company_name=holding_in.company_name,
        shares=holding_in.shares,
        buy_price=holding_in.buy_price,
        purchase_date=holding_in.purchase_date or "2024-01-15"
    )
    db.add(db_obj)
    db.commit()
    db.refresh(db_obj)
    return db_obj

def update_db_holding(db: Session, holding_id: int, holding_in: HoldingUpdate) -> Optional[DBHolding]:
    db_obj = get_db_holding_by_id(db, holding_id)
    if not db_obj:
        return None
    
    update_data = holding_in.model_dump(exclude_unset=True)
    if 'symbol' in update_data and update_data['symbol']:
        update_data['symbol'] = update_data['symbol'].upper()

    for field, value in update_data.items():
        setattr(db_obj, field, value)

    db.commit()
    db.refresh(db_obj)
    return db_obj

def delete_db_holding(db: Session, holding_id: int) -> bool:
    db_obj = get_db_holding_by_id(db, holding_id)
    if not db_obj:
        return False
    db.delete(db_obj)
    db.commit()
    return True
