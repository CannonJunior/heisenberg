"""
Stock Data Models
Pydantic models for stock market data API responses
"""

from pydantic import BaseModel, Field
from typing import Optional, List
import datetime


class StockQuote(BaseModel):
    """Current stock quote data."""
    symbol: str
    name: str
    price: float
    change: float
    change_percent: float
    previous_close: float
    open: float
    day_high: float
    day_low: float
    volume: int
    avg_volume: int
    market_cap: Optional[int] = None
    pe_ratio: Optional[float] = None
    eps: Optional[float] = None
    dividend_yield: Optional[float] = None
    fifty_two_week_high: float
    fifty_two_week_low: float
    timestamp: datetime.datetime


class StockStatistics(BaseModel):
    """Comparative stock statistics."""
    symbol: str
    # Moving averages
    sma_50: Optional[float] = Field(None, description="50-day simple moving average")
    sma_200: Optional[float] = Field(None, description="200-day simple moving average")
    ema_50: Optional[float] = Field(None, description="50-day exponential moving average")
    ema_200: Optional[float] = Field(None, description="200-day exponential moving average")
    # Price vs moving averages
    price_vs_sma_50: Optional[float] = Field(None, description="% above/below 50-day SMA")
    price_vs_sma_200: Optional[float] = Field(None, description="% above/below 200-day SMA")
    # Volume
    avg_volume_10d: Optional[int] = Field(None, description="10-day average volume")
    avg_volume_50d: Optional[int] = Field(None, description="50-day average volume")
    avg_volume_200d: Optional[int] = Field(None, description="200-day average volume")
    # Volatility
    beta: Optional[float] = None
    # Valuation
    forward_pe: Optional[float] = None
    trailing_pe: Optional[float] = None
    peg_ratio: Optional[float] = None
    price_to_book: Optional[float] = None
    price_to_sales: Optional[float] = None
    # Profitability
    profit_margin: Optional[float] = None
    operating_margin: Optional[float] = None
    return_on_equity: Optional[float] = None
    return_on_assets: Optional[float] = None


class EarningsHistoryItem(BaseModel):
    """Single historical earnings report."""
    date: datetime.date
    quarter: str
    eps_estimate: Optional[float] = None
    eps_actual: Optional[float] = None
    surprise: Optional[float] = None
    surprise_percent: Optional[float] = None
    revenue_estimate: Optional[int] = None
    revenue_actual: Optional[int] = None


class EarningsHistory(BaseModel):
    """Historical earnings reports."""
    symbol: str
    history: List[EarningsHistoryItem]


class AnalystEstimate(BaseModel):
    """Analyst estimate for upcoming earnings."""
    period: str
    eps_estimate: Optional[float] = None
    eps_low: Optional[float] = None
    eps_high: Optional[float] = None
    num_analysts: Optional[int] = None
    growth: Optional[float] = Field(None, description="Expected YoY growth rate")
    revenue_estimate: Optional[int] = None
    revenue_low: Optional[int] = None
    revenue_high: Optional[int] = None


class AnalystRating(BaseModel):
    """Analyst rating summary."""
    symbol: str
    recommendation: Optional[str] = None  # buy, hold, sell
    target_price: Optional[float] = None
    target_low: Optional[float] = None
    target_high: Optional[float] = None
    num_analysts: Optional[int] = None
    strong_buy: Optional[int] = None
    buy: Optional[int] = None
    hold: Optional[int] = None
    sell: Optional[int] = None
    strong_sell: Optional[int] = None


class AnalystEstimates(BaseModel):
    """Analyst estimates and ratings."""
    symbol: str
    current_quarter: Optional[AnalystEstimate] = None
    next_quarter: Optional[AnalystEstimate] = None
    current_year: Optional[AnalystEstimate] = None
    next_year: Optional[AnalystEstimate] = None
    rating: Optional[AnalystRating] = None


class EarningsSnapshotSummary(BaseModel):
    """Summary of earnings day price action."""
    earnings_date: datetime.date
    # Earnings day prices
    price_open: Optional[float] = None
    price_close: Optional[float] = None
    # Next trading day prices
    next_day_date: Optional[datetime.date] = None
    next_day_open: Optional[float] = None
    next_day_close: Optional[float] = None
    # Price movement
    gap_pct: Optional[float] = Field(None, description="Overnight gap % (close to next open)")
    price_change_pct: Optional[float] = Field(None, description="Total % change (close to next close)")
    intraday_move_pct: Optional[float] = Field(None, description="Next day intraday % (open to close)")
    # Earnings results
    eps_estimate: Optional[float] = None
    eps_actual: Optional[float] = None
    eps_surprise_pct: Optional[float] = None


class StockDetails(BaseModel):
    """Complete stock details for modal display."""
    quote: StockQuote
    statistics: StockStatistics
    earnings_history: EarningsHistory
    analyst_estimates: AnalystEstimates
    # Earnings snapshots (historical price action around earnings)
    earnings_snapshots: Optional[List[EarningsSnapshotSummary]] = None
