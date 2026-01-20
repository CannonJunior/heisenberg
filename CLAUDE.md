# HEISENBERG

This project provides tools for making decisions in the presence of uncertainty. The initial use case is for predicting performance of stock market equities immediately before their quarterly earnings data, but the intent is to build services that are modular and applicable generally.

## Project Overview

**Purpose:** Create and manage a web application for predicting uncertain events, evaluating previous predictions, and developing empirically based high performance prediction models.

## Tech Stack

| Component | Technology | Rationale |
|-----------|------------|-----------|
| **Calendar** | D3.js-inspired Web Components | Modular, reusable calendar for earnings tracking |
| **Framework** | Vanilla JS / Web Components | Maximum modularity, no framework lock-in, easy embedding |
| **Build Tool** | Vite | Fast, modern, supports module federation |
| **Styling** | CSS Custom Properties | Themeable, lightweight, glassmorphism design |
| **Backend** | FastAPI (Python) | REST API for data management |
| **Database** | DuckDB | Lightweight, persistent, embedded SQL database |
| **LLM** | Ollama (local) | Local LLM inference for predictions |

## Project Structure

```
heisenberg/
├── index.html                        # Main HTML entry point
├── package.json                      # Frontend dependencies
├── start.sh                          # Launch script (backend + frontend)
├── vite.config.js                    # Vite configuration
├── backend/
│   ├── main.py                       # FastAPI application
│   ├── requirements.txt              # Python dependencies
│   ├── models/
│   │   ├── earnings.py               # Earnings models
│   │   └── stock.py                  # Stock data models
│   ├── routes/
│   │   ├── earnings.py               # Earnings API endpoints
│   │   └── stock.py                  # Stock data API endpoints
│   └── services/
│       ├── database.py               # DuckDB connection
│       ├── earnings_service.py       # Earnings business logic
│       └── stock_service.py          # Stock data fetching (yfinance)
├── database/
│   ├── heisenberg.db                 # DuckDB database file
│   └── seed_data/
│       └── earnings_seed.py          # Initial data seeding
├── scripts/
│   └── generate-source-tree.py       # Source tree generator
└── src/
    ├── main.js                       # Frontend entry point
    ├── api/
    │   └── client.js                 # API client
    ├── components/
    │   ├── earnings-calendar.js      # Earnings calendar (Web Component)
    │   ├── settings-panel.js         # Settings panel (Web Component)
    │   └── stock-details-modal.js    # Stock details modal (Web Component)
    ├── data/
    │   └── source-tree.json          # Project structure for settings
    └── styles/
        └── main.css                  # Main stylesheet
```

## Design Principles

### 1. Modularity First
- Every component must work standalone
- No global state dependencies
- Event-driven communication between components
- Can be imported as ES module into any project

### 2. Modern UI (2026 Trends)
- **Glassmorphism:** Translucent surfaces with blur effects
- **Bento Grid:** Modular layout with visual hierarchy
- **Data Visualization:** Dynamic, animated data presentation
- **Anticipatory Design:** Predict user needs, reduce friction
- **Accessibility:** Inclusive design for all users

### 3. Financial Application Patterns
- **Calendar View:** Month grid with event indicators
- **Detail Panel:** Page-turn animation for day details
- **Color Coding:** Before market (cyan) / After hours (purple)
- **Earnings Tracking:** Symbol, company name, timing

### 4. Performance
- Lazy load data only when needed
- CSS animations for smooth transitions
- Minimal DOM updates via targeted re-renders

## Development Commands

```bash
# Start everything (backend + frontend)
./start.sh

# Or manually:
# 1. Start backend
cd backend && source .venv/bin/activate
uvicorn main:app --port 8000

# 2. Start frontend (separate terminal)
npm run dev

# Build for production
npm run build

# Seed database manually
python database/seed_data/earnings_seed.py
```

## Port Configuration

- **Frontend:** port 3556
- **Backend API:** port 8001

### Available Skills

| Skill | Description |
|-------|-------------|

### Chat Commands

Users can interact via natural language or direct commands:

- `/help` - Show available commands

### Skills Development

To add new skills, create them in `src/agent/skills/index.js`:

```javascript
export const myNewSkill = {
  name: 'my-skill',
  description: 'What this skill does',
  parameters: {
    param1: { type: 'string', required: true, description: '...' }
  },
  examples: ['Example usage'],
  async execute({ param1 }, context) {
    // Implementation
    return { success: true, message: 'Done', data: {} };
  }
};

// Add to registry
skillsRegistry['my-skill'] = myNewSkill;
```

## Service Ports

| Service | Port | Description |
|---------|------|-------------|
| Frontend | 3556 | Vite dev server (web UI) |
| Backend | 8001 | FastAPI server (REST API) |
| Ollama | 11434 | LLM inference server |

## Dependencies

### Node.js (Frontend)
- vite - Build tool

### Python (Backend)
- fastapi - REST API framework
- uvicorn - ASGI server
- duckdb - Embedded database
- pydantic - Data validation
- yfinance - Stock market data
- pandas - Data manipulation

### External
- Ollama (port 11434) - Local LLM inference

## API Endpoints

### Earnings API
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/earnings` | List all earnings (with filters) |
| GET | `/api/earnings/{id}` | Get earnings by ID |
| GET | `/api/earnings/symbol/{symbol}` | Get earnings by stock symbol |
| GET | `/api/earnings/dates` | Get all dates with earnings |
| POST | `/api/earnings` | Create new earnings entry |
| POST | `/api/earnings/bulk` | Create multiple entries |
| PUT | `/api/earnings/{id}` | Update earnings entry |
| DELETE | `/api/earnings/{id}` | Delete earnings entry |

### Stock Data API
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/stock/{symbol}` | Get complete stock details |
| GET | `/api/stock/{symbol}/quote` | Get current stock quote |
| GET | `/api/stock/{symbol}/statistics` | Get technical statistics (moving averages, volume) |
| GET | `/api/stock/{symbol}/earnings-history` | Get historical earnings reports |
| GET | `/api/stock/{symbol}/analyst-estimates` | Get analyst estimates and ratings |

## Components

### EarningsCalendar
A modular Web Component for tracking stock earnings dates.

**Usage:**
```html
<earnings-calendar id="calendar"></earnings-calendar>

<script type="module">
import { EarningsCalendar } from './src/components/earnings-calendar.js';

const calendar = document.getElementById('calendar');
calendar.setEarnings([
  { symbol: 'AAPL', name: 'Apple Inc.', date: '2026-01-22', timing: 'bmo' }
]);
calendar.jumpToDate('2026-01-22');
</script>
```

**Events:**
- `date-selected` - Fired when a date is clicked
- `earnings-click` - Fired when an earnings item is clicked

### SettingsPanel
A reusable settings panel with source code browser.

**Usage:**
```html
<settings-panel
  project-name="Heisenberg"
  version="0.1.0"
  built-with="Vite, D3.js, Web Components">
</settings-panel>
```
