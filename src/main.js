/**
 * Heisenberg - Main Application Entry Point
 * Uncertainty Prediction Platform
 */

// Import theme system
import { theme } from './styles/theme.js';

// Import components
import { EarningsCalendar } from './components/earnings-calendar.js';
import { SettingsPanel } from './components/settings-panel.js';
import { StockDetailsModal } from './components/stock-details-modal.js';

// Import API client
import { earningsApi } from './api/client.js';

// Load and apply saved theme (or defaults)
theme.load();
theme.apply();

// Register Web Components (they auto-register, but this ensures proper ordering)
if (!customElements.get('earnings-calendar')) {
  customElements.define('earnings-calendar', EarningsCalendar);
}
if (!customElements.get('settings-panel')) {
  customElements.define('settings-panel', SettingsPanel);
}
if (!customElements.get('stock-details-modal')) {
  customElements.define('stock-details-modal', StockDetailsModal);
}

// Store loaded earnings data
let earningsData = [];

/**
 * Load earnings data from API
 * @returns {Promise<Array>} Earnings data
 */
async function loadEarningsData() {
  try {
    const data = await earningsApi.getAll();
    // Transform API response to match calendar format
    return data.map(e => ({
      symbol: e.symbol,
      name: e.name,
      date: e.date,
      timing: e.timing
    }));
  } catch (error) {
    console.error('Failed to load earnings from API:', error);
    console.log('Make sure the backend is running on http://localhost:8000');
    return [];
  }
}

/**
 * Initialize the application
 */
async function initApp() {
  console.log('Heisenberg - Initializing...');

  // Get component references
  const earningsCalendar = document.getElementById('earnings-calendar');
  const settingsPanel = document.getElementById('settings-panel');
  const settingsBtn = document.getElementById('settings-btn');
  const stockModal = document.getElementById('stock-details-modal');

  // Load earnings data from API
  earningsData = await loadEarningsData();
  console.log(`Loaded ${earningsData.length} earnings entries from API`);

  // Pass earnings data to stock modal for navigation
  if (stockModal) {
    stockModal.setEarnings(earningsData);
  }

  // Initialize earnings calendar with data
  if (earningsCalendar) {
    earningsCalendar.setEarnings(earningsData);

    // Jump to first date with earnings, or January 21, 2026
    if (earningsData.length > 0) {
      earningsCalendar.jumpToDate(earningsData[0].date);
    } else {
      earningsCalendar.jumpToDate(new Date(2026, 0, 21));
    }

    // Listen for date selection events
    earningsCalendar.addEventListener('date-selected', (e) => {
      console.log('Date selected:', e.detail.date);
      console.log('Earnings:', e.detail.earnings);
    });

    // Listen for earnings click events - open stock details modal
    earningsCalendar.addEventListener('earnings-click', (e) => {
      console.log('Earnings clicked:', e.detail);
      if (stockModal && e.detail) {
        stockModal.open(e.detail.symbol, e.detail.name);
      }
    });

    // Listen for stock navigation events from modal - update calendar selection
    if (stockModal) {
      stockModal.addEventListener('stock-navigated', (e) => {
        console.log('Stock navigated:', e.detail);
        // Jump calendar to the new date if it changed
        if (e.detail && e.detail.date) {
          earningsCalendar.jumpToDate(e.detail.date);
        }
      });
    }
  }

  // Configure settings panel
  if (settingsPanel) {
    settingsPanel.configure({
      projectName: 'Heisenberg',
      version: '0.1.0',
      builtWith: 'Vite, D3.js, Web Components, FastAPI, DuckDB',
      sourceTreeUrl: '/src/data/source-tree.json',
      sections: [
        { id: 'general', name: 'General', icon: '&#9881;' },
        { id: 'source', name: 'Source Code', icon: '&#128193;' },
        { id: 'about', name: 'About', icon: '&#9432;' }
      ],
      settings: [
        {
          id: 'autoJumpToEarnings',
          label: 'Auto-jump to Earnings',
          hint: 'Automatically navigate to dates with earnings events',
          type: 'toggle',
          default: true
        },
        {
          id: 'showPredictions',
          label: 'Show Predictions',
          hint: 'Display AI-generated predictions on calendar',
          type: 'toggle',
          default: true
        },
        {
          id: 'soundAlerts',
          label: 'Sound Alerts',
          hint: 'Play sounds for upcoming earnings reports',
          type: 'toggle',
          default: false
        }
      ],
      onSettingChange: (setting, value) => {
        console.log(`Setting changed: ${setting} = ${value}`);
        handleSettingChange(setting, value, earningsCalendar);
      }
    });

    // Listen for setting changes
    settingsPanel.addEventListener('setting-changed', (e) => {
      const { setting, value } = e.detail;
      handleSettingChange(setting, value, earningsCalendar);
    });
  }

  // Settings button click handler
  if (settingsBtn && settingsPanel) {
    settingsBtn.addEventListener('click', () => {
      settingsPanel.toggle();
    });
  }

  console.log('Heisenberg - Ready');
}

/**
 * Handle setting changes
 * @param {string} setting - Setting ID
 * @param {boolean} value - New value
 * @param {EarningsCalendar} calendar - Calendar reference
 */
function handleSettingChange(setting, value, calendar) {
  switch (setting) {
    case 'autoJumpToEarnings':
      if (value && calendar && earningsData.length > 0) {
        // Find next earnings date
        const today = new Date();
        const nextEarnings = earningsData.find(e => new Date(e.date) >= today);
        if (nextEarnings) {
          calendar.jumpToDate(nextEarnings.date);
        }
      }
      break;

    case 'showPredictions':
      // Future: Toggle prediction overlays on calendar
      console.log('Predictions display:', value ? 'enabled' : 'disabled');
      break;

    case 'soundAlerts':
      // Future: Enable/disable sound notifications
      console.log('Sound alerts:', value ? 'enabled' : 'disabled');
      break;
  }
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initApp);
} else {
  initApp();
}
