from typing import List, Optional
from pydantic import BaseModel, Field

class HoldingCreate(BaseModel):
    symbol: str = Field(..., example="AAPL")
    company_name: str = Field(..., example="Apple Inc.")
    shares: float = Field(..., gt=0, example=10)
    buy_price: float = Field(..., gt=0, example=180.00)
    purchase_date: Optional[str] = "2024-01-15"

class HoldingUpdate(BaseModel):
    symbol: Optional[str] = None
    company_name: Optional[str] = None
    shares: Optional[float] = Field(None, gt=0)
    buy_price: Optional[float] = Field(None, gt=0)
    purchase_date: Optional[str] = None

class PortfolioHolding(BaseModel):
    id: Optional[int] = None
    symbol: str
    name: str
    shares: float
    buyPrice: float
    currentPrice: float
    profitLoss: float
    profitLossPercentage: float
    totalValue: float

class PortfolioSummaryData(BaseModel):
    totalValue: float
    dayChange: float
    dayChangePercentage: float
    totalProfitLoss: float
    totalProfitLossPercentage: float
    cashBalance: float
    investedBalance: float

class PortfolioHistoryPoint(BaseModel):
    time: str
    value: float

class AssetAllocationItem(BaseModel):
    symbol: str
    name: str
    value: float
    percentage: float

class PortfolioResponse(BaseModel):
    summary: PortfolioSummaryData
    holdings: List[PortfolioHolding]
    allocation: List[AssetAllocationItem]
    history: List[PortfolioHistoryPoint]
