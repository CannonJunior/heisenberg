"""
Earnings Data Models
Pydantic models for earnings API requests and responses
"""

from pydantic import BaseModel, Field
from typing import Optional, Literal
import datetime


class EarningsBase(BaseModel):
    """Base earnings model with common fields."""
    symbol: str = Field(..., min_length=1, max_length=10, description="Stock ticker symbol")
    name: str = Field(..., min_length=1, max_length=200, description="Company name")
    date: datetime.date = Field(..., description="Earnings report date")
    timing: Literal["bmo", "amc"] = Field(..., description="bmo=Before Market Open, amc=After Market Close")


class EarningsCreate(EarningsBase):
    """Model for creating new earnings entries."""
    pass


class EarningsUpdate(BaseModel):
    """Model for updating earnings entries."""
    symbol: Optional[str] = Field(None, min_length=1, max_length=10)
    name: Optional[str] = Field(None, min_length=1, max_length=200)
    date: Optional[datetime.date] = None
    timing: Optional[Literal["bmo", "amc"]] = None


class EarningsResponse(EarningsBase):
    """Model for earnings API responses."""
    id: int

    class Config:
        from_attributes = True


class EarningsQuery(BaseModel):
    """Query parameters for filtering earnings."""
    start_date: Optional[datetime.date] = None
    end_date: Optional[datetime.date] = None
    symbol: Optional[str] = None
    timing: Optional[Literal["bmo", "amc"]] = None
