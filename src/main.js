/**
 * Heisenberg - Main Application Entry Point
 * Uncertainty Prediction Platform
 */

// Import components
import { EarningsCalendar } from './components/earnings-calendar.js';
import { SettingsPanel } from './components/settings-panel.js';

// Import data
import { earningsData } from './data/earnings-data.js';

// Register Web Components (they auto-register, but this ensures proper ordering)
if (!customElements.get('earnings-calendar')) {
  customElements.define('earnings-calendar', EarningsCalendar);
}
if (!customElements.get('settings-panel')) {
  customElements.define('settings-panel', SettingsPanel);
}

/**
 * Initialize the application
 */
function initApp() {
  console.log('Heisenberg - Initializing...');

  // Get component references
  const earningsCalendar = document.getElementById('earnings-calendar');
  const settingsPanel = document.getElementById('settings-panel');
  const settingsBtn = document.getElementById('settings-btn');

  // Initialize earnings calendar with data
  if (earningsCalendar) {
    earningsCalendar.setEarnings(earningsData);

    // Jump to January 21, 2026 to show the earnings data
    earningsCalendar.jumpToDate(new Date(2026, 0, 21));

    // Listen for date selection events
    earningsCalendar.addEventListener('date-selected', (e) => {
      console.log('Date selected:', e.detail.date);
      console.log('Earnings:', e.detail.earnings);
    });

    // Listen for earnings click events
    earningsCalendar.addEventListener('earnings-click', (e) => {
      console.log('Earnings clicked:', e.detail);
      // Future: Open prediction modal for this stock
    });

    console.log(`Loaded ${earningsData.length} earnings entries`);
  }

  // Configure settings panel
  if (settingsPanel) {
    settingsPanel.configure({
      projectName: 'Heisenberg',
      version: '0.1.0',
      builtWith: 'Vite, D3.js, Web Components, Ollama',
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
      if (value && calendar) {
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
