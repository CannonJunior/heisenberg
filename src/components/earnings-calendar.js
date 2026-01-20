/**
 * Earnings Calendar Web Component
 * A modular, reusable calendar for tracking stock earnings dates
 *
 * Usage:
 *   <earnings-calendar></earnings-calendar>
 *
 * Events:
 *   - 'date-selected': Fired when a date is clicked { date, earnings }
 *   - 'earnings-click': Fired when an earnings item is clicked { symbol, date, timing }
 *
 * API:
 *   - setEarnings(earnings): Set earnings data
 *   - jumpToDate(date): Navigate to a specific date
 *   - refresh(): Refresh the calendar display
 */

export class EarningsCalendar extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });

    // State
    this.currentDate = new Date();
    this.selectedDate = new Date();
    this.earnings = [];
    this.isAnimating = false;
  }

  connectedCallback() {
    this.render();
    this.setupEventListeners();
  }

  getStyles() {
    return `
      :host {
        display: block;
        font-family: var(--calendar-font, system-ui, -apple-system, sans-serif);
      }

      .calendar-wrapper {
        display: grid;
        grid-template-columns: 1fr 320px;
        gap: 1.5rem;
      }

      @media (max-width: 900px) {
        .calendar-wrapper {
          grid-template-columns: 1fr;
        }
      }

      /* Month View */
      .month-container {
        background: var(--calendar-bg, rgba(37, 37, 66, 0.5));
        border-radius: 1rem;
        padding: 1.5rem;
        border: 1px solid var(--calendar-border, rgba(255, 255, 255, 0.1));
      }

      .month-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 1.5rem;
      }

      .month-title {
        font-size: 1.25rem;
        font-weight: 600;
        color: var(--calendar-text-primary, #fff);
      }

      .month-nav {
        display: flex;
        gap: 0.5rem;
      }

      .nav-btn {
        width: 36px;
        height: 36px;
        border: 1px solid var(--calendar-border, rgba(255, 255, 255, 0.1));
        border-radius: 0.5rem;
        background: var(--calendar-btn-bg, rgba(37, 37, 66, 0.8));
        color: var(--calendar-text-secondary, #a0a0b0);
        cursor: pointer;
        transition: all 0.15s ease;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 1rem;
      }

      .nav-btn:hover {
        background: var(--calendar-btn-hover, rgba(76, 201, 240, 0.2));
        border-color: var(--calendar-accent, #4cc9f0);
        color: var(--calendar-accent, #4cc9f0);
      }

      /* Weekday Headers */
      .weekdays {
        display: grid;
        grid-template-columns: repeat(7, 1fr);
        gap: 0.25rem;
        margin-bottom: 0.5rem;
      }

      .weekday {
        text-align: center;
        font-size: 0.75rem;
        font-weight: 500;
        color: var(--calendar-text-muted, #606070);
        padding: 0.5rem;
        text-transform: uppercase;
        letter-spacing: 0.05em;
      }

      /* Days Grid */
      .days-grid {
        display: grid;
        grid-template-columns: repeat(7, 1fr);
        gap: 0.25rem;
      }

      .day-cell {
        aspect-ratio: 1;
        min-height: 60px;
        background: var(--calendar-day-bg, rgba(26, 26, 46, 0.5));
        border: 1px solid transparent;
        border-radius: 0.5rem;
        padding: 0.375rem;
        cursor: pointer;
        transition: all 0.15s ease;
        display: flex;
        flex-direction: column;
        position: relative;
        overflow: hidden;
      }

      .day-cell:hover {
        background: var(--calendar-day-hover, rgba(76, 201, 240, 0.1));
        border-color: var(--calendar-border, rgba(255, 255, 255, 0.1));
        transform: scale(1.02);
        z-index: 1;
      }

      .day-cell.other-month {
        opacity: 0.3;
      }

      .day-cell.today {
        border-color: var(--calendar-accent, #4cc9f0);
        background: rgba(76, 201, 240, 0.15);
      }

      .day-cell.selected {
        background: var(--calendar-accent, #4cc9f0);
        border-color: var(--calendar-accent, #4cc9f0);
      }

      .day-cell.selected .day-number {
        color: var(--calendar-bg, #1a1a2e);
      }

      .day-cell.has-earnings {
        border-color: var(--calendar-border, rgba(255, 255, 255, 0.2));
      }

      .day-number {
        font-size: 0.875rem;
        font-weight: 500;
        color: var(--calendar-text-primary, #fff);
        margin-bottom: auto;
      }

      .day-cell.today .day-number {
        color: var(--calendar-accent, #4cc9f0);
        font-weight: 700;
      }

      /* Earnings Indicators */
      .earnings-indicators {
        display: flex;
        flex-direction: column;
        gap: 2px;
        margin-top: auto;
      }

      .earnings-dot {
        height: 4px;
        border-radius: 2px;
        transition: all 0.15s ease;
      }

      .earnings-dot.before {
        background: var(--color-earnings-before, #4cc9f0);
      }

      .earnings-dot.after {
        background: var(--color-earnings-after, #7b2cbf);
      }

      .day-cell:hover .earnings-dot {
        height: 6px;
      }

      /* Day Detail Panel */
      .detail-container {
        background: var(--calendar-bg, rgba(37, 37, 66, 0.5));
        border-radius: 1rem;
        border: 1px solid var(--calendar-border, rgba(255, 255, 255, 0.1));
        overflow: hidden;
        display: flex;
        flex-direction: column;
      }

      .detail-header {
        padding: 1.5rem;
        background: var(--calendar-header-bg, rgba(37, 37, 66, 0.8));
        border-bottom: 1px solid var(--calendar-border, rgba(255, 255, 255, 0.1));
      }

      .detail-date-wrapper {
        display: flex;
        align-items: baseline;
        gap: 0.75rem;
        margin-bottom: 0.25rem;
      }

      .detail-day-number {
        font-size: 2.5rem;
        font-weight: 700;
        color: var(--calendar-accent, #4cc9f0);
        line-height: 1;
      }

      .detail-weekday {
        font-size: 1rem;
        color: var(--calendar-text-secondary, #a0a0b0);
      }

      .detail-full-date {
        font-size: 0.875rem;
        color: var(--calendar-text-muted, #606070);
      }

      /* Earnings List */
      .earnings-list {
        flex: 1;
        padding: 1rem;
        overflow-y: auto;
        display: flex;
        flex-direction: column;
        gap: 0.75rem;
      }

      .earnings-count {
        font-size: 0.75rem;
        color: var(--calendar-text-muted, #606070);
        text-transform: uppercase;
        letter-spacing: 0.05em;
        margin-bottom: 0.5rem;
      }

      .earnings-item {
        display: flex;
        align-items: center;
        gap: 0.75rem;
        padding: 0.875rem;
        background: var(--calendar-item-bg, rgba(26, 26, 46, 0.6));
        border-radius: 0.5rem;
        border-left: 3px solid;
        cursor: pointer;
        transition: all 0.15s ease;
      }

      .earnings-item.before {
        border-left-color: var(--color-earnings-before, #4cc9f0);
      }

      .earnings-item.after {
        border-left-color: var(--color-earnings-after, #7b2cbf);
      }

      .earnings-item:hover {
        background: var(--calendar-item-hover, rgba(76, 201, 240, 0.1));
        transform: translateX(4px);
      }

      .earnings-symbol {
        font-size: 1rem;
        font-weight: 600;
        color: var(--calendar-text-primary, #fff);
        min-width: 60px;
        font-family: var(--font-mono, monospace);
      }

      .earnings-info {
        flex: 1;
        display: flex;
        flex-direction: column;
        gap: 0.125rem;
      }

      .earnings-name {
        font-size: 0.8125rem;
        color: var(--calendar-text-secondary, #a0a0b0);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      .earnings-timing {
        font-size: 0.6875rem;
        text-transform: uppercase;
        letter-spacing: 0.05em;
      }

      .earnings-timing.before {
        color: var(--color-earnings-before, #4cc9f0);
      }

      .earnings-timing.after {
        color: var(--color-earnings-after, #7b2cbf);
      }

      .empty-state {
        text-align: center;
        padding: 2rem;
        color: var(--calendar-text-muted, #606070);
      }

      .empty-state-icon {
        font-size: 2rem;
        margin-bottom: 0.5rem;
        opacity: 0.5;
      }

      .empty-state-text {
        font-size: 0.875rem;
      }

      /* Legend */
      .legend {
        display: flex;
        justify-content: center;
        gap: 1.5rem;
        padding: 1rem;
        border-top: 1px solid var(--calendar-border, rgba(255, 255, 255, 0.1));
      }

      .legend-item {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        font-size: 0.75rem;
        color: var(--calendar-text-muted, #606070);
      }

      .legend-dot {
        width: 12px;
        height: 4px;
        border-radius: 2px;
      }

      .legend-dot.before {
        background: var(--color-earnings-before, #4cc9f0);
      }

      .legend-dot.after {
        background: var(--color-earnings-after, #7b2cbf);
      }

      /* Page Turn Animation */
      @keyframes pageTurnForward {
        0% { transform: rotateY(0deg); opacity: 1; }
        50% { transform: rotateY(-90deg); opacity: 0.3; }
        100% { transform: rotateY(0deg); opacity: 1; }
      }

      @keyframes pageTurnBackward {
        0% { transform: rotateY(0deg); opacity: 1; }
        50% { transform: rotateY(90deg); opacity: 0.3; }
        100% { transform: rotateY(0deg); opacity: 1; }
      }

      .page-turn-forward {
        animation: pageTurnForward var(--page-turn-duration, 300ms) cubic-bezier(0.4, 0.0, 0.2, 1);
        transform-style: preserve-3d;
        perspective: 1000px;
      }

      .page-turn-backward {
        animation: pageTurnBackward var(--page-turn-duration, 300ms) cubic-bezier(0.4, 0.0, 0.2, 1);
        transform-style: preserve-3d;
        perspective: 1000px;
      }

      /* Scrollbar */
      .earnings-list::-webkit-scrollbar {
        width: 4px;
      }

      .earnings-list::-webkit-scrollbar-track {
        background: transparent;
      }

      .earnings-list::-webkit-scrollbar-thumb {
        background: var(--calendar-border, rgba(255, 255, 255, 0.1));
        border-radius: 2px;
      }
    `;
  }

  render() {
    this.shadowRoot.innerHTML = `
      <style>${this.getStyles()}</style>
      <div class="calendar-wrapper">
        <div class="month-container">
          <div class="month-header">
            <h3 class="month-title" id="month-title"></h3>
            <div class="month-nav">
              <button class="nav-btn" id="prev-month" title="Previous month">&#8249;</button>
              <button class="nav-btn" id="next-month" title="Next month">&#8250;</button>
            </div>
          </div>
          <div class="weekdays">
            <div class="weekday">Sun</div>
            <div class="weekday">Mon</div>
            <div class="weekday">Tue</div>
            <div class="weekday">Wed</div>
            <div class="weekday">Thu</div>
            <div class="weekday">Fri</div>
            <div class="weekday">Sat</div>
          </div>
          <div class="days-grid" id="days-grid"></div>
          <div class="legend">
            <div class="legend-item">
              <div class="legend-dot before"></div>
              <span>Before Market</span>
            </div>
            <div class="legend-item">
              <div class="legend-dot after"></div>
              <span>After Hours</span>
            </div>
          </div>
        </div>
        <div class="detail-container" id="detail-container">
          <div class="detail-header">
            <div class="detail-date-wrapper">
              <span class="detail-day-number" id="detail-day-number"></span>
              <span class="detail-weekday" id="detail-weekday"></span>
            </div>
            <div class="detail-full-date" id="detail-full-date"></div>
          </div>
          <div class="earnings-list" id="earnings-list"></div>
        </div>
      </div>
    `;

    this.renderMonthGrid();
    this.renderDayDetail();
  }

  setupEventListeners() {
    // Navigation buttons
    this.shadowRoot.getElementById('prev-month')?.addEventListener('click', () => {
      this.changeMonth(-1);
    });

    this.shadowRoot.getElementById('next-month')?.addEventListener('click', () => {
      this.changeMonth(1);
    });

    // Keyboard navigation
    this.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') {
        this.changeDay(-1);
      } else if (e.key === 'ArrowRight') {
        this.changeDay(1);
      } else if (e.key === 'ArrowUp') {
        this.changeDay(-7);
      } else if (e.key === 'ArrowDown') {
        this.changeDay(7);
      }
    });

    // Mouse wheel navigation on detail panel
    this.shadowRoot.getElementById('detail-container')?.addEventListener('wheel', (e) => {
      e.preventDefault();
      const direction = Math.sign(e.deltaY);
      this.changeDay(direction);
    }, { passive: false });
  }

  changeMonth(delta) {
    const newDate = new Date(this.currentDate);
    newDate.setMonth(newDate.getMonth() + delta);
    this.currentDate = newDate;
    this.selectedDate = new Date(newDate.getFullYear(), newDate.getMonth(), 1);

    this.triggerPageTurn(delta > 0 ? 'forward' : 'backward');
    this.renderMonthGrid();
    this.renderDayDetail();
  }

  changeDay(delta) {
    if (this.isAnimating) return;

    const newDate = new Date(this.selectedDate);
    newDate.setDate(newDate.getDate() + delta);

    const crossedMonth = newDate.getMonth() !== this.currentDate.getMonth();

    this.selectedDate = newDate;

    if (crossedMonth) {
      this.currentDate = new Date(newDate);
    }

    this.triggerPageTurn(delta > 0 ? 'forward' : 'backward');

    if (crossedMonth) {
      this.renderMonthGrid();
    } else {
      this.updateSelection();
    }
    this.renderDayDetail();
  }

  triggerPageTurn(direction, speed = 200) {
    const detailContainer = this.shadowRoot.getElementById('detail-container');
    if (!detailContainer) return;

    this.isAnimating = true;

    detailContainer.classList.remove('page-turn-forward', 'page-turn-backward');
    detailContainer.style.setProperty('--page-turn-duration', `${speed}ms`);
    void detailContainer.offsetWidth;

    detailContainer.classList.add(direction === 'forward' ? 'page-turn-forward' : 'page-turn-backward');

    setTimeout(() => {
      detailContainer.classList.remove('page-turn-forward', 'page-turn-backward');
      this.isAnimating = false;
    }, speed);
  }

  renderMonthGrid() {
    const grid = this.shadowRoot.getElementById('days-grid');
    const titleEl = this.shadowRoot.getElementById('month-title');
    if (!grid || !titleEl) return;

    const year = this.currentDate.getFullYear();
    const month = this.currentDate.getMonth();

    // Update title
    titleEl.textContent = this.currentDate.toLocaleDateString('en-US', {
      month: 'long',
      year: 'numeric'
    });

    // Generate calendar data
    const calendarData = this.generateMonthData(year, month);

    // Render cells
    grid.innerHTML = calendarData.map(day => {
      const dateStr = this.formatDate(day.date);
      const dayEarnings = this.earnings.filter(e => e.date === dateStr);
      const hasEarnings = dayEarnings.length > 0;
      const hasBefore = dayEarnings.some(e => e.timing === 'bmo');
      const hasAfter = dayEarnings.some(e => e.timing === 'amc');

      const classes = [
        'day-cell',
        !day.isCurrentMonth ? 'other-month' : '',
        day.isToday ? 'today' : '',
        this.isSameDay(day.date, this.selectedDate) ? 'selected' : '',
        hasEarnings ? 'has-earnings' : ''
      ].filter(Boolean).join(' ');

      return `
        <div class="${classes}" data-date="${dateStr}">
          <span class="day-number">${day.day}</span>
          ${hasEarnings ? `
            <div class="earnings-indicators">
              ${hasBefore ? '<div class="earnings-dot before"></div>' : ''}
              ${hasAfter ? '<div class="earnings-dot after"></div>' : ''}
            </div>
          ` : ''}
        </div>
      `;
    }).join('');

    // Add click handlers
    grid.querySelectorAll('.day-cell').forEach(cell => {
      cell.addEventListener('click', () => {
        const dateStr = cell.dataset.date;
        const [year, month, day] = dateStr.split('-').map(Number);
        this.selectedDate = new Date(year, month - 1, day);

        if (this.selectedDate.getMonth() !== this.currentDate.getMonth()) {
          this.currentDate = new Date(this.selectedDate);
          this.renderMonthGrid();
        } else {
          this.updateSelection();
        }
        this.renderDayDetail();

        // Dispatch event
        const dayEarnings = this.earnings.filter(e => e.date === dateStr);
        this.dispatchEvent(new CustomEvent('date-selected', {
          detail: { date: dateStr, earnings: dayEarnings },
          bubbles: true
        }));
      });
    });
  }

  updateSelection() {
    const grid = this.shadowRoot.getElementById('days-grid');
    if (!grid) return;

    grid.querySelectorAll('.day-cell').forEach(cell => {
      const dateStr = cell.dataset.date;
      const [year, month, day] = dateStr.split('-').map(Number);
      const cellDate = new Date(year, month - 1, day);
      cell.classList.toggle('selected', this.isSameDay(cellDate, this.selectedDate));
    });
  }

  renderDayDetail() {
    const dayNumber = this.shadowRoot.getElementById('detail-day-number');
    const weekday = this.shadowRoot.getElementById('detail-weekday');
    const fullDate = this.shadowRoot.getElementById('detail-full-date');
    const list = this.shadowRoot.getElementById('earnings-list');

    if (!dayNumber || !weekday || !fullDate || !list) return;

    // Update header
    dayNumber.textContent = this.selectedDate.getDate();
    weekday.textContent = this.selectedDate.toLocaleDateString('en-US', { weekday: 'long' });
    fullDate.textContent = this.selectedDate.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });

    // Get earnings for this day
    const dateStr = this.formatDate(this.selectedDate);
    const dayEarnings = this.earnings.filter(e => e.date === dateStr);

    if (dayEarnings.length === 0) {
      list.innerHTML = `
        <div class="empty-state">
          <div class="empty-state-icon">&#128200;</div>
          <div class="empty-state-text">No earnings scheduled for this day</div>
        </div>
      `;
      return;
    }

    // Sort: before market first, then after hours
    const sorted = [...dayEarnings].sort((a, b) => {
      if (a.timing === 'bmo' && b.timing !== 'bmo') return -1;
      if (a.timing !== 'bmo' && b.timing === 'bmo') return 1;
      return a.symbol.localeCompare(b.symbol);
    });

    list.innerHTML = `
      <div class="earnings-count">${sorted.length} earnings report${sorted.length > 1 ? 's' : ''}</div>
      ${sorted.map(earning => `
        <div class="earnings-item ${earning.timing === 'bmo' ? 'before' : 'after'}" data-symbol="${earning.symbol}">
          <span class="earnings-symbol">${earning.symbol}</span>
          <div class="earnings-info">
            <span class="earnings-name">${earning.name}</span>
            <span class="earnings-timing ${earning.timing === 'bmo' ? 'before' : 'after'}">
              ${earning.timing === 'bmo' ? 'Before Market Open' : 'After Market Close'}
            </span>
          </div>
        </div>
      `).join('')}
    `;

    // Add click handlers to earnings items
    list.querySelectorAll('.earnings-item').forEach(item => {
      item.addEventListener('click', () => {
        const symbol = item.dataset.symbol;
        const earning = dayEarnings.find(e => e.symbol === symbol);
        this.dispatchEvent(new CustomEvent('earnings-click', {
          detail: earning,
          bubbles: true
        }));
      });
    });
  }

  generateMonthData(year, month) {
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const startingDayOfWeek = firstDay.getDay();
    const totalDays = lastDay.getDate();

    const days = [];
    const today = new Date();

    // Previous month days
    const prevMonthLastDay = new Date(year, month, 0).getDate();
    for (let i = startingDayOfWeek - 1; i >= 0; i--) {
      const day = prevMonthLastDay - i;
      days.push({
        day,
        date: new Date(year, month - 1, day),
        isCurrentMonth: false,
        isToday: false
      });
    }

    // Current month days
    for (let day = 1; day <= totalDays; day++) {
      const date = new Date(year, month, day);
      days.push({
        day,
        date,
        isCurrentMonth: true,
        isToday: this.isSameDay(date, today)
      });
    }

    // Next month days
    const remainingCells = 42 - days.length;
    for (let day = 1; day <= remainingCells; day++) {
      days.push({
        day,
        date: new Date(year, month + 1, day),
        isCurrentMonth: false,
        isToday: false
      });
    }

    return days;
  }

  formatDate(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  isSameDay(date1, date2) {
    return date1.toDateString() === date2.toDateString();
  }

  /**
   * Set earnings data
   * @param {Array} earnings - Array of earnings objects
   * Format: [{ symbol: 'AAPL', name: 'Apple Inc.', date: '2026-01-22', timing: 'bmo' | 'amc' }]
   */
  setEarnings(earnings) {
    this.earnings = earnings || [];
    this.renderMonthGrid();
    this.renderDayDetail();
  }

  /**
   * Jump to a specific date
   * @param {Date|string} date - Date to navigate to
   */
  jumpToDate(date) {
    const targetDate = typeof date === 'string' ? new Date(date) : date;
    this.selectedDate = targetDate;
    this.currentDate = new Date(targetDate);
    this.renderMonthGrid();
    this.renderDayDetail();
  }

  /**
   * Refresh the calendar display
   */
  refresh() {
    this.renderMonthGrid();
    this.renderDayDetail();
  }
}

// Auto-register
if (typeof window !== 'undefined' && !customElements.get('earnings-calendar')) {
  customElements.define('earnings-calendar', EarningsCalendar);
}
