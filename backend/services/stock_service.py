"""
Stock Service
Fetches stock market data using yfinance
"""

import yfinance as yf
import pandas as pd
from typing import Optional
from datetime import datetime, timedelta
from models.stock import (
    StockQuote, StockStatistics, EarningsHistory, EarningsHistoryItem,
    AnalystEstimates, AnalystEstimate, AnalystRating, StockDetails,
    EarningsSnapshotSummary
)
from services.database import get_connection


class StockService:
    """Service for fetching stock market data."""

    def __init__(self):
        self._cache = {}
        self._cache_ttl = 300  # 5 minutes

    def _get_ticker(self, symbol: str) -> yf.Ticker:
        """Get yfinance Ticker object."""
        return yf.Ticker(symbol)

    def get_quote(self, symbol: str) -> Optional[StockQuote]:
        """Get current stock quote."""
        try:
            ticker = self._get_ticker(symbol)
            info = ticker.info

            if not info or 'regularMarketPrice' not in info:
                return None

            price = info.get('regularMarketPrice') or info.get('currentPrice', 0)
            prev_close = info.get('regularMarketPreviousClose') or info.get('previousClose', 0)
            change = price - prev_close if prev_close else 0
            change_pct = (change / prev_close * 100) if prev_close else 0

            return StockQuote(
                symbol=symbol.upper(),
                name=info.get('longName') or info.get('shortName', symbol),
                price=price,
                change=round(change, 2),
                change_percent=round(change_pct, 2),
                previous_close=prev_close,
                open=info.get('regularMarketOpen') or info.get('open', 0),
                day_high=info.get('regularMarketDayHigh') or info.get('dayHigh', 0),
                day_low=info.get('regularMarketDayLow') or info.get('dayLow', 0),
                volume=info.get('regularMarketVolume') or info.get('volume', 0),
                avg_volume=info.get('averageVolume', 0),
                market_cap=info.get('marketCap'),
                pe_ratio=info.get('trailingPE'),
                eps=info.get('trailingEps'),
                dividend_yield=info.get('dividendYield'),
                fifty_two_week_high=info.get('fiftyTwoWeekHigh', 0),
                fifty_two_week_low=info.get('fiftyTwoWeekLow', 0),
                timestamp=datetime.now()
            )
        except Exception as e:
            print(f"Error fetching quote for {symbol}: {e}")
            return None

    def get_statistics(self, symbol: str) -> Optional[StockStatistics]:
        """Get comparative stock statistics."""
        try:
            ticker = self._get_ticker(symbol)
            info = ticker.info

            # Get historical data for calculating moving averages
            hist = ticker.history(period="1y")

            if hist.empty:
                return None

            # Calculate moving averages
            close = hist['Close']
            volume = hist['Volume']

            sma_50 = close.tail(50).mean() if len(close) >= 50 else None
            sma_200 = close.tail(200).mean() if len(close) >= 200 else None

            # EMA calculations
            ema_50 = close.ewm(span=50, adjust=False).mean().iloc[-1] if len(close) >= 50 else None
            ema_200 = close.ewm(span=200, adjust=False).mean().iloc[-1] if len(close) >= 200 else None

            current_price = close.iloc[-1] if len(close) > 0 else 0

            # Price vs SMA
            price_vs_sma_50 = ((current_price - sma_50) / sma_50 * 100) if sma_50 else None
            price_vs_sma_200 = ((current_price - sma_200) / sma_200 * 100) if sma_200 else None

            # Volume averages
            avg_vol_10d = int(volume.tail(10).mean()) if len(volume) >= 10 else None
            avg_vol_50d = int(volume.tail(50).mean()) if len(volume) >= 50 else None
            avg_vol_200d = int(volume.tail(200).mean()) if len(volume) >= 200 else None

            return StockStatistics(
                symbol=symbol.upper(),
                sma_50=round(sma_50, 2) if sma_50 else None,
                sma_200=round(sma_200, 2) if sma_200 else None,
                ema_50=round(ema_50, 2) if ema_50 else None,
                ema_200=round(ema_200, 2) if ema_200 else None,
                price_vs_sma_50=round(price_vs_sma_50, 2) if price_vs_sma_50 else None,
                price_vs_sma_200=round(price_vs_sma_200, 2) if price_vs_sma_200 else None,
                avg_volume_10d=avg_vol_10d,
                avg_volume_50d=avg_vol_50d,
                avg_volume_200d=avg_vol_200d,
                beta=info.get('beta'),
                forward_pe=info.get('forwardPE'),
                trailing_pe=info.get('trailingPE'),
                peg_ratio=info.get('pegRatio'),
                price_to_book=info.get('priceToBook'),
                price_to_sales=info.get('priceToSalesTrailing12Months'),
                profit_margin=info.get('profitMargins'),
                operating_margin=info.get('operatingMargins'),
                return_on_equity=info.get('returnOnEquity'),
                return_on_assets=info.get('returnOnAssets')
            )
        except Exception as e:
            print(f"Error fetching statistics for {symbol}: {e}")
            return None

    def get_earnings_history(self, symbol: str) -> Optional[EarningsHistory]:
        """Get historical earnings reports."""
        try:
            ticker = self._get_ticker(symbol)

            # Get earnings history
            earnings = ticker.earnings_history

            if earnings is None or earnings.empty:
                # Try quarterly earnings as fallback
                quarterly = ticker.quarterly_earnings
                if quarterly is None or quarterly.empty:
                    return EarningsHistory(symbol=symbol.upper(), history=[])

                history = []
                for idx, row in quarterly.iterrows():
                    history.append(EarningsHistoryItem(
                        date=idx.date() if hasattr(idx, 'date') else datetime.now().date(),
                        quarter=str(idx),
                        eps_actual=row.get('Earnings') if pd.notna(row.get('Earnings')) else None,
                        revenue_actual=int(row.get('Revenue')) if pd.notna(row.get('Revenue')) else None
                    ))
                return EarningsHistory(symbol=symbol.upper(), history=history[-8:])

            history = []
            for idx, row in earnings.iterrows():
                surprise = None
                surprise_pct = None

                eps_est = row.get('epsEstimate')
                eps_act = row.get('epsActual')

                if pd.notna(eps_est) and pd.notna(eps_act):
                    surprise = eps_act - eps_est
                    surprise_pct = (surprise / abs(eps_est) * 100) if eps_est != 0 else None

                history.append(EarningsHistoryItem(
                    date=idx.date() if hasattr(idx, 'date') else datetime.now().date(),
                    quarter=row.get('quarter', str(idx)),
                    eps_estimate=eps_est if pd.notna(eps_est) else None,
                    eps_actual=eps_act if pd.notna(eps_act) else None,
                    surprise=round(surprise, 4) if surprise else None,
                    surprise_percent=round(surprise_pct, 2) if surprise_pct else None
                ))

            return EarningsHistory(symbol=symbol.upper(), history=history[-8:])
        except Exception as e:
            print(f"Error fetching earnings history for {symbol}: {e}")
            return EarningsHistory(symbol=symbol.upper(), history=[])

    def get_analyst_estimates(self, symbol: str) -> Optional[AnalystEstimates]:
        """Get analyst estimates and ratings."""
        try:
            ticker = self._get_ticker(symbol)
            info = ticker.info

            # Get earnings estimates
            earnings_est = ticker.earnings_estimate

            current_quarter = None
            next_quarter = None
            current_year = None
            next_year = None

            if earnings_est is not None and not earnings_est.empty:
                # yfinance uses period index: '0q' (current qtr), '+1q' (next qtr), '0y' (current year), '+1y' (next year)
                for period in earnings_est.index:
                    period_str = str(period)
                    row = earnings_est.loc[period]

                    est = AnalystEstimate(
                        period=period_str,
                        eps_estimate=float(row['avg']) if pd.notna(row.get('avg')) else None,
                        eps_low=float(row['low']) if pd.notna(row.get('low')) else None,
                        eps_high=float(row['high']) if pd.notna(row.get('high')) else None,
                        num_analysts=int(row['numberOfAnalysts']) if pd.notna(row.get('numberOfAnalysts')) else None,
                        growth=float(row['growth']) if pd.notna(row.get('growth')) else None
                    )

                    if period_str == '0q':
                        current_quarter = est
                    elif period_str == '+1q':
                        next_quarter = est
                    elif period_str == '0y':
                        current_year = est
                    elif period_str == '+1y':
                        next_year = est

            # Get analyst ratings - yfinance now uses a different format
            recommendations = ticker.recommendations
            rating = None

            if recommendations is not None and not recommendations.empty:
                # New yfinance format has columns: period, strongBuy, buy, hold, sell, strongSell
                # Get the most recent row (period = '0m' for current month)
                latest = recommendations.iloc[0] if len(recommendations) > 0 else None

                if latest is not None:
                    strong_buy = int(latest.get('strongBuy', 0)) if pd.notna(latest.get('strongBuy')) else 0
                    buy = int(latest.get('buy', 0)) if pd.notna(latest.get('buy')) else 0
                    hold = int(latest.get('hold', 0)) if pd.notna(latest.get('hold')) else 0
                    sell = int(latest.get('sell', 0)) if pd.notna(latest.get('sell')) else 0
                    strong_sell = int(latest.get('strongSell', 0)) if pd.notna(latest.get('strongSell')) else 0

                    total = strong_buy + buy + hold + sell + strong_sell

                    # Use recommendationKey from info for the recommendation text
                    rec_key = info.get('recommendationKey', 'hold')
                    rec_map = {
                        'strong_buy': 'Strong Buy',
                        'buy': 'Buy',
                        'hold': 'Hold',
                        'sell': 'Sell',
                        'strong_sell': 'Strong Sell'
                    }
                    rec = rec_map.get(rec_key, rec_key.replace('_', ' ').title() if rec_key else 'N/A')

                    rating = AnalystRating(
                        symbol=symbol.upper(),
                        recommendation=rec,
                        target_price=info.get('targetMeanPrice'),
                        target_low=info.get('targetLowPrice'),
                        target_high=info.get('targetHighPrice'),
                        num_analysts=total if total > 0 else info.get('numberOfAnalystOpinions'),
                        strong_buy=strong_buy,
                        buy=buy,
                        hold=hold,
                        sell=sell,
                        strong_sell=strong_sell
                    )

            if rating is None:
                # Fallback to info data only
                rec_key = info.get('recommendationKey', 'N/A')
                rec_map = {
                    'strong_buy': 'Strong Buy',
                    'buy': 'Buy',
                    'hold': 'Hold',
                    'sell': 'Sell',
                    'strong_sell': 'Strong Sell'
                }
                rec = rec_map.get(rec_key, rec_key.replace('_', ' ').title() if rec_key else 'N/A')

                rating = AnalystRating(
                    symbol=symbol.upper(),
                    recommendation=rec,
                    target_price=info.get('targetMeanPrice'),
                    target_low=info.get('targetLowPrice'),
                    target_high=info.get('targetHighPrice'),
                    num_analysts=info.get('numberOfAnalystOpinions')
                )

            return AnalystEstimates(
                symbol=symbol.upper(),
                current_quarter=current_quarter,
                next_quarter=next_quarter,
                current_year=current_year,
                next_year=next_year,
                rating=rating
            )
        except Exception as e:
            print(f"Error fetching analyst estimates for {symbol}: {e}")
            import traceback
            traceback.print_exc()
            return AnalystEstimates(symbol=symbol.upper())

    def get_earnings_snapshots(self, symbol: str) -> list[EarningsSnapshotSummary]:
        """Get earnings snapshots from the database."""
        try:
            conn = get_connection()
            results = conn.execute("""
                SELECT earnings_date, price_open, price_close,
                       next_day_date, next_day_open, next_day_close,
                       gap_pct, price_change_pct, intraday_move_pct,
                       eps_estimate, eps_actual, eps_surprise_pct
                FROM earnings_snapshots
                WHERE symbol = ?
                ORDER BY earnings_date DESC
                LIMIT 10
            """, [symbol.upper()]).fetchall()

            snapshots = []
            for row in results:
                snapshots.append(EarningsSnapshotSummary(
                    earnings_date=row[0],
                    price_open=row[1],
                    price_close=row[2],
                    next_day_date=row[3],
                    next_day_open=row[4],
                    next_day_close=row[5],
                    gap_pct=row[6],
                    price_change_pct=row[7],
                    intraday_move_pct=row[8],
                    eps_estimate=row[9],
                    eps_actual=row[10],
                    eps_surprise_pct=row[11]
                ))
            return snapshots
        except Exception as e:
            print(f"Error fetching earnings snapshots for {symbol}: {e}")
            return []

    def get_stock_details(self, symbol: str) -> Optional[StockDetails]:
        """Get complete stock details for modal display."""
        quote = self.get_quote(symbol)
        if not quote:
            return None

        statistics = self.get_statistics(symbol)
        earnings_history = self.get_earnings_history(symbol)
        analyst_estimates = self.get_analyst_estimates(symbol)
        earnings_snapshots = self.get_earnings_snapshots(symbol)

        return StockDetails(
            quote=quote,
            statistics=statistics or StockStatistics(symbol=symbol.upper()),
            earnings_history=earnings_history or EarningsHistory(symbol=symbol.upper(), history=[]),
            analyst_estimates=analyst_estimates or AnalystEstimates(symbol=symbol.upper()),
            earnings_snapshots=earnings_snapshots if earnings_snapshots else None
        )


# Singleton instance
stock_service = StockService()
