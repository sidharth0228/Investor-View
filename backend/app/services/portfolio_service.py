from typing import List
from sqlalchemy.orm import Session
from app.crud.portfolio import get_db_holdings
from app.services.yahoo_service import get_single_company_summary
from app.models.portfolio import (
    PortfolioResponse,
    PortfolioSummaryData,
    PortfolioHolding,
    AssetAllocationItem,
    PortfolioHistoryPoint
)

def get_portfolio_data(db: Session) -> PortfolioResponse:
    db_holdings = get_db_holdings(db)
    
    holdings_list: List[PortfolioHolding] = []
    total_invested = 0.0
    total_current_val = 0.0
    total_day_change = 0.0
    
    for h in db_holdings:
        summary = get_single_company_summary(h.symbol)
        curr_price = summary.currentPrice
        daily_change = summary.dailyChange
        
        invested_val = h.shares * h.buy_price
        curr_val = h.shares * curr_price
        p_l = curr_val - invested_val
        p_l_pct = (p_l / invested_val) * 100 if invested_val else 0.0
        
        total_invested += invested_val
        total_current_val += curr_val
        total_day_change += (h.shares * daily_change)
        
        holdings_list.append(
            PortfolioHolding(
                id=h.id,
                symbol=h.symbol,
                name=h.company_name,
                shares=h.shares,
                buyPrice=round(h.buy_price, 2),
                currentPrice=round(curr_price, 2),
                profitLoss=round(p_l, 2),
                profitLossPercentage=round(p_l_pct, 2),
                totalValue=round(curr_val, 2)
            )
        )
    
    total_p_l = total_current_val - total_invested
    total_p_l_pct = (total_p_l / total_invested) * 100 if total_invested else 0.0
    day_change_pct = (total_day_change / (total_current_val - total_day_change)) * 100 if (total_current_val - total_day_change) else 0.0
    
    cash_balance = 12450.00
    total_portfolio_val = total_current_val + cash_balance
    
    summary_data = PortfolioSummaryData(
        totalValue=round(total_portfolio_val, 2),
        dayChange=round(total_day_change, 2),
        dayChangePercentage=round(day_change_pct, 2),
        totalProfitLoss=round(total_p_l, 2),
        totalProfitLossPercentage=round(total_p_l_pct, 2),
        cashBalance=cash_balance,
        investedBalance=round(total_current_val, 2)
    )
    
    # Asset Allocation Weights
    allocation_list: List[AssetAllocationItem] = []
    sorted_holdings = sorted(holdings_list, key=lambda x: x.totalValue, reverse=True)
    for item in sorted_holdings[:5]:
        pct = (item.totalValue / total_current_val) * 100 if total_current_val else 0.0
        allocation_list.append(
            AssetAllocationItem(
                symbol=item.symbol,
                name=item.name,
                value=item.totalValue,
                percentage=round(pct, 1)
            )
        )
        
    # Performance History
    base_val = total_portfolio_val * 0.8
    history_list = [
        PortfolioHistoryPoint(time='Jan', value=round(base_val, 2)),
        PortfolioHistoryPoint(time='Feb', value=round(base_val * 1.03, 2)),
        PortfolioHistoryPoint(time='Mar', value=round(base_val * 1.06, 2)),
        PortfolioHistoryPoint(time='Apr', value=round(base_val * 1.04, 2)),
        PortfolioHistoryPoint(time='May', value=round(base_val * 1.12, 2)),
        PortfolioHistoryPoint(time='Jun', value=round(base_val * 1.18, 2)),
        PortfolioHistoryPoint(time='Jul', value=round(base_val * 1.23, 2)),
        PortfolioHistoryPoint(time='Aug', value=round(total_portfolio_val, 2)),
    ]

    return PortfolioResponse(
        summary=summary_data,
        holdings=holdings_list,
        allocation=allocation_list,
        history=history_list
    )
