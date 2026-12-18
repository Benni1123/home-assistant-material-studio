import { translate } from "./i18n.js?v=7";
import { materialButtonStyles } from "./material-you-buttons.js";
import { lightColorCapabilities, supportsMagicHomeWhiteChannel } from "./light-color-capabilities.js?v=2";

const tileStyle = new CSSStyleSheet();
tileStyle.replaceSync(`
  :host(.has-light-controls) ha-card { height: auto; }
  :host(.has-header-light-action) ha-tile-info { padding-inline-end: 48px; }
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
  :host(:is(.dragging, .classic-dimming)) ha-tile-info > [slot="secondary"]:not(.brightness-preview) { display: none; }
  :host(.classic-dimming:not(.active)) ha-tile-icon {
    --tile-icon-color: var(--studio-brightness-preview-color);
  }
  :host(.classic-dimming:not(.active)) ha-tile-icon > ha-state-icon,
  :host(.classic-dimming:not(.active)) ha-tile-icon > ha-icon {
    color: var(--studio-brightness-preview-color);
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
  :host([data-material-you-dimmer-off]:not([data-material-you-google-home]))
  .pressed #slider .slider-track-bar {
    visibility: visible;
    background: var(--studio-brightness-preview-color);
    transition: none;
  }
  :host([data-material-you-dimmer-off]:not([data-material-you-google-home]))
  .pressed #slider .slider-track-background { background: var(--studio-brightness-preview-color); }
  :host(:not([data-material-you-google-home])) .tooltip { display: none; }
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
    const { createDashboardEditor } = await import("./material-you-dashboard-editors.js?v=24");
    return createDashboardEditor("lights");
  }

  static getStubConfig() {
    return { type: "custom:material-you-light-grid", entities: [{}] };
  }

  constructor() {
    super();
    this.attachShadow({ mode: "open" }).innerHTML = `
      <style>
        :host { display: block; container-type: inline-size; }
        #tiles { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }
        .wide { grid-column: 1 / -1; }
        .light-with-controls {
          position: relative;
          min-width: 0;
          border-radius: var(--ha-card-border-radius, 24px);
          background: var(--ha-card-background, var(--card-background-color));
          border: var(--ha-card-border-width, 0) solid var(--ha-card-border-color, transparent);
        }
        .light-with-controls.styled {
          --ha-card-border-radius: 24px;
          --ha-card-border-width: 0;
          --ha-card-background: var(--material-you-card-surface,
            var(--md-sys-color-surface-container-low, var(--card-background-color)));
        }
        .light-with-controls > .tile.has-light-controls {
          display: block;
          --ha-card-background: transparent;
          --ha-card-border-width: 0;
          --ha-card-box-shadow: none;
        }
        .light-controls {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          justify-content: space-between;
          gap: 4px 10px;
          padding: 0 12px 10px;
        }
        .light-swatches, .light-actions {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 4px;
        }
        .light-actions { margin-inline-start: auto; }
        .light-controls.header-action {
          position: absolute;
          inset-block-start: 6px;
          inset-inline-end: 8px;
          padding: 0;
        }
        .light-with-controls:has(> .google-home) > .light-controls.header-action {
          inset-block: 0;
          margin-block: auto;
          block-size: max-content;
        }
        ${materialButtonStyles}
        .light-controls .studio-button {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          min-width: 44px;
          min-height: 44px;
          gap: 6px;
          border-radius: 999px;
        }
        .light-controls .swatch { padding: 0; border: 0; background: transparent; color: inherit; }
        .light-controls .icon-action { padding: 0; }
        .light-actions ha-icon {
          --mdc-icon-size: 22px;
          display: flex;
          align-items: center;
          justify-content: center;
          inline-size: 22px;
          block-size: 22px;
          flex: none;
          line-height: 0;
        }
        .light-actions .white-channel-icon { --mdc-icon-size: 18px; }
        .swatch i {
          width: 32px;
          height: 32px;
          border: 1px solid color-mix(in srgb, currentColor 20%, transparent);
          border-radius: 50%;
          background: var(--swatch-color);
        }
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
        #tiles[data-layout="vertical"] { grid-template-columns: minmax(0, 1fr); }
        #tiles[data-layout="horizontal"] { grid-template-columns: repeat(2, minmax(0, 1fr)); }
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
    this.container.dataset.layout = config.light_layout ?? "auto";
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
      const modes = state?.attributes.supported_color_modes ?? [];
      const dimmable = modes.some(mode => !["onoff", "unknown"].includes(mode));
      const { color, temperature } = lightColorCapabilities(state);
      const whiteChannel = item.warm_white_button?.startsWith("input_button.")
        && supportsMagicHomeWhiteChannel(hass, item.entity);
      const showBrightness = styled && active && dimmable;
      const layout = JSON.stringify([item, dimmable, styled, color, temperature, whiteChannel]);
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
        else if (dimmable && styled) this.bindClassicBrightnessPreview(element);
        if (styled && dimmable && !active) element.classList.add("preparing-dimmer");
        tile?.root.remove();
        const controls = this.createLightControls(item, element, color, temperature, whiteChannel);
        const root = controls ? document.createElement("div") : element;
        if (controls) {
          root.classList.add("light-with-controls");
          root.classList.toggle("styled", styled);
          element.classList.add("has-light-controls");
          element.classList.toggle("has-header-light-action", controls.classList.contains("header-action"));
          root.append(element, controls);
        }
        tile = { element, root, controls, layout, config: tileConfig, showBrightness };
      } else if (tile.showBrightness !== showBrightness) {
        tile.showBrightness = showBrightness;
        tile.config = { ...tile.config, state_content: showBrightness ? ["state", "brightness"] : "state" };
        tile.element.setConfig(tile.config);
        this.styleTile(tile.element, dimmable);
      }
      const { element } = tile;
      element.classList.toggle("google-home-white", warmWhite);
      if (styled && dimmable && !googleHome) {
        const rgb = state?.attributes.rgb_color;
        element.style.setProperty("--studio-brightness-preview-color",
          (color || temperature) && rgb?.length === 3 ? `rgb(${rgb.join(", ")})`
            : "var(--state-light-on-color, var(--state-light-active-color, var(--state-active-color)))");
      }
      if (googleHome) {
        const rgb = state?.attributes.rgb_color;
        const color = !warmWhite && rgb?.length === 3 ? `rgb(${rgb.join(", ")})` : "#ffe082";
        element.style.setProperty("--google-home-light-color", color);
      }
      if (element.classList.toggle("google-home", googleHome) !== tile.googleHome) {
        tile.googleHome = googleHome;
        if (styled || tile.controls) this.styleTile(element, dimmable, styled);
      }
      element.classList.toggle("active", active);
      element.classList.toggle("unavailable", !state || ["unavailable", "unknown"].includes(state.state));
      tile.root.classList.toggle("wide", index === entities.length - 1 && entities.length % 2 === 1);
      if (tile.controls) {
        for (const button of tile.controls.querySelectorAll("button[data-target]")) {
          const target = hass.states[button.dataset.target];
          button.disabled = !target || target.state === "unavailable"
            || (target.state === "unknown" && !button.dataset.target.startsWith("input_button."));
        }
      }
      element.hass = hass;
      next.set(item.entity, tile);
    }
    for (const [id, tile] of this.tiles) {
      if (!next.has(id)) tile.root.remove();
    }
    [...next.values()].forEach(({ root }, index) => {
      if (this.container.children[index] !== root) {
        this.container.insertBefore(root, this.container.children[index] || null);
      }
    });
    this.tiles = next;
  }

  createLightControls(item, tile, color, temperature, whiteChannel) {
    const controls = document.createElement("div");
    controls.className = "light-controls";
    const swatches = document.createElement("div");
    swatches.className = "light-swatches";
    const actions = document.createElement("div");
    actions.className = "light-actions";
    const add = (group, label, action, target) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "studio-button";
      button.setAttribute("aria-label", label);
      button.title = label;
      if (target) button.dataset.target = target;
      button.addEventListener("click", action);
      group.append(button);
      return button;
    };
    for (const preset of color && Array.isArray(item.color_presets) ? item.color_presets : []) {
      const rgb = preset.rgb_color;
      if (!Array.isArray(rgb) || rgb.length !== 3 || !rgb.every(value =>
        Number.isInteger(value) && value >= 0 && value <= 255)) continue;
      const button = add(swatches, preset.name || `RGB ${rgb.join(", ")}`, () => {
        const data = { rgb_color: rgb };
        if (typeof preset.brightness === "number") data.brightness = preset.brightness;
        if (typeof preset.transition === "number") data.transition = preset.transition;
        return this._hass.callService("light", "turn_on", data, { entity_id: item.entity });
      }, item.entity);
      button.classList.add("swatch");
      button.style.setProperty("--swatch-color", `rgb(${rgb.join(", ")})`);
      button.append(document.createElement("i"));
    }
    if (whiteChannel) {
      const label = translate(this._hass, "Weißkanal");
      const button = add(actions, label, () => this._hass.callService("input_button", "press", {}, {
        entity_id: item.warm_white_button,
      }), item.warm_white_button);
      button.dataset.variant = "surface";
      const icon = document.createElement("ha-icon");
      icon.className = "white-channel-icon";
      icon.setAttribute("icon", "mdi:lightbulb-on-outline");
      icon.setAttribute("aria-hidden", "true");
      button.append(icon, document.createTextNode(label));
    }
    if (item.color_controls && (color || temperature)) {
      const label = translate(this._hass, color && temperature
        ? "Farbe und Farbtemperatur" : color ? "Farbe" : "Farbtemperatur");
      const button = add(actions, label, () => tile.dispatchEvent(new CustomEvent("hass-more-info", {
        detail: { entityId: item.entity }, bubbles: true, composed: true,
      })));
      button.classList.add("icon-action");
      button.dataset.variant = "surface";
      const icon = document.createElement("ha-icon");
      icon.setAttribute("icon", color ? "mdi:palette" : "mdi:thermometer");
      button.append(icon);
      if (!swatches.childElementCount && actions.childElementCount === 1) {
        controls.classList.add("header-action");
      }
    }
    for (const group of [swatches, actions]) {
      if (group.childElementCount) controls.append(group);
    }
    return controls.childElementCount ? controls : null;
  }

  brightnessControl(tile) {
    return tile.shadowRoot?.querySelector("hui-card-features")?.shadowRoot
      ?.querySelector("hui-card-feature")?.shadowRoot
      ?.querySelector("hui-light-brightness-card-feature")?.shadowRoot
      ?.querySelector("ha-control-slider");
  }

  bindClassicBrightnessPreview(tile) {
    let preview;
    tile.addEventListener("slider-moved", event => {
      const { value } = event.detail;
      if (value === undefined) {
        preview?.remove();
        preview = undefined;
        tile.classList.remove("classic-dimming");
        return;
      }
      if (!preview?.isConnected) {
        const info = tile.shadowRoot?.querySelector("ha-tile-info");
        if (!info) return;
        preview = document.createElement("span");
        preview.slot = "secondary";
        preview.className = "brightness-preview";
        info.append(preview);
        tile.classList.add("classic-dimming");
      }
      const state = tile.classList.contains("active") ? "on" : "off";
      const status = this._hass.localize(`component.light.entity_component._.state.${state}`);
      preview.textContent = `${status} · ${value} %`;
    });
  }

  bindBrightnessDrag(tile) {
    let press;
    let ignoreTapUntil = 0;
    tile.addEventListener("pointerdown", event => {
      if (!tile.classList.contains("google-home") || tile.classList.contains("unavailable")
          || !event.isPrimary || event.button !== 0) return;
      const slider = this.brightnessControl(tile);
      if (slider?.disabled || !slider) return;
      press = {
        id: event.pointerId, x: event.clientX, y: event.clientY, slider, initial: slider.value,
        startValue: tile.classList.contains("active") ? Number(slider.value) || 0 : 0,
        relative: this.config.brightness_drag === "relative",
        rtl: getComputedStyle(tile).direction === "rtl",
        bounds: tile.getBoundingClientRect(),
      };
      ignoreTapUntil = 0;
    }, true);
    const changeAt = event => {
      const { bounds, relative, rtl, x, startValue, slider, preview } = press;
      if (!bounds.width) return;
      const ratio = (event.clientX - (relative ? x : bounds.left)) / bounds.width;
      const value = relative ? startValue + (rtl ? -ratio : ratio) * 100 : (rtl ? 1 - ratio : ratio) * 100;
      slider.value = Math.max(0, Math.min(100, Math.round(value)));
      if (preview) preview.textContent = `${slider.value} %`;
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
        const info = tile.shadowRoot?.querySelector("ha-tile-info");
        if (info) {
          press.preview = document.createElement("span");
          press.preview.slot = "secondary";
          press.preview.className = "brightness-preview";
          info.append(press.preview);
        }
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
        press.preview?.remove();
        tile.classList.remove("dragging");
        ignoreTapUntil = performance.now() + 350;
      }
      press = undefined;
    };
    tile.addEventListener("pointerup", finish, true);
    tile.addEventListener("pointercancel", finish, true);
    tile.addEventListener("lostpointercapture", event => {
      // Touch starts with implicit capture on the inner element. Transferring
      // capture to the tile releases that element without ending the drag.
      if (event.composedPath()[0] === tile) finish(event);
    }, true);
    tile.addEventListener("action", event => {
      if (!press?.dragging && performance.now() >= ignoreTapUntil) return;
      event.stopImmediatePropagation();
    }, true);
  }

  styleTile(tile, dimmable, styled = true) {
    const deadline = performance.now() + 1000;
    const applyStyle = () => {
      if (!tile.parentNode) return;
      const root = tile.shadowRoot;
      if (root && !root.adoptedStyleSheets.includes(tileStyle)) root.adoptedStyleSheets.push(tileStyle);
      if (!styled && root) return;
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
    const height = this.getBoundingClientRect().height;
    return height > 0 ? Math.ceil(height / 50) : Math.max(1, Math.ceil(this.tiles.size / 2) * 2);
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
