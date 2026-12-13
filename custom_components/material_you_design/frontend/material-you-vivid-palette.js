const styleId = "material-you-design-palette";
const paletteVersion = "31";
const root = document.documentElement;
const accent = "--material-you-vivid-accent";
const accentInk = "--material-you-vivid-accent-ink";
const defaultAccent = "#2563eb";
const oldPalette = "/local/material-you-kraeftiges-blau.css";

const neutralSurfaces = `
  --md-sys-color-surface-dark: var(--studio-dark-page, #000) !important;
  --md-sys-color-surface-dim-dark: var(--studio-dark-page, #000) !important;
  --md-sys-color-surface-container-lowest-dark: #040508 !important;
  --md-sys-color-surface-container-low-dark: var(--studio-dark-card, #0a0b11) !important;
  --md-sys-color-surface-container-dark: #0e0f16 !important;
  --md-sys-color-surface-container-high-dark: var(--studio-dark-overlay, #14151e) !important;
  --md-sys-color-surface-container-highest-dark: #1c1d27 !important;
  --md-sys-color-surface-bright-dark: #252631 !important;
  --md-sys-color-surface-variant-dark: #2c2d3e !important;
  --md-sys-color-on-surface-dark: #fff !important;
  --md-sys-color-on-surface-variant-dark: #fff !important;
  --md-sys-color-surface-light: #fff !important;
  --md-sys-color-surface-bright-light: #fff !important;
  --md-sys-color-surface-dim-light: #e1e4ea !important;
  --md-sys-color-surface-container-lowest-light: #fff !important;
  --md-sys-color-surface-container-low-light: #f5f6f8 !important;
  --md-sys-color-surface-container-light: #eff1f4 !important;
  --md-sys-color-surface-container-high-light: #e9ebef !important;
  --md-sys-color-surface-container-highest-light: #e0e3e9 !important;
  --md-sys-color-surface-variant-light: #e3e6ec !important;
  --md-sys-color-on-surface-light: #16191e !important;
  --md-sys-color-on-surface-variant-light: #414650 !important;
`;

const palette = `
  :root[data-studio-dark-mode]:is([data-material-you-dark-surfaces], [data-studio-native-dark]) {
    --studio-climate-track: var(--studio-dark-track);
    --studio-climate-track-opacity: 1;
    --studio-control-surface: var(--studio-dark-control, #14151e);
  }

  :root[data-studio-native-dark] {
    background-color: var(--studio-dark-page, #000) !important;
  }
  :root[data-studio-native-dark],
  :root[data-studio-native-dark] home-assistant {
    --primary-background-color: var(--studio-dark-page, #000) !important;
    --secondary-background-color: var(--studio-dark-card, #0a0b11) !important;
    --clear-background-color: var(--studio-dark-page, #000) !important;
    --lovelace-background: var(--studio-dark-page, #000) !important;
    --app-header-background-color: var(--studio-dark-page, #000) !important;
    --sidebar-background-color: var(--studio-dark-card, #0a0b11) !important;
    --card-background-color: var(--studio-dark-card, #0a0b11) !important;
    --ha-card-background: var(--studio-dark-card, #0a0b11) !important;
    --ha-color-surface-default: var(--studio-dark-page, #000) !important;
    --ha-color-surface-lower: var(--studio-dark-page, #000) !important;
    --ha-color-surface-low: var(--studio-dark-card, #0a0b11) !important;
    --ha-dialog-surface-background: var(--studio-dark-overlay, #14151e) !important;
    --mdc-theme-surface: var(--studio-dark-overlay, #14151e) !important;
    --wa-color-surface-default: var(--studio-dark-card, #0a0b11) !important;
    --wa-color-surface-raised: var(--studio-dark-overlay, #14151e) !important;
    --ha-color-form-background: var(--studio-control-surface) !important;
  }

  :root[data-material-you-dark-surfaces],
  :root[data-material-you-dark-surfaces] body {
    ${neutralSurfaces}
    --material-you-menu-surface: var(--md-sys-color-surface-container);
    --material-you-menu-popup: var(--md-sys-color-surface-container-high);
    --material-you-menu-selection: var(--md-sys-color-secondary-container);
    --material-you-menu-selection-ink: var(--md-sys-color-on-secondary-container);
  }

  :root[data-material-you-vivid],
  :root[data-material-you-vivid] body {
    --vivid-light-primary: oklch(from var(${accent}) 46% min(calc(c * 2.4), .22) h);
    --vivid-light-container: oklch(from var(${accent}) 91% min(calc(c * 1.4), .07) h);
    --vivid-dark-primary: oklch(from var(${accent}) 77% min(calc(c * 2.2), .17) h);
    --vivid-dark-container: var(${accent});
    --vivid-light-ink: oklch(from var(${accent}) 25% min(c, .08) h);
    --vivid-dark-secondary: oklch(from var(${accent}) 82% min(c, .10) h);

    --md-sys-color-primary-light: var(--vivid-light-primary) !important;
    --md-sys-color-on-primary-light: #fff !important;
    --md-sys-color-primary-container-light: var(${accent}) !important;
    --md-sys-color-on-primary-container-light: var(${accentInk}) !important;
    --md-sys-color-primary-palette-key-color-light: var(${accent}) !important;
    --md-sys-color-inverse-primary-light: var(--vivid-dark-primary) !important;
    --md-sys-color-surface-tint-light: var(--vivid-light-primary) !important;
    --md-sys-color-primary-dark: var(--vivid-dark-primary) !important;
    --md-sys-color-on-primary-dark: var(--vivid-light-ink) !important;
    --md-sys-color-primary-container-dark: var(--vivid-dark-container) !important;
    --md-sys-color-on-primary-container-dark: var(${accentInk}) !important;
    --md-sys-color-primary-palette-key-color-dark: var(${accent}) !important;
    --md-sys-color-inverse-primary-dark: var(--vivid-light-primary) !important;
    --md-sys-color-surface-tint-dark: var(--vivid-dark-primary) !important;

    --md-sys-color-secondary-light: oklch(from var(${accent}) 44% min(c, .11) h) !important;
    --md-sys-color-on-secondary-light: #fff !important;
    --md-sys-color-secondary-container-light: var(${accent}) !important;
    --md-sys-color-on-secondary-container-light: var(${accentInk}) !important;
    --md-sys-color-tertiary-container-light: color-mix(in srgb, var(${accent}) 25%, white) !important;
    --md-sys-color-on-tertiary-container-light: var(--vivid-light-ink) !important;
    --md-sys-color-secondary-dark: var(--vivid-dark-secondary) !important;
    --md-sys-color-on-secondary-dark: var(--vivid-light-ink) !important;
    --md-sys-color-secondary-container-dark: var(${accent}) !important;
    --md-sys-color-on-secondary-container-dark: var(${accentInk}) !important;
    --sidebar-selected-text-color: var(--md-sys-color-on-secondary-container) !important;
    --vivid-navbar-selected-ink: var(--md-sys-color-on-secondary-container);

    --md-sys-color-primary-fixed-light: var(--vivid-light-container) !important;
    --md-sys-color-primary-fixed-dark: var(--vivid-light-container) !important;
    --md-sys-color-primary-fixed-dim-light: var(--vivid-dark-primary) !important;
    --md-sys-color-primary-fixed-dim-dark: var(--vivid-dark-primary) !important;
    --md-sys-color-on-primary-fixed-light: var(--vivid-light-ink) !important;
    --md-sys-color-on-primary-fixed-dark: var(--vivid-light-ink) !important;
    --md-sys-color-on-primary-fixed-variant-light: var(--vivid-dark-container) !important;
    --md-sys-color-on-primary-fixed-variant-dark: var(--vivid-dark-container) !important;

  }
`;

async function installClimateTrack(tag, css) {
  const control = await customElements.whenDefined(tag);
  const style = new CSSStyleSheet();
  style.replaceSync(css);
  const applyStyle = element => {
    const shadow = element.shadowRoot;
    if (shadow && !shadow.adoptedStyleSheets.includes(style)) shadow.adoptedStyleSheets.push(style);
  };
  const updated = control.prototype.updated;
  control.prototype.updated = function (...args) {
    updated?.apply(this, args);
    applyStyle(this);
  };
  const scan = shadow => {
    for (const element of shadow.querySelectorAll("*")) {
      if (element instanceof control) applyStyle(element);
      if (element.shadowRoot) scan(element.shadowRoot);
    }
  };
  scan(document);
}

function readableInk(color) {
  const hex = color.slice(1);
  const pairs = hex.length === 3 ? [...hex].map(digit => digit + digit) : hex.match(/../g);
  const [red, green, blue] = pairs.map(pair => {
    const channel = parseInt(pair, 16) / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  const luminance = 0.2126 * red + 0.7152 * green + 0.0722 * blue;
  return luminance > 0.179 ? "#000" : "#fff";
}

function installPalette(homeAssistant) {
  // The startup module and the Lovelace resource can briefly have different versions.
  const style = document.getElementById(styleId) ?? document.createElement("style");
  style.id = styleId;
  style.dataset.version = paletteVersion;
  style.textContent = palette;
  if (!style.isConnected) document.head.append(style);

  const navbarLabels = new CSSStyleSheet();
  navbarLabels.replaceSync(`
    :not(.edit-mode) ha-tab-group-tab[active]::after,
    :not(.edit-mode) ha-tab-group-tab[active] ha-icon::after {
      color: var(--vivid-navbar-selected-ink, var(--md-sys-color-secondary)) !important;
    }
  `);
  const previewSurfaces = new CSSStyleSheet();
  previewSurfaces.replaceSync(`
    :host-context(html[data-material-you-dark-surfaces]),
    :host-context(html[data-material-you-dark-surfaces]) ha-card {
      ${neutralSurfaces}
    }
  `);
  let styleFrame;
  function refreshPanelStyles() {
    if (styleFrame !== undefined) return;
    styleFrame = requestAnimationFrame(() => {
      styleFrame = undefined;
      const main = homeAssistant.shadowRoot?.querySelector("home-assistant-main")?.shadowRoot;
      const panel = main?.querySelector("ha-panel-lovelace");
      const view = panel?.shadowRoot?.querySelector("hui-root")?.shadowRoot;
      if (view && !view.adoptedStyleSheets.includes(navbarLabels)) {
        view.adoptedStyleSheets.push(navbarLabels);
      }
      const config = main?.querySelector("material-you-panel")?.shadowRoot;
      for (const card of config?.querySelectorAll("material-you-config-card") ?? []) {
        const preview = card.shadowRoot;
        if (preview && !preview.adoptedStyleSheets.includes(previewSurfaces)) {
          preview.adoptedStyleSheets.push(previewSurfaces);
        }
      }
    });
  }
  window.addEventListener("location-changed", refreshPanelStyles);
  customElements.whenDefined("hui-root").then(refreshPanelStyles);
  customElements.whenDefined("material-you-config-card").then(refreshPanelStyles);

  function scopesFor(hass) {
    const browser = window.browser_mod?.browserID?.replaceAll("-", "_");
    const user = hass.user?.id;
    return [browser, user].filter(Boolean).map(id => `_${id}`).concat("");
  }

  function applyPalette(hass) {
    refreshPanelStyles();
    if (!style.isConnected) document.head.append(style);
    // Keep the last palette while Home Assistant reconnects or restores its frontend settings.
    const preference = hass?.selectedTheme?.theme;
    const theme = preference || hass?.themes?.theme;
    if (!theme) return;
    // Theme surfaces are independent of accent helpers and of the websocket reconnect.
    if (theme === "Material You" || hass.connected !== false) {
      root.toggleAttribute("data-material-you-dark-surfaces", theme === "Material You");
    }
    if (typeof hass.themes?.darkMode === "boolean") {
      root.toggleAttribute("data-studio-dark-mode", hass.themes.darkMode);
      root.toggleAttribute("data-studio-native-dark", theme === "default" && hass.themes.darkMode
        && root.hasAttribute("data-material-design-nativeDark"));
    }
    if (!hass.states || hass.connected === false) return;
    const scopes = scopesFor(hass);
    let color = root.dataset.materialDesignAccent;
    let css;
    for (const scope of scopes) {
      const base = hass.states[`input_text.material_you_base_color${scope}`]?.state;
      const firstColor = base?.split(",")[0]?.trim();
      if (color === undefined && /^#(?:[\da-f]{3}|[\da-f]{6})$/i.test(firstColor ?? "")) {
        color = firstColor;
      }

      const cssValue = hass.states[`input_text.material_you_css_file${scope}`]?.state?.trim();
      if (css === undefined && cssValue !== undefined && !["unknown", "unavailable"].includes(cssValue)) {
        css = cssValue;
      }
    }

    const customCss = css && css.split("?")[0] !== oldPalette;
    const useThemeAccent = root.hasAttribute("data-material-design-theme-accent");
    const next = theme === "Material You" && !customCss && !useThemeAccent ? color ?? defaultAccent : null;
    if (next && root.style.getPropertyValue(accent) !== next) {
      root.style.setProperty(accent, next);
      root.style.setProperty(accentInk, readableInk(next));
    } else if (!next && root.style.getPropertyValue(accent)) {
      root.style.removeProperty(accent);
      root.style.removeProperty(accentInk);
    }
    root.toggleAttribute("data-material-you-vivid", Boolean(next));
  }

  const resumePalette = () => applyPalette(homeAssistant.hass);
  window.addEventListener("pageshow", resumePalette);
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) resumePalette();
  });
  homeAssistant.provideHass({ set hass(hass) { applyPalette(hass); } });
  resumePalette();
}

await customElements.whenDefined("home-assistant");
const homeAssistant = document.querySelector("home-assistant");
if (typeof homeAssistant?.provideHass === "function"
    && document.getElementById(styleId)?.dataset.version !== paletteVersion) {
  installPalette(homeAssistant);
  if (root.style.getPropertyValue("--studio-dark-track")) {
    const nativeTrack = `
      ha-control-circular-slider {
        --control-circular-slider-background: var(--studio-climate-track, var(--disabled-color));
      }
    `;
    for (const tag of ["ha-state-control-climate-temperature", "better-thermostat-normal-climate-card"]) {
      void installClimateTrack(tag, nativeTrack);
    }
    void installClimateTrack("mt-circular-dial", `
      .ring {
        stroke: var(--studio-climate-track, var(--dial-color));
        opacity: var(--studio-climate-track-opacity, .18);
      }
    `);
  }
}
