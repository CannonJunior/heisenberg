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
| **LLM** | Ollama (local) | Local LLM inference for predictions |

## Project Structure

```
heisenberg/
├── index.html                        # Main HTML entry point
├── package.json                      # Project dependencies and scripts
├── vite.config.js                    # Vite configuration
├── CLAUDE.md                         # Project documentation
└── src/
    ├── main.js                       # Application entry point
    ├── components/
    │   ├── earnings-calendar.js      # Modular earnings calendar (Web Component)
    │   └── settings-panel.js         # Settings panel (Web Component)
    ├── data/
    │   └── earnings-data.js          # Earnings calendar data
    └── styles/
        └── main.css                  # Main stylesheet (CSS Variables)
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
# Install dependencies
npm install

# Run development server (port 3556)
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

```

## Port Configuration

**This project runs on port 3556**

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
| Heisenberg | 3556 | This project's web UI |
| Ollama | 11434 | LLM inference server |

## Dependencies

### Node.js
- d3 - Data visualization
- vite - Build tool

### External
- Ollama (port 11434) - Local LLM inference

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
