const toolbarStyle = new CSSStyleSheet();
toolbarStyle.replaceSync(`
  :host([data-material-you-toolbar-badges]) > div > .header {
    position: absolute !important;
  }

  @media (width > 870px) or (orientation: landscape) {
    ha-tab-group[data-material-you-bottom-tabs]::part(tabs) {
      justify-content: space-evenly !important;
    }

    ha-tab-group[data-material-you-bottom-tabs] > ha-tab-group-tab:has(ha-icon):not(.hide-tab) {
      min-width: 56px !important;
      padding: 6px 4px !important;
      align-items: center !important;
      gap: 3px !important;
    }

    ha-tab-group[data-material-you-bottom-tabs] > ha-tab-group-tab:has(ha-icon)::part(base) {
      width: 56px !important;
      height: 32px !important;
      justify-content: center !important;
    }

    ha-tab-group[data-material-you-bottom-tabs] > ha-tab-group-tab ha-icon {
      width: 100% !important;
      height: 100% !important;
      justify-content: center !important;
      inset-inline-start: 0 !important;
    }

    ha-tab-group[data-material-you-bottom-tabs] > ha-tab-group-tab ha-icon::before,
    ha-tab-group[data-material-you-bottom-tabs] > ha-tab-group-tab ha-icon::after {
      content: "" !important;
      position: absolute !important;
      inset: 0 !important;
      width: 100% !important;
      height: 32px !important;
      margin: 0 !important;
      padding: 0 !important;
    }

    ha-tab-group[data-material-you-bottom-tabs] > ha-tab-group-tab:has(ha-icon)::after {
      content: attr(aria-label) !important;
      display: var(--navbar-label-display, block) !important;
      height: auto !important;
      max-width: 100% !important;
      white-space: nowrap !important;
      text-overflow: ellipsis !important;
    }
  }
`);

const headerStyle = new CSSStyleSheet();
headerStyle.replaceSync(`
  :host([data-material-you-toolbar-badges])
  .container:not(.edit-mode):has(.layout.has-badges:not(.has-heading)) {
    position: static;
    padding-block-end: max(0px, calc(var(--material-you-badge-height, 0px) - var(--header-height, 64px)));
  }

  :host([data-material-you-toolbar-badges]) .container:not(.edit-mode) .layout.has-badges:not(.has-heading) {
    position: static;
  }

  :host([data-material-you-toolbar-badges]) > hui-view-badges ~ #columns {
    padding-block-start: max(0px, calc(var(--material-you-badge-height, 0px) - var(--header-height, 64px)));
  }

  :host([data-material-you-toolbar-badges])
  .container:not(.edit-mode) .layout.has-badges:not(.has-heading) .badges,
  :host([data-material-you-toolbar-badges]) > hui-view-badges {
    position: absolute;
    z-index: 3;
    inset-block-start: calc(var(--safe-area-inset-top, 0px) + var(--studio-swipe-badge-offset, 0px));
    inset-inline-start: calc(52px + var(--safe-area-inset-left, 0px));
    inset-inline-end: calc(52px + var(--safe-area-inset-right, 0px));
    min-height: var(--header-height, 64px);
    align-items: center;
    box-sizing: border-box;
    min-width: 0;
    padding: 12px 0;
    overflow: visible;
    mask-image: none;
  }

  :host([data-material-you-toolbar-badges])
  .container:not(.edit-mode) .layout.has-badges:not(.has-heading) hui-view-badges {
    --badges-wrap: wrap;
    --badges-aligmnent: center;
    width: 100%;
  }

  :host([data-material-you-toolbar-badges]) > hui-view-badges {
    display: flex;
    justify-content: center;
    flex-direction: column;
    margin: 0;
    --badges-wrap: wrap;
    --badges-aligmnent: center;
  }

  :host([data-studio-original-badge-spacing]) .container:not(.edit-mode) .layout.has-badges .badges,
  :host([data-studio-original-badge-spacing]) > hui-view-badges {
    padding-block-start: 12px;
  }

`);

const dockAttribute = "data-material-you-toolbar-badges";
const observedBadges = new WeakMap();
const badgeSizes = new ResizeObserver(entries => {
  for (const { target } of entries) {
    const header = target.getRootNode().host;
    if (header?.isConnected && observedBadges.get(header) === target) {
      header.style.setProperty("--material-you-badge-height", `${target.offsetHeight}px`);
    }
  }
});

function stopMeasuring(header) {
  const previous = observedBadges.get(header);
  if (previous) badgeSizes.unobserve(previous);
  observedBadges.delete(header);
}

function measureHeader(header) {
  const selector = header.localName === "hui-masonry-view"
    ? "hui-view-badges" : ".layout.has-badges:not(.has-heading) .badges";
  const badges = header.shadowRoot?.querySelector(selector) ?? undefined;
  if (observedBadges.get(header) !== badges) {
    stopMeasuring(header);
    if (!badges) {
      header.style.removeProperty("--material-you-badge-height");
      return;
    }
    observedBadges.set(header, badges);
    badgeSizes.observe(badges, { box: "border-box" });
  }
  if (badges) {
    const height = `${badges.offsetHeight}px`;
    if (header.style.getPropertyValue("--material-you-badge-height") !== height) {
      header.style.setProperty("--material-you-badge-height", height);
    }
  }
}

function applyStyle(shadow, sheet) {
  if (shadow && !shadow.adoptedStyleSheets.includes(sheet)) {
    shadow.adoptedStyleSheets.push(sheet);
  }
}

function activeDashboard() {
  return document.querySelector("home-assistant")?.shadowRoot
    ?.querySelector("home-assistant-main")?.shadowRoot
    ?.querySelector("ha-panel-lovelace")?.shadowRoot?.querySelector("hui-root");
}

function usesCompactToolbar(root) {
  return !root._editMode && !root.embedded;
}

function dockBadges(root) {
  const config = root.lovelace?.config?.views?.[root._curView];
  return document.documentElement.hasAttribute("data-material-design-badges") &&
    usesCompactToolbar(root) && Boolean(root.panel?.url_path) && !config?.subview && !root.backButton;
}

function styleHeader(header, root) {
  if (!root) {
    for (let node = header; node; node = node.parentElement ?? node.getRootNode().host) {
      if (node.localName !== "hui-root") continue;
      root = node;
      break;
    }
  }
  header.toggleAttribute(dockAttribute, !!root && dockBadges(root));
  header.toggleAttribute("data-studio-original-badge-spacing",
    !!root && usesCompactToolbar(root) && document.documentElement.hasAttribute("data-material-design-original"));
  applyStyle(header.shadowRoot, headerStyle);
  measureHeader(header);
}

function styleActiveView(root = activeDashboard()) {
  if (!root) return;
  root.toggleAttribute(dockAttribute, dockBadges(root));
  applyStyle(root.shadowRoot, toolbarStyle);
  const nav = root.shadowRoot?.querySelector(".toolbar > ha-tab-group");
  if (nav) {
    const style = getComputedStyle(nav);
    nav.toggleAttribute("data-material-you-bottom-tabs",
      document.documentElement.hasAttribute("data-material-design-navigation") &&
      usesCompactToolbar(root) && style.position === "fixed" && style.bottom !== "auto");
  }
  const view = root.shadowRoot?.querySelector("hui-sections-view, hui-masonry-view");
  const header = view?.localName === "hui-masonry-view"
    ? view : view?.shadowRoot?.querySelector("hui-view-header");
  if (header) styleHeader(header, root);
}

async function installDashboardToolbar() {
  await customElements.whenDefined("hui-root");
  const prototype = customElements.get("hui-root").prototype;
  const renderActions = prototype._renderActionItems;
  if (typeof renderActions !== "function") return;

  const updated = prototype.updated;
  prototype.updated = function (...args) {
    updated?.apply(this, args);
    styleActiveView(this);
  };

  prototype._renderActionItems = function (...args) {
    if (!document.documentElement.hasAttribute("data-material-design-toolbar") ||
        !usesCompactToolbar(this) || this.narrow) return renderActions.apply(this, args);

    // Let HA render its own mobile menu without switching the rest of the dashboard to mobile.
    const previous = Object.getOwnPropertyDescriptor(this, "narrow");
    if (previous && !previous.configurable) return renderActions.apply(this, args);
    Object.defineProperty(this, "narrow", { configurable: true, value: true });
    try {
      return renderActions.apply(this, args);
    } finally {
      if (previous) Object.defineProperty(this, "narrow", previous);
      else delete this.narrow;
    }
  };
  const refresh = () => styleActiveView();
  window.addEventListener("resize", refresh);
  window.addEventListener("pageshow", refresh);
  document.addEventListener("fullscreenchange", refresh);
  refresh();
  activeDashboard()?.requestUpdate();

  watchHeader("hui-view-header");
  watchHeader("hui-masonry-view");
}

async function watchHeader(tag) {
  const viewHeader = (await customElements.whenDefined(tag)).prototype;
  const updated = viewHeader.updated;
  const disconnected = viewHeader.disconnectedCallback;
  viewHeader.updated = function (...args) {
    updated?.apply(this, args);
    styleHeader(this);
  };
  viewHeader.disconnectedCallback = function () {
    stopMeasuring(this);
    disconnected.call(this);
  };
  styleActiveView();
}

installDashboardToolbar();
