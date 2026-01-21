/**
 * Modular Settings Panel Component
 * A reusable settings panel with source code browser and theme customization
 *
 * Usage:
 *   import { SettingsPanel, createSettingsPanel } from './settings-panel.js';
 *
 *   // Option 1: Use as custom element
 *   customElements.define('settings-panel', SettingsPanel);
 *   <settings-panel project-name="My Project" source-tree-url="/data/source-tree.json"></settings-panel>
 *
 *   // Option 2: Create programmatically
 *   const panel = createSettingsPanel({
 *     projectName: 'My Project',
 *     version: '1.0.0',
 *     sourceTreeUrl: '/data/source-tree.json',
 *     sections: [{ id: 'general', name: 'General', icon: '&#9881;' }],
 *     settings: [{ id: 'darkMode', label: 'Dark Mode', type: 'toggle', default: true }]
 *   });
 *   document.body.appendChild(panel);
 */

import { theme, defaultColors } from '../styles/theme.js';

export class SettingsPanel extends HTMLElement {
  static get observedAttributes() {
    return ['project-name', 'version', 'source-tree-url', 'built-with'];
  }

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.isOpen = false;
    this.currentSection = 'general';
    this.sourceTree = null;
    this.expandedPaths = new Set();

    // Configuration with defaults
    this.config = {
      projectName: 'Project',
      version: '1.0.0',
      builtWith: '',
      sourceTreeUrl: '/data/source-tree.json',
      sections: [
        { id: 'general', name: 'General', icon: '&#9881;' },
        { id: 'theme', name: 'Theme', icon: '&#127912;' },
        { id: 'source', name: 'Source Code', icon: '&#128193;' },
        { id: 'about', name: 'About', icon: '&#9432;' }
      ],
      settings: [],
      onSettingChange: null
    };

    // Color groups for theme editor
    this.colorGroups = [
      {
        name: 'Primary Colors',
        colors: [
          { key: 'colorPrimary', label: 'Primary' },
          { key: 'colorPrimaryDark', label: 'Primary Dark' },
          { key: 'colorPrimaryLight', label: 'Primary Light' },
          { key: 'colorSecondary', label: 'Secondary' },
        ]
      },
      {
        name: 'Semantic Colors',
        colors: [
          { key: 'colorSuccess', label: 'Success / Bullish' },
          { key: 'colorWarning', label: 'Warning / Hold' },
          { key: 'colorDanger', label: 'Danger / Bearish' },
          { key: 'colorInfo', label: 'Info' },
        ]
      },
      {
        name: 'Background Colors',
        colors: [
          { key: 'bgDeep', label: 'Deep Background' },
          { key: 'bgSurface', label: 'Surface' },
          { key: 'bgElevated', label: 'Elevated' },
        ]
      },
      {
        name: 'Text Colors',
        colors: [
          { key: 'textPrimary', label: 'Primary Text' },
          { key: 'textSecondary', label: 'Secondary Text' },
          { key: 'textMuted', label: 'Muted Text' },
        ]
      },
      {
        name: 'Calendar Colors',
        colors: [
          { key: 'colorEarningsBefore', label: 'Before Market' },
          { key: 'colorEarningsAfter', label: 'After Hours' },
        ]
      }
    ];
  }

  attributeChangedCallback(name, oldValue, newValue) {
    if (oldValue === newValue) return;

    switch (name) {
      case 'project-name':
        this.config.projectName = newValue;
        break;
      case 'version':
        this.config.version = newValue;
        break;
      case 'source-tree-url':
        this.config.sourceTreeUrl = newValue;
        break;
      case 'built-with':
        this.config.builtWith = newValue;
        break;
    }

    if (this.shadowRoot.innerHTML) {
      this.render();
      this.setupEventListeners();
    }
  }

  /**
   * Configure the panel programmatically
   * @param {Object} config Configuration options
   */
  configure(config) {
    this.config = { ...this.config, ...config };
    if (config.projectName) {
      this.expandedPaths.add(config.projectName.toLowerCase().replace(/\s+/g, '-'));
    }
    if (this.shadowRoot.innerHTML) {
      this.render();
      this.setupEventListeners();
    }
    return this;
  }

  connectedCallback() {
    // Read attributes
    if (this.hasAttribute('project-name')) {
      this.config.projectName = this.getAttribute('project-name');
    }
    if (this.hasAttribute('version')) {
      this.config.version = this.getAttribute('version');
    }
    if (this.hasAttribute('source-tree-url')) {
      this.config.sourceTreeUrl = this.getAttribute('source-tree-url');
    }
    if (this.hasAttribute('built-with')) {
      this.config.builtWith = this.getAttribute('built-with');
    }

    this.expandedPaths.add(this.config.projectName.toLowerCase().replace(/\s+/g, '-'));
    this.render();
    this.setupEventListeners();
  }

  getStyles() {
    return `
      :host {
        display: none;
        position: fixed;
        inset: 0;
        z-index: 1000;
      }

      :host(.open) {
        display: block;
      }

      .overlay {
        position: absolute;
        inset: 0;
        background: rgba(0, 0, 0, 0.7);
        backdrop-filter: blur(4px);
      }

      .panel {
        position: absolute;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        width: 90%;
        max-width: 900px;
        height: 80vh;
        max-height: 700px;
        background: var(--settings-bg-surface, #1a1a2e);
        border-radius: 1rem;
        border: 1px solid var(--settings-border, rgba(255,255,255,0.1));
        box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);
        display: flex;
        flex-direction: column;
        overflow: hidden;
        font-family: var(--settings-font, system-ui, -apple-system, sans-serif);
      }

      .panel-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 1rem 1.5rem;
        background: var(--settings-bg-elevated, #252542);
        border-bottom: 1px solid var(--settings-border, rgba(255,255,255,0.1));
      }

      .panel-header h2 {
        margin: 0;
        font-size: 1.125rem;
        font-weight: 500;
        color: var(--settings-text-primary, #fff);
      }

      .close-btn {
        width: 32px;
        height: 32px;
        border: none;
        border-radius: 0.5rem;
        background: transparent;
        color: var(--settings-text-secondary, #a0a0b0);
        font-size: 1.25rem;
        cursor: pointer;
        transition: all 0.15s ease;
        display: flex;
        align-items: center;
        justify-content: center;
      }

      .close-btn:hover {
        background: var(--settings-bg-surface, #1a1a2e);
        color: var(--settings-text-primary, #fff);
      }

      .panel-body {
        display: flex;
        flex: 1;
        min-height: 0;
      }

      .sidebar {
        width: 200px;
        background: var(--settings-bg-elevated, #252542);
        border-right: 1px solid var(--settings-border, rgba(255,255,255,0.1));
        padding: 1rem 0;
      }

      .nav-item {
        display: flex;
        align-items: center;
        gap: 0.75rem;
        padding: 0.75rem 1.5rem;
        color: var(--settings-text-secondary, #a0a0b0);
        font-size: 0.875rem;
        cursor: pointer;
        transition: all 0.15s ease;
        border: none;
        background: none;
        width: 100%;
        text-align: left;
      }

      .nav-item:hover {
        background: var(--settings-bg-surface, #1a1a2e);
        color: var(--settings-text-primary, #fff);
      }

      .nav-item.active {
        background: rgba(76, 201, 240, 0.1);
        color: var(--settings-accent, #4cc9f0);
        border-right: 2px solid var(--settings-accent, #4cc9f0);
      }

      .nav-icon {
        font-size: 1.125rem;
      }

      .content {
        flex: 1;
        padding: 1.5rem;
        overflow-y: auto;
      }

      .section {
        display: none;
      }

      .section.active {
        display: block;
      }

      .section-title {
        font-size: 1rem;
        font-weight: 500;
        color: var(--settings-text-primary, #fff);
        margin: 0 0 1rem 0;
      }

      .section-desc {
        font-size: 0.875rem;
        color: var(--settings-text-secondary, #a0a0b0);
        margin-bottom: 1.5rem;
      }

      /* Source Tree Styles */
      .source-stats {
        display: flex;
        gap: 1.5rem;
        margin-bottom: 1.5rem;
        padding: 1rem;
        background: var(--settings-bg-elevated, #252542);
        border-radius: 0.5rem;
        flex-wrap: wrap;
      }

      .stat {
        text-align: center;
      }

      .stat-value {
        font-size: 1.5rem;
        font-weight: 600;
        color: var(--settings-accent, #4cc9f0);
      }

      .stat-label {
        font-size: 0.75rem;
        color: var(--settings-text-muted, #606070);
        text-transform: uppercase;
      }

      .tree-container {
        background: var(--settings-bg-elevated, #252542);
        border-radius: 0.5rem;
        padding: 1rem;
        max-height: calc(100% - 150px);
        overflow-y: auto;
      }

      .tree-node {
        user-select: none;
      }

      .tree-item {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        padding: 0.375rem 0.5rem;
        border-radius: 0.25rem;
        cursor: pointer;
        transition: background 0.1s ease;
      }

      .tree-item:hover {
        background: rgba(255, 255, 255, 0.05);
      }

      .tree-toggle {
        width: 16px;
        height: 16px;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 0.625rem;
        color: var(--settings-text-muted, #606070);
        transition: transform 0.15s ease;
      }

      .tree-toggle.expanded {
        transform: rotate(90deg);
      }

      .tree-toggle.hidden {
        visibility: hidden;
      }

      .tree-icon {
        font-size: 1rem;
      }

      .tree-name {
        flex: 1;
        font-size: 0.8125rem;
        color: var(--settings-text-primary, #fff);
      }

      .tree-name.directory {
        font-weight: 500;
      }

      .tree-lines {
        font-size: 0.75rem;
        color: var(--settings-text-muted, #606070);
        min-width: 50px;
        text-align: right;
      }

      .tree-children {
        padding-left: 1.25rem;
        display: none;
      }

      .tree-children.expanded {
        display: block;
      }

      .ext-js { color: #f7df1e; }
      .ext-ts { color: #3178c6; }
      .ext-py { color: #3776ab; }
      .ext-html { color: #e34f26; }
      .ext-css { color: #1572b6; }
      .ext-json { color: #a0a0b0; }
      .ext-md { color: #083fa1; }
      .ext-sh { color: #4eaa25; }
      .ext-stl { color: #ff6b6b; }

      /* Scrollbar styling */
      .content::-webkit-scrollbar,
      .tree-container::-webkit-scrollbar {
        width: 6px;
      }

      .content::-webkit-scrollbar-track,
      .tree-container::-webkit-scrollbar-track {
        background: transparent;
      }

      .content::-webkit-scrollbar-thumb,
      .tree-container::-webkit-scrollbar-thumb {
        background: var(--settings-border, rgba(255,255,255,0.1));
        border-radius: 3px;
      }

      /* Settings rows */
      .setting-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 1rem;
        background: var(--settings-bg-elevated, #252542);
        border-radius: 0.5rem;
        margin-bottom: 0.75rem;
      }

      .setting-info {
        flex: 1;
      }

      .setting-label {
        font-size: 0.875rem;
        color: var(--settings-text-primary, #fff);
        margin-bottom: 0.25rem;
      }

      .setting-hint {
        font-size: 0.75rem;
        color: var(--settings-text-muted, #606070);
      }

      .toggle {
        width: 48px;
        height: 26px;
        background: var(--settings-bg-surface, #1a1a2e);
        border-radius: 13px;
        position: relative;
        cursor: pointer;
        transition: background 0.2s ease;
      }

      .toggle.active {
        background: var(--settings-accent, #4cc9f0);
      }

      .toggle::after {
        content: '';
        position: absolute;
        top: 3px;
        left: 3px;
        width: 20px;
        height: 20px;
        background: #fff;
        border-radius: 50%;
        transition: transform 0.2s ease;
      }

      .toggle.active::after {
        transform: translateX(22px);
      }

      .loading {
        text-align: center;
        padding: 2rem;
        color: var(--settings-text-muted, #606070);
      }

      /* Theme / Color Settings */
      .color-group {
        margin-bottom: 1.5rem;
      }

      .color-group-title {
        font-size: 0.75rem;
        font-weight: 600;
        color: var(--settings-text-muted, #606070);
        text-transform: uppercase;
        letter-spacing: 0.05em;
        margin-bottom: 0.75rem;
      }

      .color-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
        gap: 0.75rem;
      }

      .color-item {
        display: flex;
        align-items: center;
        gap: 0.75rem;
        padding: 0.625rem 0.75rem;
        background: var(--settings-bg-elevated, #252542);
        border-radius: 0.5rem;
        transition: background 0.15s ease;
      }

      .color-item:hover {
        background: var(--settings-bg-surface, #1a1a2e);
      }

      .color-preview {
        width: 32px;
        height: 32px;
        border-radius: 0.375rem;
        border: 2px solid var(--settings-border, rgba(255,255,255,0.1));
        cursor: pointer;
        position: relative;
        overflow: hidden;
        flex-shrink: 0;
      }

      .color-preview:hover {
        border-color: var(--settings-accent, #4cc9f0);
      }

      .color-preview input[type="color"] {
        position: absolute;
        top: -10px;
        left: -10px;
        width: calc(100% + 20px);
        height: calc(100% + 20px);
        border: none;
        cursor: pointer;
        opacity: 0;
      }

      .color-info {
        flex: 1;
        min-width: 0;
      }

      .color-label {
        font-size: 0.8125rem;
        color: var(--settings-text-primary, #fff);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      .color-value {
        font-size: 0.6875rem;
        font-family: monospace;
        color: var(--settings-text-muted, #606070);
        text-transform: uppercase;
      }

      .theme-actions {
        display: flex;
        gap: 0.75rem;
        margin-top: 1.5rem;
        padding-top: 1.5rem;
        border-top: 1px solid var(--settings-border, rgba(255,255,255,0.1));
        flex-wrap: wrap;
      }

      .theme-btn {
        padding: 0.625rem 1rem;
        border-radius: 0.5rem;
        font-size: 0.8125rem;
        font-weight: 500;
        cursor: pointer;
        transition: all 0.15s ease;
        border: 1px solid var(--settings-border, rgba(255,255,255,0.1));
      }

      .theme-btn.primary {
        background: var(--settings-accent, #4cc9f0);
        color: var(--settings-bg-surface, #1a1a2e);
        border-color: var(--settings-accent, #4cc9f0);
      }

      .theme-btn.primary:hover {
        filter: brightness(1.1);
      }

      .theme-btn.secondary {
        background: transparent;
        color: var(--settings-text-secondary, #a0a0b0);
      }

      .theme-btn.secondary:hover {
        background: var(--settings-bg-elevated, #252542);
        color: var(--settings-text-primary, #fff);
      }

      .theme-btn.danger {
        background: transparent;
        color: var(--settings-text-secondary, #a0a0b0);
      }

      .theme-btn.danger:hover {
        background: rgba(239, 71, 111, 0.2);
        color: #ef476f;
        border-color: #ef476f;
      }

      .theme-status {
        font-size: 0.75rem;
        color: var(--settings-accent, #4cc9f0);
        margin-left: auto;
        align-self: center;
        opacity: 0;
        transition: opacity 0.3s ease;
      }

      .theme-status.show {
        opacity: 1;
      }

      @media (max-width: 768px) {
        .panel {
          width: 95%;
          height: 90vh;
        }

        .sidebar {
          width: 60px;
        }

        .nav-item span:not(.nav-icon) {
          display: none;
        }

        .nav-item {
          justify-content: center;
          padding: 0.75rem;
        }
      }
    `;
  }

  render() {
    const { projectName, version, builtWith, sections, settings } = this.config;

    this.shadowRoot.innerHTML = `
      <style>${this.getStyles()}</style>

      <div class="overlay" id="overlay"></div>
      <div class="panel">
        <div class="panel-header">
          <h2>Settings</h2>
          <button class="close-btn" id="close-btn" title="Close">&times;</button>
        </div>
        <div class="panel-body">
          <nav class="sidebar">
            ${sections.map((section, i) => `
              <button class="nav-item ${i === 0 ? 'active' : ''}" data-section="${section.id}">
                <span class="nav-icon">${section.icon}</span>
                <span>${section.name}</span>
              </button>
            `).join('')}
          </nav>
          <div class="content">
            <div class="section active" id="section-general">
              <h3 class="section-title">General Settings</h3>
              <p class="section-desc">Configure application preferences</p>
              ${this.renderSettings(settings)}
            </div>

            <div class="section" id="section-theme">
              <h3 class="section-title">Theme Colors</h3>
              <p class="section-desc">Customize the application color scheme</p>
              ${this.renderColorSettings()}
              <div class="theme-actions">
                <button class="theme-btn primary" id="save-theme-btn">Save Theme</button>
                <button class="theme-btn secondary" id="export-theme-btn">Export</button>
                <button class="theme-btn danger" id="reset-theme-btn">Reset to Defaults</button>
                <span class="theme-status" id="theme-status"></span>
              </div>
            </div>

            <div class="section" id="section-source">
              <h3 class="section-title">Source Code</h3>
              <p class="section-desc">Browse the project structure</p>
              <div id="source-content">
                <div class="loading">Loading source tree...</div>
              </div>
            </div>

            <div class="section" id="section-about">
              <h3 class="section-title">About ${projectName}</h3>
              <p class="section-desc"></p>

              <div class="setting-row">
                <div class="setting-info">
                  <div class="setting-label">Version</div>
                  <div class="setting-hint">${version}</div>
                </div>
              </div>

              ${builtWith ? `
              <div class="setting-row">
                <div class="setting-info">
                  <div class="setting-label">Built with</div>
                  <div class="setting-hint">${builtWith}</div>
                </div>
              </div>
              ` : ''}
            </div>
          </div>
        </div>
      </div>
    `;
  }

  renderSettings(settings) {
    if (!settings || settings.length === 0) {
      return `
        <div class="setting-row">
          <div class="setting-info">
            <div class="setting-label">No settings configured</div>
            <div class="setting-hint">Add settings via configure() method</div>
          </div>
        </div>
      `;
    }

    return settings.map(setting => {
      if (setting.type === 'toggle') {
        return `
          <div class="setting-row">
            <div class="setting-info">
              <div class="setting-label">${setting.label}</div>
              ${setting.hint ? `<div class="setting-hint">${setting.hint}</div>` : ''}
            </div>
            <div class="toggle ${setting.default ? 'active' : ''}" data-setting="${setting.id}"></div>
          </div>
        `;
      }
      return '';
    }).join('');
  }

  renderColorSettings() {
    return this.colorGroups.map(group => `
      <div class="color-group">
        <div class="color-group-title">${group.name}</div>
        <div class="color-grid">
          ${group.colors.map(color => {
            const currentValue = theme.get(color.key) || defaultColors[color.key] || '#000000';
            return `
              <div class="color-item">
                <div class="color-preview" style="background-color: ${currentValue}">
                  <input type="color"
                    id="color-${color.key}"
                    data-color-key="${color.key}"
                    value="${currentValue}">
                </div>
                <div class="color-info">
                  <div class="color-label">${color.label}</div>
                  <div class="color-value" id="color-value-${color.key}">${currentValue}</div>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `).join('');
  }

  setupEventListeners() {
    // Close button
    this.shadowRoot.getElementById('close-btn')?.addEventListener('click', () => {
      this.close();
    });

    // Overlay click to close
    this.shadowRoot.getElementById('overlay')?.addEventListener('click', () => {
      this.close();
    });

    // Escape key to close
    this._escapeHandler = (e) => {
      if (e.key === 'Escape' && this.isOpen) {
        this.close();
      }
    };
    document.addEventListener('keydown', this._escapeHandler);

    // Navigation items
    this.shadowRoot.querySelectorAll('.nav-item').forEach(item => {
      item.addEventListener('click', () => {
        const section = item.dataset.section;
        this.switchSection(section);
      });
    });

    // Toggle switches
    this.shadowRoot.querySelectorAll('.toggle').forEach(toggle => {
      toggle.addEventListener('click', () => {
        toggle.classList.toggle('active');
        const setting = toggle.dataset.setting;
        const value = toggle.classList.contains('active');

        this.dispatchEvent(new CustomEvent('setting-changed', {
          detail: { setting, value },
          bubbles: true
        }));

        if (this.config.onSettingChange) {
          this.config.onSettingChange(setting, value);
        }
      });
    });

    // Color input changes
    this.shadowRoot.querySelectorAll('input[type="color"]').forEach(input => {
      input.addEventListener('input', (e) => {
        const key = e.target.dataset.colorKey;
        const value = e.target.value;

        // Update preview
        const preview = e.target.closest('.color-preview');
        if (preview) {
          preview.style.backgroundColor = value;
        }

        // Update value display
        const valueDisplay = this.shadowRoot.getElementById(`color-value-${key}`);
        if (valueDisplay) {
          valueDisplay.textContent = value;
        }

        // Apply color immediately
        theme.set(key, value);
        theme.apply();
      });
    });

    // Save theme button
    this.shadowRoot.getElementById('save-theme-btn')?.addEventListener('click', () => {
      theme.save();
      this.showThemeStatus('Theme saved');
    });

    // Export theme button
    this.shadowRoot.getElementById('export-theme-btn')?.addEventListener('click', () => {
      const colors = theme.getColors();
      const json = JSON.stringify(colors, null, 2);

      // Create downloadable file
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'heisenberg-theme.json';
      a.click();
      URL.revokeObjectURL(url);

      this.showThemeStatus('Theme exported');
    });

    // Reset theme button
    this.shadowRoot.getElementById('reset-theme-btn')?.addEventListener('click', () => {
      if (confirm('Reset all colors to defaults?')) {
        theme.reset();
        theme.apply();
        // Re-render to update color inputs
        this.render();
        this.setupEventListeners();
        this.switchSection('theme');
        this.showThemeStatus('Theme reset to defaults');
      }
    });
  }

  showThemeStatus(message) {
    const status = this.shadowRoot.getElementById('theme-status');
    if (status) {
      status.textContent = message;
      status.classList.add('show');
      setTimeout(() => {
        status.classList.remove('show');
      }, 2000);
    }
  }

  disconnectedCallback() {
    if (this._escapeHandler) {
      document.removeEventListener('keydown', this._escapeHandler);
    }
  }

  switchSection(section) {
    // Update nav
    this.shadowRoot.querySelectorAll('.nav-item').forEach(item => {
      item.classList.toggle('active', item.dataset.section === section);
    });

    // Update content
    this.shadowRoot.querySelectorAll('.section').forEach(s => {
      s.classList.toggle('active', s.id === `section-${section}`);
    });

    this.currentSection = section;

    // Load source tree when switching to source section
    if (section === 'source' && !this.sourceTree) {
      this.loadSourceTree();
    }
  }

  async loadSourceTree() {
    const container = this.shadowRoot.getElementById('source-content');
    if (!container) return;

    try {
      const response = await fetch(this.config.sourceTreeUrl);
      if (!response.ok) throw new Error('Source tree not found');

      this.sourceTree = await response.json();
      this.renderSourceTree();

    } catch (error) {
      container.innerHTML = `
        <div class="loading">
          Unable to load source tree.<br>
          <small style="opacity: 0.7">Run the source tree generator script to create it.</small>
        </div>
      `;
    }
  }

  renderSourceTree() {
    const container = this.shadowRoot.getElementById('source-content');
    if (!container || !this.sourceTree) return;

    const { totals, tree } = this.sourceTree;

    container.innerHTML = `
      <div class="source-stats">
        <div class="stat">
          <div class="stat-value">${totals.files}</div>
          <div class="stat-label">Files</div>
        </div>
        <div class="stat">
          <div class="stat-value">${totals.directories}</div>
          <div class="stat-label">Directories</div>
        </div>
        <div class="stat">
          <div class="stat-value">${totals.lines.toLocaleString()}</div>
          <div class="stat-label">Lines</div>
        </div>
        <div class="stat">
          <div class="stat-value">${(totals.size / 1024).toFixed(1)}</div>
          <div class="stat-label">KB</div>
        </div>
      </div>
      <div class="tree-container" id="tree-container">
        ${this.renderTreeNode(tree)}
      </div>
    `;

    this.setupTreeHandlers();
  }

  renderTreeNode(node, depth = 0) {
    if (node.type === 'directory') {
      const isExpanded = this.expandedPaths.has(node.name) || depth === 0;
      const hasChildren = node.children && node.children.length > 0;

      return `
        <div class="tree-node" data-path="${node.path || node.name}">
          <div class="tree-item">
            <span class="tree-toggle ${isExpanded ? 'expanded' : ''} ${!hasChildren ? 'hidden' : ''}">&#9654;</span>
            <span class="tree-icon">&#128193;</span>
            <span class="tree-name directory">${node.name}</span>
          </div>
          ${hasChildren ? `
            <div class="tree-children ${isExpanded ? 'expanded' : ''}">
              ${node.children.map(child => this.renderTreeNode(child, depth + 1)).join('')}
            </div>
          ` : ''}
        </div>
      `;
    } else {
      const icon = this.getFileIcon(node.extension);
      const extClass = node.extension ? `ext-${node.extension.slice(1)}` : '';

      return `
        <div class="tree-node" data-path="${node.path}">
          <div class="tree-item">
            <span class="tree-toggle hidden">&#9654;</span>
            <span class="tree-icon ${extClass}">${icon}</span>
            <span class="tree-name">${node.name}</span>
            ${node.lines !== undefined ? `<span class="tree-lines">${node.lines} lines</span>` : ''}
          </div>
        </div>
      `;
    }
  }

  getFileIcon(ext) {
    const icons = {
      '.js': '&#128220;',
      '.ts': '&#128220;',
      '.jsx': '&#128220;',
      '.tsx': '&#128220;',
      '.py': '&#128013;',
      '.html': '&#127760;',
      '.css': '&#127912;',
      '.scss': '&#127912;',
      '.json': '&#128196;',
      '.md': '&#128196;',
      '.txt': '&#128196;',
      '.sh': '&#9000;',
      '.stl': '&#128376;',
      '.png': '&#128444;',
      '.jpg': '&#128444;',
      '.svg': '&#128444;',
    };
    return icons[ext] || '&#128196;';
  }

  setupTreeHandlers() {
    const container = this.shadowRoot.getElementById('tree-container');
    if (!container) return;

    container.querySelectorAll('.tree-item').forEach(item => {
      item.addEventListener('click', () => {
        const node = item.closest('.tree-node');
        const children = node.querySelector('.tree-children');
        const toggle = item.querySelector('.tree-toggle');

        if (children) {
          const isExpanded = children.classList.toggle('expanded');
          toggle.classList.toggle('expanded', isExpanded);

          const path = node.dataset.path;
          if (isExpanded) {
            this.expandedPaths.add(path);
          } else {
            this.expandedPaths.delete(path);
          }
        }
      });
    });
  }

  open() {
    this.isOpen = true;
    this.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  close() {
    this.isOpen = false;
    this.classList.remove('open');
    document.body.style.overflow = '';
  }

  toggle() {
    if (this.isOpen) {
      this.close();
    } else {
      this.open();
    }
  }

  /**
   * Get current setting value
   * @param {string} settingId Setting identifier
   * @returns {boolean} Current value
   */
  getSetting(settingId) {
    const toggle = this.shadowRoot.querySelector(`.toggle[data-setting="${settingId}"]`);
    return toggle ? toggle.classList.contains('active') : false;
  }

  /**
   * Set a setting value
   * @param {string} settingId Setting identifier
   * @param {boolean} value Value to set
   */
  setSetting(settingId, value) {
    const toggle = this.shadowRoot.querySelector(`.toggle[data-setting="${settingId}"]`);
    if (toggle) {
      toggle.classList.toggle('active', value);
    }
  }
}

/**
 * Factory function to create a configured settings panel
 * @param {Object} config Configuration options
 * @returns {SettingsPanel} Configured panel element
 */
export function createSettingsPanel(config = {}) {
  const panel = document.createElement('settings-panel');
  panel.configure(config);
  return panel;
}

// Auto-register if used as standalone
if (typeof window !== 'undefined' && !customElements.get('settings-panel')) {
  customElements.define('settings-panel', SettingsPanel);
}
