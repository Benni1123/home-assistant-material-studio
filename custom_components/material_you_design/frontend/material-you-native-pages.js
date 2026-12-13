const page = (names, attributes = "") =>
  `:host(:is(${names.map(name => `[data-material-design-page="${name}"]${attributes}`).join(", ")}))`;
const energy = page(["energy"]);
const activity = page(["activity"]);
const history = page(["history"]);
const energyOverview = page(["energy"], "[data-material-energy-overview]");
const filterPanel = page(["activity", "history"]);
const datePanel = page(["activity", "energy", "history"]);
const theme = datePanel;
const dateNavigation = filterPanel;
const calendarField = page(["activity", "energy", "history"], "[data-material-design-in-calendar]");
const filterPane = page(["activity", "history"], "[data-material-design-in-filter]");
const sourceButton = page(["activity", "history"],
  '[data-material-design-in-sources][appearance="filled"][variant="brand"]');
const surface = "var(--md-sys-color-surface-container-low)";
const raised = "var(--md-sys-color-surface-container)";
const accent = "var(--md-sys-color-primary)";
const pill = "var(--md-sys-shape-corner-full, 999px)";
const tintedCard = color => `linear-gradient(155deg,
  color-mix(in srgb, ${color} 14%, ${raised}) 0%, ${surface} 66%)`;
const calendarPopup = `
  ${datePanel} wa-popover::part(body) {
    border: 0;
    border-radius: 28px;
    background: var(--md-sys-color-surface-container-high);
    color: var(--md-sys-color-on-surface);
    box-shadow: var(--md-sys-elevation-level3, 0 8px 26px #0005);
  }
`;

const energyHeading = (selector, icon, color) => `
  ${selector} {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 14px 16px 10px;
    font-weight: 500;
    font-size: var(--ha-font-size-xl);
  }
  ${selector}::before {
    content: "";
    flex: none;
    width: 36px;
    height: 36px;
    border-radius: ${pill};
    background: ${icon} center / 20px no-repeat,
      color-mix(in srgb, ${color} 20%, ${raised});
  }
`;
const chartCard = (color, icon) => `
  ${energy} {
    --energy-graph-accent: ${color};
  }
  ${energy} ha-card {
    background-color: ${surface};
    background-image: var(--studio-background-gradient, ${tintedCard("var(--energy-graph-accent)")});
  }
  ${energy} .card-header {
    display: flex;
    gap: 8px 12px;
    align-items: center;
    flex-wrap: wrap;
    padding: 14px 16px 10px;
    font-weight: 500;
    font-size: var(--ha-font-size-xl);
  }
  ${energyHeading(`${energy} :is(.card-header > span, h1.card-header)`, icon, color)}
  ${energy} .card-header > span {
    padding: 0;
    font: inherit;
  }
  ${energy} .content:has(ha-chart-base) {
    margin: 0 10px 10px;
    padding: 10px 10px 6px;
    border-radius: 20px;
    background: ${surface};
  }
  ${energy} ha-chart-base {
    --material-you-energy-grid: var(--md-sys-color-surface-variant);
  }
`;
const glyph = path => `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath fill='white' d='${path}'/%3E%3C/svg%3E")`;

const styles = {
  "hui-sections-view": `
    ${energyOverview} .wrapper {
      container: material-energy-overview / inline-size;
    }
    @container material-energy-overview (min-width: 960px) {
      ${energyOverview} .content {
        grid-template-columns: repeat(6, minmax(0, 1fr));
      }
      ${energyOverview} .content > .section:first-child {
        grid-column: 1 / -1;
      }
      ${energyOverview} .content > .section:nth-child(2),
      ${energyOverview} .content > .section:nth-child(3) {
        grid-column: span 3;
      }
      ${energyOverview} .content > .section:nth-child(n + 4) {
        grid-column: span 2;
      }
    }
  `,
  "hui-energy-usage-graph-card": chartCard(accent, glyph("M11 21h-1l1-7H7.5L13 3h1l-1 7h3.5L11 21z")),
  "hui-energy-gas-graph-card": chartCard("var(--md-sys-color-tertiary)", glyph("M12 22c-4 0-7-3-7-7 0-3 2-6 4-8 0 3 2 4 2 4 2-3 2-6 1-9 5 4 7 8 7 13 0 4-3 7-7 7zm0-2a3 3 0 0 0 3-3c0-2-2-4-3-5-1 1-3 3-3 5a3 3 0 0 0 3 3z")),
  "hui-power-sources-graph-card": chartCard(accent, glyph("M3 17h3l4-9 4 11 3-6h4v-2h-5l-2 4-4-12-5 12H3z")),
  "ha-chart-base": `
    /* ECharts can mount its canvas at the old width before its resize observer runs.
       Clip only the drawing layer; the native tooltip is a separate sibling. */
    ${energy} .chart > div:first-child:has(> canvas[data-zr-dom-id], > svg) {
      max-inline-size: 100%;
      max-block-size: 100%;
      overflow: clip;
    }
  `,
  "hui-energy-graph-chip": `
    ${energy} .chip {
      padding: 5px 12px;
      border: 0;
      border-radius: ${pill};
      background: color-mix(in srgb, var(--energy-graph-accent, ${accent}) 14%, ${raised});
      color: var(--md-sys-color-on-surface);
      font-variant-numeric: tabular-nums;
    }
  `,
  "ha-card": energyHeading(`${page(["energy"], "[data-material-design-in-distribution]")} .card-header`,
    glyph("M3 3h7v7H3zm11 11h7v7h-7zM5 12h2v5h5v2H5zm7-7h7v7h-2V7h-5z"), accent),
  "hui-energy-distribution-card": `
    ${energy} .card-content {
      margin: 0 10px 10px;
      border-radius: 20px;
      background: ${raised};
    }
    ${energy} .circle {
      background-color: ${raised};
      line-height: 1.15;
      font-weight: 500;
    }
    ${energy} .circle-container .label {
      font-weight: 500;
    }
  `,
  "hui-energy-sources-table-card": `
    ${energyHeading(`${energy} .card-header`, glyph("M4 4h16v16H4zm2 2v3h12V6zm0 5v3h5v-3zm7 0v3h5v-3zm-7 5v2h5v-2zm7 0v2h5v-2z"), accent)}
    ${energy} .mdc-data-table__header-cell,
    ${energy} .mdc-data-table__cell {
      border-color: var(--md-sys-color-surface-variant);
      padding-inline: 8px;
    }
    ${energy} .cell-source {
      white-space: normal;
      overflow-wrap: anywhere;
    }
    ${energy} .cell-bullet {
      width: 26px;
      padding-inline: 8px 2px;
    }
    ${energy} .bullet {
      min-width: 0;
      width: 12px;
      height: 12px;
      border-radius: ${pill};
    }
    ${energy} .mdc-data-table__header-cell {
      background: ${raised};
    }
    ${energy} .mdc-data-table__row:not(.total):has(.bullet) {
      background: color-mix(in srgb, var(--material-energy-source-color, transparent) 14%, ${surface});
    }
    ${energy} .mdc-data-table__row:not(.total):has(.bullet):hover {
      background: color-mix(in srgb, var(--material-energy-source-color, transparent) 22%, ${surface});
    }
    ${energy} .mdc-data-table__row.total {
      background: color-mix(in srgb, ${accent} 12%, ${raised});
    }
    ${energy} .mdc-data-table__table-container {
      margin: 0 10px 10px;
      width: auto;
      border-radius: 18px;
    }
  `,
  "hui-energy-period-selector": `
    ${energy} .content {
      gap: 4px;
      padding: 4px 8px;
      border-radius: ${pill};
      background: ${raised};
    }
    ${energy} .date-range {
      padding-inline: 8px;
      border-radius: ${pill};
      background: color-mix(in srgb, ${accent} 13%, ${raised});
    }
    ${energy} .header-title {
      font-weight: 500;
      font-variant-numeric: tabular-nums;
    }
  `,
  "ha-panel-logbook": `
    ${theme} .toolbar {
      border-bottom: 0;
      padding: 4px 16px;
    }
    ${theme} .content-column {
      background: ${surface};
      border-radius: 28px;
      margin-inline: 8px;
      margin-block-end: 8px;
    }
  `,
  "ha-panel-history": `
    ${theme} .toolbar {
      border-bottom: 0;
      padding: 4px 16px;
    }
    ${theme} .content-column {
      background: ${surface};
      border-radius: 28px 28px 0 0;
      margin-inline: 8px;
    }
  `,
  "state-history-charts": `
    ${history} .entry-container {
      --history-card-accent: ${accent};
      box-sizing: border-box;
      margin-block-end: 12px;
      padding: 12px 14px;
      border: 0;
      border-radius: 20px;
      background-color: ${surface};
      background-image: var(--studio-background-gradient, ${tintedCard("var(--history-card-accent)")});
    }
    @media (width <= 520px) {
      ${history} .entry-container { padding: 8px; }
    }
  `,
  "state-history-chart-line": `
    ${history} ha-chart-base {
      --material-you-chart-grid: var(--md-sys-color-surface-variant);
    }
  `,
  "ha-date-range-nav": `
    ${calendarPopup}
    ${dateNavigation} .date-range-inputs {
      border: 0;
      border-radius: ${pill};
      background: var(--md-sys-color-surface-container-high);
      padding: 3px;
    }
    ${dateNavigation} .range {
      border: 0;
      --ha-assist-chip-container-shape: ${pill};
    }
  `,
  "ha-date-range-picker": calendarPopup,
  "date-range-picker": `
    ${datePanel} {
      --primary-color: var(--md-sys-color-primary-container);
      --text-primary-color: var(--md-sys-color-on-primary-container);
      --divider-color: var(--md-sys-color-surface-variant);
    }
    ${datePanel} .picker {
      gap: 8px;
      padding: 8px;
    }
    ${datePanel} .date-range-ranges {
      flex: 0 0 156px;
      box-sizing: border-box;
      min-width: 0;
      border: 0;
      padding: 6px;
      border-radius: 20px;
      background: ${raised};
    }
    ${datePanel} .range {
      min-width: 0;
      padding: 6px;
      border-radius: 20px;
      background: ${surface};
    }
    ${datePanel} :is(calendar-date, calendar-range) {
      min-width: 0;
    }
    ${datePanel} calendar-month::part(button) {
      width: 36px;
      height: 36px;
      margin: 0;
    }
    ${datePanel} .times {
      flex-direction: row;
      flex-wrap: wrap;
      justify-content: center;
      gap: 8px;
      margin-top: 8px;
    }
    ${datePanel} .footer {
      padding: 2px 12px 10px;
      gap: 4px;
      border: 0;
    }
    ${datePanel} ha-list-item-button {
      --ha-list-item-focus-radius: ${pill};
    }
    @media (width <= 520px), (height <= 500px) {
      ${datePanel} .picker { flex-direction: column; }
      ${datePanel} .date-range-ranges { flex: 0 0 auto; margin: 0; }
      ${datePanel} ha-list-base {
        display: block;
        max-height: 120px;
        overflow: auto;
      }
    }
  `,
  "ha-list-item-button": `
    ${calendarField} .base {
      min-height: 36px;
      padding-inline: 10px;
    }
    ${calendarField} .headline {
      white-space: normal;
      text-overflow: clip;
    }
  `,
  "ha-base-time-input": `
    ${calendarField} .time-input-wrap {
      background: var(--md-sys-color-surface-container-high);
      border-radius: 16px;
      padding-inline-end: 0;
      outline: 1px solid var(--md-sys-color-surface-variant);
      outline-offset: -1px;
    }
    ${calendarField} .time-input-wrap:focus-within {
      outline-color: ${accent};
    }
    ${calendarField} .time-separator {
      background: transparent;
      border: 0;
    }
    ${calendarField} ha-input {
      --ha-color-form-background: transparent;
      --ha-color-border-neutral-loud: transparent;
    }
  `,
  "ha-filter-pane": `
    ${filterPanel} {
      background: ${surface};
      border-inline-end: 0;
      border-radius: 28px;
    }
    ${filterPanel} .header {
      border: 0;
    }
  `,
  "ha-filter-pane-chip": `
    ${filterPanel} ha-assist-chip {
      --ha-assist-chip-container-shape: ${pill};
      --ha-assist-chip-outline-color: transparent;
      --ha-assist-chip-container-color: var(--md-sys-color-surface-container-high);
    }
  `,
  "ha-sources-picker": `
    ${filterPanel} .description {
      min-height: auto;
      padding: 14px 16px;
      border-radius: 20px;
      background: var(--md-sys-color-surface-container-high);
      color: var(--md-sys-color-on-surface);
      text-align: start;
    }
  `,
  "ha-expansion-panel": `
    ${filterPane} .top {
      margin: 4px 12px;
      border-radius: ${pill};
      background: ${raised};
    }
  `,
  "ha-input-search": `
    ${filterPane} {
      --ha-input-search-border-radius: ${pill};
    }
  `,
  "ha-button": `
    ${sourceButton} {
      --md-sys-color-primary: var(--md-sys-color-primary-container);
      --md-sys-color-on-primary: var(--md-sys-color-on-primary-container);
    }
    ${sourceButton} .button:not(.disabled) {
      color: var(--md-sys-color-on-primary-container) !important;
    }
  `,
  "ha-logbook-renderer": `
    ${activity} .date {
      box-sizing: border-box;
      min-height: 48px;
      margin: 0;
      padding: 12px 16px;
      color: ${accent};
      font-size: var(--ha-font-size-s);
      font-weight: 600;
      letter-spacing: .1px;
    }
    ${activity} .floating-date {
      background: ${surface};
    }
  `,
  "ha-logbook-entry": `
    ${activity} .entry.layout-timeline {
      column-gap: 8px;
      grid-template-columns: minmax(50px, 62px) 36px minmax(0, 1fr);
      padding-inline: 8px 12px;
    }
    ${activity} .layout-timeline .time {
      font-variant-numeric: tabular-nums;
    }
    ${activity} .layout-timeline .node::before,
    ${activity} .layout-timeline .node::after {
      background: var(--md-sys-color-surface-variant);
    }
    ${activity} .layout-timeline .body {
      border: 0;
      margin-block: 4px;
      padding: 8px 12px;
      border-radius: 16px;
      background: ${raised};
    }
    ${activity} .layout-timeline.clickable:hover {
      background: transparent;
    }
    ${activity} .layout-timeline.clickable:hover .body {
      background: var(--md-sys-color-surface-container-high);
    }
    ${activity} .layout-timeline.clickable:focus-visible {
      border-radius: 16px;
    }
  `,
};

const overviewCards = [
  "energy-compare", "energy-distribution", "energy-sources-table",
  "power-sources-graph", "energy-usage-graph", "energy-gas-graph",
];
const afterRender = {
  "ha-chart-base": element => {
    const line = element.getRootNode().host;
    const card = line?.localName === "state-history-chart-line" && line.closest(".entry-container");
    if (!card || card.getRootNode().host?.localName !== "state-history-charts" ||
        !location.pathname.startsWith("/history")) return;
    const colors = [...new Set(
      [...element.shadowRoot.querySelectorAll('.legend-toggle[aria-pressed="true"] ha-svg-icon')]
        .map(icon => icon.style.color).filter(color => color && CSS.supports("color", color))
    )];
    let tint = colors[0];
    for (let index = 1; index < colors.length; index += 1) {
      const previousWeight = 100 * index / (index + 1);
      tint = `color-mix(in srgb, ${tint} ${previousWeight}%, ${colors[index]})`;
    }
    if (tint) card.style.setProperty("--history-card-accent", tint);
    else card.style.removeProperty("--history-card-accent");
  },
  "hui-sections-view": element => {
    const config = element._config;
    const sections = config?.sections;
    element.toggleAttribute("data-material-energy-overview", config?.path === "overview" &&
      sections?.length === overviewCards.length &&
      sections.every((section, index) => section.cards?.length === 1 &&
        section.cards[0].type === overviewCards[index]));
  },
  "hui-energy-sources-table-card": element => {
    for (const row of element.shadowRoot?.querySelectorAll("tbody .mdc-data-table__row") ?? []) {
      const color = row.querySelector(".bullet")?.style.borderColor;
      row.style.setProperty("--material-energy-source-color", color || "");
    }
  },
};

function visit(root, tag, apply) {
  for (const element of root.querySelectorAll("*")) {
    if (element.localName === tag) apply(element);
    if (element.shadowRoot) visit(element.shadowRoot, tag, apply);
  }
}

const nativePanels = {
  "ha-panel-energy": "energy",
  "ha-panel-history": "history",
  "ha-panel-logbook": "activity",
};
const pageContexts = {
  "date-range-picker": "calendar",
  "ha-filter-pane": "filter",
  "ha-sources-picker": "sources",
  "hui-energy-distribution-card": "distribution",
};

function scopeComponent(element) {
  const contexts = new Set();
  let name;
  for (let node = element; node; node = node.parentElement ?? node.getRootNode().host) {
    if (pageContexts[node.localName]) contexts.add(pageContexts[node.localName]);
    name = nativePanels[node.localName];
    if (name) break;
  }
  if (name && document.documentElement.hasAttribute(`data-material-design-${name}`)) {
    element.dataset.materialDesignPage = name;
  } else {
    delete element.dataset.materialDesignPage;
  }
  for (const context of Object.values(pageContexts)) {
    element.toggleAttribute(`data-material-design-in-${context}`, contexts.has(context));
  }
}

// The virtualizer inserts and reuses rows independently of the renderer's Lit
// updates. A row can create its shadow root before it has a panel ancestor.
const observedLogbooks = new WeakSet();
function observeLogbookRows(renderer) {
  const root = renderer.shadowRoot;
  if (!root || observedLogbooks.has(root)) return;
  observedLogbooks.add(root);
  const scopeRows = node => {
    if (node.nodeType !== Node.ELEMENT_NODE) return;
    if (node.localName === "ha-logbook-entry") scopeComponent(node);
    node.querySelectorAll("ha-logbook-entry").forEach(scopeComponent);
  };
  new MutationObserver(records => {
    for (const { addedNodes } of records) {
      for (const node of addedNodes) scopeRows(node);
    }
  }).observe(root, { childList: true, subtree: true });
}

for (const [tag, css] of Object.entries(styles)) {
  const sheet = new CSSStyleSheet();
  sheet.replaceSync(css);
  customElements.whenDefined(tag).then(({ prototype }) => {
    const create = prototype.createRenderRoot;
    const apply = root => {
      if (root?.adoptedStyleSheets && !root.adoptedStyleSheets.includes(sheet)) {
        root.adoptedStyleSheets.push(sheet);
      }
    };
    prototype.createRenderRoot = function (...args) {
      const root = create.apply(this, args);
      scopeComponent(this);
      apply(root);
      return root;
    };
    const refresh = afterRender[tag];
    const sync = element => {
      scopeComponent(element);
      apply(element.shadowRoot);
      if (tag === "ha-logbook-renderer") observeLogbookRows(element);
      refresh?.(element);
    };
    const updated = prototype.updated;
    prototype.updated = function (...args) {
      updated?.apply(this, args);
      sync(this);
    };
    visit(document, tag, sync);
  });
}

function styleAxis(axis, grid, horizontal) {
  if (Array.isArray(axis)) return axis.map(item => styleAxis(item, grid, horizontal));
  if (!axis || axis.show === false) return axis;
  const { splitLine, axisLine } = axis;
  return {
    ...axis,
    axisLine: { ...axisLine, lineStyle: { ...axisLine?.lineStyle, color: grid } },
    splitLine: horizontal && axis.type === "time"
      ? { ...splitLine, show: false }
      : { ...splitLine, lineStyle: { ...splitLine?.lineStyle, color: grid, type: "dashed" } },
  };
}

customElements.whenDefined("state-history-chart-timeline").then(({ prototype }) => {
  const generate = prototype._generateData;
  if (typeof generate !== "function") return;
  prototype._generateData = function (...args) {
    const result = generate.apply(this, args);
    if (!document.documentElement.hasAttribute("data-material-design-native") ||
        !location.pathname.startsWith("/history") || !Array.isArray(this._chartData)) return result;
    const neutral = getComputedStyle(this).getPropertyValue("--md-sys-color-outline-variant").trim();
    this._chartData = this._chartData.map(series => {
      if (typeof series.renderItem !== "function") return series;
      const render = series.renderItem;
      return {
        ...series,
        renderItem(...params) {
          const item = render.apply(this, params);
          const segment = item?.type === "group" ? item.children[0] : item;
          if (segment?.type !== "rect") return item;
          const { shape, style } = segment;
          const gap = shape.width > 5 ? 2 : 0;
          const rounded = {
            ...segment,
            shape: {
              ...shape,
              x: shape.x + gap / 2,
              width: shape.width - gap,
              r: Math.min(7, (shape.width - gap) / 2),
            },
            style: { ...style, fill: style.fill === "#484a4e" && neutral ? neutral : style.fill },
          };
          return item.type === "group" ? { ...item, children: [rounded, ...item.children.slice(1)] } : rounded;
        },
      };
    });
    return result;
  };
});

customElements.whenDefined("ha-chart-base").then(({ prototype }) => {
  const create = prototype._createOptions;
  if (typeof create !== "function") return;
  prototype._createOptions = function (...args) {
    const options = create.apply(this, args);
    const style = getComputedStyle(this);
    const grid = (style.getPropertyValue("--material-you-chart-grid") ||
      style.getPropertyValue("--material-you-energy-grid")).trim();
    if (!grid) return options;
    return {
      ...options,
      xAxis: styleAxis(options.xAxis, grid, true),
      yAxis: styleAxis(options.yAxis, grid, false),
    };
  };
});
