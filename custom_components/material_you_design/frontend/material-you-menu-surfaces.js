const theme = ":host-context(html[data-material-design-menus])";

const menuStyles = {
  "ha-dropdown": `
    ${theme} #menu {
      background-color: var(--material-you-menu-popup, var(--md-sys-color-surface-container-high, var(--card-background-color))) !important;
      border-radius: 28px !important;
      padding: 6px !important;
      gap: 2px !important;
      box-shadow: 0 4px 12px #0005, 0 1px 3px #0003 !important;
    }
  `,
  "ha-dropdown-item": `
    ${theme} #submenu {
      background-color: var(--material-you-menu-popup, var(--md-sys-color-surface-container-high, var(--card-background-color))) !important;
      border-radius: 28px;
      padding: 6px;
    }
    ${theme} {
      box-sizing: border-box;
      min-height: 44px;
      padding: 10px 12px !important;
      border-radius: var(--md-sys-shape-corner-full, 999px) !important;
    }
    :host([selected]:not([variant="danger"]))${theme} {
      background-color: var(--material-you-menu-selection, var(--md-sys-color-secondary-container, var(--primary-color))) !important;
      border-radius: var(--md-sys-shape-corner-full, 999px) !important;
      color: var(--material-you-menu-selection-ink, var(--md-sys-color-on-secondary-container, white)) !important;
      --md-sys-color-on-tertiary-container: var(--material-you-menu-selection-ink, var(--md-sys-color-on-secondary-container, white));
    }
    :host([selected][type="normal"]:not([variant="danger"]))${theme}::after {
      content: "";
      flex: 0 0 18px;
      height: 18px;
      margin-inline-start: auto;
      background: currentColor;
      mask: center / contain no-repeat url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath d='m9 16.2-4.2-4.2L3.4 13.4 9 19l12-12-1.4-1.4Z'/%3E%3C/svg%3E");
    }
  `,
};

function visitMounted(root, tag, apply) {
  for (const element of root.querySelectorAll("*")) {
    if (element.localName === tag) apply(element.shadowRoot);
    if (element.shadowRoot) visitMounted(element.shadowRoot, tag, apply);
  }
}

for (const [tag, css] of Object.entries(menuStyles)) {
  const sheet = new CSSStyleSheet();
  sheet.replaceSync(css);
  customElements.whenDefined(tag).then(({ prototype }) => {
    const original = prototype.createRenderRoot;
    const apply = root => {
      if (root?.adoptedStyleSheets && !root.adoptedStyleSheets.includes(sheet)) {
        root.adoptedStyleSheets.push(sheet);
      }
    };
    prototype.createRenderRoot = function (...args) {
      const root = original.apply(this, args);
      apply(root);
      return root;
    };
    visitMounted(document, tag, apply);
  });
}
