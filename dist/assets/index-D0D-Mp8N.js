(function(){const e=document.createElement("link").relList;if(e&&e.supports&&e.supports("modulepreload"))return;for(const n of document.querySelectorAll('link[rel="modulepreload"]'))a(n);new MutationObserver(n=>{for(const r of n)if(r.type==="childList")for(const s of r.addedNodes)s.tagName==="LINK"&&s.rel==="modulepreload"&&a(s)}).observe(document,{childList:!0,subtree:!0});function t(n){const r={};return n.integrity&&(r.integrity=n.integrity),n.referrerPolicy&&(r.referrerPolicy=n.referrerPolicy),n.crossOrigin==="use-credentials"?r.credentials="include":n.crossOrigin==="anonymous"?r.credentials="omit":r.credentials="same-origin",r}function a(n){if(n.ep)return;n.ep=!0;const r=t(n);fetch(n.href,r)}})();class f extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this.currentDate=new Date,this.selectedDate=new Date,this.earnings=[],this.isAnimating=!1}connectedCallback(){this.render(),this.setupEventListeners()}getStyles(){return`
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
    `}render(){this.shadowRoot.innerHTML=`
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
    `,this.renderMonthGrid(),this.renderDayDetail()}setupEventListeners(){var e,t,a;(e=this.shadowRoot.getElementById("prev-month"))==null||e.addEventListener("click",()=>{this.changeMonth(-1)}),(t=this.shadowRoot.getElementById("next-month"))==null||t.addEventListener("click",()=>{this.changeMonth(1)}),this.addEventListener("keydown",n=>{n.key==="ArrowLeft"?this.changeDay(-1):n.key==="ArrowRight"?this.changeDay(1):n.key==="ArrowUp"?this.changeDay(-7):n.key==="ArrowDown"&&this.changeDay(7)}),(a=this.shadowRoot.getElementById("detail-container"))==null||a.addEventListener("wheel",n=>{n.preventDefault();const r=Math.sign(n.deltaY);this.changeDay(r)},{passive:!1})}changeMonth(e){const t=new Date(this.currentDate);t.setMonth(t.getMonth()+e),this.currentDate=t,this.selectedDate=new Date(t.getFullYear(),t.getMonth(),1),this.triggerPageTurn(e>0?"forward":"backward"),this.renderMonthGrid(),this.renderDayDetail()}changeDay(e){if(this.isAnimating)return;const t=new Date(this.selectedDate);t.setDate(t.getDate()+e);const a=t.getMonth()!==this.currentDate.getMonth();this.selectedDate=t,a&&(this.currentDate=new Date(t)),this.triggerPageTurn(e>0?"forward":"backward"),a?this.renderMonthGrid():this.updateSelection(),this.renderDayDetail()}triggerPageTurn(e,t=200){const a=this.shadowRoot.getElementById("detail-container");a&&(this.isAnimating=!0,a.classList.remove("page-turn-forward","page-turn-backward"),a.style.setProperty("--page-turn-duration",`${t}ms`),a.offsetWidth,a.classList.add(e==="forward"?"page-turn-forward":"page-turn-backward"),setTimeout(()=>{a.classList.remove("page-turn-forward","page-turn-backward"),this.isAnimating=!1},t))}renderMonthGrid(){const e=this.shadowRoot.getElementById("days-grid"),t=this.shadowRoot.getElementById("month-title");if(!e||!t)return;const a=this.currentDate.getFullYear(),n=this.currentDate.getMonth();t.textContent=this.currentDate.toLocaleDateString("en-US",{month:"long",year:"numeric"});const r=this.generateMonthData(a,n);e.innerHTML=r.map(s=>{const i=this.formatDate(s.date),o=this.earnings.filter(h=>h.date===i),c=o.length>0,m=o.some(h=>h.timing==="bmo"),d=o.some(h=>h.timing==="amc");return`
        <div class="${["day-cell",s.isCurrentMonth?"":"other-month",s.isToday?"today":"",this.isSameDay(s.date,this.selectedDate)?"selected":"",c?"has-earnings":""].filter(Boolean).join(" ")}" data-date="${i}">
          <span class="day-number">${s.day}</span>
          ${c?`
            <div class="earnings-indicators">
              ${m?'<div class="earnings-dot before"></div>':""}
              ${d?'<div class="earnings-dot after"></div>':""}
            </div>
          `:""}
        </div>
      `}).join(""),e.querySelectorAll(".day-cell").forEach(s=>{s.addEventListener("click",()=>{const i=s.dataset.date,[o,c,m]=i.split("-").map(Number);this.selectedDate=new Date(o,c-1,m),this.selectedDate.getMonth()!==this.currentDate.getMonth()?(this.currentDate=new Date(this.selectedDate),this.renderMonthGrid()):this.updateSelection(),this.renderDayDetail();const d=this.earnings.filter(g=>g.date===i);this.dispatchEvent(new CustomEvent("date-selected",{detail:{date:i,earnings:d},bubbles:!0}))})})}updateSelection(){const e=this.shadowRoot.getElementById("days-grid");e&&e.querySelectorAll(".day-cell").forEach(t=>{const a=t.dataset.date,[n,r,s]=a.split("-").map(Number),i=new Date(n,r-1,s);t.classList.toggle("selected",this.isSameDay(i,this.selectedDate))})}renderDayDetail(){const e=this.shadowRoot.getElementById("detail-day-number"),t=this.shadowRoot.getElementById("detail-weekday"),a=this.shadowRoot.getElementById("detail-full-date"),n=this.shadowRoot.getElementById("earnings-list");if(!e||!t||!a||!n)return;e.textContent=this.selectedDate.getDate(),t.textContent=this.selectedDate.toLocaleDateString("en-US",{weekday:"long"}),a.textContent=this.selectedDate.toLocaleDateString("en-US",{year:"numeric",month:"long",day:"numeric"});const r=this.formatDate(this.selectedDate),s=this.earnings.filter(o=>o.date===r);if(s.length===0){n.innerHTML=`
        <div class="empty-state">
          <div class="empty-state-icon">&#128200;</div>
          <div class="empty-state-text">No earnings scheduled for this day</div>
        </div>
      `;return}const i=[...s].sort((o,c)=>o.timing==="bmo"&&c.timing!=="bmo"?-1:o.timing!=="bmo"&&c.timing==="bmo"?1:o.symbol.localeCompare(c.symbol));n.innerHTML=`
      <div class="earnings-count">${i.length} earnings report${i.length>1?"s":""}</div>
      ${i.map(o=>`
        <div class="earnings-item ${o.timing==="bmo"?"before":"after"}" data-symbol="${o.symbol}">
          <span class="earnings-symbol">${o.symbol}</span>
          <div class="earnings-info">
            <span class="earnings-name">${o.name}</span>
            <span class="earnings-timing ${o.timing==="bmo"?"before":"after"}">
              ${o.timing==="bmo"?"Before Market Open":"After Market Close"}
            </span>
          </div>
        </div>
      `).join("")}
    `,n.querySelectorAll(".earnings-item").forEach(o=>{o.addEventListener("click",()=>{const c=o.dataset.symbol,m=s.find(d=>d.symbol===c);this.dispatchEvent(new CustomEvent("earnings-click",{detail:m,bubbles:!0}))})})}generateMonthData(e,t){const a=new Date(e,t,1),n=new Date(e,t+1,0),r=a.getDay(),s=n.getDate(),i=[],o=new Date,c=new Date(e,t,0).getDate();for(let d=r-1;d>=0;d--){const g=c-d;i.push({day:g,date:new Date(e,t-1,g),isCurrentMonth:!1,isToday:!1})}for(let d=1;d<=s;d++){const g=new Date(e,t,d);i.push({day:d,date:g,isCurrentMonth:!0,isToday:this.isSameDay(g,o)})}const m=42-i.length;for(let d=1;d<=m;d++)i.push({day:d,date:new Date(e,t+1,d),isCurrentMonth:!1,isToday:!1});return i}formatDate(e){const t=e.getFullYear(),a=String(e.getMonth()+1).padStart(2,"0"),n=String(e.getDate()).padStart(2,"0");return`${t}-${a}-${n}`}isSameDay(e,t){return e.toDateString()===t.toDateString()}setEarnings(e){this.earnings=e||[],this.renderMonthGrid(),this.renderDayDetail()}jumpToDate(e){const t=typeof e=="string"?new Date(e):e;this.selectedDate=t,this.currentDate=new Date(t),this.renderMonthGrid(),this.renderDayDetail()}refresh(){this.renderMonthGrid(),this.renderDayDetail()}}typeof window<"u"&&!customElements.get("earnings-calendar")&&customElements.define("earnings-calendar",f);class v extends HTMLElement{static get observedAttributes(){return["project-name","version","source-tree-url","built-with"]}constructor(){super(),this.attachShadow({mode:"open"}),this.isOpen=!1,this.currentSection="general",this.sourceTree=null,this.expandedPaths=new Set,this.config={projectName:"Project",version:"1.0.0",builtWith:"",sourceTreeUrl:"/data/source-tree.json",sections:[{id:"general",name:"General",icon:"&#9881;"},{id:"source",name:"Source Code",icon:"&#128193;"},{id:"about",name:"About",icon:"&#9432;"}],settings:[],onSettingChange:null}}attributeChangedCallback(e,t,a){if(t!==a){switch(e){case"project-name":this.config.projectName=a;break;case"version":this.config.version=a;break;case"source-tree-url":this.config.sourceTreeUrl=a;break;case"built-with":this.config.builtWith=a;break}this.shadowRoot.innerHTML&&(this.render(),this.setupEventListeners())}}configure(e){return this.config={...this.config,...e},e.projectName&&this.expandedPaths.add(e.projectName.toLowerCase().replace(/\s+/g,"-")),this.shadowRoot.innerHTML&&(this.render(),this.setupEventListeners()),this}connectedCallback(){this.hasAttribute("project-name")&&(this.config.projectName=this.getAttribute("project-name")),this.hasAttribute("version")&&(this.config.version=this.getAttribute("version")),this.hasAttribute("source-tree-url")&&(this.config.sourceTreeUrl=this.getAttribute("source-tree-url")),this.hasAttribute("built-with")&&(this.config.builtWith=this.getAttribute("built-with")),this.expandedPaths.add(this.config.projectName.toLowerCase().replace(/\s+/g,"-")),this.render(),this.setupEventListeners()}getStyles(){return`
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
    `}render(){const{projectName:e,version:t,builtWith:a,sections:n,settings:r}=this.config;this.shadowRoot.innerHTML=`
      <style>${this.getStyles()}</style>

      <div class="overlay" id="overlay"></div>
      <div class="panel">
        <div class="panel-header">
          <h2>Settings</h2>
          <button class="close-btn" id="close-btn" title="Close">&times;</button>
        </div>
        <div class="panel-body">
          <nav class="sidebar">
            ${n.map((s,i)=>`
              <button class="nav-item ${i===0?"active":""}" data-section="${s.id}">
                <span class="nav-icon">${s.icon}</span>
                <span>${s.name}</span>
              </button>
            `).join("")}
          </nav>
          <div class="content">
            <div class="section active" id="section-general">
              <h3 class="section-title">General Settings</h3>
              <p class="section-desc">Configure application preferences</p>
              ${this.renderSettings(r)}
            </div>

            <div class="section" id="section-source">
              <h3 class="section-title">Source Code</h3>
              <p class="section-desc">Browse the project structure</p>
              <div id="source-content">
                <div class="loading">Loading source tree...</div>
              </div>
            </div>

            <div class="section" id="section-about">
              <h3 class="section-title">About ${e}</h3>
              <p class="section-desc"></p>

              <div class="setting-row">
                <div class="setting-info">
                  <div class="setting-label">Version</div>
                  <div class="setting-hint">${t}</div>
                </div>
              </div>

              ${a?`
              <div class="setting-row">
                <div class="setting-info">
                  <div class="setting-label">Built with</div>
                  <div class="setting-hint">${a}</div>
                </div>
              </div>
              `:""}
            </div>
          </div>
        </div>
      </div>
    `}renderSettings(e){return!e||e.length===0?`
        <div class="setting-row">
          <div class="setting-info">
            <div class="setting-label">No settings configured</div>
            <div class="setting-hint">Add settings via configure() method</div>
          </div>
        </div>
      `:e.map(t=>t.type==="toggle"?`
          <div class="setting-row">
            <div class="setting-info">
              <div class="setting-label">${t.label}</div>
              ${t.hint?`<div class="setting-hint">${t.hint}</div>`:""}
            </div>
            <div class="toggle ${t.default?"active":""}" data-setting="${t.id}"></div>
          </div>
        `:"").join("")}setupEventListeners(){var e,t;(e=this.shadowRoot.getElementById("close-btn"))==null||e.addEventListener("click",()=>{this.close()}),(t=this.shadowRoot.getElementById("overlay"))==null||t.addEventListener("click",()=>{this.close()}),this._escapeHandler=a=>{a.key==="Escape"&&this.isOpen&&this.close()},document.addEventListener("keydown",this._escapeHandler),this.shadowRoot.querySelectorAll(".nav-item").forEach(a=>{a.addEventListener("click",()=>{const n=a.dataset.section;this.switchSection(n)})}),this.shadowRoot.querySelectorAll(".toggle").forEach(a=>{a.addEventListener("click",()=>{a.classList.toggle("active");const n=a.dataset.setting,r=a.classList.contains("active");this.dispatchEvent(new CustomEvent("setting-changed",{detail:{setting:n,value:r},bubbles:!0})),this.config.onSettingChange&&this.config.onSettingChange(n,r)})})}disconnectedCallback(){this._escapeHandler&&document.removeEventListener("keydown",this._escapeHandler)}switchSection(e){this.shadowRoot.querySelectorAll(".nav-item").forEach(t=>{t.classList.toggle("active",t.dataset.section===e)}),this.shadowRoot.querySelectorAll(".section").forEach(t=>{t.classList.toggle("active",t.id===`section-${e}`)}),this.currentSection=e,e==="source"&&!this.sourceTree&&this.loadSourceTree()}async loadSourceTree(){const e=this.shadowRoot.getElementById("source-content");if(e)try{const t=await fetch(this.config.sourceTreeUrl);if(!t.ok)throw new Error("Source tree not found");this.sourceTree=await t.json(),this.renderSourceTree()}catch{e.innerHTML=`
        <div class="loading">
          Unable to load source tree.<br>
          <small style="opacity: 0.7">Run the source tree generator script to create it.</small>
        </div>
      `}}renderSourceTree(){const e=this.shadowRoot.getElementById("source-content");if(!e||!this.sourceTree)return;const{totals:t,tree:a}=this.sourceTree;e.innerHTML=`
      <div class="source-stats">
        <div class="stat">
          <div class="stat-value">${t.files}</div>
          <div class="stat-label">Files</div>
        </div>
        <div class="stat">
          <div class="stat-value">${t.directories}</div>
          <div class="stat-label">Directories</div>
        </div>
        <div class="stat">
          <div class="stat-value">${t.lines.toLocaleString()}</div>
          <div class="stat-label">Lines</div>
        </div>
        <div class="stat">
          <div class="stat-value">${(t.size/1024).toFixed(1)}</div>
          <div class="stat-label">KB</div>
        </div>
      </div>
      <div class="tree-container" id="tree-container">
        ${this.renderTreeNode(a)}
      </div>
    `,this.setupTreeHandlers()}renderTreeNode(e,t=0){if(e.type==="directory"){const a=this.expandedPaths.has(e.name)||t===0,n=e.children&&e.children.length>0;return`
        <div class="tree-node" data-path="${e.path||e.name}">
          <div class="tree-item">
            <span class="tree-toggle ${a?"expanded":""} ${n?"":"hidden"}">&#9654;</span>
            <span class="tree-icon">&#128193;</span>
            <span class="tree-name directory">${e.name}</span>
          </div>
          ${n?`
            <div class="tree-children ${a?"expanded":""}">
              ${e.children.map(r=>this.renderTreeNode(r,t+1)).join("")}
            </div>
          `:""}
        </div>
      `}else{const a=this.getFileIcon(e.extension),n=e.extension?`ext-${e.extension.slice(1)}`:"";return`
        <div class="tree-node" data-path="${e.path}">
          <div class="tree-item">
            <span class="tree-toggle hidden">&#9654;</span>
            <span class="tree-icon ${n}">${a}</span>
            <span class="tree-name">${e.name}</span>
            ${e.lines!==void 0?`<span class="tree-lines">${e.lines} lines</span>`:""}
          </div>
        </div>
      `}}getFileIcon(e){return{".js":"&#128220;",".ts":"&#128220;",".jsx":"&#128220;",".tsx":"&#128220;",".py":"&#128013;",".html":"&#127760;",".css":"&#127912;",".scss":"&#127912;",".json":"&#128196;",".md":"&#128196;",".txt":"&#128196;",".sh":"&#9000;",".stl":"&#128376;",".png":"&#128444;",".jpg":"&#128444;",".svg":"&#128444;"}[e]||"&#128196;"}setupTreeHandlers(){const e=this.shadowRoot.getElementById("tree-container");e&&e.querySelectorAll(".tree-item").forEach(t=>{t.addEventListener("click",()=>{const a=t.closest(".tree-node"),n=a.querySelector(".tree-children"),r=t.querySelector(".tree-toggle");if(n){const s=n.classList.toggle("expanded");r.classList.toggle("expanded",s);const i=a.dataset.path;s?this.expandedPaths.add(i):this.expandedPaths.delete(i)}})})}open(){this.isOpen=!0,this.classList.add("open"),document.body.style.overflow="hidden"}close(){this.isOpen=!1,this.classList.remove("open"),document.body.style.overflow=""}toggle(){this.isOpen?this.close():this.open()}getSetting(e){const t=this.shadowRoot.querySelector(`.toggle[data-setting="${e}"]`);return t?t.classList.contains("active"):!1}setSetting(e,t){const a=this.shadowRoot.querySelector(`.toggle[data-setting="${e}"]`);a&&a.classList.toggle("active",t)}}typeof window<"u"&&!customElements.get("settings-panel")&&customElements.define("settings-panel",v);const p=[{symbol:"NFLX",name:"Netflix, Inc.",date:"2026-01-21",timing:"amc"},{symbol:"UAL",name:"United Airlines Holdings",date:"2026-01-21",timing:"bmo"},{symbol:"PG",name:"Procter & Gamble",date:"2026-01-21",timing:"bmo"},{symbol:"ABT",name:"Abbott Laboratories",date:"2026-01-21",timing:"bmo"},{symbol:"JNJ",name:"Johnson & Johnson",date:"2026-01-22",timing:"bmo"},{symbol:"SCHW",name:"Charles Schwab Corporation",date:"2026-01-22",timing:"bmo"},{symbol:"PLD",name:"Prologis, Inc.",date:"2026-01-22",timing:"bmo"},{symbol:"TEL",name:"TE Connectivity Ltd.",date:"2026-01-22",timing:"bmo"},{symbol:"TFC",name:"Truist Financial Corporation",date:"2026-01-22",timing:"bmo"},{symbol:"KMI",name:"Kinder Morgan, Inc.",date:"2026-01-22",timing:"amc"},{symbol:"TRV",name:"The Travelers Companies",date:"2026-01-22",timing:"bmo"},{symbol:"HAL",name:"Halliburton Company",date:"2026-01-22",timing:"bmo"},{symbol:"TDY",name:"Teledyne Technologies",date:"2026-01-22",timing:"bmo"},{symbol:"CFG",name:"Citizens Financial Group",date:"2026-01-22",timing:"bmo"},{symbol:"CACI",name:"CACI International Inc.",date:"2026-01-22",timing:"amc"},{symbol:"ALLY",name:"Ally Financial Inc.",date:"2026-01-22",timing:"bmo"},{symbol:"RDY",name:"Dr. Reddy's Laboratories",date:"2026-01-22",timing:"bmo"},{symbol:"ONB",name:"Old National Bancorp",date:"2026-01-22",timing:"bmo"},{symbol:"CSX",name:"CSX Corporation",date:"2026-01-22",timing:"amc"},{symbol:"ISRG",name:"Intuitive Surgical",date:"2026-01-22",timing:"amc"},{symbol:"SLB",name:"Schlumberger N.V.",date:"2026-01-23",timing:"bmo"},{symbol:"ERIC",name:"Telefonaktiebolaget LM Ericsson",date:"2026-01-23",timing:"bmo"},{symbol:"FCNCA",name:"First Citizens BancShares",date:"2026-01-23",timing:"bmo"},{symbol:"BAH",name:"Booz Allen Hamilton",date:"2026-01-23",timing:"bmo"},{symbol:"CMA",name:"Comerica Incorporated",date:"2026-01-23",timing:"bmo"},{symbol:"AXP",name:"American Express Company",date:"2026-01-23",timing:"bmo"},{symbol:"VZ",name:"Verizon Communications",date:"2026-01-23",timing:"bmo"},{symbol:"NEE",name:"NextEra Energy, Inc.",date:"2026-01-23",timing:"bmo"}];customElements.get("earnings-calendar")||customElements.define("earnings-calendar",f);customElements.get("settings-panel")||customElements.define("settings-panel",v);function u(){console.log("Heisenberg - Initializing...");const l=document.getElementById("earnings-calendar"),e=document.getElementById("settings-panel"),t=document.getElementById("settings-btn");l&&(l.setEarnings(p),l.jumpToDate(new Date(2026,0,21)),l.addEventListener("date-selected",a=>{console.log("Date selected:",a.detail.date),console.log("Earnings:",a.detail.earnings)}),l.addEventListener("earnings-click",a=>{console.log("Earnings clicked:",a.detail)}),console.log(`Loaded ${p.length} earnings entries`)),e&&(e.configure({projectName:"Heisenberg",version:"0.1.0",builtWith:"Vite, D3.js, Web Components, Ollama",sourceTreeUrl:"/src/data/source-tree.json",sections:[{id:"general",name:"General",icon:"&#9881;"},{id:"source",name:"Source Code",icon:"&#128193;"},{id:"about",name:"About",icon:"&#9432;"}],settings:[{id:"autoJumpToEarnings",label:"Auto-jump to Earnings",hint:"Automatically navigate to dates with earnings events",type:"toggle",default:!0},{id:"showPredictions",label:"Show Predictions",hint:"Display AI-generated predictions on calendar",type:"toggle",default:!0},{id:"soundAlerts",label:"Sound Alerts",hint:"Play sounds for upcoming earnings reports",type:"toggle",default:!1}],onSettingChange:(a,n)=>{console.log(`Setting changed: ${a} = ${n}`),b(a,n,l)}}),e.addEventListener("setting-changed",a=>{const{setting:n,value:r}=a.detail;b(n,r,l)})),t&&e&&t.addEventListener("click",()=>{e.toggle()}),console.log("Heisenberg - Ready")}function b(l,e,t){switch(l){case"autoJumpToEarnings":if(e&&t){const a=new Date,n=p.find(r=>new Date(r.date)>=a);n&&t.jumpToDate(n.date)}break;case"showPredictions":console.log("Predictions display:",e?"enabled":"disabled");break;case"soundAlerts":console.log("Sound alerts:",e?"enabled":"disabled");break}}document.readyState==="loading"?document.addEventListener("DOMContentLoaded",u):u();
//# sourceMappingURL=index-D0D-Mp8N.js.map
