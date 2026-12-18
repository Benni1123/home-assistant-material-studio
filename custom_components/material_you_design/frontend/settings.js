import { cardFeatures, features, readProfiles, writePreferences } from "./preferences.js?v=9";
import { translate } from "./i18n.js?v=22";
import { materialButtonStyles } from "./material-you-buttons.js";
import { darkSurfaces, validSurfaceColor } from "./dark-surfaces.js?v=2";
import { defaultTemperatureRange, defaultCurveColors, supportsCurve, validCurveColors,
  validTemperatureRange } from "./temperature-curve.js?v=3";

const curveStops = [["min", "Unterer Wert"], ["middle", "Mittlerer Wert"], ["max", "Oberer Wert"]];
const serverTheme = "__server_default__";
const settingsMenuPopup = new CSSStyleSheet();
settingsMenuPopup.replaceSync(`
  :host([data-studio-setting-menu]) #menu {
    background: var(--material-you-menu-popup, var(--md-sys-color-surface-container-high, var(--control-surface))) !important;
    border-radius: 28px !important;
    padding: 6px !important;
    gap: 2px !important;
  }
`);
const settingsMenuItem = new CSSStyleSheet();
settingsMenuItem.replaceSync(`
  :host([data-studio-setting-option][role="menuitem"]) {
    border-radius: 999px !important;
    min-height: 44px;
    padding: 10px 12px !important;
    box-sizing: border-box;
  }
  :host([data-studio-setting-option]:is(:hover, :focus-visible):not([selected])) {
    background-color: color-mix(in srgb, currentColor 8%, transparent) !important;
  }
  :host([data-studio-setting-option][role="menuitem"][selected]) {
    --studio-option-fill: var(--material-you-menu-selection, var(--md-sys-color-secondary-container, var(--panel-primary)));
    color: var(--material-you-menu-selection-ink, var(--md-sys-color-on-secondary-container, var(--panel-on-primary))) !important;
    background-color: var(--studio-option-fill) !important;
  }
  :host([data-studio-setting-option][role="menuitem"][selected]:is(:hover, :focus-visible)) {
    background-color: color-mix(in srgb, currentColor 8%, var(--studio-option-fill)) !important;
  }
  :host([data-studio-setting-option]:focus-visible) { outline-offset: -2px; }
`);

async function applyMenuStyle(element, sheet) {
  await customElements.whenDefined(element.localName);
  await element.updateComplete;
  if (element.shadowRoot) element.shadowRoot.adoptedStyleSheets.push(sheet);
}

function dropdown(name, options) {
  return { name, selector: { select: { mode: "dropdown", options:
    options.map(([value, label]) => ({ value, label })),
  } } };
}

function settingMenu(label, options, value, onChange) {
  const row = document.createElement("div");
  row.className = "menu-row";
  const title = document.createElement("span");
  title.textContent = label;
  const menu = document.createElement("ha-dropdown");
  menu.dataset.studioSettingMenu = "";
  void applyMenuStyle(menu, settingsMenuPopup);
  menu.setAttribute("placement", "bottom-end");
  menu.setAttribute("distance", "4");
  const trigger = document.createElement("button");
  trigger.className = "menu-trigger";
  trigger.type = "button";
  trigger.slot = "trigger";
  const current = document.createElement("span");
  const arrow = document.createElement("ha-icon");
  arrow.setAttribute("icon", "mdi:chevron-down");
  arrow.setAttribute("aria-hidden", "true");
  trigger.append(current, arrow);
  menu.append(trigger);
  const items = options.map(([key, text]) => {
    const item = document.createElement("ha-dropdown-item");
    item.dataset.studioSettingOption = "";
    void applyMenuStyle(item, settingsMenuItem);
    item.textContent = text;
    menu.append(item);
    return { key, text, item };
  });
  const select = key => {
    const selected = items.find(option => option.key === key) ?? items[0];
    for (const { item } of items) item.toggleAttribute("selected", item === selected.item);
    current.textContent = selected.text;
    trigger.setAttribute("aria-label", `${label}: ${selected.text}`);
  };
  select(value);
  menu.addEventListener("wa-select", event => {
    const option = items.find(({ item }) => item === event.detail.item);
    if (!option) return;
    select(option.key);
    onChange(option.key);
  });
  row.append(title, menu);
  return row;
}

function curveFields(t) {
  return `<ha-form data-curve-mode></ha-form>` + curveStops.map(([key, title]) => `
    <div class="curve-stop">
      <ha-input appearance="material" type="number" step="any" label="${t(title)}" data-stop="${key}"></ha-input>
      <input type="color" data-color="${key}" aria-label="${t("Farbe: {name}", { name: t(title) })}">
    </div>`).join("") + `<small class="curve-error" role="alert" hidden></small>`;
}

function setupCurve(container, hass, t) {
  const mode = container.querySelector("[data-curve-mode]");
  mode.hass = hass;
  mode.schema = [dropdown("mode", [["gradient", t("Fließend")], ["steps", t("An Grenzwerten")]])];
  mode.computeLabel = () => t("Farbwechsel");
  container.addEventListener("input", () => {
    container.querySelector(".curve-error").hidden = true;
  });
}

function setCurveUnit(container, unit) {
  for (const input of container.querySelectorAll("[data-stop]")) input.inputSuffix = unit ?? "";
}

function fillCurve(container, rule) {
  const { min, middle = (rule.min + rule.max) / 2, max } = rule;
  const colors = validCurveColors(rule.colors) ? rule.colors : defaultCurveColors;
  container.querySelector("[data-curve-mode]").data = { mode: rule.mode === "steps" ? "steps" : "gradient" };
  curveStops.forEach(([key], index) => {
    container.querySelector(`[data-stop="${key}"]`).value = String([min, middle, max][index]);
    container.querySelector(`[data-color="${key}"]`).value = colors[index];
  });
}

function readCurve(container) {
  return {
    ...Object.fromEntries(curveStops.map(([key]) =>
      [key, parseFloat(container.querySelector(`[data-stop="${key}"]`).value)])),
    colors: curveStops.map(([key]) => container.querySelector(`[data-color="${key}"]`).value),
    mode: container.querySelector("[data-curve-mode]").data.mode,
  };
}

function switches(keys, t) {
  return keys.map(key => {
    const [title, description] = features[key];
    return `
      <label><span>${t(title)}<small>${t(description)}</small></span>
        <input type="checkbox" role="switch" name="${key}">
      </label>`;
  }).join("");
}

function section(title, hint, icon, content, t) {
  return `<details class="settings-section">
    <summary><ha-icon icon="mdi:${icon}" aria-hidden="true"></ha-icon>
      <span>${t(title)}<small>${t(hint)}</small></span>
      <ha-icon class="chevron" icon="mdi:chevron-down" aria-hidden="true"></ha-icon>
    </summary>
    <div class="section-body">${content}</div>
  </details>`;
}

class MaterialYouDesignSettings extends HTMLElement {
  set hass(hass) {
    this._hass = hass;
    if (this.isConnected && !this.shadowRoot && hass?.user) void this.render();
  }

  connectedCallback() {
    if (this._hass?.user && !this.shadowRoot) void this.render();
  }

  async render(scope = "personal") {
    const t = (message, values) => translate(this._hass, message, values);
    const root = this.shadowRoot ?? this.attachShadow({ mode: "open" });
    const system = scope === "system";
    root.innerHTML = `
      <style>
        :host {
          display: flex; flex-direction: column; block-size: 100dvh;
          color: var(--md-sys-color-on-surface, var(--primary-text-color));
          --panel-surface: var(--md-sys-color-surface-container-low, var(--card-background-color));
          --control-surface: var(--md-sys-color-surface-container-high, var(--secondary-background-color));
          --panel-primary: var(--md-sys-color-primary, var(--primary-color));
          --panel-on-primary: var(--md-sys-color-on-primary, var(--text-primary-color));
        }
        ha-menu-button { margin-inline-end: 8px; }
        header { display: flex; align-items: center; padding: 8px 16px; }
        h1 { margin: 0; font-size: 1.35rem; }
         main { box-sizing: border-box; inline-size: min(100%, 832px); margin-inline: auto; padding: 16px;
           display: flex; flex-direction: column; flex: 1; min-block-size: 0; }
         form:not([hidden]) { display: flex; flex-direction: column; gap: 12px; min-block-size: 0; }
         .settings-fields { display: grid; gap: 12px; min-block-size: 0;
           overflow: auto; overscroll-behavior: contain; }
         #settings-status:empty { display: none; }
        #scope-picker[hidden] { display: none; }
        #scope-picker { margin-block-end: 12px; }
        .menu-row { display: flex; align-items: center; justify-content: space-between;
          gap: 8px 16px; flex-wrap: wrap; min-height: 48px; padding: 6px 14px; }
        #scope-picker .menu-row { background: var(--panel-surface); border-radius: 20px; }
        .menu-row ha-dropdown { margin-inline-start: auto; min-width: 0; max-width: 100%; }
        .menu-trigger { display: flex; align-items: center; gap: 10px; min-height: 44px;
          max-width: 100%; padding: 6px 12px 6px 16px; border: 0; border-radius: 999px;
          color: inherit; background: var(--material-you-menu-trigger, var(--md-sys-color-surface-container, var(--control-surface)));
          cursor: pointer; text-align: start; }
        .menu-trigger span { min-width: 0; overflow-wrap: anywhere; }
        .menu-trigger ha-icon { flex: none; --mdc-icon-size: 18px; }
        .menu-trigger[aria-expanded=true] ha-icon { transform: rotate(180deg); }
        .settings-section { background: var(--panel-surface); border-radius: 24px; min-width: 0; }
        .settings-section > summary, .curve-rule > summary {
          display: flex; align-items: center; gap: 12px; cursor: pointer; list-style: none;
        }
        .settings-section > summary { min-height: 56px; padding: 10px 16px; font-weight: 500; border-radius: inherit; }
        summary::-webkit-details-marker { display: none; }
        summary:focus-visible { outline: 2px solid var(--panel-primary); outline-offset: -2px; }
        .settings-section > summary > ha-icon:first-child { color: var(--panel-primary); }
        summary small { margin-top: 2px; font-weight: 400; }
        .chevron { margin-inline-start: auto; flex: none; }
        details[open] > summary > .chevron { transform: rotate(180deg); }
        .section-body { display: grid; gap: 6px; padding: 0 12px 12px; min-width: 0; }
        .section-body > label, .curve-rule-body > label { background: transparent; }
        .master { padding-inline: 16px; }
        label { display: flex; min-height: 48px; gap: 12px; align-items: center; justify-content: space-between;
          padding: 6px 14px; border-radius: 20px; background: var(--panel-surface); }
        small { display: block; color: var(--secondary-text-color); margin-top: 4px; }
        fieldset { border: 0; margin: 0; padding: 0; min-width: 0; display: grid; gap: 4px; }
        input[role=switch] { appearance: none; flex: 0 0 52px; height: 32px; border-radius: 999px;
          border: 2px solid var(--md-sys-color-outline, var(--divider-color));
          background: var(--control-surface); position: relative; cursor: pointer; }
        input[role=switch]::after { content: ""; position: absolute; inset: 6px auto auto 6px;
          width: 16px; height: 16px; border-radius: 50%;
          background: var(--md-sys-color-outline, var(--secondary-text-color)); }
        input[role=switch]:checked { background: var(--panel-primary); border-color: transparent; }
        input[role=switch]:checked::after { inset: 2px auto auto 22px; width: 24px; height: 24px;
          background: var(--panel-on-primary); }
        input, button { font: inherit; }
        input:focus-visible, button:focus-visible { outline: 2px solid var(--primary-color); outline-offset: 3px; }
        input[type=color] { border-radius: 999px; border: 0; background: var(--control-surface); }
        ${materialButtonStyles}
         .actions { display: flex; flex: none; gap: 8px;
           flex-wrap: wrap; padding: 10px; background: var(--panel-surface); border-radius: 20px; }
         @media (max-height: 420px) {
           :host { block-size: auto; }
           .settings-fields { overflow: visible; }
         }
        .dark-surfaces { display: grid; gap: 8px; border-radius: 20px; padding: 14px; background: var(--panel-surface); }
        .dark-surfaces summary { cursor: pointer; }
        .dark-surfaces fieldset { margin-block-start: 10px; }
        .surface-row { display: flex; align-items: center; flex-wrap: wrap; gap: 8px; }
        .surface-row label { padding: 0; min-height: 40px; flex: 1 1 220px; background: transparent; }
        .surface-row input { width: 52px; height: 36px; cursor: pointer; }
        .surface-row button { padding-inline: 12px; }
        .surface-preview { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; padding: 14px;
          margin-block-start: 10px; border-radius: 20px; background: var(--preview-page); color: #fff; }
        .preview-card, .preview-overlay, .preview-control { display: flex; align-items: center; gap: 8px; padding: 8px 12px;
          border-radius: 14px; background: var(--preview-card); }
        .preview-card svg { width: 36px; height: 36px; }
        .preview-card path { fill: none; stroke: var(--preview-track); stroke-width: 6px; stroke-linecap: round; }
        .preview-overlay { background: var(--preview-overlay); }
        .preview-control { background: var(--preview-control); border-radius: 999px; }
        .curve-fields:not([hidden]), .entity-curves, #entity-curves {
          display: grid; grid-template-columns: minmax(0, 1fr); gap: 8px; min-width: 0;
        }
        #rule-section .entity-curves { margin-block-start: 14px; }
        .curve-stop { display: grid; grid-template-columns: minmax(0, 1fr) 48px; align-items: center; gap: 8px; }
        .curve-stop ha-input, .curve-fields ha-form, .curve-rule ha-entity-picker { min-width: 0; width: 100%; }
        .curve-stop input[type=color] { box-sizing: border-box; width: 48px; height: 44px; cursor: pointer; }
        .rule-tools { display: flex; align-items: center; flex-wrap: wrap; gap: 8px; }
        .rule-tools ha-input { flex: 1 1 180px; min-width: 0; }
        .curve-rule { min-width: 0; border-radius: 16px; background: var(--control-surface); }
        .curve-rule > summary { min-height: 48px; padding: 6px 12px; border-radius: inherit; }
        .rule-title { min-width: 0; flex: 1; overflow-wrap: anywhere; }
        .rule-colors { display: flex; gap: 4px; flex: none; }
        .rule-colors i { width: 10px; height: 10px; border-radius: 50%; }
        .rule-colors[hidden], .rule-title small[hidden] { display: none; }
        .curve-rule-body { display: grid; gap: 8px; padding: 8px 12px 12px; min-width: 0; }
        .curve-rule-body > button { justify-self: end; }
        @media (min-width: 720px) {
          .curve-fields:not([hidden]) { grid-template-columns: repeat(3, minmax(0, 1fr)); }
          .curve-fields > :not(.curve-stop) { grid-column: 1 / -1; }
        }
        .curve-error, .picker-error { color: var(--error-color); }
         .curve-error[hidden], .picker-error[hidden], #rule-empty[hidden], .curve-rule[hidden],
         #swipe-dashboards[hidden] { display: none; }
        a { color: var(--primary-color); }
      </style>
      <header><ha-menu-button></ha-menu-button><h1>Material Studio</h1></header>
      <main>
          <div id="scope-picker" hidden></div>
          <form hidden>
           <div class="settings-fields">
           <label class="master"><span>${t("Globale Material-You-Anpassungen")}<small>${t("Farben, dunkle Flächen, Dialoge und Navigation. Karten bleiben separat einstellbar.")}</small></span><input type="checkbox" role="switch" name="enabled"></label>
           ${section("Design und Farben", "Theme, Akzent und dunkle Flächen", "palette-outline", `
             ${switches(["palette", "nativeDark"], t)}
              <div id="appearance"></div>
              <label><span>${t("Hintergrundverläufe aktivieren")}<small>${t("Zeigt Hintergrundverläufe in Entitäten-Dialogen, Verlauf, Energie und der Steckdosenübersicht. Die Kurvenfarben bleiben erhalten.")}</small></span>
                <input type="checkbox" role="switch" name="backgroundGradients"></label>
             <label><span>${t("Eigener Akzent")}<small>${t("Optional für kräftige Farben")}</small></span>
               <span><input type="checkbox" name="useAccent" aria-label="${t("Eigenen Akzent verwenden")}">
               <input type="color" name="accent" aria-label="${t("Akzentfarbe")}"></span></label>
             <details class="dark-surfaces">
                <summary>${t("Dunkle Flächen anpassen")}</summary>
                <small>${t("Gilt im Dunkelmodus mit „Farben und Flächen“. Ohne eigene Farbe gilt der bisherige Standard.")}</small>
                <fieldset>
                  ${Object.entries(darkSurfaces).map(([key, [title]]) => `
                    <div class="surface-row">
                      <label>${t(title)}<input type="color" name="surface-${key}"></label>
                      <button type="button" class="studio-button" data-variant="outlined" data-reset-surface="${key}" aria-label="${t("{name}: Standard wiederherstellen", { name: t(title) })}">${t("Standard")}</button>
                    </div>`).join("")}
                </fieldset>
                <div class="surface-preview" aria-label="${t("Live-Vorschau")}">
                  <div class="preview-card">
                    <svg viewBox="0 0 40 40" aria-hidden="true"><path d="M 9 31 A 16 16 0 1 1 31 31"/></svg>
                    <span>24 °C</span>
                  </div>
                  <div class="preview-overlay">${t("Menüs und Dialoge")}</div>
                  <div class="preview-control">${t("Neutrale Schaltflächen")}</div>
                </div>
             </details>`, t)}
           ${section("Kurvenfarben", "Temperatur und Regeln pro Entität", "chart-line", `
              ${switches(["temperatureCurve"], t)}
              <div class="curve-fields" id="temperature-range" hidden>
                <small>${t("An Grenzwerten: Die Farbe wechselt am mittleren und oberen Wert.")}</small>
                ${curveFields(t)}
              </div>
              <details class="dark-surfaces" id="rule-section">
                <summary>${t("Kurvenfarben pro Entität")} <span id="rule-count"></span></summary>
                <small>${t("Für Temperatur, Leistung und Energie. Regeln überschreiben die allgemeine Temperatur-Färbung.")}</small>
                <div class="entity-curves">
                  <div class="rule-tools">
                    <ha-input appearance="material" type="search" id="rule-search" label="${t("Regeln durchsuchen")}" withClear></ha-input>
                    <button type="button" class="studio-button" data-variant="tonal" id="add-curve">${t("Entitätsregel hinzufügen")}</button>
                  </div>
                  <div id="entity-curves"></div>
                  <small id="rule-empty" role="status" hidden></small>
                </div>
              </details>`, t)}
           ${section("Seiten und Dialoge", "Aktivität, Verlauf, Energie und Entitäten", "view-dashboard-outline",
             switches(["activity", "history", "energy", "entities", "climate"], t), t)}
           ${section("Navigation und Symbole", "Menüs, Badges und Dashboard-Leiste", "navigation-variant-outline",
              `${switches(["menus", "badges", "toolbar", "navigation", "dashboardSwipe", "materialSymbols"], t)}
              <details class="dark-surfaces" id="swipe-dashboards" hidden>
                <summary>${t("Dashboards für den Seitenwechsel")}</summary>
                <div id="swipe-dashboard-list"></div>
              </details>`, t)}
            ${section("Dashboard-Karten", "Licht, Schalter, Thermostate und einklappbare Bereiche", "view-grid-outline",
              switches([...cardFeatures], t), t)}
           </div>
           <div class="actions">
             <button type="submit" class="studio-button" data-variant="filled">${t("Speichern")}</button>
              ${system ? "" : `<button type="button" class="studio-button" data-variant="outlined" id="original">${t("HA-Original wiederherstellen")}</button>
              <button type="button" class="studio-button" data-variant="outlined" id="inherit" hidden>${t("Systemweite Vorgaben verwenden")}</button>`}
          </div>
        </form>
         <p id="settings-status" role="status"></p>
      </main>`;
    const form = root.querySelector("form");
    const appearance = root.querySelector("#appearance");
    const appearanceValues = {};
    const status = root.querySelector("#settings-status");
    const field = name => form.elements.namedItem(name);
    const temperatureFields = root.querySelector("#temperature-range");
    setupCurve(temperatureFields, this._hass, t);
    setCurveUnit(temperatureFields, "°C");
    const curveList = root.querySelector("#entity-curves");
    const search = root.querySelector("#rule-search");
    const searchText = value => value.toLocaleLowerCase().normalize("NFD").replace(/\p{M}/gu, "");
    const refreshRules = () => {
      const query = searchText(search.value?.trim() ?? "");
      let matches = 0;
      for (const row of curveList.children) {
        row.hidden = !row.dataset.search.includes(query);
        if (!row.hidden) matches++;
      }
      const count = curveList.childElementCount;
      root.querySelector("#rule-count").textContent = count ? `(${count})` : "";
      const empty = root.querySelector("#rule-empty");
      empty.hidden = matches > 0;
      empty.textContent = t(count ? "Keine passenden Regeln." : "Noch keine Entitätsregeln.");
    };
    search.addEventListener("input", refreshRules);
    const curveIds = Object.values(this._hass.states).filter(supportsCurve).map(state => state.entity_id);
    const addRule = (entityId = "", rule, open = false) => {
      const row = document.createElement("details");
      row.className = "curve-rule";
      row.setAttribute("name", "studio-curve-rule");
      row.innerHTML = `
        <summary><span class="rule-title"><span></span><small></small></span>
          <span class="rule-colors" aria-hidden="true"><i></i><i></i><i></i></span>
          <ha-icon class="chevron" icon="mdi:chevron-down" aria-hidden="true"></ha-icon>
        </summary>
        <div class="curve-rule-body">
          <ha-entity-picker></ha-entity-picker>
          <small class="picker-error" role="alert" hidden></small>
          <label>${t("Kurve einfärben")}<input type="checkbox" role="switch" checked></label>
          <div class="curve-fields">${curveFields(t)}</div>
          <button type="button" class="studio-button" data-variant="outlined">${t("Entfernen")}</button>
        </div>`;
      const picker = row.querySelector("ha-entity-picker");
      picker.hass = this._hass;
      picker.label = t("Entität");
      picker.placeholder = t("Entität auswählen");
      picker.showEntityId = true;
      picker.includeEntities = entityId && !curveIds.includes(entityId) ? [...curveIds, entityId] : curveIds;
      picker.value = entityId;
      const enabled = row.querySelector("[role=switch]");
      enabled.checked = rule?.enabled !== false;
      const fields = row.querySelector(".curve-fields");
      setupCurve(fields, this._hass, t);
      const updateSummary = () => {
        const id = picker.value;
        const title = this._hass.states[id]?.attributes.friendly_name ?? id;
        row.querySelector(".rule-title > span").textContent = title || t("Neue Entitätsregel");
        const caption = row.querySelector(".rule-title > small");
        caption.textContent = id && !enabled.checked ? `${id} · ${t("Aus")}` : id;
        caption.hidden = !caption.textContent;
        row.dataset.search = searchText(`${title ?? ""} ${id ?? ""}`);
        const colors = row.querySelector(".rule-colors");
        colors.hidden = !id || !enabled.checked;
        colors.querySelectorAll("i").forEach((dot, index) => {
          dot.style.backgroundColor = fields.querySelectorAll("[data-color]")[index].value;
        });
      };
      const updateRule = (reset = false) => {
        const unit = this._hass.states[picker.value]?.attributes.unit_of_measurement
          ?? (picker.value === entityId ? rule?.unit : undefined);
        setCurveUnit(fields, unit);
        fields.hidden = !picker.value || !enabled.checked;
        if (reset) {
          const defaults = unit === "kW" || unit === "kWh" ? { min: 0, max: 2 }
            : ["W", "Wh"].includes(unit) ? { min: 0, max: 1000 } : defaultTemperatureRange;
          fillCurve(fields, defaults);
        }
        updateSummary();
      };
      picker.addEventListener("value-changed", event => {
        picker.value = event.detail.value ?? "";
        row.querySelector(".picker-error").hidden = true;
        fields.querySelector(".curve-error").hidden = true;
        updateRule(true);
      });
      enabled.addEventListener("change", () => updateRule());
      fields.addEventListener("input", updateSummary);
      row.querySelector("button").addEventListener("click", () => {
        row.remove();
        refreshRules();
      });
      fillCurve(fields, validTemperatureRange(rule) ? rule : defaultTemperatureRange);
      updateRule();
      curveList.append(row);
      row.open = open;
      if (open) refreshRules();
    };
    root.querySelector("#add-curve").addEventListener("click", () => {
      search.value = "";
      addRule("", undefined, true);
    });
    const surfaceColors = {};
    const renderSurface = key => {
      const input = field(`surface-${key}`);
      input.value = surfaceColors[key] ?? darkSurfaces[key][1];
      root.querySelector(".surface-preview").style.setProperty(`--preview-${key}`, input.value);
      root.querySelector(`[data-reset-surface="${key}"]`).disabled = !(key in surfaceColors);
    };
    let current;
    let currentTheme;
    try {
      const [profiles, themeResponse] = await Promise.all([
        readProfiles(this._hass),
        system ? {} : this._hass.callWS({ type: "frontend/get_user_data", key: "theme" }),
      ]);
      const scopePicker = root.querySelector("#scope-picker");
      if (profiles.sharedAvailable && this._hass.user.is_admin) {
        scopePicker.append(settingMenu(t("Geltungsbereich"), [
          ["personal", t("Mein Benutzerkonto")], ["system", t("Systemweite Vorgaben")],
        ], scope, next => { if (next !== scope) void this.render(next); }));
        scopePicker.hidden = false;
      }
      const inherit = root.querySelector("#inherit");
      if (inherit && profiles.sharedAvailable && profiles.personal !== null) inherit.hidden = false;
      current = (system ? profiles.system : profiles.personal ?? profiles.system) ?? {};
      currentTheme = themeResponse.value ?? this._hass.selectedTheme ?? {};
      field("enabled").checked = current.enabled !== false;
       for (const key of Object.keys(features)) field(key).checked = current[key] === true;
       const swipeOptions = root.querySelector("#swipe-dashboards");
       const dashboardList = root.querySelector("#swipe-dashboard-list");
       const addDashboard = (title, path, checked) => {
         const label = document.createElement("label");
         const input = document.createElement("input");
         input.type = "checkbox";
         input.value = path;
         input.checked = checked;
         label.append(document.createTextNode(title), input);
         dashboardList.append(label);
         return input;
       };
       const all = addDashboard(t("Alle Dashboards"), "", !Array.isArray(current.swipeDashboards));
       const panels = Object.entries(this._hass.panels ?? {}).filter(([, panel]) => panel.component_name === "lovelace");
       const targets = new Map(panels.map(([path, panel]) => [path, panel.title || path]));
       for (const path of current.swipeDashboards ?? []) {
         if (!targets.has(path)) targets.set(path, path);
       }
       const choices = [...targets].map(([path, title]) =>
         addDashboard(title, path, current.swipeDashboards?.includes(path) ?? false));
       const updateSwipeOptions = () => {
         swipeOptions.hidden = !field("dashboardSwipe").checked;
         for (const input of choices) input.disabled = all.checked;
       };
       all.addEventListener("change", updateSwipeOptions);
       field("dashboardSwipe").addEventListener("change", updateSwipeOptions);
       updateSwipeOptions();
        field("backgroundGradients").checked = (current.backgroundGradients ?? current.entityChartTint) !== false;
      fillCurve(temperatureFields, validTemperatureRange(current.temperatureRange)
        ? current.temperatureRange : defaultTemperatureRange);
      const refreshRangeFields = () => {
        const enabled = field("temperatureCurve").checked;
        temperatureFields.hidden = !enabled;
      };
      field("temperatureCurve").addEventListener("change", refreshRangeFields);
      refreshRangeFields();
      for (const [id, rule] of Object.entries(current.entityCurves ?? {})) addRule(id, rule);
      refreshRules();
      field("useAccent").checked = Boolean(current.accent);
      field("accent").value = current.accent ?? "#256ba2";
      for (const key of Object.keys(darkSurfaces)) {
        const color = current.darkSurfaces?.[key];
        if (validSurfaceColor(color)) surfaceColors[key] = color;
        const input = field(`surface-${key}`);
        const reset = root.querySelector(`[data-reset-surface="${key}"]`);
        input.addEventListener("input", () => {
          surfaceColors[key] = input.value;
          renderSurface(key);
        });
        reset.addEventListener("click", () => {
          delete surfaceColors[key];
          renderSurface(key);
        });
        renderSurface(key);
      }
      const themes = Object.keys(this._hass.themes?.themes ?? {}).filter(name => name !== "default");
      if (currentTheme.theme && currentTheme.theme !== "default" && !themes.includes(currentTheme.theme)) {
        themes.push(currentTheme.theme);
      }
      const addMenu = (key, label, options, value) => {
        appearanceValues[key] = value;
        appearance.append(settingMenu(t(label), options, value, next => { appearanceValues[key] = next; }));
      };
      if (!system) {
        addMenu("theme", "HA-Theme", [[serverTheme, t("Server-Vorgabe")], ["default", t("Home Assistant (Original)")],
          ...themes.map(name => [name, name])], currentTheme.theme || serverTheme);
        addMenu("mode", "Darstellung", [["auto", "System"], ["light", t("Hell")], ["dark", t("Dunkel")]],
          currentTheme.dark === undefined ? "auto" : currentTheme.dark ? "dark" : "light");
      }
      addMenu("accentStyle", "Akzentstil", [["vivid", t("Kräftig")], ["theme", t("Originale Theme-Farben")]],
        current.accentStyle === "theme" ? "theme" : "vivid");
      form.hidden = false;
    } catch (error) {
      status.textContent = t("Einstellungen konnten nicht geladen werden: {error}", { error: error.message });
      return;
    }

    const save = async (preferences, theme, mode) => {
      const buttons = form.querySelectorAll("button");
      for (const button of buttons) button.disabled = true;
      try {
        const dark = mode === "auto" ? undefined : mode === "dark";
        const themeChanged = theme !== (currentTheme.theme ?? "");
        if (!system && preferences !== null && (themeChanged || dark !== currentTheme.dark)) {
          const value = { ...currentTheme, theme, dark };
          if (themeChanged) {
            delete value.primaryColor;
            delete value.accentColor;
          }
          await this._hass.callWS({ type: "frontend/set_user_data", key: "theme", value });
        }
        await writePreferences(this._hass, preferences, scope);
        location.reload();
      } catch (error) {
        status.textContent = t("Speichern fehlgeschlagen: {error}", { error: error.message });
        for (const button of buttons) button.disabled = false;
        for (const key of Object.keys(darkSurfaces)) renderSurface(key);
      }
    };
    form.addEventListener("submit", event => {
      event.preventDefault();
      const selected = Object.fromEntries(Object.keys(features).map(key => [key, field(key).checked]));
      const swipeChoices = [...root.querySelectorAll("#swipe-dashboard-list input")];
      if (!swipeChoices[0]?.checked) {
        selected.swipeDashboards = swipeChoices.slice(1).filter(input => input.checked).map(input => input.value);
      }
      selected.enabled = field("enabled").checked;
      selected.backgroundGradients = field("backgroundGradients").checked;
      const showError = (error, message) => {
        search.value = "";
        refreshRules();
        for (let parent = error.parentElement; parent; parent = parent.parentElement) {
          if (parent.localName === "details") parent.open = true;
        }
        error.textContent = message;
        error.hidden = false;
        error.scrollIntoView({ block: "nearest" });
      };
      const invalidRange = fields => {
        showError(fields.querySelector(".curve-error"), t("Die drei Werte müssen aufsteigend sein."));
      };
      const range = readCurve(temperatureFields);
      if (validTemperatureRange(range)) selected.temperatureRange = range;
      else if (selected.temperatureCurve) {
        invalidRange(temperatureFields);
        return;
      }
      const rules = Object.create(null);
      for (const row of curveList.children) {
        const id = row.querySelector("ha-entity-picker").value;
        if (!id) continue;
        if (Object.hasOwn(rules, id)) {
          showError(row.querySelector(".picker-error"), t("Für diese Entität gibt es bereits eine Regel."));
          return;
        }
        const fields = row.querySelector(".curve-fields");
        const rule = readCurve(fields);
        const enabled = row.querySelector("[role=switch]").checked;
        if (enabled && !validTemperatureRange(rule)) {
          invalidRange(fields);
          return;
        }
        rules[id] = { enabled, ...(validTemperatureRange(rule) && rule),
          unit: this._hass.states[id]?.attributes.unit_of_measurement ?? current.entityCurves?.[id]?.unit };
      }
      if (Object.keys(rules).length) selected.entityCurves = rules;
      const { theme, mode, accentStyle } = appearanceValues;
      selected.accentStyle = accentStyle;
      if (field("useAccent").checked) selected.accent = field("accent").value;
      if (Object.keys(surfaceColors).length) selected.darkSurfaces = { ...surfaceColors };
      void save(selected, theme === serverTheme ? "" : theme, mode);
    });
    root.querySelector("#inherit")?.addEventListener("click", () => void save(null));
    root.querySelector("#original")?.addEventListener("click", () =>
      void save({ ...current, enabled: false, original: true }, "default", appearanceValues.mode));
  }
}

customElements.define("material-you-design-settings", MaterialYouDesignSettings);
