import datetime
from sqlalchemy import Column, Integer, String, Float, DateTime
from app.database import Base

class DBHolding(Base):
    __tablename__ = "holdings"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    symbol = Column(String, nullable=False, index=True)
    company_name = Column(String, nullable=False)
    shares = Column(Float, nullable=False)
    buy_price = Column(Float, nullable=False)
    purchase_date = Column(String, nullable=False, default="2024-01-15")
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.datetime.utcnow, onupdate=datetime.datetime.utcnow)
