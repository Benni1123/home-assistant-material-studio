import { translate } from "./i18n.js";

const targetTemperature = 1;
const targetTemperatureRange = 2;

const dialogStyle = new CSSStyleSheet();
dialogStyle.replaceSync(`
  :host([data-material-climate-dialog]) {
    --climate-dialog-ink: var(--md-sys-color-on-surface, var(--primary-text-color));
    display: flex;
    gap: 12px;
    width: min(100%, 440px);
    align-self: center;
    justify-content: flex-start;
  }
  :host([data-material-climate-dialog]) .current {
    gap: 8px;
    margin: 0;
  }
  :host([data-material-climate-dialog]) .current:not(:has(div)),
  :host(:is([data-material-climate-dialog="dial"], [data-material-climate-dialog="status"]))
    ha-state-control-climate-temperature,
  :host(:not([data-material-climate-dialog="dial"])) .material-dial {
    display: none;
  }
  :host(:is([data-material-climate-dialog="dial"], [data-material-climate-dialog="status"])) .controls {
    margin-bottom: 0;
  }
  :host([data-material-climate-dialog="dial"]) .controls > .material-dial {
    margin-bottom: 0;
  }
  :host([data-material-climate-dialog]) .current > div {
    padding: 10px 6px;
    border-radius: var(--md-sys-shape-corner-large, 16px);
  }
  :host([data-material-climate-dialog]) .current .label {
    font-size: var(--ha-font-size-s);
  }
  .material-dial {
    width: 100%;
    --ha-card-background: transparent;
    --ha-card-border-width: 0;
    --ha-card-box-shadow: none;
  }
  .material-status {
    display: grid;
    place-items: center;
    position: relative;
    width: min(80%, 270px);
    aspect-ratio: 1;
    color: var(--climate-dialog-ink);
    font-size: clamp(20px, 5vw, 28px);
    text-align: center;
  }
  .material-status::before {
    content: "";
    position: absolute;
    inset: 3%;
    border-radius: 50%;
    background: conic-gradient(from 220deg, var(--md-sys-color-surface-container-highest,
      var(--divider-color)) 0deg 280deg, transparent 280deg);
    mask-image: radial-gradient(farthest-side, transparent calc(100% - 9px), #000 calc(100% - 8px));
    pointer-events: none;
  }
  :host([data-material-climate-dialog]) ha-control-select-menu {
    box-sizing: border-box;
    background: var(--material-you-menu-surface, var(--md-sys-color-surface-container, var(--entity-info-raised)));
    border-radius: var(--md-sys-shape-corner-full, 999px);
    --primary-text-color: var(--climate-dialog-ink);
    --control-select-menu-background-color: transparent;
    --control-select-menu-background-opacity: 0.12;
    --control-select-menu-border-radius: var(--md-sys-shape-corner-full, 999px);
    --control-select-menu-height: 56px;
    --control-select-menu-padding: 7px 16px;
  }
  :host([data-material-climate-dialog]) ha-control-select-menu:only-child {
    width: 100%;
    max-width: 100%;
  }
  :host([data-material-climate-dialog]) ha-more-info-control-select-container:has(> ha-control-select-menu:nth-child(2):last-child) > ha-control-select-menu {
    flex: 1 1 0;
    max-width: none;
  }
`);

const dialStyle = new CSSStyleSheet();
dialStyle.replaceSync(`
  .header { display: none; }
  .body { margin-block-start: 0; }
`);

const temperatureStyle = new CSSStyleSheet();
temperatureStyle.replaceSync(`
  .dial:not(.dual) .temp .unit { display: inline; }
  .disc, .glow { fill: none; }
`);

const panels = new WeakMap();
const pendingPanels = new WeakSet();
const marker = "data-material-climate-dialog";
const thermostatTag = "material-thermostat-card";
const thermostatPath = "/local/community/ha-material-thermostat-card/material-thermostat-card.js";
let thermostatLoad;

function loadThermostat(hass) {
  if (!thermostatLoad) {
    thermostatLoad = (async () => {
      try {
        const resources = await hass.callWS({ type: "lovelace/resources" });
        const resource = resources.find(({ type, url }) => {
          const file = new URL(url, location.origin);
          return type === "module" && file.origin === location.origin && file.pathname === thermostatPath;
        });
        if (resource && !customElements.get(thermostatTag)) await import(new URL(resource.url, location.origin).href);
        return !!customElements.get(thermostatTag);
      } catch (error) {
        console.warn(`Material You: ${translate(hass, "Der Thermostat konnte nicht geladen werden.")}`, error);
        return false;
      } finally {
        thermostatLoad = undefined;
      }
    })();
  }
  return thermostatLoad;
}

function updateClimatePanel(panel) {
  const { hass, shadowRoot: shadow, stateObj: state } = panel;
  const entity = state?.entity_id;
  const nativeDial = shadow?.querySelector("ha-state-control-climate-temperature");
  let dial = panels.get(panel);
  const themed = entity?.startsWith("climate.") && shadow;
  const attributes = state?.attributes;
  const features = attributes?.supported_features;
  const hasTarget = ((features & targetTemperature) && Number.isFinite(attributes.temperature)) ||
    ((features & targetTemperatureRange) && Number.isFinite(attributes.target_temp_low) &&
      Number.isFinite(attributes.target_temp_high));
  const missingState = ["unavailable", "unknown"].includes(state?.state);
  let status = shadow?.querySelector(".material-status");

  for (const control of shadow?.querySelectorAll("ha-more-info-control-select-container > ha-control-select-menu") ?? []) {
    control.showArrow = Boolean(themed) && !control.disabled;
  }

  if (themed && !shadow.adoptedStyleSheets.includes(dialogStyle)) {
    shadow.adoptedStyleSheets.push(dialogStyle);
  }
  if (themed && nativeDial && missingState) {
    if (!status) {
      status = document.createElement("div");
      status.className = "material-status";
      status.setAttribute("role", "status");
      nativeDial.before(status);
    }
    status.textContent = hass.formatEntityState(state);
  } else {
    status?.remove();
  }

  if (!themed || !nativeDial || !hasTarget || missingState) {
    dial?.card.remove();
    panels.delete(panel);
    if (themed) panel.setAttribute(marker, nativeDial && missingState ? "status" : "native");
    else panel.removeAttribute(marker);
    return;
  }

  if (!dial?.ready) panel.setAttribute(marker, "native");
  if (!customElements.get(thermostatTag)) {
    if (pendingPanels.has(panel)) return;
    pendingPanels.add(panel);
    loadThermostat(hass).then(loaded => {
      pendingPanels.delete(panel);
      if (loaded && panel.isConnected) updateClimatePanel(panel);
    });
    return;
  }

  const controls = nativeDial.parentElement;
  if (!dial || dial.entity !== entity || dial.card.parentNode !== controls) {
    dial?.card.remove();
    panel.setAttribute(marker, "native");
    const card = document.createElement(thermostatTag);
    card.className = "material-dial";
    card.setConfig({ entity, dial_style: "google", show_current_as_primary: false, features: [] });
    card.hass = hass;
    controls.insertBefore(card, nativeDial);
    dial = { entity, card };
    panels.set(panel, dial);
    card.updateComplete.then(async () => {
      const temperature = card.shadowRoot?.querySelector("mt-circular-dial");
      if (panels.get(panel) !== dial || !temperature) return;
      card.shadowRoot.adoptedStyleSheets.push(dialStyle);
      await temperature.updateComplete;
      if (panels.get(panel) !== dial) return;
      temperature.shadowRoot?.adoptedStyleSheets.push(temperatureStyle);
      dial.ready = true;
      panel.setAttribute(marker, "dial");
    });
  } else {
    dial.card.hass = hass;
  }
}

function styleMountedDialogs(root) {
  for (const element of root.querySelectorAll("*")) {
    if (element.localName === "more-info-climate") updateClimatePanel(element);
    else if (element.shadowRoot) styleMountedDialogs(element.shadowRoot);
  }
}

customElements.whenDefined("more-info-climate").then(() => {
  const climate = customElements.get("more-info-climate").prototype;
  const updated = climate.updated;
  climate.updated = function (...args) {
    updated?.apply(this, args);
    updateClimatePanel(this);
  };
  styleMountedDialogs(document);
});

