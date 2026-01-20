"""
Stock API Routes
REST endpoints for stock market data
"""

from fastapi import APIRouter, HTTPException
from typing import Optional

from models.stock import StockQuote, StockStatistics, EarningsHistory, AnalystEstimates, StockDetails
from services.stock_service import stock_service

router = APIRouter()


@router.get("/{symbol}", response_model=StockDetails)
async def get_stock_details(symbol: str):
    """Get complete stock details including quote, statistics, earnings history, and analyst estimates."""
    details = stock_service.get_stock_details(symbol.upper())
    if details is None:
        raise HTTPException(status_code=404, detail=f"Stock {symbol} not found")
    return details


@router.get("/{symbol}/quote", response_model=StockQuote)
async def get_stock_quote(symbol: str):
    """Get current stock quote."""
    quote = stock_service.get_quote(symbol.upper())
    if quote is None:
        raise HTTPException(status_code=404, detail=f"Quote for {symbol} not found")
    return quote


@router.get("/{symbol}/statistics", response_model=StockStatistics)
async def get_stock_statistics(symbol: str):
    """Get comparative stock statistics including moving averages."""
    stats = stock_service.get_statistics(symbol.upper())
    if stats is None:
        raise HTTPException(status_code=404, detail=f"Statistics for {symbol} not found")
    return stats


@router.get("/{symbol}/earnings-history", response_model=EarningsHistory)
async def get_earnings_history(symbol: str):
    """Get historical earnings reports."""
    history = stock_service.get_earnings_history(symbol.upper())
    if history is None:
        raise HTTPException(status_code=404, detail=f"Earnings history for {symbol} not found")
    return history


@router.get("/{symbol}/analyst-estimates", response_model=AnalystEstimates)
async def get_analyst_estimates(symbol: str):
    """Get analyst estimates and ratings."""
    estimates = stock_service.get_analyst_estimates(symbol.upper())
    if estimates is None:
        raise HTTPException(status_code=404, detail=f"Analyst estimates for {symbol} not found")
    return estimates
