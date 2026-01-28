#!/usr/bin/env python3
"""
Add Earnings Data for January 27 - February 28, 2026
Sources: Yahoo Finance, Nasdaq, MarketBeat, TipRanks, Earnings Whispers
"""

import sys
from pathlib import Path

# Add backend to path
backend_path = Path(__file__).parent.parent / "backend"
sys.path.insert(0, str(backend_path))

from services.database import get_connection

# New earnings data for January 27 - February 28, 2026
NEW_EARNINGS_DATA = [
    # =========================================================================
    # January 27, 2026 (Monday)
    # =========================================================================
    ("TXN", "Texas Instruments Incorporated", "2026-01-27", "amc"),
    ("STX", "Seagate Technology Holdings", "2026-01-27", "amc"),
    ("PPG", "PPG Industries, Inc.", "2026-01-27", "amc"),
    ("LOGI", "Logitech International S.A.", "2026-01-27", "amc"),
    ("BXP", "Boston Properties, Inc.", "2026-01-27", "amc"),
    ("QRVO", "Qorvo, Inc.", "2026-01-27", "amc"),
    ("FFIV", "F5, Inc.", "2026-01-27", "amc"),
    ("NUE", "Nucor Corporation", "2026-01-27", "bmo"),
    ("SYF", "Synchrony Financial", "2026-01-27", "bmo"),
    ("PCAR", "PACCAR Inc", "2026-01-27", "bmo"),

    # =========================================================================
    # January 28, 2026 (Tuesday) - Big Tech Day
    # =========================================================================
    ("MSFT", "Microsoft Corporation", "2026-01-28", "amc"),
    ("META", "Meta Platforms, Inc.", "2026-01-28", "amc"),
    ("TSLA", "Tesla, Inc.", "2026-01-28", "amc"),
    ("IBM", "International Business Machines", "2026-01-28", "amc"),
    ("LRCX", "Lam Research Corporation", "2026-01-28", "amc"),
    ("NOW", "ServiceNow, Inc.", "2026-01-28", "amc"),
    ("SBUX", "Starbucks Corporation", "2026-01-28", "amc"),
    ("LVS", "Las Vegas Sands Corp.", "2026-01-28", "amc"),
    ("T", "AT&T Inc.", "2026-01-28", "bmo"),
    ("DHR", "Danaher Corporation", "2026-01-28", "bmo"),
    ("GD", "General Dynamics Corporation", "2026-01-28", "bmo"),
    ("ADP", "Automatic Data Processing", "2026-01-28", "bmo"),
    ("WM", "Waste Management, Inc.", "2026-01-28", "bmo"),
    ("APH", "Amphenol Corporation", "2026-01-28", "bmo"),
    ("ELV", "Elevance Health, Inc.", "2026-01-28", "bmo"),
    ("GEV", "GE Vernova Inc.", "2026-01-28", "bmo"),

    # =========================================================================
    # January 29, 2026 (Wednesday) - Apple Day
    # =========================================================================
    ("AAPL", "Apple Inc.", "2026-01-29", "amc"),
    ("V", "Visa Inc.", "2026-01-29", "amc"),
    ("WDC", "Western Digital Corporation", "2026-01-29", "amc"),
    ("MA", "Mastercard Incorporated", "2026-01-29", "bmo"),
    ("CAT", "Caterpillar Inc.", "2026-01-29", "bmo"),
    ("LMT", "Lockheed Martin Corporation", "2026-01-29", "bmo"),
    ("HON", "Honeywell International Inc.", "2026-01-29", "bmo"),
    ("CMCSA", "Comcast Corporation", "2026-01-29", "bmo"),
    ("TMO", "Thermo Fisher Scientific Inc.", "2026-01-29", "bmo"),
    ("BX", "Blackstone Inc.", "2026-01-29", "bmo"),
    ("RCL", "Royal Caribbean Cruises Ltd.", "2026-01-29", "bmo"),
    ("DOW", "Dow Inc.", "2026-01-29", "bmo"),
    ("VLO", "Valero Energy Corporation", "2026-01-29", "bmo"),
    ("MO", "Altria Group, Inc.", "2026-01-29", "bmo"),
    ("NDAQ", "Nasdaq, Inc.", "2026-01-29", "bmo"),
    ("TMUS", "T-Mobile US, Inc.", "2026-01-29", "bmo"),
    ("KDP", "Keurig Dr Pepper Inc.", "2026-01-29", "bmo"),

    # =========================================================================
    # January 30, 2026 (Thursday)
    # =========================================================================
    ("XOM", "Exxon Mobil Corporation", "2026-01-30", "bmo"),
    ("CVX", "Chevron Corporation", "2026-01-30", "bmo"),
    ("CL", "Colgate-Palmolive Company", "2026-01-30", "bmo"),
    ("REGN", "Regeneron Pharmaceuticals", "2026-01-30", "bmo"),
    ("UPS", "United Parcel Service, Inc.", "2026-01-30", "bmo"),
    ("MCD", "McDonald's Corporation", "2026-01-30", "bmo"),
    ("INTC", "Intel Corporation", "2026-01-30", "amc"),
    ("SOFI", "SoFi Technologies, Inc.", "2026-01-30", "amc"),
    ("KHC", "The Kraft Heinz Company", "2026-01-30", "bmo"),
    ("LHX", "L3Harris Technologies", "2026-01-30", "bmo"),
    ("DTE", "DTE Energy Company", "2026-01-30", "bmo"),
    ("ETR", "Entergy Corporation", "2026-01-30", "bmo"),

    # =========================================================================
    # February 3, 2026 (Monday)
    # =========================================================================
    ("AMD", "Advanced Micro Devices, Inc.", "2026-02-03", "amc"),
    ("PYPL", "PayPal Holdings, Inc.", "2026-02-03", "amc"),
    ("PLTR", "Palantir Technologies Inc.", "2026-02-03", "amc"),
    ("PFE", "Pfizer Inc.", "2026-02-03", "bmo"),
    ("TYL", "Tyler Technologies, Inc.", "2026-02-03", "amc"),
    ("NXP", "NXP Semiconductors N.V.", "2026-02-03", "amc"),
    ("SPOT", "Spotify Technology S.A.", "2026-02-03", "bmo"),
    ("BSX", "Boston Scientific Corporation", "2026-02-03", "bmo"),
    ("SYK", "Stryker Corporation", "2026-02-03", "bmo"),

    # =========================================================================
    # February 4, 2026 (Tuesday) - Alphabet Day
    # =========================================================================
    ("GOOGL", "Alphabet Inc.", "2026-02-04", "amc"),
    ("GOOG", "Alphabet Inc. Class C", "2026-02-04", "amc"),
    ("QCOM", "QUALCOMM Incorporated", "2026-02-04", "amc"),
    ("UBER", "Uber Technologies, Inc.", "2026-02-04", "bmo"),
    ("GM", "General Motors Company", "2026-02-04", "bmo"),
    ("F", "Ford Motor Company", "2026-02-04", "amc"),
    ("LLY", "Eli Lilly and Company", "2026-02-04", "bmo"),
    ("MRK", "Merck & Co., Inc.", "2026-02-04", "bmo"),

    # =========================================================================
    # February 5, 2026 (Wednesday) - Amazon Day
    # =========================================================================
    ("AMZN", "Amazon.com, Inc.", "2026-02-05", "amc"),
    ("DIS", "The Walt Disney Company", "2026-02-05", "amc"),
    ("ARM", "Arm Holdings plc", "2026-02-05", "amc"),
    ("FTNT", "Fortinet, Inc.", "2026-02-05", "amc"),
    ("BMY", "Bristol-Myers Squibb Company", "2026-02-05", "bmo"),
    ("ABBV", "AbbVie Inc.", "2026-02-05", "bmo"),
    ("CME", "CME Group Inc.", "2026-02-05", "bmo"),
    ("ICE", "Intercontinental Exchange", "2026-02-05", "bmo"),

    # =========================================================================
    # February 6, 2026 (Thursday)
    # =========================================================================
    ("AMGN", "Amgen Inc.", "2026-02-06", "amc"),
    ("ANET", "Arista Networks, Inc.", "2026-02-06", "amc"),
    ("PINS", "Pinterest, Inc.", "2026-02-06", "amc"),
    ("LIN", "Linde plc", "2026-02-06", "bmo"),
    ("HUM", "Humana Inc.", "2026-02-06", "bmo"),
    ("CI", "Cigna Group", "2026-02-06", "bmo"),
    ("MDT", "Medtronic plc", "2026-02-06", "bmo"),
    ("EXPD", "Expeditors International", "2026-02-06", "amc"),

    # =========================================================================
    # February 10, 2026 (Monday)
    # =========================================================================
    ("MU", "Micron Technology, Inc.", "2026-02-10", "amc"),
    ("ON", "ON Semiconductor Corporation", "2026-02-10", "bmo"),
    ("VRTX", "Vertex Pharmaceuticals", "2026-02-10", "bmo"),
    ("MCK", "McKesson Corporation", "2026-02-10", "bmo"),
    ("CLX", "The Clorox Company", "2026-02-10", "bmo"),

    # =========================================================================
    # February 11, 2026 (Tuesday)
    # =========================================================================
    ("SHOP", "Shopify Inc.", "2026-02-11", "bmo"),
    ("MELI", "MercadoLibre, Inc.", "2026-02-11", "amc"),
    ("CMG", "Chipotle Mexican Grill", "2026-02-11", "amc"),
    ("CVS", "CVS Health Corporation", "2026-02-11", "bmo"),
    ("MAR", "Marriott International", "2026-02-11", "bmo"),
    ("BIIB", "Biogen Inc.", "2026-02-11", "bmo"),
    ("LYFT", "Lyft, Inc.", "2026-02-11", "amc"),

    # =========================================================================
    # February 12, 2026 (Wednesday)
    # =========================================================================
    ("CSCO", "Cisco Systems, Inc.", "2026-02-12", "amc"),
    ("PANW", "Palo Alto Networks", "2026-02-12", "amc"),
    ("DXCM", "DexCom, Inc.", "2026-02-12", "amc"),
    ("MGM", "MGM Resorts International", "2026-02-12", "amc"),
    ("ABNB", "Airbnb, Inc.", "2026-02-12", "amc"),
    ("COIN", "Coinbase Global, Inc.", "2026-02-12", "amc"),
    ("TWLO", "Twilio Inc.", "2026-02-12", "amc"),
    ("ROKU", "Roku, Inc.", "2026-02-12", "amc"),

    # =========================================================================
    # February 13, 2026 (Thursday)
    # =========================================================================
    ("DDOG", "Datadog, Inc.", "2026-02-13", "bmo"),
    ("WDAY", "Workday, Inc.", "2026-02-13", "amc"),
    ("TTD", "The Trade Desk, Inc.", "2026-02-13", "amc"),
    ("DE", "Deere & Company", "2026-02-13", "bmo"),
    ("AMAT", "Applied Materials, Inc.", "2026-02-13", "amc"),
    ("PEP", "PepsiCo, Inc.", "2026-02-13", "bmo"),

    # =========================================================================
    # February 18, 2026 (Tuesday)
    # =========================================================================
    ("WMT", "Walmart Inc.", "2026-02-18", "bmo"),
    ("HD", "The Home Depot, Inc.", "2026-02-18", "bmo"),
    ("MED", "Medifast, Inc.", "2026-02-18", "bmo"),
    ("BKNG", "Booking Holdings Inc.", "2026-02-18", "amc"),

    # =========================================================================
    # February 19, 2026 (Wednesday)
    # =========================================================================
    ("TGT", "Target Corporation", "2026-02-19", "bmo"),
    ("SNPS", "Synopsys, Inc.", "2026-02-19", "amc"),
    ("TJX", "The TJX Companies, Inc.", "2026-02-19", "bmo"),
    ("ADI", "Analog Devices, Inc.", "2026-02-19", "bmo"),
    ("ETSY", "Etsy, Inc.", "2026-02-19", "amc"),
    ("RIVN", "Rivian Automotive, Inc.", "2026-02-19", "amc"),

    # =========================================================================
    # February 20, 2026 (Thursday)
    # =========================================================================
    ("INTU", "Intuit Inc.", "2026-02-20", "amc"),
    ("MRNA", "Moderna, Inc.", "2026-02-20", "bmo"),
    ("NTES", "NetEase, Inc.", "2026-02-20", "bmo"),
    ("BIDU", "Baidu, Inc.", "2026-02-20", "bmo"),
    ("SQ", "Block, Inc.", "2026-02-20", "amc"),
    ("MRVL", "Marvell Technology, Inc.", "2026-02-20", "amc"),
    ("LCID", "Lucid Group, Inc.", "2026-02-20", "amc"),

    # =========================================================================
    # February 24, 2026 (Monday)
    # =========================================================================
    ("CRWD", "CrowdStrike Holdings, Inc.", "2026-02-24", "amc"),
    ("OKTA", "Okta, Inc.", "2026-02-24", "amc"),
    ("ZM", "Zoom Video Communications", "2026-02-24", "amc"),
    ("DASH", "DoorDash, Inc.", "2026-02-24", "amc"),
    ("LOW", "Lowe's Companies, Inc.", "2026-02-24", "bmo"),
    ("ZS", "Zscaler, Inc.", "2026-02-24", "amc"),

    # =========================================================================
    # February 25, 2026 (Wednesday) - NVIDIA Day
    # =========================================================================
    ("NVDA", "NVIDIA Corporation", "2026-02-25", "amc"),
    ("CRM", "Salesforce, Inc.", "2026-02-25", "amc"),
    ("SNOW", "Snowflake Inc.", "2026-02-25", "amc"),
    ("TJX", "TJX Companies", "2026-02-25", "bmo"),
    ("DELL", "Dell Technologies Inc.", "2026-02-25", "amc"),
    ("HPQ", "HP Inc.", "2026-02-25", "amc"),
    ("SPLK", "Splunk Inc.", "2026-02-25", "amc"),

    # =========================================================================
    # February 26, 2026 (Thursday)
    # =========================================================================
    ("COST", "Costco Wholesale Corporation", "2026-02-26", "amc"),
    ("VEEV", "Veeva Systems Inc.", "2026-02-26", "amc"),
    ("MNDY", "monday.com Ltd.", "2026-02-26", "bmo"),
    ("AVGO", "Broadcom Inc.", "2026-02-26", "amc"),
    ("VMW", "VMware, Inc.", "2026-02-26", "amc"),
    ("LULU", "Lululemon Athletica Inc.", "2026-02-26", "amc"),

    # =========================================================================
    # February 27, 2026 (Friday)
    # =========================================================================
    ("FUTU", "Futu Holdings Limited", "2026-02-27", "bmo"),
    ("BILI", "Bilibili Inc.", "2026-02-27", "bmo"),
    ("ZTO", "ZTO Express Inc.", "2026-02-27", "bmo"),
]


def add_earnings():
    """Add new earnings data to the database."""
    conn = get_connection()

    # Get current max ID
    max_id = conn.execute("SELECT COALESCE(MAX(id), 0) FROM earnings").fetchone()[0]
    next_id = max_id + 1

    added = 0
    skipped = 0

    print(f"Adding earnings data for Jan 27 - Feb 28, 2026...")
    print(f"Starting from ID: {next_id}")
    print()

    for symbol, name, date, timing in NEW_EARNINGS_DATA:
        # Check if already exists
        exists = conn.execute(
            "SELECT 1 FROM earnings WHERE symbol = ? AND date = ?",
            [symbol, date]
        ).fetchone()

        if exists:
            skipped += 1
            continue

        conn.execute(
            """
            INSERT INTO earnings (id, symbol, name, date, timing)
            VALUES (?, ?, ?, ?, ?)
            """,
            [next_id, symbol, name, date, timing]
        )
        next_id += 1
        added += 1

    print(f"Added: {added} new earnings entries")
    print(f"Skipped: {skipped} (already exist)")

    # Show summary by date
    print("\nEarnings count by date:")
    results = conn.execute("""
        SELECT date, COUNT(*) as count
        FROM earnings
        WHERE date >= '2026-01-27'
        GROUP BY date
        ORDER BY date
    """).fetchall()

    for date, count in results:
        print(f"  {date}: {count} stocks")

    total = conn.execute("SELECT COUNT(*) FROM earnings").fetchone()[0]
    print(f"\nTotal earnings in database: {total}")


if __name__ == "__main__":
    add_earnings()
