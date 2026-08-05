from typing import List
from fastapi import APIRouter, status
from app.models.company import (
    CompanyListItem, CompanyDetail, ChartPoint, FinancialsResponse,
    ValuationMetrics, PerformanceMetrics, DividendInfo,
    EarningsResponse, CompetitorItem, NewsArticle, AnalystRatings,
    InsiderTransaction, InstitutionalHolder
)
from app.services.yahoo_service import (
    get_companies_list, get_company_detail, fetch_historical_chart, fetch_financials,
    fetch_valuation, fetch_performance, fetch_dividends,
    fetch_earnings, fetch_competitors, fetch_news, fetch_analyst_ratings,
    fetch_insider_transactions, fetch_institutional_holders
)

router = APIRouter(tags=["Companies"])

@router.get("/companies", response_model=List[CompanyListItem], status_code=status.HTTP_200_OK)
async def list_companies():
    """Returns company list for sidebar navigation."""
    return get_companies_list()

@router.get("/company/{ticker}", response_model=CompanyDetail, status_code=status.HTTP_200_OK)
async def get_company(ticker: str):
    """Returns full company profile, financial metrics, and chart series for a given ticker."""
    return get_company_detail(ticker)

@router.get("/company/{ticker}/chart", response_model=List[ChartPoint], status_code=status.HTTP_200_OK)
async def get_company_chart(ticker: str, timeframe: str = '1M'):
    """Returns dynamic historical chart points for a specific timeframe range (1D, 1W, 1M, 3M, 6M, 1Y, 5Y, MAX)."""
    return fetch_historical_chart(ticker, timeframe)


@router.get("/company/{ticker}/financials", response_model=FinancialsResponse, status_code=status.HTTP_200_OK)
async def get_company_financials(ticker: str):
    """Returns past 5 annual reports for Income Statement, Balance Sheet, and Cash Flow."""
    return fetch_financials(ticker)

@router.get("/company/{ticker}/valuation", response_model=ValuationMetrics, status_code=status.HTTP_200_OK)
async def get_company_valuation(ticker: str):
    """Returns valuation metrics including PE, PEG, EV/EBITDA, Book Value, and Market Cap."""
    return fetch_valuation(ticker)

@router.get("/company/{ticker}/performance", response_model=PerformanceMetrics, status_code=status.HTTP_200_OK)
async def get_company_performance(ticker: str):
    """Returns growth, operating margins, ROE, ROIC, and financial health ratios."""
    return fetch_performance(ticker)

@router.get("/company/{ticker}/dividends", response_model=DividendInfo, status_code=status.HTTP_200_OK)
async def get_company_dividends(ticker: str):
    """Returns dividend yield, rate, payout ratio, ex-date, and payout history."""
    return fetch_dividends(ticker)

@router.get("/company/{ticker}/earnings", response_model=EarningsResponse, status_code=status.HTTP_200_OK)
async def get_company_earnings(ticker: str):
    """Returns quarterly earnings history, EPS surprise %, and upcoming earnings date."""
    return fetch_earnings(ticker)

@router.get("/company/{ticker}/competitors", response_model=List[CompetitorItem], status_code=status.HTTP_200_OK)
async def get_company_competitors(ticker: str):
    """Returns 5-10 peer companies with live price, daily change %, market cap, and logo."""
    return fetch_competitors(ticker)

@router.get("/company/{ticker}/news", response_model=List[NewsArticle], status_code=status.HTTP_200_OK)
async def get_company_news(ticker: str):
    """Returns top 10 latest news articles for a company."""
    return fetch_news(ticker)

@router.get("/company/{ticker}/analyst", response_model=AnalystRatings, status_code=status.HTTP_200_OK)
async def get_company_analyst(ticker: str):
    """Returns analyst recommendations, rating distribution, and price targets."""
    return fetch_analyst_ratings(ticker)

@router.get("/company/{ticker}/insiders", response_model=List[InsiderTransaction], status_code=status.HTTP_200_OK)
async def get_company_insiders(ticker: str):
    """Returns latest insider buy/sell transactions."""
    return fetch_insider_transactions(ticker)

@router.get("/company/{ticker}/holders", response_model=List[InstitutionalHolder], status_code=status.HTTP_200_OK)
async def get_company_holders(ticker: str):
    """Returns top institutional holders and percentage owned."""
    return fetch_institutional_holders(ticker)

