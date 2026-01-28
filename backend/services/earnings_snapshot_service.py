"""
Earnings Snapshot Service
Handles storing and retrieving earnings snapshot data
"""

from typing import List, Optional
from datetime import date, datetime, timedelta
import yfinance as yf
import pandas as pd

from services.database import get_connection
from models.earnings_snapshot import (
    EarningsSnapshotCreate, EarningsSnapshotUpdate, EarningsSnapshotResponse,
    PullQueueItem
)


class EarningsSnapshotService:
    """Service for managing earnings snapshots."""

    def get_by_symbol_date(self, symbol: str, earnings_date: date) -> Optional[EarningsSnapshotResponse]:
        """Get earnings snapshot by symbol and date."""
        conn = get_connection()
        result = conn.execute(
            "SELECT * FROM earnings_snapshots WHERE symbol = ? AND earnings_date = ?",
            [symbol.upper(), earnings_date]
        ).fetchone()

        if result is None:
            return None

        columns = [desc[0] for desc in conn.description]
        return EarningsSnapshotResponse(**dict(zip(columns, result)))

    def get_by_earnings_id(self, earnings_id: int) -> Optional[EarningsSnapshotResponse]:
        """Get earnings snapshot by earnings ID."""
        conn = get_connection()
        result = conn.execute(
            "SELECT * FROM earnings_snapshots WHERE earnings_id = ?",
            [earnings_id]
        ).fetchone()

        if result is None:
            return None

        columns = [desc[0] for desc in conn.description]
        return EarningsSnapshotResponse(**dict(zip(columns, result)))

    def create(self, snapshot: EarningsSnapshotCreate) -> EarningsSnapshotResponse:
        """Create new earnings snapshot."""
        conn = get_connection()

        conn.execute("""
            INSERT INTO earnings_snapshots (
                earnings_id, symbol, earnings_date,
                price_open, price_high, price_low, price_close, volume,
                eps_estimate, eps_actual, eps_surprise, eps_surprise_pct,
                revenue_estimate, revenue_actual, revenue_surprise_pct
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, [
            snapshot.earnings_id, snapshot.symbol.upper(), snapshot.earnings_date,
            snapshot.price_open, snapshot.price_high, snapshot.price_low,
            snapshot.price_close, snapshot.volume,
            snapshot.eps_estimate, snapshot.eps_actual, snapshot.eps_surprise,
            snapshot.eps_surprise_pct, snapshot.revenue_estimate, snapshot.revenue_actual,
            snapshot.revenue_surprise_pct
        ])

        return self.get_by_symbol_date(snapshot.symbol, snapshot.earnings_date)

    def update_next_day(self, symbol: str, earnings_date: date, update: EarningsSnapshotUpdate) -> Optional[EarningsSnapshotResponse]:
        """Update snapshot with next day data."""
        conn = get_connection()

        conn.execute("""
            UPDATE earnings_snapshots SET
                next_day_date = ?,
                next_day_open = ?,
                next_day_high = ?,
                next_day_low = ?,
                next_day_close = ?,
                next_day_volume = ?,
                price_change_pct = ?,
                gap_pct = ?,
                intraday_move_pct = ?,
                next_day_pulled_at = CURRENT_TIMESTAMP
            WHERE symbol = ? AND earnings_date = ?
        """, [
            update.next_day_date, update.next_day_open, update.next_day_high,
            update.next_day_low, update.next_day_close, update.next_day_volume,
            update.price_change_pct, update.gap_pct, update.intraday_move_pct,
            symbol.upper(), earnings_date
        ])

        return self.get_by_symbol_date(symbol, earnings_date)

    def get_all_for_symbol(self, symbol: str) -> List[EarningsSnapshotResponse]:
        """Get all snapshots for a symbol."""
        conn = get_connection()
        results = conn.execute(
            "SELECT * FROM earnings_snapshots WHERE symbol = ? ORDER BY earnings_date DESC",
            [symbol.upper()]
        ).fetchall()

        columns = [desc[0] for desc in conn.description]
        return [EarningsSnapshotResponse(**dict(zip(columns, row))) for row in results]

    # Pull Queue Methods

    def queue_pull(self, item: PullQueueItem) -> PullQueueItem:
        """Add item to pull queue."""
        conn = get_connection()

        try:
            conn.execute("""
                INSERT INTO pull_queue (symbol, target_date, pull_type, earnings_id, status)
                VALUES (?, ?, ?, ?, ?)
            """, [item.symbol.upper(), item.target_date, item.pull_type, item.earnings_id, item.status])
        except Exception as e:
            # Likely duplicate, update instead
            conn.execute("""
                UPDATE pull_queue SET status = 'pending', error_message = NULL
                WHERE symbol = ? AND target_date = ? AND pull_type = ?
            """, [item.symbol.upper(), item.target_date, item.pull_type])

        return self.get_queue_item(item.symbol, item.target_date, item.pull_type)

    def get_queue_item(self, symbol: str, target_date: date, pull_type: str) -> Optional[PullQueueItem]:
        """Get a specific queue item."""
        conn = get_connection()
        result = conn.execute(
            "SELECT * FROM pull_queue WHERE symbol = ? AND target_date = ? AND pull_type = ?",
            [symbol.upper(), target_date, pull_type]
        ).fetchone()

        if result is None:
            return None

        columns = [desc[0] for desc in conn.description]
        return PullQueueItem(**dict(zip(columns, result)))

    def get_pending_pulls(self, pull_type: Optional[str] = None) -> List[PullQueueItem]:
        """Get all pending pull queue items."""
        conn = get_connection()

        if pull_type:
            results = conn.execute(
                "SELECT * FROM pull_queue WHERE status = 'pending' AND pull_type = ? ORDER BY target_date",
                [pull_type]
            ).fetchall()
        else:
            results = conn.execute(
                "SELECT * FROM pull_queue WHERE status = 'pending' ORDER BY target_date"
            ).fetchall()

        columns = [desc[0] for desc in conn.description]
        return [PullQueueItem(**dict(zip(columns, row))) for row in results]

    def update_queue_status(self, item_id: int, status: str, error_message: Optional[str] = None):
        """Update queue item status."""
        conn = get_connection()
        conn.execute("""
            UPDATE pull_queue SET
                status = ?,
                processed_at = CURRENT_TIMESTAMP,
                error_message = ?
            WHERE id = ?
        """, [status, error_message, item_id])


# Singleton instance
earnings_snapshot_service = EarningsSnapshotService()
