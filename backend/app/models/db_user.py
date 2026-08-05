import datetime
from sqlalchemy import Column, Integer, String, DateTime
from sqlalchemy.orm import relationship
from app.database import Base

class DBUser(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    full_name = Column(String, nullable=True)
    email = Column(String, nullable=False, unique=True, index=True)
    password_hash = Column(String, nullable=True)
    google_id = Column(String, nullable=True, index=True)
    auth_provider = Column(String, default="otp", nullable=False)
    profile_picture = Column(String, nullable=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    # Relationships
    holdings = relationship("DBPortfolio", back_populates="user", cascade="all, delete-orphan")
    watchlist = relationship("DBWatchlist", back_populates="user", cascade="all, delete-orphan")
