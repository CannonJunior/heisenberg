#!/usr/bin/env python3
"""
Pull Earnings Data Script
Pulls stock price and earnings data for stocks reporting on a given date.

Usage:
    python scripts/pull_earnings_data.py                    # Pull data for today
    python scripts/pull_earnings_data.py 2026-01-21        # Pull data for specific date
    python scripts/pull_earnings_data.py --process-queue   # Process pending queue items
"""

import sys
import os
from pathlib import Path
from datetime import date, datetime, timedelta
from typing import Optional, List
import argparse

# Add backend to path
sys.path.insert(0, str(Path(__file__).parent.parent / "backend"))

import yfinance as yf
import pandas as pd
import duckdb

# Database path
DB_PATH = Path(__file__).parent.parent / "database" / "heisenberg.db"


def get_connection():
    """Get database connection."""
    return duckdb.connect(str(DB_PATH))


def get_next_trading_day(from_date: date) -> date:
    """Get the next trading day after the given date.
    Simple heuristic: skip weekends. For holidays, the data pull will just fail gracefully.
    """
    next_day = from_date + timedelta(days=1)

    # Skip weekend
    while next_day.weekday() >= 5:  # 5=Saturday, 6=Sunday
        next_day += timedelta(days=1)

    return next_day


def get_stock_data_for_date(symbol: str, target_date: date) -> dict:
    """Fetch stock OHLCV data for a specific date using yfinance."""
    try:
        ticker = yf.Ticker(symbol)

        # Get data for a range around the target date
        start = target_date - timedelta(days=5)
        end = target_date + timedelta(days=5)

        hist = ticker.history(start=start, end=end)

        if hist.empty:
            print(f"  No historical data available for {symbol}")
            return {}

        # Find the row for the target date
        target_str = target_date.strftime('%Y-%m-%d')
        matching_rows = hist[hist.index.strftime('%Y-%m-%d') == target_str]

        if matching_rows.empty:
            print(f"  No data for {symbol} on {target_date}")
            return {}

        row = matching_rows.iloc[0]

        return {
            'open': float(row['Open']),
            'high': float(row['High']),
            'low': float(row['Low']),
            'close': float(row['Close']),
            'volume': int(row['Volume'])
        }
    except Exception as e:
        print(f"  Error fetching data for {symbol}: {e}")
        return {}


def get_earnings_results(symbol: str) -> dict:
    """Fetch actual earnings results using yfinance."""
    try:
        ticker = yf.Ticker(symbol)

        # Get earnings history
        earnings = ticker.earnings_history

        if earnings is None or earnings.empty:
            return {}

        # Get most recent earnings
        latest = earnings.iloc[-1]

        eps_estimate = latest.get('epsEstimate')
        eps_actual = latest.get('epsActual')

        result = {}

        if pd.notna(eps_estimate):
            result['eps_estimate'] = float(eps_estimate)

        if pd.notna(eps_actual):
            result['eps_actual'] = float(eps_actual)

        if pd.notna(eps_estimate) and pd.notna(eps_actual) and eps_estimate != 0:
            surprise = eps_actual - eps_estimate
            surprise_pct = (surprise / abs(eps_estimate)) * 100
            result['eps_surprise'] = float(surprise)
            result['eps_surprise_pct'] = float(surprise_pct)

        return result
    except Exception as e:
        print(f"  Error fetching earnings for {symbol}: {e}")
        return {}


def pull_earnings_day_data(conn: duckdb.DuckDBPyConnection, earnings_date: date):
    """Pull stock data for all stocks reporting earnings on a given date."""
    print(f"\n{'='*60}")
    print(f"Pulling earnings data for {earnings_date}")
    print('='*60)

    # Get all earnings for the date
    earnings_list = conn.execute("""
        SELECT id, symbol, name, timing FROM earnings WHERE date = ? ORDER BY timing, symbol
    """, [earnings_date]).fetchall()

    if not earnings_list:
        print(f"No earnings found for {earnings_date}")
        return

    print(f"Found {len(earnings_list)} stocks with earnings:")
    for e in earnings_list:
        print(f"  {e[1]:6} ({e[3]}) - {e[2]}")

    print()

    next_trading_day = get_next_trading_day(earnings_date)
    print(f"Next trading day: {next_trading_day}")
    print()

    for earnings_id, symbol, name, timing in earnings_list:
        print(f"Processing {symbol} ({name})...")

        # Check if snapshot already exists
        existing = conn.execute("""
            SELECT id FROM earnings_snapshots WHERE symbol = ? AND earnings_date = ?
        """, [symbol, earnings_date]).fetchone()

        if existing:
            print(f"  Snapshot already exists, skipping...")
            continue

        # Pull stock data for earnings day
        stock_data = get_stock_data_for_date(symbol, earnings_date)

        if not stock_data:
            print(f"  Could not get stock data, skipping...")
            continue

        # Pull earnings results
        earnings_results = get_earnings_results(symbol)

        # Insert snapshot
        conn.execute("""
            INSERT INTO earnings_snapshots (
                earnings_id, symbol, earnings_date,
                price_open, price_high, price_low, price_close, volume,
                eps_estimate, eps_actual, eps_surprise, eps_surprise_pct
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, [
            earnings_id, symbol, earnings_date,
            stock_data.get('open'), stock_data.get('high'),
            stock_data.get('low'), stock_data.get('close'),
            stock_data.get('volume'),
            earnings_results.get('eps_estimate'),
            earnings_results.get('eps_actual'),
            earnings_results.get('eps_surprise'),
            earnings_results.get('eps_surprise_pct')
        ])

        print(f"  Saved: Open=${stock_data.get('open', 0):.2f}, Close=${stock_data.get('close', 0):.2f}")

        if earnings_results:
            eps_est = earnings_results.get('eps_estimate', 0)
            eps_act = earnings_results.get('eps_actual', 0)
            surprise = earnings_results.get('eps_surprise_pct', 0)
            print(f"  EPS: Est=${eps_est:.2f}, Actual=${eps_act:.2f}, Surprise={surprise:+.1f}%")

        # Queue next day data pull
        try:
            conn.execute("""
                INSERT INTO pull_queue (symbol, target_date, pull_type, earnings_id, status)
                VALUES (?, ?, 'next_day', ?, 'pending')
            """, [symbol, next_trading_day, earnings_id])
            print(f"  Queued next-day pull for {next_trading_day}")
        except:
            # Already queued
            pass

    print("\nDone!")


def process_next_day_queue(conn: duckdb.DuckDBPyConnection, target_date: Optional[date] = None):
    """Process pending next-day data pulls."""
    print(f"\n{'='*60}")
    print("Processing next-day data pull queue")
    print('='*60)

    # Get pending items
    if target_date:
        pending = conn.execute("""
            SELECT pq.id, pq.symbol, pq.target_date, pq.earnings_id, e.date as earnings_date
            FROM pull_queue pq
            JOIN earnings e ON pq.earnings_id = e.id
            WHERE pq.status = 'pending' AND pq.pull_type = 'next_day' AND pq.target_date = ?
            ORDER BY pq.target_date
        """, [target_date]).fetchall()
    else:
        pending = conn.execute("""
            SELECT pq.id, pq.symbol, pq.target_date, pq.earnings_id, e.date as earnings_date
            FROM pull_queue pq
            JOIN earnings e ON pq.earnings_id = e.id
            WHERE pq.status = 'pending' AND pq.pull_type = 'next_day'
            ORDER BY pq.target_date
        """).fetchall()

    if not pending:
        print("No pending next-day pulls in queue")
        return

    print(f"Found {len(pending)} pending items:\n")

    for queue_id, symbol, pull_date, earnings_id, earnings_date in pending:
        print(f"Processing {symbol} for {pull_date} (earnings: {earnings_date})...")

        # Mark as processing
        conn.execute("UPDATE pull_queue SET status = 'processing' WHERE id = ?", [queue_id])

        # Pull stock data for the next day
        stock_data = get_stock_data_for_date(symbol, pull_date)

        if not stock_data:
            conn.execute("""
                UPDATE pull_queue SET status = 'failed', error_message = 'No data available', processed_at = CURRENT_TIMESTAMP
                WHERE id = ?
            """, [queue_id])
            print(f"  Failed: No data available for {pull_date}")
            continue

        # Get the earnings day close price for calculations
        snapshot = conn.execute("""
            SELECT price_close FROM earnings_snapshots WHERE symbol = ? AND earnings_date = ?
        """, [symbol, earnings_date]).fetchone()

        if not snapshot or not snapshot[0]:
            conn.execute("""
                UPDATE pull_queue SET status = 'failed', error_message = 'No earnings day data', processed_at = CURRENT_TIMESTAMP
                WHERE id = ?
            """, [queue_id])
            print(f"  Failed: No earnings day data found")
            continue

        earnings_day_close = float(snapshot[0])
        next_day_open = stock_data.get('open', 0)
        next_day_close = stock_data.get('close', 0)

        # Calculate price changes
        price_change_pct = ((next_day_close - earnings_day_close) / earnings_day_close) * 100 if earnings_day_close else None
        gap_pct = ((next_day_open - earnings_day_close) / earnings_day_close) * 100 if earnings_day_close else None
        intraday_move_pct = ((next_day_close - next_day_open) / next_day_open) * 100 if next_day_open else None

        # Update the snapshot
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
            pull_date,
            stock_data.get('open'),
            stock_data.get('high'),
            stock_data.get('low'),
            stock_data.get('close'),
            stock_data.get('volume'),
            price_change_pct,
            gap_pct,
            intraday_move_pct,
            symbol,
            earnings_date
        ])

        # Mark as completed
        conn.execute("""
            UPDATE pull_queue SET status = 'completed', processed_at = CURRENT_TIMESTAMP
            WHERE id = ?
        """, [queue_id])

        print(f"  Next day: Open=${next_day_open:.2f}, Close=${next_day_close:.2f}")
        print(f"  Gap: {gap_pct:+.2f}%, Total change: {price_change_pct:+.2f}%")

    print("\nDone!")


def show_snapshots(conn: duckdb.DuckDBPyConnection, earnings_date: Optional[date] = None):
    """Show existing snapshots."""
    print(f"\n{'='*60}")
    print("Earnings Snapshots")
    print('='*60)

    if earnings_date:
        snapshots = conn.execute("""
            SELECT symbol, earnings_date, price_close, next_day_close,
                   gap_pct, price_change_pct, eps_estimate, eps_actual, eps_surprise_pct
            FROM earnings_snapshots
            WHERE earnings_date = ?
            ORDER BY symbol
        """, [earnings_date]).fetchall()
    else:
        snapshots = conn.execute("""
            SELECT symbol, earnings_date, price_close, next_day_close,
                   gap_pct, price_change_pct, eps_estimate, eps_actual, eps_surprise_pct
            FROM earnings_snapshots
            ORDER BY earnings_date DESC, symbol
            LIMIT 20
        """).fetchall()

    if not snapshots:
        print("No snapshots found")
        return

    print(f"{'Symbol':<8} {'Date':<12} {'Close':>10} {'Next':>10} {'Gap%':>8} {'Chg%':>8} {'EPSe':>8} {'EPSa':>8} {'Surp%':>8}")
    print("-" * 90)

    for s in snapshots:
        symbol, dt, close, next_close, gap, chg, eps_e, eps_a, surp = s
        print(f"{symbol:<8} {str(dt):<12} "
              f"${close or 0:>8.2f} "
              f"${next_close or 0:>8.2f} "
              f"{gap or 0:>+7.2f}% "
              f"{chg or 0:>+7.2f}% "
              f"${eps_e or 0:>7.2f} "
              f"${eps_a or 0:>7.2f} "
              f"{surp or 0:>+7.1f}%")


def main():
    parser = argparse.ArgumentParser(description="Pull earnings data for stocks")
    parser.add_argument('date', nargs='?', default=None, help='Earnings date (YYYY-MM-DD)')
    parser.add_argument('--process-queue', action='store_true', help='Process pending next-day pulls')
    parser.add_argument('--show', action='store_true', help='Show existing snapshots')
    parser.add_argument('--queue-date', type=str, help='Only process queue items for this date')

    args = parser.parse_args()

    conn = get_connection()

    # Ensure tables exist
    try:
        conn.execute("SELECT 1 FROM earnings_snapshots LIMIT 1")
    except:
        print("Initializing database tables...")
        # Run the init script
        from services.database import init_database
        init_database()

    if args.show:
        target_date = date.fromisoformat(args.date) if args.date else None
        show_snapshots(conn, target_date)
    elif args.process_queue:
        queue_date = date.fromisoformat(args.queue_date) if args.queue_date else None
        process_next_day_queue(conn, queue_date)
    else:
        # Pull earnings day data
        if args.date:
            target_date = date.fromisoformat(args.date)
        else:
            target_date = date.today()

        pull_earnings_day_data(conn, target_date)

    conn.close()


if __name__ == "__main__":
    main()
