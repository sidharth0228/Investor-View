from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.db_user import DBUser
from app.routes.auth import get_current_user
from app.models.portfolio import (
    PortfolioResponse,
    PortfolioSummaryData,
    PortfolioHolding,
    AssetAllocationItem,
    HoldingCreate,
    HoldingUpdate
)
from app.crud.portfolio import (
    create_user_holding,
    update_user_holding,
    delete_user_holding
)
from app.services.portfolio_service import get_portfolio_data

router = APIRouter(tags=["Portfolio"])

@router.get("/portfolio", response_model=PortfolioResponse, status_code=status.HTTP_200_OK)
async def get_portfolio_endpoint(
    db: Session = Depends(get_db),
    current_user: DBUser = Depends(get_current_user)
):
    """Returns authenticated user's Portfolio Summary, Holdings, Asset Allocation, and History."""
    return get_portfolio_data(db, current_user.id)

@router.post("/portfolio", status_code=status.HTTP_201_CREATED)
async def create_holding_endpoint(
    holding_in: HoldingCreate,
    db: Session = Depends(get_db),
    current_user: DBUser = Depends(get_current_user)
):
    """Create a new portfolio holding for current authenticated user."""
    db_obj = create_user_holding(db, current_user.id, holding_in)
    return {"message": "Holding created successfully", "id": db_obj.id, "symbol": db_obj.symbol}

@router.put("/portfolio/{holding_id}", status_code=status.HTTP_200_OK)
async def update_holding_endpoint(
    holding_id: int,
    holding_in: HoldingUpdate,
    db: Session = Depends(get_db),
    current_user: DBUser = Depends(get_current_user)
):
    """Update an existing portfolio holding owned by current user."""
    db_obj = update_user_holding(db, current_user.id, holding_id, holding_in)
    if not db_obj:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=f"Holding with ID {holding_id} not found.")
    return {"message": "Holding updated successfully", "id": db_obj.id}

@router.delete("/portfolio/{holding_id}", status_code=status.HTTP_200_OK)
async def delete_holding_endpoint(
    holding_id: int,
    db: Session = Depends(get_db),
    current_user: DBUser = Depends(get_current_user)
):
    """Delete a portfolio holding owned by current user."""
    success = delete_user_holding(db, current_user.id, holding_id)
    if not success:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=f"Holding with ID {holding_id} not found.")
    return {"message": "Holding deleted successfully", "id": holding_id}

@router.get("/portfolio/summary", response_model=PortfolioSummaryData, status_code=status.HTTP_200_OK)
async def get_portfolio_summary_endpoint(
    db: Session = Depends(get_db),
    current_user: DBUser = Depends(get_current_user)
):
    """Returns current user's portfolio summary metrics."""
    data = get_portfolio_data(db, current_user.id)
    return data.summary

@router.get("/portfolio/allocation", response_model=List[AssetAllocationItem], status_code=status.HTTP_200_OK)
async def get_portfolio_allocation_endpoint(
    db: Session = Depends(get_db),
    current_user: DBUser = Depends(get_current_user)
):
    """Returns current user's asset allocation breakdown."""
    data = get_portfolio_data(db, current_user.id)
    return data.allocation
