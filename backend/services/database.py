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

    print(f"Database initialized: {DB_PATH}")


def close_connection():
    """Close database connection."""
    global _connection
    if _connection is not None:
        _connection.close()
        _connection = None
