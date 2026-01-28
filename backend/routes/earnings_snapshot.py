"""
Earnings Snapshot API Routes
REST endpoints for earnings snapshot data
"""

from fastapi import APIRouter, HTTPException
from typing import List, Optional
import datetime

from models.earnings_snapshot import EarningsSnapshotResponse, PullQueueItem
from services.earnings_snapshot_service import earnings_snapshot_service

router = APIRouter()


@router.get("/{symbol}", response_model=List[EarningsSnapshotResponse])
async def get_snapshots_for_symbol(symbol: str):
    """Get all earnings snapshots for a symbol."""
    return earnings_snapshot_service.get_all_for_symbol(symbol.upper())


@router.get("/{symbol}/{date}", response_model=EarningsSnapshotResponse)
async def get_snapshot(symbol: str, date: datetime.date):
    """Get earnings snapshot for a specific symbol and date."""
    snapshot = earnings_snapshot_service.get_by_symbol_date(symbol.upper(), date)
    if snapshot is None:
        raise HTTPException(status_code=404, detail=f"Snapshot for {symbol} on {date} not found")
    return snapshot


@router.get("/queue/pending", response_model=List[PullQueueItem])
async def get_pending_queue():
    """Get all pending pull queue items."""
    return earnings_snapshot_service.get_pending_pulls()
