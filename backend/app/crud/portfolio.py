from typing import List, Optional
from sqlalchemy.orm import Session
from app.models.db_portfolio import DBPortfolio
from app.models.portfolio import HoldingCreate, HoldingUpdate

def get_user_holdings(db: Session, user_id: int) -> List[DBPortfolio]:
    return db.query(DBPortfolio).filter(DBPortfolio.user_id == user_id).all()

def get_user_holding_by_id(db: Session, user_id: int, holding_id: int) -> Optional[DBPortfolio]:
    return db.query(DBPortfolio).filter(DBPortfolio.id == holding_id, DBPortfolio.user_id == user_id).first()

def create_user_holding(db: Session, user_id: int, holding_in: HoldingCreate) -> DBPortfolio:
    db_obj = DBPortfolio(
        user_id=user_id,
        symbol=holding_in.symbol.upper(),
        company_name=holding_in.company_name,
        shares=holding_in.shares,
        buy_price=holding_in.buy_price
    )
    db.add(db_obj)
    db.commit()
    db.refresh(db_obj)
    return db_obj

def update_user_holding(db: Session, user_id: int, holding_id: int, holding_in: HoldingUpdate) -> Optional[DBPortfolio]:
    db_obj = get_user_holding_by_id(db, user_id, holding_id)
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

def delete_user_holding(db: Session, user_id: int, holding_id: int) -> bool:
    db_obj = get_user_holding_by_id(db, user_id, holding_id)
    if not db_obj:
        return False
    db.delete(db_obj)
    db.commit()
    return True
