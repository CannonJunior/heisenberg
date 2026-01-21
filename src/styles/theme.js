/**
 * Heisenberg Theme System
 * Centralized color management with persistence support
 *
 * Usage:
 *   import { theme } from './styles/theme.js';
 *   theme.apply();  // Apply current theme
 *   theme.set('colorPrimary', '#ff0000');  // Change a color
 *   theme.save();   // Persist to localStorage
 *   theme.load();   // Load from localStorage
 */

// =============================================================================
// COLOR DEFINITIONS - Edit colors here
// =============================================================================

const defaultColors = {
  // -------------------------------------------------------------------------
  // Primary Palette
  // -------------------------------------------------------------------------
  colorPrimary: '#4cc9f0',
  colorPrimaryDark: '#3db8df',
  colorPrimaryLight: '#72d4f5',
  colorSecondary: '#7b2cbf',
  colorSecondaryDark: '#5a1f8a',
  colorSecondaryLight: '#9b4ddf',

  // -------------------------------------------------------------------------
  // Semantic Colors
  // -------------------------------------------------------------------------
  colorSuccess: '#06d6a0',
  colorSuccessDark: '#05b586',
  colorSuccessLight: '#2fe3b5',
  colorWarning: '#ffd166',
  colorWarningDark: '#f0b830',
  colorWarningLight: '#ffe099',
  colorDanger: '#ef476f',
  colorDangerDark: '#d62550',
  colorDangerLight: '#f47290',
  colorInfo: '#118ab2',
  colorInfoDark: '#0d6d8c',
  colorInfoLight: '#1ba8d8',

  // -------------------------------------------------------------------------
  // Market Indicators
  // -------------------------------------------------------------------------
  colorBullish: '#06d6a0',
  colorBearish: '#ef476f',
  colorNeutral: '#a0a0b0',

  // -------------------------------------------------------------------------
  // Background Colors
  // -------------------------------------------------------------------------
  bgDeep: '#0d0d14',
  bgSurface: '#1a1a2e',
  bgElevated: '#252542',
  bgOverlay: 'rgba(13, 13, 20, 0.9)',

  // -------------------------------------------------------------------------
  // Glassmorphism
  // -------------------------------------------------------------------------
  glassBg: 'rgba(26, 26, 46, 0.7)',
  glassBorder: 'rgba(255, 255, 255, 0.1)',
  glassHighlight: 'rgba(255, 255, 255, 0.05)',

  // -------------------------------------------------------------------------
  // Text Colors
  // -------------------------------------------------------------------------
  textPrimary: '#ffffff',
  textSecondary: '#a0a0b0',
  textMuted: '#606070',

  // -------------------------------------------------------------------------
  // Calendar Component
  // -------------------------------------------------------------------------
  colorEarningsBefore: '#4cc9f0',
  colorEarningsAfter: '#7b2cbf',
  calendarBg: 'rgba(37, 37, 66, 0.5)',
  calendarDayBg: 'rgba(26, 26, 46, 0.5)',
  calendarDayHover: 'rgba(76, 201, 240, 0.1)',
  calendarItemBg: 'rgba(26, 26, 46, 0.6)',
  calendarItemHover: 'rgba(76, 201, 240, 0.1)',
  calendarHeaderBg: 'rgba(37, 37, 66, 0.8)',
  calendarBtnBg: 'rgba(37, 37, 66, 0.8)',
  calendarBtnHover: 'rgba(76, 201, 240, 0.2)',

  // -------------------------------------------------------------------------
  // Stock Panel Component
  // -------------------------------------------------------------------------
  panelBg: '#1a1a2e',
  panelHeaderBg: '#252542',
  panelBorder: 'rgba(255, 255, 255, 0.15)',
  panelSectionBg: 'rgba(37, 37, 66, 0.5)',

  // -------------------------------------------------------------------------
  // Shadows (using rgba for depth)
  // -------------------------------------------------------------------------
  shadowColor: 'rgba(0, 0, 0, 0.5)',
  shadowColorLight: 'rgba(0, 0, 0, 0.3)',
  shadowColorHeavy: 'rgba(0, 0, 0, 0.6)',

  // -------------------------------------------------------------------------
  // Scrollbar
  // -------------------------------------------------------------------------
  scrollbarThumb: 'rgba(255, 255, 255, 0.1)',
  scrollbarTrack: 'transparent',
};

// =============================================================================
// CSS VARIABLE MAPPING
// Maps our color keys to CSS custom property names
// =============================================================================

const cssVariableMap = {
  // Primary Palette
  colorPrimary: '--color-primary',
  colorPrimaryDark: '--color-primary-dark',
  colorPrimaryLight: '--color-primary-light',
  colorSecondary: '--color-secondary',
  colorSecondaryDark: '--color-secondary-dark',
  colorSecondaryLight: '--color-secondary-light',

  // Semantic
  colorSuccess: '--color-success',
  colorSuccessDark: '--color-success-dark',
  colorSuccessLight: '--color-success-light',
  colorWarning: '--color-warning',
  colorWarningDark: '--color-warning-dark',
  colorWarningLight: '--color-warning-light',
  colorDanger: '--color-danger',
  colorDangerDark: '--color-danger-dark',
  colorDangerLight: '--color-danger-light',
  colorInfo: '--color-info',
  colorInfoDark: '--color-info-dark',
  colorInfoLight: '--color-info-light',

  // Market
  colorBullish: '--color-bullish',
  colorBearish: '--color-bearish',
  colorNeutral: '--color-neutral',

  // Backgrounds
  bgDeep: '--bg-deep',
  bgSurface: '--bg-surface',
  bgElevated: '--bg-elevated',
  bgOverlay: '--bg-overlay',

  // Glass
  glassBg: '--glass-bg',
  glassBorder: '--glass-border',
  glassHighlight: '--glass-highlight',

  // Text
  textPrimary: '--text-primary',
  textSecondary: '--text-secondary',
  textMuted: '--text-muted',

  // Calendar
  colorEarningsBefore: '--color-earnings-before',
  colorEarningsAfter: '--color-earnings-after',
  calendarBg: '--calendar-bg',
  calendarDayBg: '--calendar-day-bg',
  calendarDayHover: '--calendar-day-hover',
  calendarItemBg: '--calendar-item-bg',
  calendarItemHover: '--calendar-item-hover',
  calendarHeaderBg: '--calendar-header-bg',
  calendarBtnBg: '--calendar-btn-bg',
  calendarBtnHover: '--calendar-btn-hover',

  // Panel
  panelBg: '--panel-bg',
  panelHeaderBg: '--panel-header-bg',
  panelBorder: '--panel-border',
  panelSectionBg: '--panel-section-bg',

  // Shadows
  shadowColor: '--shadow-color',
  shadowColorLight: '--shadow-color-light',
  shadowColorHeavy: '--shadow-color-heavy',

  // Scrollbar
  scrollbarThumb: '--scrollbar-thumb',
  scrollbarTrack: '--scrollbar-track',
};

// =============================================================================
// THEME CLASS
// =============================================================================

class Theme {
  constructor() {
    this.colors = { ...defaultColors };
    this.storageKey = 'heisenberg-theme';
  }

  /**
   * Get all color definitions
   * @returns {object} Current color values
   */
  getColors() {
    return { ...this.colors };
  }

  /**
   * Get default colors
   * @returns {object} Default color values
   */
  getDefaults() {
    return { ...defaultColors };
  }

  /**
   * Get a single color value
   * @param {string} key - Color key (e.g., 'colorPrimary')
   * @returns {string} Color value
   */
  get(key) {
    return this.colors[key];
  }

  /**
   * Set a single color value
   * @param {string} key - Color key
   * @param {string} value - CSS color value
   */
  set(key, value) {
    if (key in this.colors) {
      this.colors[key] = value;
      this._applyVariable(key, value);
    }
  }

  /**
   * Set multiple colors at once
   * @param {object} colors - Object with color key-value pairs
   */
  setMultiple(colors) {
    Object.entries(colors).forEach(([key, value]) => {
      if (key in this.colors) {
        this.colors[key] = value;
      }
    });
    this.apply();
  }

  /**
   * Reset all colors to defaults
   */
  reset() {
    this.colors = { ...defaultColors };
    this.apply();
  }

  /**
   * Apply current colors to document
   */
  apply() {
    const root = document.documentElement;
    Object.entries(this.colors).forEach(([key, value]) => {
      const cssVar = cssVariableMap[key];
      if (cssVar) {
        root.style.setProperty(cssVar, value);
      }
    });

    // Dispatch event for components that need to know about theme changes
    window.dispatchEvent(new CustomEvent('theme-changed', { detail: this.colors }));
  }

  /**
   * Apply a single variable to document
   * @private
   */
  _applyVariable(key, value) {
    const cssVar = cssVariableMap[key];
    if (cssVar) {
      document.documentElement.style.setProperty(cssVar, value);
    }
  }

  /**
   * Save current theme to localStorage
   */
  save() {
    try {
      localStorage.setItem(this.storageKey, JSON.stringify(this.colors));
      return true;
    } catch (e) {
      console.warn('Failed to save theme:', e);
      return false;
    }
  }

  /**
   * Load theme from localStorage
   * @returns {boolean} True if theme was loaded
   */
  load() {
    try {
      const saved = localStorage.getItem(this.storageKey);
      if (saved) {
        const colors = JSON.parse(saved);
        // Merge with defaults to handle new color additions
        this.colors = { ...defaultColors, ...colors };
        return true;
      }
    } catch (e) {
      console.warn('Failed to load theme:', e);
    }
    return false;
  }

  /**
   * Clear saved theme from localStorage
   */
  clearSaved() {
    try {
      localStorage.removeItem(this.storageKey);
    } catch (e) {
      console.warn('Failed to clear theme:', e);
    }
  }

  /**
   * Export theme as JSON string
   * @returns {string} JSON string of colors
   */
  export() {
    return JSON.stringify(this.colors, null, 2);
  }

  /**
   * Import theme from JSON string
   * @param {string} json - JSON string of colors
   */
  import(json) {
    try {
      const colors = JSON.parse(json);
      this.colors = { ...defaultColors, ...colors };
      this.apply();
      return true;
    } catch (e) {
      console.warn('Failed to import theme:', e);
      return false;
    }
  }

  /**
   * Get CSS variable name for a color key
   * @param {string} key - Color key
   * @returns {string} CSS variable name
   */
  getCSSVariable(key) {
    return cssVariableMap[key];
  }

  /**
   * Get all CSS variable mappings
   * @returns {object} Map of keys to CSS variable names
   */
  getCSSVariableMap() {
    return { ...cssVariableMap };
  }
}

// =============================================================================
// SINGLETON EXPORT
// =============================================================================

export const theme = new Theme();

// Also export defaults for reference
export { defaultColors };
