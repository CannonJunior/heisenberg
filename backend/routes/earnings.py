"""
Earnings API Routes
REST endpoints for earnings data
"""

from fastapi import APIRouter, HTTPException, Query
from typing import List, Optional
import datetime

from models.earnings import EarningsCreate, EarningsUpdate, EarningsResponse
from services.earnings_service import earnings_service

router = APIRouter()


@router.get("", response_model=List[EarningsResponse])
async def get_earnings(
    start_date: Optional[datetime.date] = Query(None, description="Filter by start date"),
    end_date: Optional[datetime.date] = Query(None, description="Filter by end date"),
    symbol: Optional[str] = Query(None, description="Filter by stock symbol"),
    timing: Optional[str] = Query(None, description="Filter by timing (bmo/amc)")
):
    """Get all earnings with optional filters."""
    return earnings_service.get_all(
        start_date=start_date,
        end_date=end_date,
        symbol=symbol,
        timing=timing
    )


@router.get("/dates", response_model=List[datetime.date])
async def get_earnings_dates():
    """Get all dates that have earnings scheduled."""
    return earnings_service.get_dates_with_earnings()


@router.get("/{earnings_id}", response_model=EarningsResponse)
async def get_earnings_by_id(earnings_id: int):
    """Get earnings by ID."""
    earnings = earnings_service.get_by_id(earnings_id)
    if earnings is None:
        raise HTTPException(status_code=404, detail="Earnings not found")
    return earnings


@router.get("/symbol/{symbol}", response_model=List[EarningsResponse])
async def get_earnings_by_symbol(symbol: str):
    """Get all earnings for a specific symbol."""
    return earnings_service.get_by_symbol(symbol)


@router.post("", response_model=EarningsResponse, status_code=201)
async def create_earnings(earnings: EarningsCreate):
    """Create new earnings entry."""
    try:
        return earnings_service.create(earnings)
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.post("/bulk", response_model=List[EarningsResponse], status_code=201)
async def bulk_create_earnings(earnings_list: List[EarningsCreate]):
    """Create multiple earnings entries."""
    return earnings_service.bulk_create(earnings_list)


@router.put("/{earnings_id}", response_model=EarningsResponse)
async def update_earnings(earnings_id: int, earnings: EarningsUpdate):
    """Update earnings entry."""
    updated = earnings_service.update(earnings_id, earnings)
    if updated is None:
        raise HTTPException(status_code=404, detail="Earnings not found")
    return updated


@router.delete("/{earnings_id}", status_code=204)
async def delete_earnings(earnings_id: int):
    """Delete earnings entry."""
    if not earnings_service.delete(earnings_id):
        raise HTTPException(status_code=404, detail="Earnings not found")
    return None
