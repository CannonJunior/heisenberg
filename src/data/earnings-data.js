/**
 * Earnings Calendar Data
 * Stock symbols with their quarterly earnings report dates
 *
 * Data sources: Yahoo Finance, Nasdaq, Stock Analysis
 * https://finance.yahoo.com/calendar/earnings
 * https://www.nasdaq.com/market-activity/earnings
 * https://stockanalysis.com/stocks/earnings-calendar/
 */

export const earningsData = [
  // January 21, 2026 (Wednesday)
  // Netflix reports after hours on January 21 (announced after Jan 20 close)
  {
    symbol: 'NFLX',
    name: 'Netflix, Inc.',
    date: '2026-01-21',
    timing: 'amc', // After market close (reported after Jan 20 close, available Jan 21)
  },
  {
    symbol: 'UAL',
    name: 'United Airlines Holdings',
    date: '2026-01-21',
    timing: 'bmo',
  },
  {
    symbol: 'PG',
    name: 'Procter & Gamble',
    date: '2026-01-21',
    timing: 'bmo',
  },
  {
    symbol: 'ABT',
    name: 'Abbott Laboratories',
    date: '2026-01-21',
    timing: 'bmo',
  },

  // January 22, 2026 (Thursday) - 83 total reports
  {
    symbol: 'JNJ',
    name: 'Johnson & Johnson',
    date: '2026-01-22',
    timing: 'bmo',
  },
  {
    symbol: 'SCHW',
    name: 'Charles Schwab Corporation',
    date: '2026-01-22',
    timing: 'bmo',
  },
  {
    symbol: 'PLD',
    name: 'Prologis, Inc.',
    date: '2026-01-22',
    timing: 'bmo',
  },
  {
    symbol: 'TEL',
    name: 'TE Connectivity Ltd.',
    date: '2026-01-22',
    timing: 'bmo',
  },
  {
    symbol: 'TFC',
    name: 'Truist Financial Corporation',
    date: '2026-01-22',
    timing: 'bmo',
  },
  {
    symbol: 'KMI',
    name: 'Kinder Morgan, Inc.',
    date: '2026-01-22',
    timing: 'amc',
  },
  {
    symbol: 'TRV',
    name: 'The Travelers Companies',
    date: '2026-01-22',
    timing: 'bmo',
  },
  {
    symbol: 'HAL',
    name: 'Halliburton Company',
    date: '2026-01-22',
    timing: 'bmo',
  },
  {
    symbol: 'TDY',
    name: 'Teledyne Technologies',
    date: '2026-01-22',
    timing: 'bmo',
  },
  {
    symbol: 'CFG',
    name: 'Citizens Financial Group',
    date: '2026-01-22',
    timing: 'bmo',
  },
  {
    symbol: 'CACI',
    name: 'CACI International Inc.',
    date: '2026-01-22',
    timing: 'amc',
  },
  {
    symbol: 'ALLY',
    name: 'Ally Financial Inc.',
    date: '2026-01-22',
    timing: 'bmo',
  },
  {
    symbol: 'RDY',
    name: "Dr. Reddy's Laboratories",
    date: '2026-01-22',
    timing: 'bmo',
  },
  {
    symbol: 'ONB',
    name: 'Old National Bancorp',
    date: '2026-01-22',
    timing: 'bmo',
  },
  {
    symbol: 'CSX',
    name: 'CSX Corporation',
    date: '2026-01-22',
    timing: 'amc',
  },
  {
    symbol: 'ISRG',
    name: 'Intuitive Surgical',
    date: '2026-01-22',
    timing: 'amc',
  },

  // January 23, 2026 (Friday) - 46 total reports
  {
    symbol: 'SLB',
    name: 'Schlumberger N.V.',
    date: '2026-01-23',
    timing: 'bmo',
  },
  {
    symbol: 'ERIC',
    name: 'Telefonaktiebolaget LM Ericsson',
    date: '2026-01-23',
    timing: 'bmo',
  },
  {
    symbol: 'FCNCA',
    name: 'First Citizens BancShares',
    date: '2026-01-23',
    timing: 'bmo',
  },
  {
    symbol: 'BAH',
    name: 'Booz Allen Hamilton',
    date: '2026-01-23',
    timing: 'bmo',
  },
  {
    symbol: 'CMA',
    name: 'Comerica Incorporated',
    date: '2026-01-23',
    timing: 'bmo',
  },
  {
    symbol: 'AXP',
    name: 'American Express Company',
    date: '2026-01-23',
    timing: 'bmo',
  },
  {
    symbol: 'VZ',
    name: 'Verizon Communications',
    date: '2026-01-23',
    timing: 'bmo',
  },
  {
    symbol: 'NEE',
    name: 'NextEra Energy, Inc.',
    date: '2026-01-23',
    timing: 'bmo',
  },
];

/**
 * Get earnings for a specific date range
 * @param {string} startDate - Start date (YYYY-MM-DD)
 * @param {string} endDate - End date (YYYY-MM-DD)
 * @returns {Array} Filtered earnings
 */
export function getEarningsInRange(startDate, endDate) {
  return earningsData.filter(e => e.date >= startDate && e.date <= endDate);
}

/**
 * Get earnings for a specific date
 * @param {string} date - Date (YYYY-MM-DD)
 * @returns {Array} Earnings for that date
 */
export function getEarningsForDate(date) {
  return earningsData.filter(e => e.date === date);
}

/**
 * Get all unique dates with earnings
 * @returns {Array} Array of date strings
 */
export function getEarningsDates() {
  return [...new Set(earningsData.map(e => e.date))].sort();
}
