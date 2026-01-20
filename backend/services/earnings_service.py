"""
Earnings Service
Business logic for earnings data operations
"""

from typing import List, Optional
import datetime

from services.database import get_connection
from models.earnings import EarningsCreate, EarningsUpdate, EarningsResponse


class EarningsService:
    """Service for managing earnings data."""

    def get_all(
        self,
        start_date: Optional[datetime.date] = None,
        end_date: Optional[datetime.date] = None,
        symbol: Optional[str] = None,
        timing: Optional[str] = None
    ) -> List[EarningsResponse]:
        """Get all earnings with optional filters."""
        conn = get_connection()

        query = "SELECT id, symbol, name, date, timing FROM earnings WHERE 1=1"
        params = []

        if start_date:
            query += " AND date >= ?"
            params.append(start_date)

        if end_date:
            query += " AND date <= ?"
            params.append(end_date)

        if symbol:
            query += " AND symbol = ?"
            params.append(symbol.upper())

        if timing:
            query += " AND timing = ?"
            params.append(timing)

        query += " ORDER BY date ASC, timing ASC, symbol ASC"

        result = conn.execute(query, params).fetchall()

        return [
            EarningsResponse(
                id=row[0],
                symbol=row[1],
                name=row[2],
                date=row[3],
                timing=row[4]
            )
            for row in result
        ]

    def get_by_id(self, earnings_id: int) -> Optional[EarningsResponse]:
        """Get earnings by ID."""
        conn = get_connection()

        result = conn.execute(
            "SELECT id, symbol, name, date, timing FROM earnings WHERE id = ?",
            [earnings_id]
        ).fetchone()

        if result is None:
            return None

        return EarningsResponse(
            id=result[0],
            symbol=result[1],
            name=result[2],
            date=result[3],
            timing=result[4]
        )

    def get_by_symbol(self, symbol: str) -> List[EarningsResponse]:
        """Get all earnings for a symbol."""
        return self.get_all(symbol=symbol)

    def get_by_date_range(self, start_date: datetime.date, end_date: datetime.date) -> List[EarningsResponse]:
        """Get earnings within a date range."""
        return self.get_all(start_date=start_date, end_date=end_date)

    def create(self, earnings: EarningsCreate) -> EarningsResponse:
        """Create new earnings entry."""
        conn = get_connection()

        # Get next ID
        max_id = conn.execute("SELECT COALESCE(MAX(id), 0) FROM earnings").fetchone()[0]
        new_id = max_id + 1

        conn.execute(
            """
            INSERT INTO earnings (id, symbol, name, date, timing)
            VALUES (?, ?, ?, ?, ?)
            """,
            [new_id, earnings.symbol.upper(), earnings.name, earnings.date, earnings.timing]
        )

        return EarningsResponse(
            id=new_id,
            symbol=earnings.symbol.upper(),
            name=earnings.name,
            date=earnings.date,
            timing=earnings.timing
        )

    def update(self, earnings_id: int, earnings: EarningsUpdate) -> Optional[EarningsResponse]:
        """Update earnings entry."""
        conn = get_connection()

        # Check if exists
        existing = self.get_by_id(earnings_id)
        if existing is None:
            return None

        # Build update query
        updates = []
        params = []

        if earnings.symbol is not None:
            updates.append("symbol = ?")
            params.append(earnings.symbol.upper())

        if earnings.name is not None:
            updates.append("name = ?")
            params.append(earnings.name)

        if earnings.date is not None:
            updates.append("date = ?")
            params.append(earnings.date)

        if earnings.timing is not None:
            updates.append("timing = ?")
            params.append(earnings.timing)

        if not updates:
            return existing

        updates.append("updated_at = CURRENT_TIMESTAMP")
        params.append(earnings_id)

        query = f"UPDATE earnings SET {', '.join(updates)} WHERE id = ?"
        conn.execute(query, params)

        return self.get_by_id(earnings_id)

    def delete(self, earnings_id: int) -> bool:
        """Delete earnings entry."""
        conn = get_connection()

        result = conn.execute(
            "DELETE FROM earnings WHERE id = ? RETURNING id",
            [earnings_id]
        ).fetchone()

        return result is not None

    def bulk_create(self, earnings_list: List[EarningsCreate]) -> List[EarningsResponse]:
        """Create multiple earnings entries."""
        created = []
        for earnings in earnings_list:
            try:
                created.append(self.create(earnings))
            except Exception as e:
                # Skip duplicates
                print(f"Skipping {earnings.symbol} on {earnings.date}: {e}")
        return created

    def get_dates_with_earnings(self) -> List[datetime.date]:
        """Get all unique dates that have earnings."""
        conn = get_connection()
        result = conn.execute(
            "SELECT DISTINCT date FROM earnings ORDER BY date"
        ).fetchall()
        return [row[0] for row in result]


# Singleton instance
earnings_service = EarningsService()
