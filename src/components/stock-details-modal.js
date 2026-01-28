/**
 * Stock Details Panel Component
 * Draggable, resizable floating window for stock information
 */

export class StockDetailsModal extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.isOpen = false;
    this.stockData = null;
    this.loading = false;
    this.error = null;

    // Navigation state
    this.allEarnings = [];      // All earnings data sorted by date and timing
    this.currentIndex = 0;       // Current position in allEarnings
    this.isNavigating = false;   // Prevent rapid navigation

    // Drag state
    this.isDragging = false;
    this.dragOffset = { x: 0, y: 0 };

    // Resize state
    this.isResizing = false;
    this.resizeEdge = null;
    this.initialSize = { width: 0, height: 0 };
    this.initialPos = { x: 0, y: 0 };
    this.minSize = { width: 400, height: 300 };
  }

  connectedCallback() {
    this.render();
    this.setupEventListeners();
  }

  getStyles() {
    return `
      :host {
        display: none;
        position: fixed;
        z-index: 1000;
        top: 60px;
        left: 50%;
        transform: translateX(-50%);
        width: 900px;
        height: 700px;
        min-width: 400px;
        min-height: 300px;
      }

      :host(.open) {
        display: block;
      }

      .panel {
        position: relative;
        width: 100%;
        height: 100%;
        background: var(--panel-bg);
        border-radius: 1rem;
        border: 1px solid var(--panel-border);
        box-shadow: 0 8px 32px var(--shadow-color), 0 0 0 1px var(--glass-highlight);
        display: flex;
        flex-direction: column;
        overflow: hidden;
        font-family: var(--font-family);
      }

      /* Resize handles */
      .resize-handle {
        position: absolute;
        z-index: 10;
      }

      .resize-handle.top { top: -4px; left: 10px; right: 10px; height: 8px; cursor: ns-resize; }
      .resize-handle.bottom { bottom: -4px; left: 10px; right: 10px; height: 8px; cursor: ns-resize; }
      .resize-handle.left { left: -4px; top: 10px; bottom: 10px; width: 8px; cursor: ew-resize; }
      .resize-handle.right { right: -4px; top: 10px; bottom: 10px; width: 8px; cursor: ew-resize; }
      .resize-handle.top-left { top: -4px; left: -4px; width: 14px; height: 14px; cursor: nwse-resize; }
      .resize-handle.top-right { top: -4px; right: -4px; width: 14px; height: 14px; cursor: nesw-resize; }
      .resize-handle.bottom-left { bottom: -4px; left: -4px; width: 14px; height: 14px; cursor: nesw-resize; }
      .resize-handle.bottom-right { bottom: -4px; right: -4px; width: 14px; height: 14px; cursor: nwse-resize; }

      /* Header - drag handle */
      .panel-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 0.875rem 1rem;
        background: var(--panel-header-bg);
        border-bottom: 1px solid var(--panel-border);
        cursor: grab;
        user-select: none;
      }

      .panel-header:active {
        cursor: grabbing;
      }

      .stock-title {
        display: flex;
        align-items: center;
        gap: 0.75rem;
      }

      .stock-symbol {
        font-size: 1.25rem;
        font-weight: 700;
        color: var(--color-primary);
        font-family: var(--font-mono);
      }

      .stock-name {
        font-size: 0.875rem;
        color: var(--text-secondary);
        max-width: 200px;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      .stock-price-info {
        display: flex;
        align-items: baseline;
        gap: 0.5rem;
      }

      .stock-price {
        font-size: 1.25rem;
        font-weight: 600;
        color: var(--text-primary);
      }

      .stock-change {
        font-size: 1rem;
        font-weight: 500;
        padding: 0.25rem 0.5rem;
        border-radius: 0.25rem;
      }

      .stock-change.positive {
        color: var(--color-bullish);
        background: color-mix(in srgb, var(--color-bullish) 15%, transparent);
      }

      .stock-change.negative {
        color: var(--color-bearish);
        background: color-mix(in srgb, var(--color-bearish) 15%, transparent);
      }

      .close-btn {
        width: 28px;
        height: 28px;
        border: none;
        border-radius: 0.375rem;
        background: transparent;
        color: var(--text-muted);
        font-size: 1.25rem;
        cursor: pointer;
        transition: all 0.15s ease;
        display: flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
      }

      .close-btn:hover {
        background: color-mix(in srgb, var(--color-danger) 20%, transparent);
        color: var(--color-danger);
      }

      /* Navigation hint */
      .nav-hint {
        display: flex;
        align-items: center;
        gap: 0.375rem;
        font-size: 0.6875rem;
        color: var(--text-muted);
        padding: 0 0.5rem;
        flex-shrink: 0;
      }

      .nav-indicator {
        display: flex;
        align-items: center;
        gap: 0.125rem;
      }

      .nav-arrow {
        font-size: 0.75rem;
        opacity: 0.5;
      }

      .nav-position {
        font-family: var(--font-mono);
        font-size: 0.625rem;
        color: var(--text-secondary);
      }

      /* Page turn animation for content */
      @keyframes stockTransition {
        0% { opacity: 1; transform: translateY(0); }
        50% { opacity: 0.3; transform: translateY(-10px); }
        100% { opacity: 1; transform: translateY(0); }
      }

      .stock-transition {
        animation: stockTransition 200ms ease-out;
      }

      /* Content */
      .panel-content {
        flex: 1;
        overflow-y: auto;
        padding: 1rem;
        display: grid;
        grid-template-columns: repeat(2, 1fr);
        gap: 1rem;
      }

      @media (max-width: 700px) {
        .panel-content {
          grid-template-columns: 1fr;
        }
      }

      /* Sections */
      .section {
        background: var(--panel-section-bg);
        border-radius: 0.75rem;
        padding: 1rem;
        border: 1px solid var(--panel-border);
      }

      .section-title {
        font-size: 0.75rem;
        font-weight: 600;
        color: var(--color-primary);
        text-transform: uppercase;
        letter-spacing: 0.05em;
        margin-bottom: 0.75rem;
        display: flex;
        align-items: center;
        gap: 0.375rem;
      }

      .section-title-icon {
        font-size: 0.875rem;
      }

      /* Quote Section */
      .quote-grid {
        display: grid;
        grid-template-columns: repeat(2, 1fr);
        gap: 0.75rem;
      }

      .quote-item {
        display: flex;
        justify-content: space-between;
        padding: 0.5rem 0;
        border-bottom: 1px solid var(--glass-highlight);
      }

      .quote-label {
        font-size: 0.8125rem;
        color: var(--text-muted);
      }

      .quote-value {
        font-size: 0.875rem;
        font-weight: 500;
        color: var(--text-primary);
        font-family: var(--font-mono);
      }

      /* Statistics Section */
      .stats-grid {
        display: grid;
        grid-template-columns: repeat(2, 1fr);
        gap: 1rem;
      }

      .stat-group {
        margin-bottom: 0.5rem;
      }

      .stat-group-title {
        font-size: 0.75rem;
        color: var(--text-muted);
        margin-bottom: 0.5rem;
        text-transform: uppercase;
      }

      .stat-item {
        display: flex;
        justify-content: space-between;
        padding: 0.375rem 0;
        font-size: 0.8125rem;
      }

      .stat-label {
        color: var(--text-secondary);
      }

      .stat-value {
        font-weight: 500;
        color: var(--text-primary);
        font-family: var(--font-mono);
      }

      .stat-value.positive {
        color: var(--color-bullish);
      }

      .stat-value.negative {
        color: var(--color-bearish);
      }

      /* Earnings History */
      .earnings-table {
        width: 100%;
        border-collapse: collapse;
        font-size: 0.8125rem;
      }

      .earnings-table th {
        text-align: left;
        padding: 0.5rem;
        color: var(--text-muted);
        font-weight: 500;
        border-bottom: 1px solid var(--glass-border);
      }

      .earnings-table td {
        padding: 0.5rem;
        color: var(--text-secondary);
        border-bottom: 1px solid var(--glass-highlight);
      }

      .earnings-table .surprise {
        font-weight: 500;
      }

      .earnings-table .beat {
        color: var(--color-bullish);
      }

      .earnings-table .miss {
        color: var(--color-bearish);
      }

      /* Earnings Snapshots */
      .snapshots-section {
        grid-column: span 2;
      }

      @media (max-width: 900px) {
        .snapshots-section {
          grid-column: span 1;
        }
      }

      .snapshot-card {
        background: var(--calendar-day-bg);
        border-radius: 0.75rem;
        padding: 1rem;
        margin-bottom: 0.75rem;
        border-left: 3px solid var(--color-primary);
      }

      .snapshot-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 0.75rem;
      }

      .snapshot-date {
        font-size: 0.8125rem;
        font-weight: 600;
        color: var(--text-primary);
      }

      .snapshot-eps-badge {
        font-size: 0.75rem;
        font-weight: 500;
        padding: 0.25rem 0.5rem;
        border-radius: 0.25rem;
      }

      .snapshot-eps-badge.beat {
        background: color-mix(in srgb, var(--color-bullish) 20%, transparent);
        color: var(--color-bullish);
      }

      .snapshot-eps-badge.miss {
        background: color-mix(in srgb, var(--color-bearish) 20%, transparent);
        color: var(--color-bearish);
      }

      .snapshot-eps-badge.meet {
        background: color-mix(in srgb, var(--color-neutral) 20%, transparent);
        color: var(--text-secondary);
      }

      .snapshot-grid {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 0.75rem;
      }

      @media (max-width: 600px) {
        .snapshot-grid {
          grid-template-columns: repeat(2, 1fr);
        }
      }

      .snapshot-metric {
        text-align: center;
        padding: 0.5rem;
        background: var(--panel-section-bg);
        border-radius: 0.5rem;
      }

      .snapshot-metric-label {
        font-size: 0.6875rem;
        color: var(--text-muted);
        text-transform: uppercase;
        margin-bottom: 0.25rem;
      }

      .snapshot-metric-value {
        font-size: 0.9375rem;
        font-weight: 600;
        font-family: var(--font-mono);
        color: var(--text-primary);
      }

      .snapshot-metric-value.positive {
        color: var(--color-bullish);
      }

      .snapshot-metric-value.negative {
        color: var(--color-bearish);
      }

      .snapshot-details {
        display: flex;
        gap: 1rem;
        margin-top: 0.75rem;
        padding-top: 0.75rem;
        border-top: 1px solid var(--glass-highlight);
        font-size: 0.75rem;
        color: var(--text-muted);
      }

      .snapshot-detail-item {
        display: flex;
        gap: 0.25rem;
      }

      .snapshot-detail-value {
        color: var(--text-secondary);
        font-family: var(--font-mono);
      }

      .no-snapshots {
        text-align: center;
        padding: 1.5rem;
        color: var(--text-muted);
        font-size: 0.875rem;
      }

      /* Analyst Estimates */
      .analyst-section {
        grid-column: span 2;
      }

      @media (max-width: 900px) {
        .analyst-section {
          grid-column: span 1;
        }
      }

      .analyst-grid {
        display: grid;
        grid-template-columns: repeat(4, 1fr);
        gap: 1rem;
        margin-bottom: 1.5rem;
      }

      @media (max-width: 700px) {
        .analyst-grid {
          grid-template-columns: repeat(2, 1fr);
        }
      }

      .estimate-card {
        background: var(--calendar-day-bg);
        border-radius: 0.75rem;
        padding: 1rem;
        text-align: center;
      }

      .estimate-period {
        font-size: 0.6875rem;
        color: var(--text-muted);
        text-transform: uppercase;
        margin-bottom: 0.5rem;
      }

      .estimate-value {
        font-size: 1.25rem;
        font-weight: 600;
        color: var(--text-primary);
        font-family: var(--font-mono);
      }

      .estimate-range {
        font-size: 0.75rem;
        color: var(--text-muted);
        margin-top: 0.25rem;
      }

      .estimate-growth {
        font-size: 0.8125rem;
        font-weight: 500;
        margin-top: 0.5rem;
        padding: 0.25rem 0.5rem;
        border-radius: 0.25rem;
      }

      .estimate-growth.positive {
        color: var(--color-bullish);
        background: color-mix(in srgb, var(--color-bullish) 15%, transparent);
      }

      .estimate-growth.negative {
        color: var(--color-bearish);
        background: color-mix(in srgb, var(--color-bearish) 15%, transparent);
      }

      /* Rating */
      .rating-container {
        display: flex;
        align-items: center;
        gap: 2rem;
        flex-wrap: wrap;
      }

      .rating-badge {
        padding: 0.75rem 1.5rem;
        border-radius: 0.5rem;
        font-size: 1rem;
        font-weight: 600;
        text-transform: uppercase;
      }

      .rating-badge.buy {
        background: color-mix(in srgb, var(--color-success) 20%, transparent);
        color: var(--color-success);
      }

      .rating-badge.hold {
        background: color-mix(in srgb, var(--color-warning) 20%, transparent);
        color: var(--color-warning);
      }

      .rating-badge.sell {
        background: color-mix(in srgb, var(--color-danger) 20%, transparent);
        color: var(--color-danger);
      }

      .rating-bars {
        display: flex;
        gap: 0.25rem;
        align-items: flex-end;
        height: 40px;
      }

      .rating-bar {
        width: 24px;
        border-radius: 0.25rem 0.25rem 0 0;
        display: flex;
        align-items: flex-end;
        justify-content: center;
        padding-bottom: 0.25rem;
        font-size: 0.625rem;
        font-weight: 600;
        color: var(--text-primary);
      }

      .rating-bar.strong-buy { background: var(--color-success); }
      .rating-bar.buy { background: var(--color-primary); }
      .rating-bar.hold { background: var(--color-warning); }
      .rating-bar.sell { background: var(--color-warning-dark); }
      .rating-bar.strong-sell { background: var(--color-danger); }

      .target-price {
        text-align: center;
      }

      .target-label {
        font-size: 0.75rem;
        color: var(--text-muted);
      }

      .target-value {
        font-size: 1.25rem;
        font-weight: 600;
        color: var(--color-primary);
      }

      .target-range {
        font-size: 0.75rem;
        color: var(--text-muted);
      }

      /* Loading / Error */
      .loading-state, .error-state {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        height: 200px;
        color: var(--text-muted);
      }

      .loading-spinner {
        width: 40px;
        height: 40px;
        border: 3px solid color-mix(in srgb, var(--color-primary) 20%, transparent);
        border-top-color: var(--color-primary);
        border-radius: 50%;
        animation: spin 1s linear infinite;
        margin-bottom: 1rem;
      }

      @keyframes spin {
        to { transform: rotate(360deg); }
      }

      .error-icon {
        font-size: 2rem;
        margin-bottom: 0.5rem;
      }

      /* Scrollbar */
      .panel-content::-webkit-scrollbar {
        width: 6px;
      }

      .panel-content::-webkit-scrollbar-track {
        background: var(--scrollbar-track);
      }

      .panel-content::-webkit-scrollbar-thumb {
        background: var(--scrollbar-thumb);
        border-radius: 3px;
      }
    `;
  }

  render() {
    this.shadowRoot.innerHTML = `
      <style>${this.getStyles()}</style>
      <div class="panel">
        <!-- Resize handles -->
        <div class="resize-handle top" data-edge="top"></div>
        <div class="resize-handle bottom" data-edge="bottom"></div>
        <div class="resize-handle left" data-edge="left"></div>
        <div class="resize-handle right" data-edge="right"></div>
        <div class="resize-handle top-left" data-edge="top-left"></div>
        <div class="resize-handle top-right" data-edge="top-right"></div>
        <div class="resize-handle bottom-left" data-edge="bottom-left"></div>
        <div class="resize-handle bottom-right" data-edge="bottom-right"></div>

        <div class="panel-header" id="panel-header">
          <div class="stock-title">
            <span class="stock-symbol" id="symbol">--</span>
            <span class="stock-name" id="name">Loading...</span>
          </div>
          <div class="nav-hint">
            <span class="nav-indicator">
              <span class="nav-arrow">&#9650;</span>
              <span class="nav-arrow">&#9660;</span>
            </span>
            <span>scroll</span>
            <span class="nav-position" id="nav-position"></span>
          </div>
          <div class="stock-price-info">
            <span class="stock-price" id="price">--</span>
            <span class="stock-change" id="change">--</span>
          </div>
          <button class="close-btn" id="close-btn">&times;</button>
        </div>
        <div class="panel-content" id="content">
          <div class="loading-state">
            <div class="loading-spinner"></div>
            <span>Loading stock data...</span>
          </div>
        </div>
      </div>
    `;
  }

  setupEventListeners() {
    this.shadowRoot.getElementById('close-btn')?.addEventListener('click', () => this.close());

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.isOpen) this.close();
      // Arrow key navigation
      if (this.isOpen && e.key === 'ArrowUp') {
        e.preventDefault();
        this.navigateStock(-1);
      } else if (this.isOpen && e.key === 'ArrowDown') {
        e.preventDefault();
        this.navigateStock(1);
      }
    });

    // Mouse wheel navigation on header
    const header = this.shadowRoot.getElementById('panel-header');
    header?.addEventListener('wheel', (e) => {
      e.preventDefault();
      const direction = Math.sign(e.deltaY);
      this.navigateStock(direction);
    }, { passive: false });

    // Drag functionality
    header?.addEventListener('mousedown', (e) => {
      if (e.target.closest('.close-btn') || e.target.closest('.nav-hint')) return;
      this.startDrag(e);
    });

    // Resize functionality
    this.shadowRoot.querySelectorAll('.resize-handle').forEach(handle => {
      handle.addEventListener('mousedown', (e) => {
        this.startResize(e, handle.dataset.edge);
      });
    });

    // Global mouse events for drag and resize
    document.addEventListener('mousemove', (e) => this.onMouseMove(e));
    document.addEventListener('mouseup', () => this.onMouseUp());
  }

  startDrag(e) {
    this.isDragging = true;
    const rect = this.getBoundingClientRect();
    this.dragOffset = {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    };
    this.style.transition = 'none';
    document.body.style.userSelect = 'none';
  }

  startResize(e, edge) {
    this.isResizing = true;
    this.resizeEdge = edge;
    const rect = this.getBoundingClientRect();
    this.initialSize = { width: rect.width, height: rect.height };
    this.initialPos = { x: rect.left, y: rect.top };
    this.resizeStart = { x: e.clientX, y: e.clientY };
    this.style.transition = 'none';
    document.body.style.userSelect = 'none';
  }

  onMouseMove(e) {
    if (this.isDragging) {
      const x = e.clientX - this.dragOffset.x;
      const y = e.clientY - this.dragOffset.y;

      // Keep within viewport
      const maxX = window.innerWidth - this.offsetWidth;
      const maxY = window.innerHeight - this.offsetHeight;

      this.style.left = `${Math.max(0, Math.min(x, maxX))}px`;
      this.style.top = `${Math.max(0, Math.min(y, maxY))}px`;
      this.style.transform = 'none';
    }

    if (this.isResizing) {
      const dx = e.clientX - this.resizeStart.x;
      const dy = e.clientY - this.resizeStart.y;
      const edge = this.resizeEdge;

      let newWidth = this.initialSize.width;
      let newHeight = this.initialSize.height;
      let newLeft = this.initialPos.x;
      let newTop = this.initialPos.y;

      // Handle horizontal resize
      if (edge.includes('right')) {
        newWidth = Math.max(this.minSize.width, this.initialSize.width + dx);
      } else if (edge.includes('left')) {
        newWidth = Math.max(this.minSize.width, this.initialSize.width - dx);
        if (newWidth > this.minSize.width) {
          newLeft = this.initialPos.x + dx;
        }
      }

      // Handle vertical resize
      if (edge.includes('bottom')) {
        newHeight = Math.max(this.minSize.height, this.initialSize.height + dy);
      } else if (edge.includes('top')) {
        newHeight = Math.max(this.minSize.height, this.initialSize.height - dy);
        if (newHeight > this.minSize.height) {
          newTop = this.initialPos.y + dy;
        }
      }

      this.style.width = `${newWidth}px`;
      this.style.height = `${newHeight}px`;
      this.style.left = `${newLeft}px`;
      this.style.top = `${newTop}px`;
      this.style.transform = 'none';
    }
  }

  onMouseUp() {
    this.isDragging = false;
    this.isResizing = false;
    this.resizeEdge = null;
    document.body.style.userSelect = '';
  }

  async open(symbol, name) {
    this.isOpen = true;
    this.classList.add('open');

    // Find the current stock index in allEarnings
    const index = this.allEarnings.findIndex(e => e.symbol === symbol);
    if (index >= 0) {
      this.currentIndex = index;
    }

    // Load the stock data
    await this.loadStock(symbol, name);
  }

  close() {
    this.isOpen = false;
    this.classList.remove('open');
    this.stockData = null;
    // Reset position for next open
    this.style.left = '50%';
    this.style.top = '60px';
    this.style.transform = 'translateX(-50%)';
    this.style.width = '900px';
    this.style.height = '700px';
  }

  /**
   * Set all earnings data for navigation
   * @param {Array} earnings - Array of earnings objects sorted by date
   */
  setEarnings(earnings) {
    // Sort by date, then by timing (bmo before amc), then by symbol
    this.allEarnings = [...earnings].sort((a, b) => {
      const dateCompare = a.date.localeCompare(b.date);
      if (dateCompare !== 0) return dateCompare;
      // bmo comes before amc
      if (a.timing === 'bmo' && b.timing === 'amc') return -1;
      if (a.timing === 'amc' && b.timing === 'bmo') return 1;
      return a.symbol.localeCompare(b.symbol);
    });
  }

  /**
   * Navigate to previous or next stock
   * @param {number} direction - -1 for previous, 1 for next
   */
  navigateStock(direction) {
    if (this.isNavigating || this.allEarnings.length === 0) return;

    const newIndex = this.currentIndex + direction;

    // Check bounds
    if (newIndex < 0 || newIndex >= this.allEarnings.length) {
      return; // At the beginning or end of all earnings
    }

    this.isNavigating = true;
    this.currentIndex = newIndex;

    const earning = this.allEarnings[this.currentIndex];

    // Trigger transition animation
    const content = this.shadowRoot.getElementById('content');
    content?.classList.add('stock-transition');

    // Load the new stock
    this.loadStock(earning.symbol, earning.name);

    // Dispatch event so calendar can update selection
    this.dispatchEvent(new CustomEvent('stock-navigated', {
      detail: earning,
      bubbles: true
    }));

    setTimeout(() => {
      content?.classList.remove('stock-transition');
      this.isNavigating = false;
    }, 200);
  }

  /**
   * Update the position indicator
   */
  updatePositionIndicator() {
    const posEl = this.shadowRoot.getElementById('nav-position');
    if (!posEl || this.allEarnings.length === 0) return;

    const current = this.allEarnings[this.currentIndex];
    const dayEarnings = this.allEarnings.filter(e => e.date === current.date);
    const dayIndex = dayEarnings.findIndex(e => e.symbol === current.symbol) + 1;

    posEl.textContent = `${dayIndex}/${dayEarnings.length} on ${current.date}`;
  }

  /**
   * Load stock data without changing open state
   */
  async loadStock(symbol, name) {
    // Update header
    this.shadowRoot.getElementById('symbol').textContent = symbol;
    this.shadowRoot.getElementById('name').textContent = name;

    // Update position indicator
    this.updatePositionIndicator();

    // Show loading
    this.showLoading();

    // Fetch data
    try {
      const response = await fetch(`http://localhost:8001/api/stock/${symbol}`);
      if (!response.ok) throw new Error('Failed to fetch stock data');

      this.stockData = await response.json();
      this.renderContent();
    } catch (error) {
      console.error('Error fetching stock data:', error);
      this.showError(error.message);
    }
  }

  showLoading() {
    const content = this.shadowRoot.getElementById('content');
    content.innerHTML = `
      <div class="loading-state">
        <div class="loading-spinner"></div>
        <span>Loading stock data...</span>
      </div>
    `;
  }

  showError(message) {
    const content = this.shadowRoot.getElementById('content');
    content.innerHTML = `
      <div class="error-state">
        <div class="error-icon">&#9888;</div>
        <span>Failed to load stock data</span>
        <span style="font-size: 0.75rem; margin-top: 0.5rem;">${message}</span>
      </div>
    `;
  }

  renderContent() {
    if (!this.stockData) return;

    const { quote, statistics, earnings_history, analyst_estimates, earnings_snapshots } = this.stockData;

    // Update header with quote data
    this.shadowRoot.getElementById('price').textContent = `$${quote.price.toFixed(2)}`;

    const changeEl = this.shadowRoot.getElementById('change');
    const changeSign = quote.change >= 0 ? '+' : '';
    changeEl.textContent = `${changeSign}${quote.change.toFixed(2)} (${changeSign}${quote.change_percent.toFixed(2)}%)`;
    changeEl.className = `stock-change ${quote.change >= 0 ? 'positive' : 'negative'}`;

    // Render content sections
    const content = this.shadowRoot.getElementById('content');
    content.innerHTML = `
      ${this.renderQuoteSection(quote)}
      ${this.renderStatisticsSection(statistics)}
      ${this.renderEarningsSnapshotsSection(earnings_snapshots)}
      ${this.renderEarningsSection(earnings_history)}
      ${this.renderAnalystSection(analyst_estimates)}
    `;
  }

  renderQuoteSection(quote) {
    return `
      <div class="section">
        <div class="section-title">
          <span class="section-title-icon">&#128200;</span>
          Market Data
        </div>
        <div class="quote-grid">
          <div class="quote-item">
            <span class="quote-label">Open</span>
            <span class="quote-value">$${quote.open?.toFixed(2) || '--'}</span>
          </div>
          <div class="quote-item">
            <span class="quote-label">Previous Close</span>
            <span class="quote-value">$${quote.previous_close?.toFixed(2) || '--'}</span>
          </div>
          <div class="quote-item">
            <span class="quote-label">Day High</span>
            <span class="quote-value">$${quote.day_high?.toFixed(2) || '--'}</span>
          </div>
          <div class="quote-item">
            <span class="quote-label">Day Low</span>
            <span class="quote-value">$${quote.day_low?.toFixed(2) || '--'}</span>
          </div>
          <div class="quote-item">
            <span class="quote-label">52W High</span>
            <span class="quote-value">$${quote.fifty_two_week_high?.toFixed(2) || '--'}</span>
          </div>
          <div class="quote-item">
            <span class="quote-label">52W Low</span>
            <span class="quote-value">$${quote.fifty_two_week_low?.toFixed(2) || '--'}</span>
          </div>
          <div class="quote-item">
            <span class="quote-label">Volume</span>
            <span class="quote-value">${this.formatNumber(quote.volume)}</span>
          </div>
          <div class="quote-item">
            <span class="quote-label">Avg Volume</span>
            <span class="quote-value">${this.formatNumber(quote.avg_volume)}</span>
          </div>
          <div class="quote-item">
            <span class="quote-label">Market Cap</span>
            <span class="quote-value">${this.formatMarketCap(quote.market_cap)}</span>
          </div>
          <div class="quote-item">
            <span class="quote-label">P/E Ratio</span>
            <span class="quote-value">${quote.pe_ratio?.toFixed(2) || '--'}</span>
          </div>
          <div class="quote-item">
            <span class="quote-label">EPS</span>
            <span class="quote-value">$${quote.eps?.toFixed(2) || '--'}</span>
          </div>
          <div class="quote-item">
            <span class="quote-label">Div Yield</span>
            <span class="quote-value">${quote.dividend_yield ? (quote.dividend_yield * 100).toFixed(2) + '%' : '--'}</span>
          </div>
        </div>
      </div>
    `;
  }

  renderStatisticsSection(stats) {
    return `
      <div class="section">
        <div class="section-title">
          <span class="section-title-icon">&#128202;</span>
          Technical Statistics
        </div>
        <div class="stats-grid">
          <div class="stat-group">
            <div class="stat-group-title">Moving Averages</div>
            <div class="stat-item">
              <span class="stat-label">50-Day SMA</span>
              <span class="stat-value">$${stats.sma_50?.toFixed(2) || '--'}</span>
            </div>
            <div class="stat-item">
              <span class="stat-label">200-Day SMA</span>
              <span class="stat-value">$${stats.sma_200?.toFixed(2) || '--'}</span>
            </div>
            <div class="stat-item">
              <span class="stat-label">vs 50-Day</span>
              <span class="stat-value ${stats.price_vs_sma_50 >= 0 ? 'positive' : 'negative'}">${stats.price_vs_sma_50 ? (stats.price_vs_sma_50 >= 0 ? '+' : '') + stats.price_vs_sma_50.toFixed(2) + '%' : '--'}</span>
            </div>
            <div class="stat-item">
              <span class="stat-label">vs 200-Day</span>
              <span class="stat-value ${stats.price_vs_sma_200 >= 0 ? 'positive' : 'negative'}">${stats.price_vs_sma_200 ? (stats.price_vs_sma_200 >= 0 ? '+' : '') + stats.price_vs_sma_200.toFixed(2) + '%' : '--'}</span>
            </div>
          </div>
          <div class="stat-group">
            <div class="stat-group-title">Volume</div>
            <div class="stat-item">
              <span class="stat-label">10-Day Avg</span>
              <span class="stat-value">${this.formatNumber(stats.avg_volume_10d)}</span>
            </div>
            <div class="stat-item">
              <span class="stat-label">50-Day Avg</span>
              <span class="stat-value">${this.formatNumber(stats.avg_volume_50d)}</span>
            </div>
            <div class="stat-item">
              <span class="stat-label">200-Day Avg</span>
              <span class="stat-value">${this.formatNumber(stats.avg_volume_200d)}</span>
            </div>
          </div>
          <div class="stat-group">
            <div class="stat-group-title">Valuation</div>
            <div class="stat-item">
              <span class="stat-label">Forward P/E</span>
              <span class="stat-value">${stats.forward_pe?.toFixed(2) || '--'}</span>
            </div>
            <div class="stat-item">
              <span class="stat-label">PEG Ratio</span>
              <span class="stat-value">${stats.peg_ratio?.toFixed(2) || '--'}</span>
            </div>
            <div class="stat-item">
              <span class="stat-label">P/B Ratio</span>
              <span class="stat-value">${stats.price_to_book?.toFixed(2) || '--'}</span>
            </div>
            <div class="stat-item">
              <span class="stat-label">P/S Ratio</span>
              <span class="stat-value">${stats.price_to_sales?.toFixed(2) || '--'}</span>
            </div>
          </div>
          <div class="stat-group">
            <div class="stat-group-title">Profitability</div>
            <div class="stat-item">
              <span class="stat-label">Profit Margin</span>
              <span class="stat-value">${stats.profit_margin ? (stats.profit_margin * 100).toFixed(2) + '%' : '--'}</span>
            </div>
            <div class="stat-item">
              <span class="stat-label">Op. Margin</span>
              <span class="stat-value">${stats.operating_margin ? (stats.operating_margin * 100).toFixed(2) + '%' : '--'}</span>
            </div>
            <div class="stat-item">
              <span class="stat-label">ROE</span>
              <span class="stat-value">${stats.return_on_equity ? (stats.return_on_equity * 100).toFixed(2) + '%' : '--'}</span>
            </div>
            <div class="stat-item">
              <span class="stat-label">Beta</span>
              <span class="stat-value">${stats.beta?.toFixed(2) || '--'}</span>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  renderEarningsSnapshotsSection(snapshots) {
    if (!snapshots || snapshots.length === 0) {
      return `
        <div class="section snapshots-section">
          <div class="section-title">
            <span class="section-title-icon">&#128640;</span>
            Earnings Day Price Action
          </div>
          <div class="no-snapshots">
            No earnings snapshot data available yet.<br>
            <small>Data is collected when earnings are reported.</small>
          </div>
        </div>
      `;
    }

    const cards = snapshots.map(snap => {
      // Determine EPS badge
      const surprise = snap.eps_surprise_pct;
      let epsBadge = '';
      if (surprise !== null && surprise !== undefined) {
        const surpriseClass = surprise > 0.5 ? 'beat' : surprise < -0.5 ? 'miss' : 'meet';
        const surpriseText = surprise > 0.5 ? 'BEAT' : surprise < -0.5 ? 'MISS' : 'MET';
        epsBadge = `<span class="snapshot-eps-badge ${surpriseClass}">${surpriseText} ${surprise >= 0 ? '+' : ''}${surprise.toFixed(1)}%</span>`;
      }

      // Format values
      const fmtPct = (val) => {
        if (val === null || val === undefined) return '--';
        return `${val >= 0 ? '+' : ''}${val.toFixed(2)}%`;
      };

      const fmtPrice = (val) => {
        if (val === null || val === undefined) return '--';
        return `$${val.toFixed(2)}`;
      };

      return `
        <div class="snapshot-card">
          <div class="snapshot-header">
            <span class="snapshot-date">${snap.earnings_date}</span>
            ${epsBadge}
          </div>
          <div class="snapshot-grid">
            <div class="snapshot-metric">
              <div class="snapshot-metric-label">EPS Est.</div>
              <div class="snapshot-metric-value">${fmtPrice(snap.eps_estimate)}</div>
            </div>
            <div class="snapshot-metric">
              <div class="snapshot-metric-label">EPS Actual</div>
              <div class="snapshot-metric-value">${fmtPrice(snap.eps_actual)}</div>
            </div>
            <div class="snapshot-metric">
              <div class="snapshot-metric-label">Gap</div>
              <div class="snapshot-metric-value ${snap.gap_pct > 0 ? 'positive' : snap.gap_pct < 0 ? 'negative' : ''}">${fmtPct(snap.gap_pct)}</div>
            </div>
            <div class="snapshot-metric">
              <div class="snapshot-metric-label">Day Close</div>
              <div class="snapshot-metric-value">${fmtPrice(snap.price_close)}</div>
            </div>
            <div class="snapshot-metric">
              <div class="snapshot-metric-label">Next Open</div>
              <div class="snapshot-metric-value">${fmtPrice(snap.next_day_open)}</div>
            </div>
            <div class="snapshot-metric">
              <div class="snapshot-metric-label">Total Move</div>
              <div class="snapshot-metric-value ${snap.price_change_pct > 0 ? 'positive' : snap.price_change_pct < 0 ? 'negative' : ''}">${fmtPct(snap.price_change_pct)}</div>
            </div>
          </div>
          ${snap.next_day_date ? `
            <div class="snapshot-details">
              <div class="snapshot-detail-item">
                <span>Next day:</span>
                <span class="snapshot-detail-value">${snap.next_day_date}</span>
              </div>
              <div class="snapshot-detail-item">
                <span>Intraday:</span>
                <span class="snapshot-detail-value">${fmtPct(snap.intraday_move_pct)}</span>
              </div>
            </div>
          ` : ''}
        </div>
      `;
    }).join('');

    return `
      <div class="section snapshots-section">
        <div class="section-title">
          <span class="section-title-icon">&#128640;</span>
          Earnings Day Price Action
        </div>
        ${cards}
      </div>
    `;
  }

  renderEarningsSection(earnings) {
    const rows = earnings.history.slice(0, 8).map(e => {
      const isBeat = e.surprise_percent > 0;
      const isMiss = e.surprise_percent < 0;
      return `
        <tr>
          <td>${e.date}</td>
          <td>${e.eps_estimate?.toFixed(2) || '--'}</td>
          <td>${e.eps_actual?.toFixed(2) || '--'}</td>
          <td class="surprise ${isBeat ? 'beat' : isMiss ? 'miss' : ''}">${e.surprise_percent ? (e.surprise_percent >= 0 ? '+' : '') + e.surprise_percent.toFixed(2) + '%' : '--'}</td>
        </tr>
      `;
    }).join('');

    return `
      <div class="section">
        <div class="section-title">
          <span class="section-title-icon">&#128197;</span>
          Earnings History
        </div>
        <table class="earnings-table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Est. EPS</th>
              <th>Actual EPS</th>
              <th>Surprise</th>
            </tr>
          </thead>
          <tbody>
            ${rows || '<tr><td colspan="4" style="text-align:center;">No earnings history available</td></tr>'}
          </tbody>
        </table>
      </div>
    `;
  }

  renderAnalystSection(estimates) {
    const rating = estimates.rating || {};
    const ratingClass = rating.recommendation?.toLowerCase().includes('buy') ? 'buy' :
                       rating.recommendation?.toLowerCase().includes('sell') ? 'sell' : 'hold';

    // Calculate bar heights
    const maxRating = Math.max(rating.strong_buy || 0, rating.buy || 0, rating.hold || 0, rating.sell || 0, rating.strong_sell || 0, 1);

    return `
      <div class="section analyst-section">
        <div class="section-title">
          <span class="section-title-icon">&#128101;</span>
          Analyst Estimates & Ratings
        </div>

        <div class="analyst-grid">
          ${this.renderEstimateCard('Current Qtr', estimates.current_quarter)}
          ${this.renderEstimateCard('Next Qtr', estimates.next_quarter)}
          ${this.renderEstimateCard('Current Year', estimates.current_year)}
          ${this.renderEstimateCard('Next Year', estimates.next_year)}
        </div>

        <div class="rating-container">
          <div class="rating-badge ${ratingClass}">
            ${rating.recommendation || 'N/A'}
          </div>

          <div class="rating-bars">
            <div class="rating-bar strong-buy" style="height: ${((rating.strong_buy || 0) / maxRating) * 40}px;" title="Strong Buy: ${rating.strong_buy || 0}">${rating.strong_buy || 0}</div>
            <div class="rating-bar buy" style="height: ${((rating.buy || 0) / maxRating) * 40}px;" title="Buy: ${rating.buy || 0}">${rating.buy || 0}</div>
            <div class="rating-bar hold" style="height: ${((rating.hold || 0) / maxRating) * 40}px;" title="Hold: ${rating.hold || 0}">${rating.hold || 0}</div>
            <div class="rating-bar sell" style="height: ${((rating.sell || 0) / maxRating) * 40}px;" title="Sell: ${rating.sell || 0}">${rating.sell || 0}</div>
            <div class="rating-bar strong-sell" style="height: ${((rating.strong_sell || 0) / maxRating) * 40}px;" title="Strong Sell: ${rating.strong_sell || 0}">${rating.strong_sell || 0}</div>
          </div>

          <div class="target-price">
            <div class="target-label">Price Target</div>
            <div class="target-value">$${rating.target_price?.toFixed(2) || '--'}</div>
            <div class="target-range">$${rating.target_low?.toFixed(2) || '--'} - $${rating.target_high?.toFixed(2) || '--'}</div>
          </div>

          <div class="target-price">
            <div class="target-label">Analysts</div>
            <div class="target-value">${rating.num_analysts || '--'}</div>
          </div>
        </div>
      </div>
    `;
  }

  renderEstimateCard(period, estimate) {
    if (!estimate) {
      return `
        <div class="estimate-card">
          <div class="estimate-period">${period}</div>
          <div class="estimate-value">--</div>
        </div>
      `;
    }

    const growth = estimate.growth;
    const growthDisplay = growth != null
      ? `<div class="estimate-growth ${growth >= 0 ? 'positive' : 'negative'}">${growth >= 0 ? '+' : ''}${(growth * 100).toFixed(1)}% YoY</div>`
      : '';

    return `
      <div class="estimate-card">
        <div class="estimate-period">${period}</div>
        <div class="estimate-value">$${estimate.eps_estimate?.toFixed(2) || '--'}</div>
        <div class="estimate-range">${estimate.eps_low?.toFixed(2) || '--'} - ${estimate.eps_high?.toFixed(2) || '--'}</div>
        <div class="estimate-range">${estimate.num_analysts || '--'} analysts</div>
        ${growthDisplay}
      </div>
    `;
  }

  formatNumber(num) {
    if (!num) return '--';
    if (num >= 1e9) return (num / 1e9).toFixed(2) + 'B';
    if (num >= 1e6) return (num / 1e6).toFixed(2) + 'M';
    if (num >= 1e3) return (num / 1e3).toFixed(2) + 'K';
    return num.toLocaleString();
  }

  formatMarketCap(cap) {
    if (!cap) return '--';
    if (cap >= 1e12) return '$' + (cap / 1e12).toFixed(2) + 'T';
    if (cap >= 1e9) return '$' + (cap / 1e9).toFixed(2) + 'B';
    if (cap >= 1e6) return '$' + (cap / 1e6).toFixed(2) + 'M';
    return '$' + cap.toLocaleString();
  }
}

// Auto-register
if (typeof window !== 'undefined' && !customElements.get('stock-details-modal')) {
  customElements.define('stock-details-modal', StockDetailsModal);
}
