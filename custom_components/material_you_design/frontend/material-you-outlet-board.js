function colorInk(hex) {
  const [red, green, blue] = hex.slice(1).match(/../g).map(pair => {
    const channel = parseInt(pair, 16) / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return red * 0.2126 + green * 0.7152 + blue * 0.0722 > 0.179 ? "#000" : "#fff";
}

import { withOriginalCard } from "./card-appearance.js?v=2";
import { language, translate } from "./i18n.js?v=15";
import { materialButtonStyles } from "./material-you-buttons.js";

const outletGroups = config => config.groups ?? [{ show_title: false, outlets: config.outlets }];
const defaultTitle = config => config.groups ? "Steckdosen" : "Schalter";
const size = (value, fallback) => ({ small: "16px", medium: fallback, large: "26px" })[value] ?? fallback;

class MaterialYouOutletBoard extends HTMLElement {
  static async getConfigElement() {
    const { createDashboardEditor } = await import("./material-you-dashboard-editors.js?v=23");
    return createDashboardEditor("outlets");
  }

  static getStubConfig() {
    return { type: "custom:material-you-outlet-board", show_overview: false, show_title: false, outlets: [{}] };
  }

  constructor() {
    super();
    this.attachShadow({ mode: "open" }).innerHTML = `
      <style>
        :host {
          display: block;
          container-type: inline-size;
          --outlet-surface: var(--material-you-card-surface, var(--md-sys-color-surface-container-low, var(--card-background-color)));
          --outlet-ink: var(--md-sys-color-on-surface, var(--primary-text-color));
          --outlet-muted: var(--md-sys-color-on-surface-variant, var(--secondary-text-color));
          --outlet-accent: var(--md-sys-color-primary, var(--primary-color));
        }
        main {
          max-inline-size: 1040px;
          margin-inline: auto;
          color: var(--outlet-ink);
        }
        .hero {
          --hero-surface: var(--md-sys-color-surface-container-high, var(--outlet-surface));
          background: var(--hero-surface);
          background-color: var(--hero-surface);
          background-image: var(--studio-background-gradient,
            linear-gradient(145deg, color-mix(in srgb, var(--outlet-accent) 18%, var(--hero-surface)), var(--hero-surface) 76%));
          color: var(--outlet-ink);
          display: grid;
          gap: 8px;
          border-radius: 24px;
          padding: 12px;
        }
        .hero-title, .section-title, .caption { display: flex; align-items: center; gap: 8px; }
        .hero-title ha-icon { --mdc-icon-size: 19px; color: var(--outlet-accent); }
        [hidden] { display: none !important; }
        h1, h2, p { margin: 0; }
        h1 { font-size: var(--outlet-title-size, 21px); line-height: 1.25; font-weight: 600; overflow-wrap: anywhere; min-width: 0; }
        .totals, .metrics { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }
        .totals:has(> :only-child), .metrics:has(> :only-child) { grid-template-columns: minmax(0, 1fr); }
        button { font: inherit; color: inherit; cursor: pointer; border: 0; }
        button:has(> ha-ripple) { position: relative; }
        button:disabled > ha-ripple { display: none; }
        button:focus-visible { outline: 2px solid currentColor; outline-offset: -3px; }
        .total {
          text-align: start;
          background: color-mix(in srgb, currentColor 11%, transparent);
          border-radius: 14px;
          padding: 6px 10px;
          min-width: 0;
        }
        .total:hover, .metric:hover { background: color-mix(in srgb, currentColor 16%, transparent); }
        .total .value { font-size: 19px; line-height: 1.25; }
        .value { display: block; font-weight: 600; font-variant-numeric: tabular-nums; }
        .caption, .metric-label, .state { font-size: 12px; line-height: 1.4; }
        .caption ha-icon, .section-title ha-icon { --mdc-icon-size: 18px; }
        section { margin-block-start: 24px; }
        .hero[hidden] ~ .groups > section:first-child:has(.section-title[hidden]) { margin-block-start: 0; }
        .section-title { margin: 0 4px 10px; }
        .section-title ha-icon { color: var(--outlet-accent); }
        .hero:has(.hero-title[hidden], .totals[hidden]) { grid-template-columns: minmax(0, 1fr); }
        .section-title h2 { font-size: var(--outlet-title-size, 18px); overflow-wrap: anywhere; min-width: 0; }
        h2 { font-size: 18px; line-height: 1.4; font-weight: 600; }
        .grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 10px; }
        .branch {
          box-sizing: border-box;
          max-inline-size: 720px;
          padding: 8px;
          border-radius: 30px;
          background: var(--md-sys-color-surface-container-low, var(--outlet-surface));
        }
        .branch .outlet-parent { gap: 8px; }
        .outlet.outlet-parent[data-state="on"] {
          background: var(--md-sys-color-tertiary-container, var(--outlet-surface));
          color: var(--outlet-ink);
        }
        .children {
          margin: 10px 0 0 13px;
          padding-inline-start: 10px;
          border-inline-start: 2px solid var(--md-sys-color-outline-variant, var(--divider-color));
        }
        .children-label { margin: 0 0 6px 2px; color: var(--outlet-muted); font-size: 12px; }
        .children > .grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
        .outlet {
          display: grid;
          align-content: space-between;
          gap: 12px;
          min-width: 0;
          padding: 10px;
          border-radius: 24px;
          background: var(--outlet-surface);
        }
        .grid > .outlet:only-child { grid-column: 1 / -1; }
        .outlet:not(:has(.metrics)) { align-content: center; padding: 8px 10px; }
        .outlet[data-state="on"] {
          background: var(--md-sys-color-secondary-container, var(--outlet-surface));
          color: var(--md-sys-color-on-secondary-container, var(--outlet-ink));
        }
        .outlet[data-state="on"][data-custom-on] {
          background: var(--custom-on);
          color: var(--custom-on-ink);
        }
        .outlet[data-state="off"][data-custom-off] {
          background: var(--custom-off);
          color: var(--custom-off-ink);
        }
        .outlet[data-state="off"][data-custom-off] .state { color: inherit; }
        .outlet[data-state="on"][data-custom-on] .power,
        .outlet[data-state="off"][data-custom-off] .power {
          background: color-mix(in srgb, currentColor 16%, transparent);
          color: inherit;
        }
        .outlet[data-state="on"][data-custom-on] .metric,
        .outlet[data-state="off"][data-custom-off] .metric {
          background: transparent;
          box-shadow: inset 0 0 0 1px color-mix(in srgb, currentColor 24%, transparent);
        }
        .outlet-header { display: flex; align-items: center; justify-content: space-between; gap: 4px; }
        .details {
          display: flex;
          align-items: center;
          text-align: start;
          padding: 4px;
          gap: 8px;
          min-width: 0;
          min-height: 44px;
          background: transparent;
          border-radius: 14px;
        }
        .details ha-icon { flex: none; --mdc-icon-size: 20px; }
        .name { display: block; font-weight: 600; line-height: 1.2; overflow-wrap: anywhere; }
        .state { color: var(--outlet-muted); }
        [data-state="on"] .state { color: inherit; }
        .power {
          border-radius: 50%;
          min-width: 44px;
          height: 44px;
          display: grid;
          place-items: center;
          background: var(--studio-control-surface, var(--md-sys-color-surface-container-high, var(--secondary-background-color)));
          color: var(--outlet-ink);
        }
        .power ha-icon { --mdc-icon-size: 22px; }
        .power[aria-pressed="true"] { background: var(--outlet-accent); color: var(--md-sys-color-on-primary, var(--text-primary-color)); }
        .power:disabled { opacity: .46; cursor: default; }
        .power:hover:enabled { filter: brightness(1.12); }
        .metrics { gap: 4px; }
        .metric {
          min-width: 0;
          padding: 5px 7px;
          text-align: start;
          border-radius: 12px;
          background: color-mix(in srgb, currentColor 8%, transparent);
        }
        .metric-label { display: block; }
        .metric .value { font-size: 13px; line-height: 1.35; }
        .notice { margin-block-start: 12px; color: var(--md-sys-color-error, var(--error-color)); }
        dialog {
          box-sizing: border-box;
          max-inline-size: min(400px, calc(100vw - 32px));
          border: 0;
          border-radius: 28px;
          padding: 24px;
          background: var(--md-sys-color-surface-container-high, var(--outlet-surface));
          color: var(--outlet-ink);
        }
        dialog::backdrop { background: rgb(0 0 0 / 55%); }
        @media (prefers-reduced-motion: no-preference) {
          dialog[open] { animation: confirm-enter 220ms cubic-bezier(.2, 0, 0, 1) both; }
          dialog[open]::backdrop { animation: scrim-enter 220ms ease-out both; }
          dialog[open].confirm-closing { animation: confirm-exit 160ms ease-in both; }
          dialog[open].confirm-closing::backdrop { animation: scrim-exit 160ms ease-in both; }
        }
        @keyframes confirm-enter { from { opacity: 0; transform: translateY(10px) scale(.96); } }
        @keyframes confirm-exit { to { opacity: 0; transform: translateY(6px) scale(.98); } }
        @keyframes scrim-enter { from { opacity: 0; } }
        @keyframes scrim-exit { to { opacity: 0; } }
        .dialog-actions {
          display: flex;
          justify-content: flex-end;
          flex-wrap: wrap;
          gap: 8px;
          margin-block-start: 20px;
        }
        ${materialButtonStyles}
        @media (prefers-reduced-motion: no-preference) {
          .outlet, .power, .total, .metric {
            transition: background-color 200ms ease, color 200ms ease;
          }
        }
        @media (prefers-reduced-motion: reduce) {
          button > ha-ripple { display: none; }
        }
        @container (min-width: 480px) {
          .branch .outlet-parent { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); align-items: center; gap: 12px; }
        }
        @container (min-width: 560px) {
          .hero:has(.hero-title:not([hidden])):has(.totals:not([hidden])) {
            grid-template-columns: 1fr minmax(0, 1.8fr);
            align-items: center;
            gap: 16px;
            padding-inline: 16px;
          }
        }
        @container (max-width: 840px) { .grid { grid-template-columns: repeat(3, minmax(0, 1fr)); } }
        @container (max-width: 615px) { .grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
        @container (max-width: 410px) {
          .grid { gap: 8px; }
          .outlet { gap: 8px; padding: 8px; }
          .details { padding-inline: 3px; }
          .details ha-icon { display: none; }
          .grid > .outlet:only-child .details ha-icon { display: block; }
          .children { margin-inline-start: 5px; padding-inline-start: 6px; }
        }
        @container (max-width: 290px) { .grid, .children > .grid { grid-template-columns: minmax(0, 1fr); } }
        main[data-layout="vertical"] .grid { grid-template-columns: minmax(0, 1fr); }
        main[data-layout="horizontal"] .grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
      </style>
      <main>
        <header class="hero">
          <h1 class="hero-title"><ha-icon aria-hidden="true"></ha-icon><span></span></h1>
          <div class="totals"></div>
        </header>
        <p class="notice" role="status" hidden></p>
        <div class="groups"></div>
      </main>
      <dialog aria-labelledby="outlet-confirm-title">
        <form method="dialog">
          <h2 id="outlet-confirm-title"></h2>
          <div class="dialog-actions">
            <button type="submit" class="studio-button" data-variant="outlined" value="cancel" autofocus></button>
            <button type="submit" class="studio-button" data-variant="filled" value="confirm"></button>
          </div>
        </form>
      </dialog>`;
    this.metrics = [];
    this.outlets = [];
  }

  setConfig(config) {
    const t = message => translate(this._hass, message);
    if (!Array.isArray(config.groups) && !Array.isArray(config.outlets)) throw new Error(t("Steckdosengruppen fehlen."));
    this.config = config;
    this.shadowRoot.querySelector("main").dataset.layout = config.outlet_layout ?? "auto";
    this.shadowRoot.querySelector('[value="cancel"]').textContent = t("Abbrechen");
    this.metrics = [];
    this.outlets = [];
    const hero = this.shadowRoot.querySelector(".hero");
    const title = hero.querySelector(".hero-title");
    const titleIcon = title.querySelector("ha-icon");
    title.hidden = config.show_title === false;
    title.style.setProperty("--outlet-title-size", size(config.title_size, "21px"));
    title.querySelector("span").textContent = config.title || t(defaultTitle(config));
    titleIcon.hidden = config.show_title_icon === false;
    titleIcon.setAttribute("icon", config.title_icon || "mdi:lightning-bolt");
    const totals = this.shadowRoot.querySelector(".totals");
    const groups = this.shadowRoot.querySelector(".groups");
    totals.replaceChildren();
    if (config.power) totals.append(this.createMetric(config.power, config.power_label || t("Aktuelle Leistung"), "mdi:flash"));
    if (config.energy) totals.append(this.createMetric(config.energy, config.energy_label || t("Verbrauch heute"), "mdi:calendar-today"));
    totals.hidden = !totals.childElementCount;
    hero.hidden = config.show_overview === false || title.hidden && totals.hidden;
    groups.replaceChildren();
    for (const group of outletGroups(config)) {
      const outlets = (group.outlets ?? []).filter(item => item.entity);
      if (!outlets.length) continue;
      const section = document.createElement("section");
      section.innerHTML = `<div class="section-title"><ha-icon></ha-icon><h2></h2></div><div class="grid"></div>`;
      section.querySelector(".section-title").hidden = group.show_title === false;
      section.style.setProperty("--outlet-title-size", size(group.title_size, "18px"));
      const icon = section.querySelector("ha-icon");
      icon.hidden = group.show_icon === false;
      icon.setAttribute("icon", group.icon || "mdi:power-socket-de");
      section.querySelector("h2").textContent = group.name || t("Steckdosen");
      const grid = section.querySelector(".grid");
      const parent = outlets.find(item => item.entity === group.parent);
      if (parent) {
        const branch = document.createElement("div");
        branch.className = "branch";
        const parentCard = this.createOutlet(parent, config, "parent");
        parentCard.classList.add("outlet-parent");
        grid.replaceWith(branch);
        branch.append(parentCard);
        if (outlets.length > 1) {
          const children = document.createElement("div");
          children.className = "children";
          if (group.show_children_title !== false) {
            const label = document.createElement("p");
            label.className = "children-label";
            label.textContent = group.children_title || t("Angeschlossene Geräte");
            children.append(label);
          }
          children.append(grid);
          branch.append(children);
        }
      }
      for (const item of outlets) {
        if (item !== parent) grid.append(this.createOutlet(item, config, parent ? "child" : "general"));
      }
      groups.append(section);
    }
    this.update();
  }

  createMetric(entity, label, icon) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = icon ? "total studio-button" : "metric studio-button";
    button.innerHTML = icon
      ? `<span class="caption"><ha-icon></ha-icon><span class="metric-label"></span></span><span class="value"></span>`
      : `<span class="metric-label"></span><span class="value"></span>`;
    if (icon) button.querySelector("ha-icon").setAttribute("icon", icon);
    button.append(document.createElement("ha-ripple"));
    button.querySelector(".metric-label").textContent = label;
    button.addEventListener("click", () => this.moreInfo(entity));
    this.metrics.push({ entity, button, output: button.querySelector(".value"), compact: !icon });
    return button;
  }

  createOutlet(item, config, role) {
    const card = document.createElement("article");
    card.className = "outlet";
    for (const state of ["on", "off"]) {
      const color = [item.colors?.[state], config.colors?.[role]?.[state]]
        .find(value => /^#[0-9a-f]{6}$/i.test(value ?? ""));
      if (color) {
        card.setAttribute(`data-custom-${state}`, "");
        card.style.setProperty(`--custom-${state}`, color);
        card.style.setProperty(`--custom-${state}-ink`, colorInk(color));
      }
    }
    card.innerHTML = `
      <div class="outlet-header">
        <button type="button" class="details studio-button"><ha-icon></ha-icon><span><span class="name"></span><span class="state"></span></span><ha-ripple></ha-ripple></button>
        <button type="button" class="power studio-button" aria-pressed="false"><ha-icon icon="mdi:power"></ha-icon><ha-ripple></ha-ripple></button>
      </div>
      <div class="metrics"></div>`;
    const details = card.querySelector(".details");
    const icon = details.querySelector("ha-icon");
    icon.hidden = item.show_icon === false;
    icon.setAttribute("icon", item.icon || "mdi:power-socket-de");
    card.querySelector(".state").hidden = item.show_state === false;
    details.addEventListener("click", () => this.moreInfo(item.entity));
    const power = card.querySelector(".power");
    power.addEventListener("click", async () => {
      if (this.preview) return;
      const state = this._hass?.states[item.entity]?.state;
      if (state !== "on" && state !== "off") return;
      const name = details.querySelector(".name").textContent;
      if (item.confirm_switch !== false && !await this.confirmSwitch(name, state)) return;
      if (!power.isConnected || this._hass.states[item.entity]?.state !== state) return;
      const notice = this.shadowRoot.querySelector(".notice");
      notice.hidden = true;
      try {
        await this._hass.callService("homeassistant", state === "on" ? "turn_off" : "turn_on", { entity_id: item.entity });
      } catch {
        notice.textContent = translate(this._hass, "{name} konnte nicht geschaltet werden.", { name });
        notice.hidden = false;
      }
    });
    const metrics = card.querySelector(".metrics");
    if (item.power) metrics.append(this.createMetric(item.power, item.power_label || translate(this._hass, "Leistung")));
    if (item.energy) metrics.append(this.createMetric(item.energy, item.energy_label || translate(this._hass, "Heute")));
    if (item.weekly_energy) metrics.append(this.createMetric(item.weekly_energy, translate(this._hass, "Diese Woche")));
    if (item.monthly_energy) metrics.append(this.createMetric(item.monthly_energy, translate(this._hass, "Dieser Monat")));
    if (!metrics.childElementCount) metrics.remove();
    this.outlets.push({ item, card, details, power, stateText: card.querySelector(".state") });
    return card;
  }

  confirmSwitch(name, state) {
    const dialog = this.shadowRoot.querySelector("dialog");
    if (dialog.open) return false;
    const t = (message, values) => translate(this._hass, message, values);
    dialog.querySelector("h2").textContent = t(state === "on" ? "{name} ausschalten?" : "{name} einschalten?", { name });
    dialog.querySelector('[value="confirm"]').textContent = t(state === "on" ? "Ausschalten" : "Einschalten");
    dialog.returnValue = "";
    dialog.showModal();
    return new Promise(resolve => {
      const events = new AbortController();
      const close = async value => {
        if (dialog.classList.contains("confirm-closing")) return;
        dialog.classList.add("confirm-closing");
        const exit = dialog.getAnimations().find(animation => animation.animationName === "confirm-exit");
        if (exit) await exit.finished.catch(() => {});
        if (dialog.open) dialog.close(value);
      };
      dialog.addEventListener("submit", event => {
        event.preventDefault();
        void close(event.submitter?.value ?? "cancel");
      }, { signal: events.signal });
      dialog.addEventListener("cancel", event => {
        event.preventDefault();
        void close("cancel");
      }, { signal: events.signal });
      dialog.addEventListener("close", () => {
        events.abort();
        dialog.classList.remove("confirm-closing");
        resolve(dialog.returnValue === "confirm");
      }, { once: true });
    });
  }

  set hass(hass) {
    const changed = language(this._hass) !== language(hass);
    this._hass = hass;
    if (changed && this.config) this.setConfig(this.config);
    else this.update();
  }

  update() {
    const hass = this._hass;
    if (!hass) return;
    const locale = language(hass);
    if (this.locale !== locale) {
      this.locale = locale;
      this.formatters = [1, 2].map(maximumFractionDigits => new Intl.NumberFormat(locale, { maximumFractionDigits }));
    }
    for (const { entity, button, output, compact } of this.metrics) {
      const state = hass.states[entity];
      let value = state?.state?.trim() ? Number(state.state) : NaN;
      let unit = state?.attributes.unit_of_measurement || "";
      button.disabled = !state;
      if (!Number.isFinite(value)) {
        output.textContent = "—";
        continue;
      }
      if (compact && unit === "kWh" && Math.abs(value) < 1) {
        value *= 1000;
        unit = "Wh";
      }
      output.textContent = `${this.formatters[unit === "kWh" ? 1 : 0].format(value)}${unit ? `\u00a0${unit}` : ""}`;
    }
    for (const { item, card, details, power, stateText } of this.outlets) {
      const outlet = hass.states[item.entity];
      const state = outlet?.state;
      const name = item.name || outlet?.attributes.friendly_name || item.entity;
      details.querySelector(".name").textContent = name;
      power.setAttribute("aria-label", translate(hass, "{name}: Stromversorgung", { name }));
      card.dataset.state = state || "unavailable";
      details.disabled = !state;
      power.disabled = state !== "on" && state !== "off";
      power.setAttribute("aria-pressed", String(state === "on"));
      stateText.textContent = translate(hass, state === "on" ? "An" : state === "off" ? "Aus" : "Nicht verfügbar");
    }
  }

  moreInfo(entity) {
    this.dispatchEvent(new CustomEvent("hass-more-info", {
      detail: { entityId: entity },
      bubbles: true,
      composed: true,
    }));
  }

  getGridOptions() {
    return { columns: "full", rows: "auto" };
  }
}

function createOriginalOutletBoard(config, hass, helpers) {
  const t = message => translate(hass, message);
  if (!Array.isArray(config.groups) && !Array.isArray(config.outlets)) throw new Error(t("Steckdosengruppen fehlen."));
  const board = document.createElement("div");
  const shadow = board.attachShadow({ mode: "open" });
  shadow.innerHTML = `<style>
    :host { display: block; max-width: 1040px; margin-inline: auto; }
    main { display: grid; gap: 20px; }
    section { display: grid; gap: 8px; min-width: 0; }
    .outlets { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 290px), 1fr)); gap: 8px; }
    main[data-layout="vertical"] .outlets { grid-template-columns: minmax(0, 1fr); }
    main[data-layout="horizontal"] .outlets { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    main[data-layout="horizontal"] .outlets > :only-child { grid-column: 1 / -1; }
    .parent { max-width: 690px; }
    h3 { margin: 4px 0 0; color: var(--secondary-text-color); font-size: var(--ha-font-size-s, 14px); }
  </style><main></main>`;
  const main = shadow.querySelector("main");
  main.dataset.layout = config.outlet_layout ?? "auto";
  const cards = [];
  Object.defineProperty(board, "hass", {
    set(hass) {
      for (const card of cards) card.hass = hass;
    },
  });
  const addCard = (container, cardConfig) => {
    const card = helpers.createCardElement(cardConfig);
    cards.push(card);
    container.append(card);
  };
  const metric = (entity, name, icon) => entity ? [{ type: "tile", entity, name, icon }] : [];
  const addHeading = (container, name, icon, headingSize) =>
    addCard(container, { type: "heading", heading: name, icon, heading_style: headingSize === "large" ? "title" : "subtitle" });
  const addOutlet = (container, item) => {
    const toggle = {
      action: "toggle",
      ...(item.confirm_switch !== false && { confirmation: true }),
    };
    const outlet = {
      type: "tile", entity: item.entity, name: item.name, icon: item.icon,
      tap_action: toggle, icon_tap_action: toggle, hold_action: { action: "more-info" },
    };
    const meters = [
      ...metric(item.power, item.power_label || t("Leistung"), "mdi:flash"),
      ...metric(item.energy, item.energy_label || t("Heute"), "mdi:calendar-today"),
      ...metric(item.weekly_energy, t("Diese Woche"), "mdi:calendar-week"),
      ...metric(item.monthly_energy, t("Dieser Monat"), "mdi:calendar-month"),
    ];
    addCard(container, meters.length ? {
      type: "vertical-stack",
      cards: [outlet, { type: "horizontal-stack", cards: meters }],
    } : outlet);
  };

  if (config.show_overview !== false) {
    const overview = document.createElement("section");
    const metrics = [
      ...metric(config.power, config.power_label || t("Aktuelle Leistung"), "mdi:flash"),
      ...metric(config.energy, config.energy_label || t("Verbrauch heute"), "mdi:calendar-today"),
    ];
    if (config.show_title !== false) {
      addHeading(overview, config.title || t(defaultTitle(config)), config.show_title_icon === false ? undefined : config.title_icon || "mdi:lightning-bolt", config.title_size);
    }
    if (metrics.length) addCard(overview, { type: "horizontal-stack", cards: metrics });
    if (overview.childElementCount) main.append(overview);
  }
  for (const group of outletGroups(config)) {
    const outlets = (group.outlets ?? []).filter(item => item.entity);
    if (!outlets.length) continue;
    const section = document.createElement("section");
    if (group.show_title !== false) {
      addHeading(section, group.name || t("Steckdosen"), group.show_icon === false ? undefined : group.icon || "mdi:power-socket-de", group.title_size);
    }
    const parent = outlets.find(item => item.entity === group.parent);
    if (parent) {
      const parentContainer = document.createElement("div");
      parentContainer.className = "parent";
      addOutlet(parentContainer, parent);
      section.append(parentContainer);
      if (outlets.length > 1 && group.show_children_title !== false) {
        const label = document.createElement("h3");
        label.textContent = group.children_title || t("Angeschlossene Geräte");
        section.append(label);
      }
    }
    const grid = document.createElement("div");
    grid.className = "outlets";
    for (const item of outlets) if (item !== parent) addOutlet(grid, item);
    if (grid.childElementCount) section.append(grid);
    main.append(section);
  }
  return board;
}

if (!customElements.get("material-you-outlet-board")) {
  customElements.define("material-you-outlet-board", withOriginalCard(MaterialYouOutletBoard, "outlets", createOriginalOutletBoard));
  (window.customCards ??= []).push({
    type: "material-you-outlet-board", name: `Material You · ${translate(null, "Schalter")}`,
    description: translate(null, "Steckdosen, Gruppen und Verbrauchswerte."), preview: true,
  });
}

