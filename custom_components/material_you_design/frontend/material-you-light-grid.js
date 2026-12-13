import { translate } from "./i18n.js";

const tileStyle = new CSSStyleSheet();
tileStyle.replaceSync(`
  :host(.unavailable) state-display { color: var(--md-sys-color-error, var(--error-color)); }
  :host(.google-home) ha-card {
    --row-height: 48px;
    color: var(--md-sys-color-on-surface, var(--primary-text-color));
    position: relative;
    isolation: isolate;
    overflow: hidden;
    touch-action: pan-y;
  }
  :host(.google-home.unavailable) ha-card {
    --ha-card-background: color-mix(in srgb,
      var(--md-sys-color-surface-variant, var(--card-background-color)) 38%, transparent);
  }
  :host(.google-home.active) ha-card {
    --ha-card-background: color-mix(in srgb, var(--google-home-light-color) 15%,
      var(--md-sys-color-surface-container-low, var(--card-background-color)));
    --google-home-light-ink: color-mix(in srgb, var(--google-home-light-color) 55%,
      var(--md-sys-color-on-surface, var(--primary-text-color)));
  }
  :host(.google-home-white.active) ha-card {
    --google-home-light-ink: color-mix(in srgb, var(--google-home-light-color) 85%,
      var(--md-sys-color-on-surface, var(--primary-text-color)));
  }
  :host(.google-home) ha-tile-info {
    --ha-tile-info-primary-font-size: var(--md-sys-typescale-title-small-size, 14px);
    --ha-tile-info-primary-font-weight: var(--md-sys-typescale-title-small-weight, 500);
    --ha-tile-info-primary-line-height: var(--md-sys-typescale-title-small-line-height, 20px);
    --ha-tile-info-primary-letter-spacing: var(--md-sys-typescale-title-small-tracking, .1px);
    --ha-tile-info-primary-color: var(--google-home-light-ink, var(--md-sys-color-on-surface, var(--primary-text-color)));
    --ha-tile-info-secondary-font-size: var(--md-sys-typescale-body-small-size, 12px);
    --ha-tile-info-secondary-font-weight: var(--md-sys-typescale-body-small-weight, 400);
    --ha-tile-info-secondary-line-height: var(--md-sys-typescale-body-small-line-height, 16px);
    --ha-tile-info-secondary-letter-spacing: var(--md-sys-typescale-body-small-tracking, .4px);
    --ha-tile-info-secondary-color: var(--google-home-light-ink, var(--md-sys-color-on-surface-variant, var(--secondary-text-color)));
  }
  :host(.google-home) ha-tile-info > [slot="primary"] {
    white-space: normal;
    overflow-wrap: anywhere;
  }
  :host(.google-home) ha-tile-icon {
    --tile-icon-color: var(--google-home-light-ink, var(--md-sys-color-on-surface, var(--primary-text-color)));
    --mdc-icon-size: 24px;
    --tile-icon-opacity: 0;
    --tile-icon-hover-opacity: 0;
  }
  :host(.google-home.unavailable) ha-tile-info,
  :host(.google-home.unavailable) ha-tile-icon {
    --ha-tile-info-primary-color: var(--disabled-text-color);
    --ha-tile-info-secondary-color: var(--disabled-text-color);
    --tile-icon-color: var(--disabled-text-color);
  }
  :host(.google-home.unavailable) state-display { color: inherit; }
  :host(.google-home) hui-card-features[slot="features"] {
    position: absolute;
    inset: 0;
    z-index: -1;
    --feature-height: 100%;
    width: 100%;
    height: 100%;
    padding: 0;
    pointer-events: none;
  }
  :host(.google-home.unavailable) hui-card-features {
    visibility: hidden;
  }
  @media (prefers-reduced-motion: no-preference) {
    ha-card { transition: background-color 200ms ease, color 200ms ease; }
  }
`);

const googleHomeContentStyle = new CSSStyleSheet();
googleHomeContentStyle.replaceSync(`
  .content { padding: var(--ha-space-4, 16px); gap: var(--ha-space-3, 12px); }
  :host { --ha-ripple-hover-opacity: 0; --ha-ripple-pressed-opacity: 0; }
`);

const sliderStyle = new CSSStyleSheet();
sliderStyle.replaceSync(`
  :host {
    --control-slider-background: var(--md-sys-color-surface-container, var(--secondary-background-color));
    --control-slider-border-radius: 999px;
  }
  .slider > * { pointer-events: none; }
  #slider .slider-track-bar { border-radius: 999px; }
  #slider .slider-track-bar::after { display: none; }
  :host(:not([data-material-you-google-home])) #slider .slider-track-bar {
    /* Reveal the fill from the start of the track rather than sliding a rounded end into view. */
    --fill-remainder: min(calc(100% - 8px), calc(100% * (1 - var(--value, 0))));
    transform: none;
    border-radius: 0;
    clip-path: inset(0 var(--fill-remainder) 0 0 round 0 4px 4px 0);
  }
  :host(:not([data-material-you-google-home])) #slider:dir(rtl) .slider-track-bar {
    clip-path: inset(0 0 0 var(--fill-remainder) round 4px 0 0 4px);
  }
  :host([data-material-you-google-home]) {
    position: absolute;
    inset: 0;
  }
  :host([data-material-you-google-home]) #slider {
    border-radius: 0;
    pointer-events: none;
  }
  :host([data-material-you-google-home]) #slider .slider-track-background {
    opacity: 0;
  }
  :host([data-material-you-google-home]) #slider .slider-track-bar {
    border-radius: 0;
    background: var(--google-home-light-color, var(--control-slider-color));
    /* Keep the native light hue while leaving the card labels readable over the fill. */
    opacity: .38;
  }
  :host([data-material-you-white-fill]) #slider .slider-track-bar {
    background: color-mix(in srgb, var(--google-home-light-color) 28%,
      var(--md-sys-color-surface-container-low, var(--card-background-color)));
    opacity: 1;
  }
  :host([data-material-you-google-home][data-brightness-dragging]) #slider .slider-track-bar {
    transition: none;
    visibility: visible;
  }
  :host([data-material-you-google-home][data-brightness-dragging])
  #slider[aria-valuenow="0"] .slider-track-bar { visibility: hidden; }
  :host([data-material-you-dimmer-off]) .slider-track-bar { visibility: hidden; }
  @media (prefers-reduced-motion: no-preference) {
    #slider .slider-track-bar {
      transition: transform 180ms ease-in-out, clip-path 180ms ease-in-out,
        background-color 180ms ease-in-out, visibility 0s;
    }
    :host([data-material-you-dimmer-off]) #slider .slider-track-bar {
      transition-delay: 0s, 0s, 0s, 180ms;
    }
    .pressed #slider .slider-track-bar { transition: none; }
  }
`);

class MaterialYouLightGrid extends HTMLElement {
  static async getConfigElement() {
    const { createDashboardEditor } = await import("./material-you-dashboard-editors.js?v=12");
    return createDashboardEditor("lights");
  }

  static getStubConfig() {
    return { type: "custom:material-you-light-grid", entities: [] };
  }

  constructor() {
    super();
    this.attachShadow({ mode: "open" }).innerHTML = `
      <style>
        :host { display: block; container-type: inline-size; }
        #tiles { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }
        .wide { grid-column: 1 / -1; }
        .tile { min-width: 0; }
        .tile.styled {
          position: relative;
          --ha-card-border-radius: 24px;
          --ha-card-border-width: 0;
          --ha-card-box-shadow: none;
          --ha-card-background: var(--material-you-card-surface,
            var(--md-sys-color-surface-container-low, var(--card-background-color)));
        }
        .tile.styled::after {
          content: "";
          position: absolute;
          inset: 0;
          border-radius: var(--ha-card-border-radius);
          background: var(--md-sys-color-on-surface, white);
          opacity: 0;
          pointer-events: none;
        }
        .tile.preparing-dimmer { visibility: hidden; }
        .tile.google-home {
          --ha-card-box-shadow: var(--md-sys-elevation-level0, none);
        }
        .tile.google-home:not(.unavailable, :active, .dragging):focus-visible::after { opacity: .12; }
        .tile.google-home:not(.unavailable, :active, .dragging):focus-visible {
          outline: 2px solid var(--md-sys-color-secondary, var(--primary-color));
          outline-offset: 2px;
          border-radius: var(--ha-card-border-radius);
        }
        @media (hover: hover) {
          .tile.google-home:not(.unavailable):hover {
            --ha-card-box-shadow: var(--md-sys-elevation-level1, none);
          }
          .tile.google-home:not(.unavailable):hover::after { opacity: .08; }
        }
        .tile.google-home:not(.unavailable):active::after { opacity: .12; }
        .tile.google-home.dragging {
          --ha-card-box-shadow: var(--md-sys-elevation-level3, none);
        }
        .tile.google-home.dragging::after { opacity: .16; }
        p { margin: 0; padding: 12px; color: var(--secondary-text-color); }
        @container (max-width: 279px) {
          #tiles { grid-template-columns: minmax(0, 1fr); }
        }
      </style>
      <div id="tiles"></div>
      <p hidden></p>`;
    this.container = this.shadowRoot.querySelector("#tiles");
    this.message = this.shadowRoot.querySelector("p");
    this.tiles = new Map();
    this.helpers = window.loadCardHelpers();
    this.helpers.then(helpers => {
      this.createCard = config => helpers.createCardElement(config);
      this.renderTiles();
    }).catch(() => this.showMessage(translate(this._hass, "Lichtkacheln konnten nicht geladen werden.")));
  }

  setConfig(config) {
    if (!Array.isArray(config.entities) && !config.list_entity) {
      throw new Error(translate(this._hass, "entities oder list_entity ist erforderlich."));
    }
    this.config = config;
    this.tiles.clear();
    this.container.replaceChildren();
    this.renderTiles();
  }

  set hass(hass) {
    this._hass = hass;
    this.renderTiles();
  }

  renderTiles() {
    const hass = this._hass;
    const config = this.config;
    if (!hass || !config || !this.createCard) return;
    const styled = document.documentElement.hasAttribute("data-material-design-lights");
    const googleHome = styled && config.design === "google-home";
    const warmWhite = googleHome && config.brightness_fill === "white";

    const list = hass.states[config.list_entity];
    const listed = list?.attributes.geraete;
    const entities = config.entities?.filter(item => item.entity) || Object.entries(listed || {}).map(([entity, name]) => ({
      entity,
      name: config.names?.[entity] || name,
      icon: config.icons?.[entity] || (entity.startsWith("switch.") ? "mdi:power-socket-de" : "mdi:string-lights"),
    }));

    this.showMessage(entities.length ? "" : translate(hass, config.list_entity && !listed
      ? "Geräteliste derzeit nicht verfügbar." : "Keine Geräte eingetragen."));
    const next = new Map();
    for (const [index, item] of entities.entries()) {
      const state = hass.states[item.entity];
      const active = state?.state === "on";
      const dimmable = (state?.attributes.supported_color_modes || [])
        .some(mode => !["onoff", "unknown"].includes(mode));
      const showBrightness = styled && active && dimmable;
      const layout = JSON.stringify([item.name, item.icon, dimmable, styled]);
      let tile = this.tiles.get(item.entity);
      if (tile?.layout !== layout) {
        const tileConfig = {
          type: "tile",
          entity: item.entity,
          name: item.name,
          icon: item.icon,
          tap_action: { action: "toggle" },
          hold_action: { action: "more-info" },
          icon_tap_action: { action: "toggle" },
          icon_hold_action: { action: "more-info" },
          ...(styled && { state_content: showBrightness ? ["state", "brightness"] : "state" }),
          ...(dimmable && { features: [{ type: "light-brightness" }] }),
        };
        const element = this.createCard(tileConfig);
        element.classList.add("tile");
        element.classList.toggle("styled", styled);
        if (styled) element.addEventListener("action", event => {
          const control = event.composedPath().find(node =>
            ["ha-tile-container", "ha-tile-icon", "hui-card-features"].includes(node.localName)
          )?.localName;
          if (googleHome || event.detail.action !== "tap" || !["ha-tile-container", "ha-tile-icon"].includes(control)
              || element.classList.contains("unavailable")
              || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
          element.animate(
            [{ opacity: 0.24 }, { opacity: 0 }],
            { pseudoElement: "::after", duration: 280, easing: "ease-out" }
          );
        }, { capture: true });
        if (dimmable && googleHome) this.bindBrightnessDrag(element);
        if (styled && dimmable && !active) element.classList.add("preparing-dimmer");
        tile?.element.remove();
        tile = { element, layout, config: tileConfig, showBrightness };
      } else if (tile.showBrightness !== showBrightness) {
        tile.showBrightness = showBrightness;
        tile.config = { ...tile.config, state_content: showBrightness ? ["state", "brightness"] : "state" };
        tile.element.setConfig(tile.config);
        this.styleTile(tile.element, dimmable);
      }
      const { element } = tile;
      element.classList.toggle("google-home-white", warmWhite);
      if (googleHome) {
        const rgb = state?.attributes.rgb_color;
        const color = !warmWhite && rgb?.length === 3 ? `rgb(${rgb.join(", ")})` : "#ffe082";
        element.style.setProperty("--google-home-light-color", color);
      }
      if (element.classList.toggle("google-home", googleHome) !== tile.googleHome) {
        tile.googleHome = googleHome;
        if (styled) this.styleTile(element, dimmable);
      }
      element.classList.toggle("active", active);
      element.classList.toggle("unavailable", !state || ["unavailable", "unknown"].includes(state.state));
      element.classList.toggle("wide", index === entities.length - 1 && entities.length % 2 === 1);
      element.hass = hass;
      next.set(item.entity, tile);
    }
    for (const [id, tile] of this.tiles) {
      if (!next.has(id)) tile.element.remove();
    }
    [...next.values()].forEach(({ element }, index) => {
      if (this.container.children[index] !== element) {
        this.container.insertBefore(element, this.container.children[index] || null);
      }
    });
    this.tiles = next;
  }

  brightnessControl(tile) {
    return tile.shadowRoot?.querySelector("hui-card-features")?.shadowRoot
      ?.querySelector("hui-card-feature")?.shadowRoot
      ?.querySelector("hui-light-brightness-card-feature")?.shadowRoot
      ?.querySelector("ha-control-slider");
  }

  bindBrightnessDrag(tile) {
    let press;
    let ignoreTapUntil = 0;
    tile.addEventListener("pointerdown", event => {
      if (!tile.classList.contains("google-home") || tile.classList.contains("unavailable")
          || !event.isPrimary || event.button !== 0) return;
      const slider = this.brightnessControl(tile);
      if (slider?.disabled || !slider) return;
      press = { id: event.pointerId, x: event.clientX, y: event.clientY, slider, initial: slider.value };
      ignoreTapUntil = 0;
    }, true);
    const changeAt = event => {
      const bounds = tile.getBoundingClientRect();
      const ratio = Math.min(1, Math.max(0, (event.clientX - bounds.left) / bounds.width));
      const direction = getComputedStyle(tile).direction === "rtl" ? 1 - ratio : ratio;
      press.slider.value = Math.round(direction * 100);
    };
    tile.addEventListener("pointermove", event => {
      if (press?.id !== event.pointerId) return;
      if (!press.dragging) {
        const dx = Math.abs(event.clientX - press.x);
        const dy = Math.abs(event.clientY - press.y);
        if (dy > 8 && dy > dx) {
          press = undefined;
          return;
        }
        if (dx < 9 || dx <= dy) return;
        press.dragging = true;
        tile.classList.add("dragging");
        press.slider.setAttribute("data-brightness-dragging", "");
        if (event.isTrusted) tile.setPointerCapture(event.pointerId);
      }
      changeAt(event);
    }, true);
    const finish = event => {
      if (press?.id !== event.pointerId) return;
      const { dragging, slider, initial } = press;
      if (dragging) {
        if (event.type === "pointerup") {
          changeAt(event);
          slider.dispatchEvent(new CustomEvent("value-changed", {
            detail: { value: slider.value }, bubbles: true, composed: true,
          }));
        } else {
          slider.value = initial;
        }
        slider.removeAttribute("data-brightness-dragging");
        tile.classList.remove("dragging");
        ignoreTapUntil = performance.now() + 350;
      }
      press = undefined;
    };
    tile.addEventListener("pointerup", finish, true);
    tile.addEventListener("pointercancel", finish, true);
    tile.addEventListener("lostpointercapture", finish, true);
    tile.addEventListener("action", event => {
      if (!press?.dragging && performance.now() >= ignoreTapUntil) return;
      event.stopImmediatePropagation();
    }, true);
  }

  styleTile(tile, dimmable) {
    const deadline = performance.now() + 1000;
    const applyStyle = () => {
      if (!tile.parentNode) return;
      const root = tile.shadowRoot;
      if (root && !root.adoptedStyleSheets.includes(tileStyle)) root.adoptedStyleSheets.push(tileStyle);
      const googleHome = tile.classList.contains("google-home");
      const contentRoot = root?.querySelector("ha-tile-container")?.shadowRoot;
      if (googleHome && contentRoot && !contentRoot.adoptedStyleSheets.includes(googleHomeContentStyle)) {
        contentRoot.adoptedStyleSheets.push(googleHomeContentStyle);
      }
      const slider = this.brightnessControl(tile);
      const sliderRoot = slider?.shadowRoot;
      if (sliderRoot) {
        slider.showHandle = false;
        if (googleHome) slider.min = 0;
        slider.toggleAttribute("data-material-you-google-home", googleHome);
        slider.toggleAttribute("data-material-you-white-fill", tile.classList.contains("google-home-white"));
        slider.toggleAttribute("data-material-you-dimmer-off", !tile.classList.contains("active"));
        if (!sliderRoot.adoptedStyleSheets.includes(sliderStyle)) sliderRoot.adoptedStyleSheets.push(sliderStyle);
      }
      if ((!googleHome || contentRoot) && (sliderRoot || !dimmable) || performance.now() >= deadline) {
        tile.classList.remove("preparing-dimmer");
      } else {
        requestAnimationFrame(applyStyle);
      }
    };
    requestAnimationFrame(applyStyle);
  }

  showMessage(text) {
    this.message.textContent = text;
    this.message.hidden = !text;
  }

  getCardSize() {
    return Math.max(1, Math.ceil(this.tiles.size / 2) * 2);
  }

  getGridOptions() {
    return { columns: 12, rows: "auto" };
  }
}

if (!customElements.get("material-you-light-grid")) {
  const holdStyle = new CSSStyleSheet();
  holdStyle.replaceSync(`
    body[data-material-you-light-tile-press] > action-handler { visibility: hidden; }
  `);
  document.adoptedStyleSheets.push(holdStyle);
  // HA uses a shared hold indicator outside the dashboard's shadow roots.
  document.addEventListener("pointerdown", event => {
    if (!event.isPrimary) return;
    document.body.toggleAttribute("data-material-you-light-tile-press",
      event.composedPath().some(node =>
          node.localName === "hui-tile-card" && node.classList.contains("styled") &&
          node.classList.contains("google-home")));
  }, true);
  customElements.define("material-you-light-grid", MaterialYouLightGrid);
  (window.customCards ??= []).push({
    type: "material-you-light-grid", name: `Material Studio · ${translate(null, "Lichtkacheln")}`,
    description: translate(null, "Lampen und Schalter als Kacheln."), preview: true,
  });
}
