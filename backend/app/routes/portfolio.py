from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.portfolio import (
    PortfolioResponse,
    PortfolioSummaryData,
    PortfolioHolding,
    AssetAllocationItem,
    PortfolioHistoryPoint,
    HoldingCreate,
    HoldingUpdate
)
from app.crud.portfolio import (
    create_db_holding,
    update_db_holding,
    delete_db_holding,
    get_db_holding_by_id
)
from app.services.portfolio_service import get_portfolio_data

router = APIRouter(tags=["Portfolio"])

@router.get("/portfolio", response_model=PortfolioResponse, status_code=status.HTTP_200_OK)
async def get_portfolio_endpoint(db: Session = Depends(get_db)):
    """Returns Portfolio Summary, Holdings, Asset Allocation, and Performance History."""
    return get_portfolio_data(db)

@router.post("/portfolio", status_code=status.HTTP_201_CREATED)
async def create_holding_endpoint(holding_in: HoldingCreate, db: Session = Depends(get_db)):
    """Create a new portfolio holding."""
    db_obj = create_db_holding(db, holding_in)
    return {"message": "Holding created successfully", "id": db_obj.id, "symbol": db_obj.symbol}

@router.put("/portfolio/{holding_id}", status_code=status.HTTP_200_OK)
async def update_holding_endpoint(holding_id: int, holding_in: HoldingUpdate, db: Session = Depends(get_db)):
    """Update an existing portfolio holding by ID."""
    db_obj = update_db_holding(db, holding_id, holding_in)
    if not db_obj:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=f"Holding with ID {holding_id} not found.")
    return {"message": "Holding updated successfully", "id": db_obj.id}

@router.delete("/portfolio/{holding_id}", status_code=status.HTTP_200_OK)
async def delete_holding_endpoint(holding_id: int, db: Session = Depends(get_db)):
    """Delete a portfolio holding by ID."""
    success = delete_db_holding(db, holding_id)
    if not success:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=f"Holding with ID {holding_id} not found.")
    return {"message": "Holding deleted successfully", "id": holding_id}

@router.get("/portfolio/summary", response_model=PortfolioSummaryData, status_code=status.HTTP_200_OK)
async def get_portfolio_summary_endpoint(db: Session = Depends(get_db)):
    """Returns portfolio summary metrics."""
    data = get_portfolio_data(db)
    return data.summary

@router.get("/portfolio/allocation", response_model=List[AssetAllocationItem], status_code=status.HTTP_200_OK)
async def get_portfolio_allocation_endpoint(db: Session = Depends(get_db)):
    """Returns asset allocation breakdown."""
    data = get_portfolio_data(db)
    return data.allocation

@router.get("/portfolio/history", response_model=List[PortfolioHistoryPoint], status_code=status.HTTP_200_OK)
async def get_portfolio_history_endpoint(db: Session = Depends(get_db)):
    """Returns monthly performance trajectory."""
    data = get_portfolio_data(db)
    return data.history
