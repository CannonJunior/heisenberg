(function polyfill() {
  const relList = document.createElement("link").relList;
  if (relList && relList.supports && relList.supports("modulepreload")) {
    return;
  }
  for (const link of document.querySelectorAll('link[rel="modulepreload"]')) {
    processPreload(link);
  }
  new MutationObserver((mutations) => {
    for (const mutation of mutations) {
      if (mutation.type !== "childList") {
        continue;
      }
      for (const node of mutation.addedNodes) {
        if (node.tagName === "LINK" && node.rel === "modulepreload")
          processPreload(node);
      }
    }
  }).observe(document, { childList: true, subtree: true });
  function getFetchOpts(link) {
    const fetchOpts = {};
    if (link.integrity) fetchOpts.integrity = link.integrity;
    if (link.referrerPolicy) fetchOpts.referrerPolicy = link.referrerPolicy;
    if (link.crossOrigin === "use-credentials")
      fetchOpts.credentials = "include";
    else if (link.crossOrigin === "anonymous") fetchOpts.credentials = "omit";
    else fetchOpts.credentials = "same-origin";
    return fetchOpts;
  }
  function processPreload(link) {
    if (link.ep)
      return;
    link.ep = true;
    const fetchOpts = getFetchOpts(link);
    fetch(link.href, fetchOpts);
  }
})();
class EarningsCalendar extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this.currentDate = /* @__PURE__ */ new Date();
    this.selectedDate = /* @__PURE__ */ new Date();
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
    var _a, _b, _c;
    (_a = this.shadowRoot.getElementById("prev-month")) == null ? void 0 : _a.addEventListener("click", () => {
      this.changeMonth(-1);
    });
    (_b = this.shadowRoot.getElementById("next-month")) == null ? void 0 : _b.addEventListener("click", () => {
      this.changeMonth(1);
    });
    this.addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft") {
        this.changeDay(-1);
      } else if (e.key === "ArrowRight") {
        this.changeDay(1);
      } else if (e.key === "ArrowUp") {
        this.changeDay(-7);
      } else if (e.key === "ArrowDown") {
        this.changeDay(7);
      }
    });
    (_c = this.shadowRoot.getElementById("detail-container")) == null ? void 0 : _c.addEventListener("wheel", (e) => {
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
    this.triggerPageTurn(delta > 0 ? "forward" : "backward");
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
    this.triggerPageTurn(delta > 0 ? "forward" : "backward");
    if (crossedMonth) {
      this.renderMonthGrid();
    } else {
      this.updateSelection();
    }
    this.renderDayDetail();
  }
  triggerPageTurn(direction, speed = 200) {
    const detailContainer = this.shadowRoot.getElementById("detail-container");
    if (!detailContainer) return;
    this.isAnimating = true;
    detailContainer.classList.remove("page-turn-forward", "page-turn-backward");
    detailContainer.style.setProperty("--page-turn-duration", `${speed}ms`);
    void detailContainer.offsetWidth;
    detailContainer.classList.add(direction === "forward" ? "page-turn-forward" : "page-turn-backward");
    setTimeout(() => {
      detailContainer.classList.remove("page-turn-forward", "page-turn-backward");
      this.isAnimating = false;
    }, speed);
  }
  renderMonthGrid() {
    const grid = this.shadowRoot.getElementById("days-grid");
    const titleEl = this.shadowRoot.getElementById("month-title");
    if (!grid || !titleEl) return;
    const year = this.currentDate.getFullYear();
    const month = this.currentDate.getMonth();
    titleEl.textContent = this.currentDate.toLocaleDateString("en-US", {
      month: "long",
      year: "numeric"
    });
    const calendarData = this.generateMonthData(year, month);
    grid.innerHTML = calendarData.map((day) => {
      const dateStr = this.formatDate(day.date);
      const dayEarnings = this.earnings.filter((e) => e.date === dateStr);
      const hasEarnings = dayEarnings.length > 0;
      const hasBefore = dayEarnings.some((e) => e.timing === "bmo");
      const hasAfter = dayEarnings.some((e) => e.timing === "amc");
      const classes = [
        "day-cell",
        !day.isCurrentMonth ? "other-month" : "",
        day.isToday ? "today" : "",
        this.isSameDay(day.date, this.selectedDate) ? "selected" : "",
        hasEarnings ? "has-earnings" : ""
      ].filter(Boolean).join(" ");
      return `
        <div class="${classes}" data-date="${dateStr}">
          <span class="day-number">${day.day}</span>
          ${hasEarnings ? `
            <div class="earnings-indicators">
              ${hasBefore ? '<div class="earnings-dot before"></div>' : ""}
              ${hasAfter ? '<div class="earnings-dot after"></div>' : ""}
            </div>
          ` : ""}
        </div>
      `;
    }).join("");
    grid.querySelectorAll(".day-cell").forEach((cell) => {
      cell.addEventListener("click", () => {
        const dateStr = cell.dataset.date;
        const [year2, month2, day] = dateStr.split("-").map(Number);
        this.selectedDate = new Date(year2, month2 - 1, day);
        if (this.selectedDate.getMonth() !== this.currentDate.getMonth()) {
          this.currentDate = new Date(this.selectedDate);
          this.renderMonthGrid();
        } else {
          this.updateSelection();
        }
        this.renderDayDetail();
        const dayEarnings = this.earnings.filter((e) => e.date === dateStr);
        this.dispatchEvent(new CustomEvent("date-selected", {
          detail: { date: dateStr, earnings: dayEarnings },
          bubbles: true
        }));
      });
    });
  }
  updateSelection() {
    const grid = this.shadowRoot.getElementById("days-grid");
    if (!grid) return;
    grid.querySelectorAll(".day-cell").forEach((cell) => {
      const dateStr = cell.dataset.date;
      const [year, month, day] = dateStr.split("-").map(Number);
      const cellDate = new Date(year, month - 1, day);
      cell.classList.toggle("selected", this.isSameDay(cellDate, this.selectedDate));
    });
  }
  renderDayDetail() {
    const dayNumber = this.shadowRoot.getElementById("detail-day-number");
    const weekday = this.shadowRoot.getElementById("detail-weekday");
    const fullDate = this.shadowRoot.getElementById("detail-full-date");
    const list = this.shadowRoot.getElementById("earnings-list");
    if (!dayNumber || !weekday || !fullDate || !list) return;
    dayNumber.textContent = this.selectedDate.getDate();
    weekday.textContent = this.selectedDate.toLocaleDateString("en-US", { weekday: "long" });
    fullDate.textContent = this.selectedDate.toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric"
    });
    const dateStr = this.formatDate(this.selectedDate);
    const dayEarnings = this.earnings.filter((e) => e.date === dateStr);
    if (dayEarnings.length === 0) {
      list.innerHTML = `
        <div class="empty-state">
          <div class="empty-state-icon">&#128200;</div>
          <div class="empty-state-text">No earnings scheduled for this day</div>
        </div>
      `;
      return;
    }
    const sorted = [...dayEarnings].sort((a, b) => {
      if (a.timing === "bmo" && b.timing !== "bmo") return -1;
      if (a.timing !== "bmo" && b.timing === "bmo") return 1;
      return a.symbol.localeCompare(b.symbol);
    });
    list.innerHTML = `
      <div class="earnings-count">${sorted.length} earnings report${sorted.length > 1 ? "s" : ""}</div>
      ${sorted.map((earning) => `
        <div class="earnings-item ${earning.timing === "bmo" ? "before" : "after"}" data-symbol="${earning.symbol}">
          <span class="earnings-symbol">${earning.symbol}</span>
          <div class="earnings-info">
            <span class="earnings-name">${earning.name}</span>
            <span class="earnings-timing ${earning.timing === "bmo" ? "before" : "after"}">
              ${earning.timing === "bmo" ? "Before Market Open" : "After Market Close"}
            </span>
          </div>
        </div>
      `).join("")}
    `;
    list.querySelectorAll(".earnings-item").forEach((item) => {
      item.addEventListener("click", () => {
        const symbol = item.dataset.symbol;
        const earning = dayEarnings.find((e) => e.symbol === symbol);
        this.dispatchEvent(new CustomEvent("earnings-click", {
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
    const today = /* @__PURE__ */ new Date();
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
    for (let day = 1; day <= totalDays; day++) {
      const date = new Date(year, month, day);
      days.push({
        day,
        date,
        isCurrentMonth: true,
        isToday: this.isSameDay(date, today)
      });
    }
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
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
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
    const targetDate = typeof date === "string" ? new Date(date) : date;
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
if (typeof window !== "undefined" && !customElements.get("earnings-calendar")) {
  customElements.define("earnings-calendar", EarningsCalendar);
}
class SettingsPanel extends HTMLElement {
  static get observedAttributes() {
    return ["project-name", "version", "source-tree-url", "built-with"];
  }
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this.isOpen = false;
    this.currentSection = "general";
    this.sourceTree = null;
    this.expandedPaths = /* @__PURE__ */ new Set();
    this.config = {
      projectName: "Project",
      version: "1.0.0",
      builtWith: "",
      sourceTreeUrl: "/data/source-tree.json",
      sections: [
        { id: "general", name: "General", icon: "&#9881;" },
        { id: "source", name: "Source Code", icon: "&#128193;" },
        { id: "about", name: "About", icon: "&#9432;" }
      ],
      settings: [],
      onSettingChange: null
    };
  }
  attributeChangedCallback(name, oldValue, newValue) {
    if (oldValue === newValue) return;
    switch (name) {
      case "project-name":
        this.config.projectName = newValue;
        break;
      case "version":
        this.config.version = newValue;
        break;
      case "source-tree-url":
        this.config.sourceTreeUrl = newValue;
        break;
      case "built-with":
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
      this.expandedPaths.add(config.projectName.toLowerCase().replace(/\s+/g, "-"));
    }
    if (this.shadowRoot.innerHTML) {
      this.render();
      this.setupEventListeners();
    }
    return this;
  }
  connectedCallback() {
    if (this.hasAttribute("project-name")) {
      this.config.projectName = this.getAttribute("project-name");
    }
    if (this.hasAttribute("version")) {
      this.config.version = this.getAttribute("version");
    }
    if (this.hasAttribute("source-tree-url")) {
      this.config.sourceTreeUrl = this.getAttribute("source-tree-url");
    }
    if (this.hasAttribute("built-with")) {
      this.config.builtWith = this.getAttribute("built-with");
    }
    this.expandedPaths.add(this.config.projectName.toLowerCase().replace(/\s+/g, "-"));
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
              <button class="nav-item ${i === 0 ? "active" : ""}" data-section="${section.id}">
                <span class="nav-icon">${section.icon}</span>
                <span>${section.name}</span>
              </button>
            `).join("")}
          </nav>
          <div class="content">
            <div class="section active" id="section-general">
              <h3 class="section-title">General Settings</h3>
              <p class="section-desc">Configure application preferences</p>
              ${this.renderSettings(settings)}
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
              ` : ""}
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
    return settings.map((setting) => {
      if (setting.type === "toggle") {
        return `
          <div class="setting-row">
            <div class="setting-info">
              <div class="setting-label">${setting.label}</div>
              ${setting.hint ? `<div class="setting-hint">${setting.hint}</div>` : ""}
            </div>
            <div class="toggle ${setting.default ? "active" : ""}" data-setting="${setting.id}"></div>
          </div>
        `;
      }
      return "";
    }).join("");
  }
  setupEventListeners() {
    var _a, _b;
    (_a = this.shadowRoot.getElementById("close-btn")) == null ? void 0 : _a.addEventListener("click", () => {
      this.close();
    });
    (_b = this.shadowRoot.getElementById("overlay")) == null ? void 0 : _b.addEventListener("click", () => {
      this.close();
    });
    this._escapeHandler = (e) => {
      if (e.key === "Escape" && this.isOpen) {
        this.close();
      }
    };
    document.addEventListener("keydown", this._escapeHandler);
    this.shadowRoot.querySelectorAll(".nav-item").forEach((item) => {
      item.addEventListener("click", () => {
        const section = item.dataset.section;
        this.switchSection(section);
      });
    });
    this.shadowRoot.querySelectorAll(".toggle").forEach((toggle) => {
      toggle.addEventListener("click", () => {
        toggle.classList.toggle("active");
        const setting = toggle.dataset.setting;
        const value = toggle.classList.contains("active");
        this.dispatchEvent(new CustomEvent("setting-changed", {
          detail: { setting, value },
          bubbles: true
        }));
        if (this.config.onSettingChange) {
          this.config.onSettingChange(setting, value);
        }
      });
    });
  }
  disconnectedCallback() {
    if (this._escapeHandler) {
      document.removeEventListener("keydown", this._escapeHandler);
    }
  }
  switchSection(section) {
    this.shadowRoot.querySelectorAll(".nav-item").forEach((item) => {
      item.classList.toggle("active", item.dataset.section === section);
    });
    this.shadowRoot.querySelectorAll(".section").forEach((s) => {
      s.classList.toggle("active", s.id === `section-${section}`);
    });
    this.currentSection = section;
    if (section === "source" && !this.sourceTree) {
      this.loadSourceTree();
    }
  }
  async loadSourceTree() {
    const container = this.shadowRoot.getElementById("source-content");
    if (!container) return;
    try {
      const response = await fetch(this.config.sourceTreeUrl);
      if (!response.ok) throw new Error("Source tree not found");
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
    const container = this.shadowRoot.getElementById("source-content");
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
    if (node.type === "directory") {
      const isExpanded = this.expandedPaths.has(node.name) || depth === 0;
      const hasChildren = node.children && node.children.length > 0;
      return `
        <div class="tree-node" data-path="${node.path || node.name}">
          <div class="tree-item">
            <span class="tree-toggle ${isExpanded ? "expanded" : ""} ${!hasChildren ? "hidden" : ""}">&#9654;</span>
            <span class="tree-icon">&#128193;</span>
            <span class="tree-name directory">${node.name}</span>
          </div>
          ${hasChildren ? `
            <div class="tree-children ${isExpanded ? "expanded" : ""}">
              ${node.children.map((child) => this.renderTreeNode(child, depth + 1)).join("")}
            </div>
          ` : ""}
        </div>
      `;
    } else {
      const icon = this.getFileIcon(node.extension);
      const extClass = node.extension ? `ext-${node.extension.slice(1)}` : "";
      return `
        <div class="tree-node" data-path="${node.path}">
          <div class="tree-item">
            <span class="tree-toggle hidden">&#9654;</span>
            <span class="tree-icon ${extClass}">${icon}</span>
            <span class="tree-name">${node.name}</span>
            ${node.lines !== void 0 ? `<span class="tree-lines">${node.lines} lines</span>` : ""}
          </div>
        </div>
      `;
    }
  }
  getFileIcon(ext) {
    const icons = {
      ".js": "&#128220;",
      ".ts": "&#128220;",
      ".jsx": "&#128220;",
      ".tsx": "&#128220;",
      ".py": "&#128013;",
      ".html": "&#127760;",
      ".css": "&#127912;",
      ".scss": "&#127912;",
      ".json": "&#128196;",
      ".md": "&#128196;",
      ".txt": "&#128196;",
      ".sh": "&#9000;",
      ".stl": "&#128376;",
      ".png": "&#128444;",
      ".jpg": "&#128444;",
      ".svg": "&#128444;"
    };
    return icons[ext] || "&#128196;";
  }
  setupTreeHandlers() {
    const container = this.shadowRoot.getElementById("tree-container");
    if (!container) return;
    container.querySelectorAll(".tree-item").forEach((item) => {
      item.addEventListener("click", () => {
        const node = item.closest(".tree-node");
        const children = node.querySelector(".tree-children");
        const toggle = item.querySelector(".tree-toggle");
        if (children) {
          const isExpanded = children.classList.toggle("expanded");
          toggle.classList.toggle("expanded", isExpanded);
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
    this.classList.add("open");
    document.body.style.overflow = "hidden";
  }
  close() {
    this.isOpen = false;
    this.classList.remove("open");
    document.body.style.overflow = "";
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
    return toggle ? toggle.classList.contains("active") : false;
  }
  /**
   * Set a setting value
   * @param {string} settingId Setting identifier
   * @param {boolean} value Value to set
   */
  setSetting(settingId, value) {
    const toggle = this.shadowRoot.querySelector(`.toggle[data-setting="${settingId}"]`);
    if (toggle) {
      toggle.classList.toggle("active", value);
    }
  }
}
if (typeof window !== "undefined" && !customElements.get("settings-panel")) {
  customElements.define("settings-panel", SettingsPanel);
}
class StockDetailsModal extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this.isOpen = false;
    this.stockData = null;
    this.loading = false;
    this.error = null;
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
        inset: 0;
        z-index: 1000;
      }

      :host(.open) {
        display: block;
      }

      .overlay {
        position: absolute;
        inset: 0;
        background: rgba(0, 0, 0, 0.8);
        backdrop-filter: blur(8px);
      }

      .modal {
        position: absolute;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        width: 95%;
        max-width: 1100px;
        height: 90vh;
        max-height: 800px;
        background: var(--modal-bg, #1a1a2e);
        border-radius: 1.5rem;
        border: 1px solid var(--modal-border, rgba(255, 255, 255, 0.1));
        box-shadow: 0 25px 50px rgba(0, 0, 0, 0.5);
        display: flex;
        flex-direction: column;
        overflow: hidden;
        font-family: system-ui, -apple-system, sans-serif;
      }

      /* Header */
      .modal-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 1.25rem 1.5rem;
        background: var(--modal-header-bg, #252542);
        border-bottom: 1px solid var(--modal-border, rgba(255, 255, 255, 0.1));
      }

      .stock-title {
        display: flex;
        align-items: center;
        gap: 1rem;
      }

      .stock-symbol {
        font-size: 1.5rem;
        font-weight: 700;
        color: var(--accent, #4cc9f0);
        font-family: monospace;
      }

      .stock-name {
        font-size: 1rem;
        color: var(--text-secondary, #a0a0b0);
      }

      .stock-price-info {
        display: flex;
        align-items: baseline;
        gap: 0.75rem;
      }

      .stock-price {
        font-size: 1.75rem;
        font-weight: 600;
        color: var(--text-primary, #fff);
      }

      .stock-change {
        font-size: 1rem;
        font-weight: 500;
        padding: 0.25rem 0.5rem;
        border-radius: 0.25rem;
      }

      .stock-change.positive {
        color: #06d6a0;
        background: rgba(6, 214, 160, 0.15);
      }

      .stock-change.negative {
        color: #ef476f;
        background: rgba(239, 71, 111, 0.15);
      }

      .close-btn {
        width: 36px;
        height: 36px;
        border: none;
        border-radius: 0.5rem;
        background: transparent;
        color: var(--text-muted, #606070);
        font-size: 1.5rem;
        cursor: pointer;
        transition: all 0.15s ease;
        display: flex;
        align-items: center;
        justify-content: center;
      }

      .close-btn:hover {
        background: rgba(255, 255, 255, 0.1);
        color: var(--text-primary, #fff);
      }

      /* Content */
      .modal-content {
        flex: 1;
        overflow-y: auto;
        padding: 1.5rem;
        display: grid;
        grid-template-columns: repeat(2, 1fr);
        gap: 1.5rem;
      }

      @media (max-width: 900px) {
        .modal-content {
          grid-template-columns: 1fr;
        }
      }

      /* Sections */
      .section {
        background: var(--section-bg, rgba(37, 37, 66, 0.5));
        border-radius: 1rem;
        padding: 1.25rem;
        border: 1px solid var(--modal-border, rgba(255, 255, 255, 0.1));
      }

      .section-title {
        font-size: 0.875rem;
        font-weight: 600;
        color: var(--accent, #4cc9f0);
        text-transform: uppercase;
        letter-spacing: 0.05em;
        margin-bottom: 1rem;
        display: flex;
        align-items: center;
        gap: 0.5rem;
      }

      .section-title-icon {
        font-size: 1rem;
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
        border-bottom: 1px solid rgba(255, 255, 255, 0.05);
      }

      .quote-label {
        font-size: 0.8125rem;
        color: var(--text-muted, #606070);
      }

      .quote-value {
        font-size: 0.875rem;
        font-weight: 500;
        color: var(--text-primary, #fff);
        font-family: monospace;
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
        color: var(--text-muted, #606070);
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
        color: var(--text-secondary, #a0a0b0);
      }

      .stat-value {
        font-weight: 500;
        color: var(--text-primary, #fff);
        font-family: monospace;
      }

      .stat-value.positive {
        color: #06d6a0;
      }

      .stat-value.negative {
        color: #ef476f;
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
        color: var(--text-muted, #606070);
        font-weight: 500;
        border-bottom: 1px solid rgba(255, 255, 255, 0.1);
      }

      .earnings-table td {
        padding: 0.5rem;
        color: var(--text-secondary, #a0a0b0);
        border-bottom: 1px solid rgba(255, 255, 255, 0.05);
      }

      .earnings-table .surprise {
        font-weight: 500;
      }

      .earnings-table .beat {
        color: #06d6a0;
      }

      .earnings-table .miss {
        color: #ef476f;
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
        background: rgba(26, 26, 46, 0.5);
        border-radius: 0.75rem;
        padding: 1rem;
        text-align: center;
      }

      .estimate-period {
        font-size: 0.6875rem;
        color: var(--text-muted, #606070);
        text-transform: uppercase;
        margin-bottom: 0.5rem;
      }

      .estimate-value {
        font-size: 1.25rem;
        font-weight: 600;
        color: var(--text-primary, #fff);
        font-family: monospace;
      }

      .estimate-range {
        font-size: 0.75rem;
        color: var(--text-muted, #606070);
        margin-top: 0.25rem;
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
        background: rgba(6, 214, 160, 0.2);
        color: #06d6a0;
      }

      .rating-badge.hold {
        background: rgba(255, 209, 102, 0.2);
        color: #ffd166;
      }

      .rating-badge.sell {
        background: rgba(239, 71, 111, 0.2);
        color: #ef476f;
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
        color: #fff;
      }

      .rating-bar.strong-buy { background: #06d6a0; }
      .rating-bar.buy { background: #4cc9f0; }
      .rating-bar.hold { background: #ffd166; }
      .rating-bar.sell { background: #ff9f1c; }
      .rating-bar.strong-sell { background: #ef476f; }

      .target-price {
        text-align: center;
      }

      .target-label {
        font-size: 0.75rem;
        color: var(--text-muted, #606070);
      }

      .target-value {
        font-size: 1.25rem;
        font-weight: 600;
        color: var(--accent, #4cc9f0);
      }

      .target-range {
        font-size: 0.75rem;
        color: var(--text-muted, #606070);
      }

      /* Loading / Error */
      .loading-state, .error-state {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        height: 200px;
        color: var(--text-muted, #606070);
      }

      .loading-spinner {
        width: 40px;
        height: 40px;
        border: 3px solid rgba(76, 201, 240, 0.2);
        border-top-color: var(--accent, #4cc9f0);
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
      .modal-content::-webkit-scrollbar {
        width: 6px;
      }

      .modal-content::-webkit-scrollbar-track {
        background: transparent;
      }

      .modal-content::-webkit-scrollbar-thumb {
        background: rgba(255, 255, 255, 0.1);
        border-radius: 3px;
      }
    `;
  }
  render() {
    this.shadowRoot.innerHTML = `
      <style>${this.getStyles()}</style>
      <div class="overlay" id="overlay"></div>
      <div class="modal">
        <div class="modal-header">
          <div class="stock-title">
            <span class="stock-symbol" id="symbol">--</span>
            <span class="stock-name" id="name">Loading...</span>
          </div>
          <div class="stock-price-info">
            <span class="stock-price" id="price">--</span>
            <span class="stock-change" id="change">--</span>
          </div>
          <button class="close-btn" id="close-btn">&times;</button>
        </div>
        <div class="modal-content" id="content">
          <div class="loading-state">
            <div class="loading-spinner"></div>
            <span>Loading stock data...</span>
          </div>
        </div>
      </div>
    `;
  }
  setupEventListeners() {
    var _a, _b;
    (_a = this.shadowRoot.getElementById("close-btn")) == null ? void 0 : _a.addEventListener("click", () => this.close());
    (_b = this.shadowRoot.getElementById("overlay")) == null ? void 0 : _b.addEventListener("click", () => this.close());
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && this.isOpen) this.close();
    });
  }
  async open(symbol, name) {
    this.isOpen = true;
    this.classList.add("open");
    document.body.style.overflow = "hidden";
    this.shadowRoot.getElementById("symbol").textContent = symbol;
    this.shadowRoot.getElementById("name").textContent = name;
    this.showLoading();
    try {
      const response = await fetch(`http://localhost:8001/api/stock/${symbol}`);
      if (!response.ok) throw new Error("Failed to fetch stock data");
      this.stockData = await response.json();
      this.renderContent();
    } catch (error) {
      console.error("Error fetching stock data:", error);
      this.showError(error.message);
    }
  }
  close() {
    this.isOpen = false;
    this.classList.remove("open");
    document.body.style.overflow = "";
    this.stockData = null;
  }
  showLoading() {
    const content = this.shadowRoot.getElementById("content");
    content.innerHTML = `
      <div class="loading-state">
        <div class="loading-spinner"></div>
        <span>Loading stock data...</span>
      </div>
    `;
  }
  showError(message) {
    const content = this.shadowRoot.getElementById("content");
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
    const { quote, statistics, earnings_history, analyst_estimates } = this.stockData;
    this.shadowRoot.getElementById("price").textContent = `$${quote.price.toFixed(2)}`;
    const changeEl = this.shadowRoot.getElementById("change");
    const changeSign = quote.change >= 0 ? "+" : "";
    changeEl.textContent = `${changeSign}${quote.change.toFixed(2)} (${changeSign}${quote.change_percent.toFixed(2)}%)`;
    changeEl.className = `stock-change ${quote.change >= 0 ? "positive" : "negative"}`;
    const content = this.shadowRoot.getElementById("content");
    content.innerHTML = `
      ${this.renderQuoteSection(quote)}
      ${this.renderStatisticsSection(statistics)}
      ${this.renderEarningsSection(earnings_history)}
      ${this.renderAnalystSection(analyst_estimates)}
    `;
  }
  renderQuoteSection(quote) {
    var _a, _b, _c, _d, _e, _f, _g, _h;
    return `
      <div class="section">
        <div class="section-title">
          <span class="section-title-icon">&#128200;</span>
          Market Data
        </div>
        <div class="quote-grid">
          <div class="quote-item">
            <span class="quote-label">Open</span>
            <span class="quote-value">$${((_a = quote.open) == null ? void 0 : _a.toFixed(2)) || "--"}</span>
          </div>
          <div class="quote-item">
            <span class="quote-label">Previous Close</span>
            <span class="quote-value">$${((_b = quote.previous_close) == null ? void 0 : _b.toFixed(2)) || "--"}</span>
          </div>
          <div class="quote-item">
            <span class="quote-label">Day High</span>
            <span class="quote-value">$${((_c = quote.day_high) == null ? void 0 : _c.toFixed(2)) || "--"}</span>
          </div>
          <div class="quote-item">
            <span class="quote-label">Day Low</span>
            <span class="quote-value">$${((_d = quote.day_low) == null ? void 0 : _d.toFixed(2)) || "--"}</span>
          </div>
          <div class="quote-item">
            <span class="quote-label">52W High</span>
            <span class="quote-value">$${((_e = quote.fifty_two_week_high) == null ? void 0 : _e.toFixed(2)) || "--"}</span>
          </div>
          <div class="quote-item">
            <span class="quote-label">52W Low</span>
            <span class="quote-value">$${((_f = quote.fifty_two_week_low) == null ? void 0 : _f.toFixed(2)) || "--"}</span>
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
            <span class="quote-value">${((_g = quote.pe_ratio) == null ? void 0 : _g.toFixed(2)) || "--"}</span>
          </div>
          <div class="quote-item">
            <span class="quote-label">EPS</span>
            <span class="quote-value">$${((_h = quote.eps) == null ? void 0 : _h.toFixed(2)) || "--"}</span>
          </div>
          <div class="quote-item">
            <span class="quote-label">Div Yield</span>
            <span class="quote-value">${quote.dividend_yield ? (quote.dividend_yield * 100).toFixed(2) + "%" : "--"}</span>
          </div>
        </div>
      </div>
    `;
  }
  renderStatisticsSection(stats) {
    var _a, _b, _c, _d, _e, _f, _g;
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
              <span class="stat-value">$${((_a = stats.sma_50) == null ? void 0 : _a.toFixed(2)) || "--"}</span>
            </div>
            <div class="stat-item">
              <span class="stat-label">200-Day SMA</span>
              <span class="stat-value">$${((_b = stats.sma_200) == null ? void 0 : _b.toFixed(2)) || "--"}</span>
            </div>
            <div class="stat-item">
              <span class="stat-label">vs 50-Day</span>
              <span class="stat-value ${stats.price_vs_sma_50 >= 0 ? "positive" : "negative"}">${stats.price_vs_sma_50 ? (stats.price_vs_sma_50 >= 0 ? "+" : "") + stats.price_vs_sma_50.toFixed(2) + "%" : "--"}</span>
            </div>
            <div class="stat-item">
              <span class="stat-label">vs 200-Day</span>
              <span class="stat-value ${stats.price_vs_sma_200 >= 0 ? "positive" : "negative"}">${stats.price_vs_sma_200 ? (stats.price_vs_sma_200 >= 0 ? "+" : "") + stats.price_vs_sma_200.toFixed(2) + "%" : "--"}</span>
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
              <span class="stat-value">${((_c = stats.forward_pe) == null ? void 0 : _c.toFixed(2)) || "--"}</span>
            </div>
            <div class="stat-item">
              <span class="stat-label">PEG Ratio</span>
              <span class="stat-value">${((_d = stats.peg_ratio) == null ? void 0 : _d.toFixed(2)) || "--"}</span>
            </div>
            <div class="stat-item">
              <span class="stat-label">P/B Ratio</span>
              <span class="stat-value">${((_e = stats.price_to_book) == null ? void 0 : _e.toFixed(2)) || "--"}</span>
            </div>
            <div class="stat-item">
              <span class="stat-label">P/S Ratio</span>
              <span class="stat-value">${((_f = stats.price_to_sales) == null ? void 0 : _f.toFixed(2)) || "--"}</span>
            </div>
          </div>
          <div class="stat-group">
            <div class="stat-group-title">Profitability</div>
            <div class="stat-item">
              <span class="stat-label">Profit Margin</span>
              <span class="stat-value">${stats.profit_margin ? (stats.profit_margin * 100).toFixed(2) + "%" : "--"}</span>
            </div>
            <div class="stat-item">
              <span class="stat-label">Op. Margin</span>
              <span class="stat-value">${stats.operating_margin ? (stats.operating_margin * 100).toFixed(2) + "%" : "--"}</span>
            </div>
            <div class="stat-item">
              <span class="stat-label">ROE</span>
              <span class="stat-value">${stats.return_on_equity ? (stats.return_on_equity * 100).toFixed(2) + "%" : "--"}</span>
            </div>
            <div class="stat-item">
              <span class="stat-label">Beta</span>
              <span class="stat-value">${((_g = stats.beta) == null ? void 0 : _g.toFixed(2)) || "--"}</span>
            </div>
          </div>
        </div>
      </div>
    `;
  }
  renderEarningsSection(earnings) {
    const rows = earnings.history.slice(0, 8).map((e) => {
      var _a, _b;
      const isBeat = e.surprise_percent > 0;
      const isMiss = e.surprise_percent < 0;
      return `
        <tr>
          <td>${e.date}</td>
          <td>${((_a = e.eps_estimate) == null ? void 0 : _a.toFixed(2)) || "--"}</td>
          <td>${((_b = e.eps_actual) == null ? void 0 : _b.toFixed(2)) || "--"}</td>
          <td class="surprise ${isBeat ? "beat" : isMiss ? "miss" : ""}">${e.surprise_percent ? (e.surprise_percent >= 0 ? "+" : "") + e.surprise_percent.toFixed(2) + "%" : "--"}</td>
        </tr>
      `;
    }).join("");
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
    var _a, _b, _c, _d, _e;
    const rating = estimates.rating || {};
    const ratingClass = ((_a = rating.recommendation) == null ? void 0 : _a.toLowerCase().includes("buy")) ? "buy" : ((_b = rating.recommendation) == null ? void 0 : _b.toLowerCase().includes("sell")) ? "sell" : "hold";
    const maxRating = Math.max(rating.strong_buy || 0, rating.buy || 0, rating.hold || 0, rating.sell || 0, rating.strong_sell || 0, 1);
    return `
      <div class="section analyst-section">
        <div class="section-title">
          <span class="section-title-icon">&#128101;</span>
          Analyst Estimates & Ratings
        </div>

        <div class="analyst-grid">
          ${this.renderEstimateCard("Current Qtr", estimates.current_quarter)}
          ${this.renderEstimateCard("Next Qtr", estimates.next_quarter)}
          ${this.renderEstimateCard("Current Year", estimates.current_year)}
          ${this.renderEstimateCard("Next Year", estimates.next_year)}
        </div>

        <div class="rating-container">
          <div class="rating-badge ${ratingClass}">
            ${rating.recommendation || "N/A"}
          </div>

          <div class="rating-bars">
            <div class="rating-bar strong-buy" style="height: ${(rating.strong_buy || 0) / maxRating * 40}px;" title="Strong Buy: ${rating.strong_buy || 0}">${rating.strong_buy || 0}</div>
            <div class="rating-bar buy" style="height: ${(rating.buy || 0) / maxRating * 40}px;" title="Buy: ${rating.buy || 0}">${rating.buy || 0}</div>
            <div class="rating-bar hold" style="height: ${(rating.hold || 0) / maxRating * 40}px;" title="Hold: ${rating.hold || 0}">${rating.hold || 0}</div>
            <div class="rating-bar sell" style="height: ${(rating.sell || 0) / maxRating * 40}px;" title="Sell: ${rating.sell || 0}">${rating.sell || 0}</div>
            <div class="rating-bar strong-sell" style="height: ${(rating.strong_sell || 0) / maxRating * 40}px;" title="Strong Sell: ${rating.strong_sell || 0}">${rating.strong_sell || 0}</div>
          </div>

          <div class="target-price">
            <div class="target-label">Price Target</div>
            <div class="target-value">$${((_c = rating.target_price) == null ? void 0 : _c.toFixed(2)) || "--"}</div>
            <div class="target-range">$${((_d = rating.target_low) == null ? void 0 : _d.toFixed(2)) || "--"} - $${((_e = rating.target_high) == null ? void 0 : _e.toFixed(2)) || "--"}</div>
          </div>

          <div class="target-price">
            <div class="target-label">Analysts</div>
            <div class="target-value">${rating.num_analysts || "--"}</div>
          </div>
        </div>
      </div>
    `;
  }
  renderEstimateCard(period, estimate) {
    var _a, _b, _c;
    if (!estimate) {
      return `
        <div class="estimate-card">
          <div class="estimate-period">${period}</div>
          <div class="estimate-value">--</div>
        </div>
      `;
    }
    return `
      <div class="estimate-card">
        <div class="estimate-period">${period}</div>
        <div class="estimate-value">$${((_a = estimate.eps_estimate) == null ? void 0 : _a.toFixed(2)) || "--"}</div>
        <div class="estimate-range">${((_b = estimate.eps_low) == null ? void 0 : _b.toFixed(2)) || "--"} - ${((_c = estimate.eps_high) == null ? void 0 : _c.toFixed(2)) || "--"}</div>
        <div class="estimate-range">${estimate.num_analysts || "--"} analysts</div>
      </div>
    `;
  }
  formatNumber(num) {
    if (!num) return "--";
    if (num >= 1e9) return (num / 1e9).toFixed(2) + "B";
    if (num >= 1e6) return (num / 1e6).toFixed(2) + "M";
    if (num >= 1e3) return (num / 1e3).toFixed(2) + "K";
    return num.toLocaleString();
  }
  formatMarketCap(cap) {
    if (!cap) return "--";
    if (cap >= 1e12) return "$" + (cap / 1e12).toFixed(2) + "T";
    if (cap >= 1e9) return "$" + (cap / 1e9).toFixed(2) + "B";
    if (cap >= 1e6) return "$" + (cap / 1e6).toFixed(2) + "M";
    return "$" + cap.toLocaleString();
  }
}
if (typeof window !== "undefined" && !customElements.get("stock-details-modal")) {
  customElements.define("stock-details-modal", StockDetailsModal);
}
const API_BASE_URL = "http://localhost:8001/api";
async function request(endpoint, options = {}) {
  const url = `${API_BASE_URL}${endpoint}`;
  const response = await fetch(url, {
    headers: {
      "Content-Type": "application/json",
      ...options.headers
    },
    ...options
  });
  if (!response.ok) {
    const error = await response.json().catch(() => ({ detail: response.statusText }));
    throw new Error(error.detail || `HTTP ${response.status}`);
  }
  if (response.status === 204) {
    return null;
  }
  return response.json();
}
const earningsApi = {
  /**
   * Get all earnings with optional filters
   * @param {object} params - Query parameters
   * @returns {Promise<Array>} Earnings list
   */
  async getAll(params = {}) {
    const query = new URLSearchParams();
    if (params.startDate) query.set("start_date", params.startDate);
    if (params.endDate) query.set("end_date", params.endDate);
    if (params.symbol) query.set("symbol", params.symbol);
    if (params.timing) query.set("timing", params.timing);
    const queryString = query.toString();
    const endpoint = `/earnings${queryString ? `?${queryString}` : ""}`;
    return request(endpoint);
  },
  /**
   * Get earnings by ID
   * @param {number} id - Earnings ID
   * @returns {Promise<object>} Earnings entry
   */
  async getById(id) {
    return request(`/earnings/${id}`);
  },
  /**
   * Get earnings by symbol
   * @param {string} symbol - Stock symbol
   * @returns {Promise<Array>} Earnings list
   */
  async getBySymbol(symbol) {
    return request(`/earnings/symbol/${symbol}`);
  },
  /**
   * Get all dates with earnings
   * @returns {Promise<Array>} List of dates
   */
  async getDates() {
    return request("/earnings/dates");
  },
  /**
   * Create new earnings entry
   * @param {object} data - Earnings data
   * @returns {Promise<object>} Created earnings
   */
  async create(data) {
    return request("/earnings", {
      method: "POST",
      body: JSON.stringify(data)
    });
  },
  /**
   * Create multiple earnings entries
   * @param {Array} data - List of earnings data
   * @returns {Promise<Array>} Created earnings
   */
  async bulkCreate(data) {
    return request("/earnings/bulk", {
      method: "POST",
      body: JSON.stringify(data)
    });
  },
  /**
   * Update earnings entry
   * @param {number} id - Earnings ID
   * @param {object} data - Update data
   * @returns {Promise<object>} Updated earnings
   */
  async update(id, data) {
    return request(`/earnings/${id}`, {
      method: "PUT",
      body: JSON.stringify(data)
    });
  },
  /**
   * Delete earnings entry
   * @param {number} id - Earnings ID
   * @returns {Promise<null>}
   */
  async delete(id) {
    return request(`/earnings/${id}`, {
      method: "DELETE"
    });
  }
};
if (!customElements.get("earnings-calendar")) {
  customElements.define("earnings-calendar", EarningsCalendar);
}
if (!customElements.get("settings-panel")) {
  customElements.define("settings-panel", SettingsPanel);
}
if (!customElements.get("stock-details-modal")) {
  customElements.define("stock-details-modal", StockDetailsModal);
}
let earningsData = [];
async function loadEarningsData() {
  try {
    const data = await earningsApi.getAll();
    return data.map((e) => ({
      symbol: e.symbol,
      name: e.name,
      date: e.date,
      timing: e.timing
    }));
  } catch (error) {
    console.error("Failed to load earnings from API:", error);
    console.log("Make sure the backend is running on http://localhost:8000");
    return [];
  }
}
async function initApp() {
  console.log("Heisenberg - Initializing...");
  const earningsCalendar = document.getElementById("earnings-calendar");
  const settingsPanel = document.getElementById("settings-panel");
  const settingsBtn = document.getElementById("settings-btn");
  const stockModal = document.getElementById("stock-details-modal");
  earningsData = await loadEarningsData();
  console.log(`Loaded ${earningsData.length} earnings entries from API`);
  if (earningsCalendar) {
    earningsCalendar.setEarnings(earningsData);
    if (earningsData.length > 0) {
      earningsCalendar.jumpToDate(earningsData[0].date);
    } else {
      earningsCalendar.jumpToDate(new Date(2026, 0, 21));
    }
    earningsCalendar.addEventListener("date-selected", (e) => {
      console.log("Date selected:", e.detail.date);
      console.log("Earnings:", e.detail.earnings);
    });
    earningsCalendar.addEventListener("earnings-click", (e) => {
      console.log("Earnings clicked:", e.detail);
      if (stockModal && e.detail) {
        stockModal.open(e.detail.symbol, e.detail.name);
      }
    });
  }
  if (settingsPanel) {
    settingsPanel.configure({
      projectName: "Heisenberg",
      version: "0.1.0",
      builtWith: "Vite, D3.js, Web Components, FastAPI, DuckDB",
      sourceTreeUrl: "/src/data/source-tree.json",
      sections: [
        { id: "general", name: "General", icon: "&#9881;" },
        { id: "source", name: "Source Code", icon: "&#128193;" },
        { id: "about", name: "About", icon: "&#9432;" }
      ],
      settings: [
        {
          id: "autoJumpToEarnings",
          label: "Auto-jump to Earnings",
          hint: "Automatically navigate to dates with earnings events",
          type: "toggle",
          default: true
        },
        {
          id: "showPredictions",
          label: "Show Predictions",
          hint: "Display AI-generated predictions on calendar",
          type: "toggle",
          default: true
        },
        {
          id: "soundAlerts",
          label: "Sound Alerts",
          hint: "Play sounds for upcoming earnings reports",
          type: "toggle",
          default: false
        }
      ],
      onSettingChange: (setting, value) => {
        console.log(`Setting changed: ${setting} = ${value}`);
        handleSettingChange(setting, value, earningsCalendar);
      }
    });
    settingsPanel.addEventListener("setting-changed", (e) => {
      const { setting, value } = e.detail;
      handleSettingChange(setting, value, earningsCalendar);
    });
  }
  if (settingsBtn && settingsPanel) {
    settingsBtn.addEventListener("click", () => {
      settingsPanel.toggle();
    });
  }
  console.log("Heisenberg - Ready");
}
function handleSettingChange(setting, value, calendar) {
  switch (setting) {
    case "autoJumpToEarnings":
      if (value && calendar && earningsData.length > 0) {
        const today = /* @__PURE__ */ new Date();
        const nextEarnings = earningsData.find((e) => new Date(e.date) >= today);
        if (nextEarnings) {
          calendar.jumpToDate(nextEarnings.date);
        }
      }
      break;
    case "showPredictions":
      console.log("Predictions display:", value ? "enabled" : "disabled");
      break;
    case "soundAlerts":
      console.log("Sound alerts:", value ? "enabled" : "disabled");
      break;
  }
}
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initApp);
} else {
  initApp();
}
//# sourceMappingURL=index-DfnDQE2s.js.map
