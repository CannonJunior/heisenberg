"""
Earnings Snapshot Models
Pydantic models for earnings snapshot data (price and results around earnings dates)
"""

from pydantic import BaseModel, Field
from typing import Optional
from datetime import date, datetime
from decimal import Decimal


class EarningsSnapshotBase(BaseModel):
    """Base earnings snapshot model."""
    symbol: str = Field(..., min_length=1, max_length=10)
    earnings_date: date

    # Stock price on earnings day
    price_open: Optional[float] = None
    price_high: Optional[float] = None
    price_low: Optional[float] = None
    price_close: Optional[float] = None
    volume: Optional[int] = None

    # Stock price on next trading day
    next_day_date: Optional[date] = None
    next_day_open: Optional[float] = None
    next_day_high: Optional[float] = None
    next_day_low: Optional[float] = None
    next_day_close: Optional[float] = None
    next_day_volume: Optional[int] = None

    # Calculated price changes
    price_change_pct: Optional[float] = None
    gap_pct: Optional[float] = None
    intraday_move_pct: Optional[float] = None

    # Actual earnings results
    eps_estimate: Optional[float] = None
    eps_actual: Optional[float] = None
    eps_surprise: Optional[float] = None
    eps_surprise_pct: Optional[float] = None
    revenue_estimate: Optional[int] = None
    revenue_actual: Optional[int] = None
    revenue_surprise_pct: Optional[float] = None


class EarningsSnapshotCreate(EarningsSnapshotBase):
    """Model for creating earnings snapshot."""
    earnings_id: int


class EarningsSnapshotUpdate(BaseModel):
    """Model for updating earnings snapshot (next day data)."""
    next_day_date: Optional[date] = None
    next_day_open: Optional[float] = None
    next_day_high: Optional[float] = None
    next_day_low: Optional[float] = None
    next_day_close: Optional[float] = None
    next_day_volume: Optional[int] = None
    price_change_pct: Optional[float] = None
    gap_pct: Optional[float] = None
    intraday_move_pct: Optional[float] = None


class EarningsSnapshotResponse(EarningsSnapshotBase):
    """Model for earnings snapshot API responses."""
    id: int
    earnings_id: int
    pulled_at: Optional[datetime] = None
    next_day_pulled_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class PullQueueItem(BaseModel):
    """Model for pull queue items."""
    id: Optional[int] = None
    symbol: str
    target_date: date
    pull_type: str  # 'earnings_day', 'next_day'
    earnings_id: Optional[int] = None
    status: str = 'pending'
    created_at: Optional[datetime] = None
    processed_at: Optional[datetime] = None
    error_message: Optional[str] = None

    class Config:
        from_attributes = True
