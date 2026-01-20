/**
 * Stock Details Modal Component
 * Displays comprehensive stock information when an earnings item is clicked
 */

export class StockDetailsModal extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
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
    this.shadowRoot.getElementById('close-btn')?.addEventListener('click', () => this.close());
    this.shadowRoot.getElementById('overlay')?.addEventListener('click', () => this.close());

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.isOpen) this.close();
    });
  }

  async open(symbol, name) {
    this.isOpen = true;
    this.classList.add('open');
    document.body.style.overflow = 'hidden';

    // Update header
    this.shadowRoot.getElementById('symbol').textContent = symbol;
    this.shadowRoot.getElementById('name').textContent = name;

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

  close() {
    this.isOpen = false;
    this.classList.remove('open');
    document.body.style.overflow = '';
    this.stockData = null;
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

    const { quote, statistics, earnings_history, analyst_estimates } = this.stockData;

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

    return `
      <div class="estimate-card">
        <div class="estimate-period">${period}</div>
        <div class="estimate-value">$${estimate.eps_estimate?.toFixed(2) || '--'}</div>
        <div class="estimate-range">${estimate.eps_low?.toFixed(2) || '--'} - ${estimate.eps_high?.toFixed(2) || '--'}</div>
        <div class="estimate-range">${estimate.num_analysts || '--'} analysts</div>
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
