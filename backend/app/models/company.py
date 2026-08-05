from typing import List, Optional
from pydantic import BaseModel

class ChartPoint(BaseModel):
    time: str
    price: float

class CompanyListItem(BaseModel):
    symbol: str
    name: str
    exchange: str
    currentPrice: float
    dailyChange: float
    dailyPercentage: float
    logo: Optional[str] = None
    volume: Optional[str] = "45.2M"
    marketCap: Optional[str] = "$3.2T"
    high52W: Optional[float] = 237.23
    low52W: Optional[float] = 164.08

class CompanyDetail(BaseModel):
    symbol: str
    name: str
    exchange: str
    logo: Optional[str] = None
    currentPrice: float
    dailyChange: float
    dailyPercentage: float
    marketStatus: str
    lastUpdated: str

    openPrice: float
    previousClose: float
    dayHigh: float
    dayLow: float
    high52W: float
    low52W: float
    volume: str
    avgVolume: str
    marketCap: str
    peRatio: Optional[float] = None
    eps: Optional[float] = None
    dividendYield: Optional[str] = None
    beta: Optional[float] = None
    sharesOutstanding: Optional[str] = None

    description: str
    sector: str
    industry: str
    ceo: str
    headquarters: str
    founded: str
    employees: str
    website: str

    chartData: List[ChartPoint]

class MarketMoversResponse(BaseModel):
    topGainers: List[CompanyListItem]
    topLosers: List[CompanyListItem]

class FinancialStatementItem(BaseModel):
    metric: str
    year1: str
    year2: str
    year3: str
    year4: str
    year5: str

class FinancialsResponse(BaseModel):
    incomeStatement: List[FinancialStatementItem]
    balanceSheet: List[FinancialStatementItem]
    cashFlow: List[FinancialStatementItem]

class ValuationMetrics(BaseModel):
    peRatio: Optional[float] = None
    forwardPE: Optional[float] = None
    pegRatio: Optional[float] = None
    priceToBook: Optional[float] = None
    priceToSales: Optional[float] = None
    enterpriseValue: str
    evToRevenue: Optional[float] = None
    evToEbitda: Optional[float] = None
    marketCap: str
    bookValue: str

class PerformanceMetrics(BaseModel):
    revenueGrowth: str
    epsGrowth: str
    netIncomeGrowth: str
    operatingMargin: str
    grossMargin: str
    freeCashFlow: str
    roe: str
    roa: str
    roic: str
    debtToEquity: str
    currentRatio: str
    quickRatio: str

class DividendHistoryItem(BaseModel):
    date: str
    amount: float

class DividendInfo(BaseModel):
    dividendYield: str
    dividendRate: str
    payoutRatio: str
    exDividendDate: str
    history: List[DividendHistoryItem]

class QuarterlyEarningsItem(BaseModel):
    quarter: str
    revenue: str
    estimate: str
    eps: float
    epsEstimate: float
    surprisePercent: str

class EarningsResponse(BaseModel):
    quarterly: List[QuarterlyEarningsItem]
    upcomingDate: str

class CompetitorItem(BaseModel):
    symbol: str
    name: str
    currentPrice: float
    dailyChange: float
    dailyPercentage: float
    marketCap: str
    peRatio: Optional[float] = None
    logo: Optional[str] = None

# --- New Module Extension Models ---

class NewsArticle(BaseModel):
    headline: str
    publisher: str
    publishedTime: str
    summary: str
    url: str
    thumbnail: Optional[str] = None

class AnalystRatings(BaseModel):
    strongBuy: int
    buy: int
    hold: int
    sell: int
    strongSell: int
    avgTarget: float
    highTarget: float
    lowTarget: float
    consensus: str

class InsiderTransaction(BaseModel):
    insiderName: str
    position: str
    transactionType: str
    shares: str
    price: str
    value: str
    date: str

class InstitutionalHolder(BaseModel):
    institution: str
    sharesHeld: str
    percentage: str
    value: str
    quarter: str

class MarketIndexItem(BaseModel):
    symbol: str
    name: str
    price: float
    change: float
    percentage: float
