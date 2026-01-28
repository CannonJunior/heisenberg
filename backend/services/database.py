"""
Database Service
DuckDB connection and initialization
"""

import duckdb
from pathlib import Path

# Database file path
DB_PATH = Path(__file__).parent.parent.parent / "database" / "heisenberg.db"

# Global connection
_connection = None


def get_connection() -> duckdb.DuckDBPyConnection:
    """Get database connection (singleton pattern)."""
    global _connection
    if _connection is None:
        DB_PATH.parent.mkdir(parents=True, exist_ok=True)
        _connection = duckdb.connect(str(DB_PATH))
    return _connection


def init_database():
    """Initialize database schema."""
    conn = get_connection()

    # Create earnings table
    conn.execute("""
        CREATE TABLE IF NOT EXISTS earnings (
            id INTEGER PRIMARY KEY,
            symbol VARCHAR(10) NOT NULL,
            name VARCHAR(200) NOT NULL,
            date DATE NOT NULL,
            timing VARCHAR(3) NOT NULL CHECK (timing IN ('bmo', 'amc')),
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            UNIQUE(symbol, date)
        )
    """)

    # Create index for date queries
    conn.execute("""
        CREATE INDEX IF NOT EXISTS idx_earnings_date ON earnings(date)
    """)

    # Create index for symbol queries
    conn.execute("""
        CREATE INDEX IF NOT EXISTS idx_earnings_symbol ON earnings(symbol)
    """)

    # Create earnings_snapshots table - stores stock price and earnings data around earnings dates
    conn.execute("""
        CREATE SEQUENCE IF NOT EXISTS earnings_snapshots_seq START 1
    """)
    conn.execute("""
        CREATE TABLE IF NOT EXISTS earnings_snapshots (
            id INTEGER PRIMARY KEY DEFAULT nextval('earnings_snapshots_seq'),
            earnings_id INTEGER NOT NULL REFERENCES earnings(id),
            symbol VARCHAR(10) NOT NULL,
            earnings_date DATE NOT NULL,

            -- Stock price on earnings day
            price_open DECIMAL(12, 4),
            price_high DECIMAL(12, 4),
            price_low DECIMAL(12, 4),
            price_close DECIMAL(12, 4),
            volume BIGINT,

            -- Stock price on next trading day (to measure reaction)
            next_day_date DATE,
            next_day_open DECIMAL(12, 4),
            next_day_high DECIMAL(12, 4),
            next_day_low DECIMAL(12, 4),
            next_day_close DECIMAL(12, 4),
            next_day_volume BIGINT,

            -- Calculated price changes
            price_change_pct DECIMAL(8, 4),           -- Close to next day close
            gap_pct DECIMAL(8, 4),                    -- Close to next day open (overnight gap)
            intraday_move_pct DECIMAL(8, 4),          -- Next day open to close

            -- Actual earnings results
            eps_estimate DECIMAL(10, 4),
            eps_actual DECIMAL(10, 4),
            eps_surprise DECIMAL(10, 4),
            eps_surprise_pct DECIMAL(8, 4),
            revenue_estimate BIGINT,
            revenue_actual BIGINT,
            revenue_surprise_pct DECIMAL(8, 4),

            -- Meta
            pulled_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            next_day_pulled_at TIMESTAMP,

            UNIQUE(symbol, earnings_date)
        )
    """)

    # Create pull_queue table - tracks pending data pulls
    conn.execute("""
        CREATE SEQUENCE IF NOT EXISTS pull_queue_seq START 1
    """)
    conn.execute("""
        CREATE TABLE IF NOT EXISTS pull_queue (
            id INTEGER PRIMARY KEY DEFAULT nextval('pull_queue_seq'),
            symbol VARCHAR(10) NOT NULL,
            target_date DATE NOT NULL,
            pull_type VARCHAR(20) NOT NULL,  -- 'earnings_day', 'next_day'
            earnings_id INTEGER REFERENCES earnings(id),
            status VARCHAR(20) DEFAULT 'pending',  -- 'pending', 'processing', 'completed', 'failed'
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            processed_at TIMESTAMP,
            error_message TEXT,

            UNIQUE(symbol, target_date, pull_type)
        )
    """)

    print(f"Database initialized: {DB_PATH}")


def close_connection():
    """Close database connection."""
    global _connection
    if _connection is not None:
        _connection.close()
        _connection = None
