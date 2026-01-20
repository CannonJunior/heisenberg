#!/usr/bin/env python3
"""
Seed Database with Initial Earnings Data
Run from project root: python database/seed_data/earnings_seed.py
"""

import sys
from pathlib import Path

# Add backend to path
backend_path = Path(__file__).parent.parent.parent / "backend"
sys.path.insert(0, str(backend_path))

from services.database import init_database, get_connection

# Earnings data for January 21-23, 2026
# Sources: Yahoo Finance, Nasdaq, Stock Analysis
EARNINGS_DATA = [
    # January 21, 2026 (Wednesday)
    ("NFLX", "Netflix, Inc.", "2026-01-21", "amc"),
    ("UAL", "United Airlines Holdings", "2026-01-21", "bmo"),
    ("PG", "Procter & Gamble", "2026-01-21", "bmo"),
    ("ABT", "Abbott Laboratories", "2026-01-21", "bmo"),

    # January 22, 2026 (Thursday)
    ("JNJ", "Johnson & Johnson", "2026-01-22", "bmo"),
    ("SCHW", "Charles Schwab Corporation", "2026-01-22", "bmo"),
    ("PLD", "Prologis, Inc.", "2026-01-22", "bmo"),
    ("TEL", "TE Connectivity Ltd.", "2026-01-22", "bmo"),
    ("TFC", "Truist Financial Corporation", "2026-01-22", "bmo"),
    ("KMI", "Kinder Morgan, Inc.", "2026-01-22", "amc"),
    ("TRV", "The Travelers Companies", "2026-01-22", "bmo"),
    ("HAL", "Halliburton Company", "2026-01-22", "bmo"),
    ("TDY", "Teledyne Technologies", "2026-01-22", "bmo"),
    ("CFG", "Citizens Financial Group", "2026-01-22", "bmo"),
    ("CACI", "CACI International Inc.", "2026-01-22", "amc"),
    ("ALLY", "Ally Financial Inc.", "2026-01-22", "bmo"),
    ("RDY", "Dr. Reddy's Laboratories", "2026-01-22", "bmo"),
    ("ONB", "Old National Bancorp", "2026-01-22", "bmo"),
    ("CSX", "CSX Corporation", "2026-01-22", "amc"),
    ("ISRG", "Intuitive Surgical", "2026-01-22", "amc"),

    # January 23, 2026 (Friday)
    ("SLB", "Schlumberger N.V.", "2026-01-23", "bmo"),
    ("ERIC", "Telefonaktiebolaget LM Ericsson", "2026-01-23", "bmo"),
    ("FCNCA", "First Citizens BancShares", "2026-01-23", "bmo"),
    ("BAH", "Booz Allen Hamilton", "2026-01-23", "bmo"),
    ("CMA", "Comerica Incorporated", "2026-01-23", "bmo"),
    ("AXP", "American Express Company", "2026-01-23", "bmo"),
    ("VZ", "Verizon Communications", "2026-01-23", "bmo"),
    ("NEE", "NextEra Energy, Inc.", "2026-01-23", "bmo"),
]


def seed_database():
    """Seed the database with initial earnings data."""
    print("Initializing database...")
    init_database()

    conn = get_connection()

    # Check if data already exists
    count = conn.execute("SELECT COUNT(*) FROM earnings").fetchone()[0]
    if count > 0:
        print(f"Database already has {count} earnings entries. Skipping seed.")
        return

    print(f"Seeding {len(EARNINGS_DATA)} earnings entries...")

    for i, (symbol, name, date, timing) in enumerate(EARNINGS_DATA, 1):
        conn.execute(
            """
            INSERT INTO earnings (id, symbol, name, date, timing)
            VALUES (?, ?, ?, ?, ?)
            """,
            [i, symbol, name, date, timing]
        )

    print(f"Successfully seeded {len(EARNINGS_DATA)} earnings entries.")

    # Verify
    result = conn.execute("SELECT COUNT(*) FROM earnings").fetchone()[0]
    print(f"Total earnings in database: {result}")


if __name__ == "__main__":
    seed_database()
