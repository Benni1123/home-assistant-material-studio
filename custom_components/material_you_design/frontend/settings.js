import { cardFeatures, features, readPreferences, writePreferences } from "./preferences.js?v=2";
import { translate } from "./i18n.js?v=2";
import { darkSurfaces, validSurfaceColor } from "./dark-surfaces.js";

function switches(cards, t) {
  return Object.entries(features).filter(([key]) => cardFeatures.has(key) === cards)
    .map(([key, [title, description]]) => `
      <label><span>${t(title)}<small>${t(description)}</small></span>
        <input type="checkbox" role="switch" name="${key}">
      </label>`).join("");
}

class MaterialYouDesignSettings extends HTMLElement {
  set hass(hass) {
    this._hass = hass;
    if (this.isConnected && !this.shadowRoot && hass?.user) void this.render();
  }

  connectedCallback() {
    if (this._hass?.user && !this.shadowRoot) void this.render();
  }

  async render() {
    const t = (message, values) => translate(this._hass, message, values);
    const root = this.attachShadow({ mode: "open" });
    root.innerHTML = `
      <style>
        :host {
          display: block; color: var(--md-sys-color-on-surface, var(--primary-text-color));
          --panel-surface: var(--md-sys-color-surface-container-low, var(--card-background-color));
          --control-surface: var(--md-sys-color-surface-container-high, var(--secondary-background-color));
          --panel-primary: var(--md-sys-color-primary, var(--primary-color));
          --panel-on-primary: var(--md-sys-color-on-primary, var(--text-primary-color));
        }
        ha-menu-button { margin-inline-end: 8px; }
        header { display: flex; align-items: center; padding: 8px 16px; }
        h1 { margin: 0; font-size: 1.35rem; }
        main { max-width: 660px; margin: auto; padding: 16px; }
        form:not([hidden]) { display: grid; gap: 12px; }
        label { display: flex; min-height: 48px; gap: 12px; align-items: center; justify-content: space-between;
          padding: 6px 14px; border-radius: 20px; background: var(--panel-surface); }
        small { display: block; color: var(--secondary-text-color); margin-top: 4px; }
        fieldset { border: 0; margin: 0; padding: 0; min-width: 0; display: grid; gap: 4px; }
        h2 { font-size: 1.1rem; font-weight: 500; margin: 8px 8px 4px; }
        input[role=switch] { appearance: none; flex: 0 0 52px; height: 32px; border-radius: 999px;
          border: 2px solid var(--md-sys-color-outline, var(--divider-color));
          background: var(--control-surface); position: relative; cursor: pointer; }
        input[role=switch]::after { content: ""; position: absolute; inset: 6px auto auto 6px;
          width: 16px; height: 16px; border-radius: 50%;
          background: var(--md-sys-color-outline, var(--secondary-text-color)); }
        input[role=switch]:checked { background: var(--panel-primary); border-color: transparent; }
        input[role=switch]:checked::after { inset: 2px auto auto 22px; width: 24px; height: 24px;
          background: var(--panel-on-primary); }
        input, button, select { font: inherit; }
        input:focus-visible, button:focus-visible, select:focus-visible { outline: 2px solid var(--primary-color); outline-offset: 3px; }
        select { max-width: 58%; min-height: 40px; padding: 6px 12px; border: 0;
          border-radius: 999px; color: inherit; background: var(--control-surface); }
        input[type=color] { border-radius: 999px; border: 0; background: var(--control-surface); }
        button { min-height: 40px; padding: 8px 20px; cursor: pointer; border: 0;
          border-radius: 999px; background: var(--control-surface); color: inherit; }
        button[type=submit] { background: var(--panel-primary); color: var(--panel-on-primary); }
        button:disabled { opacity: .5; cursor: default; }
        .actions { display: flex; gap: 12px; flex-wrap: wrap; margin-block: 4px; }
        .dark-surfaces { display: grid; gap: 8px; border-radius: 20px; padding: 14px; background: var(--panel-surface); }
        .dark-surfaces summary { cursor: pointer; }
        .dark-surfaces fieldset { margin-block-start: 10px; }
        .surface-row { display: flex; align-items: center; flex-wrap: wrap; gap: 8px; }
        .surface-row label { padding: 0; min-height: 40px; flex: 1 1 220px; background: transparent; }
        .surface-row input { width: 52px; height: 36px; cursor: pointer; }
        .surface-row button { padding-inline: 12px; }
        .surface-preview { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; padding: 14px;
          margin-block-start: 10px; border-radius: 20px; background: var(--preview-page); color: #fff; }
        .preview-card, .preview-overlay { display: flex; align-items: center; gap: 8px; padding: 8px 12px;
          border-radius: 14px; background: var(--preview-card); }
        .preview-card svg { width: 36px; height: 36px; }
        .preview-card path { fill: none; stroke: var(--preview-track); stroke-width: 6px; stroke-linecap: round; }
        .preview-overlay { background: var(--preview-overlay); }
        a { color: var(--primary-color); }
      </style>
      <header><ha-menu-button></ha-menu-button><h1>Material Studio</h1></header>
      <main>
        <p>${t("Wähle die Anpassungen für dein Benutzerkonto. Änderungen laden den Browser-Tab neu.")}</p>
        <form hidden>
          <label><span>${t("Globale Material-You-Anpassungen")}<small>${t("Farben, dunkle Flächen, Dialoge und Navigation. Karten bleiben separat einstellbar.")}</small></span><input type="checkbox" role="switch" name="enabled"></label>
          <fieldset>
            <h2>${t("Globale Anpassungen")}</h2>
            ${switches(false, t)}
            <label>${t("Akzentstil")}<select name="accentStyle"><option value="vivid">${t("Kräftig")}</option>
              <option value="theme">${t("Originale Theme-Farben")}</option></select></label>
            <label><span>${t("Eigener Akzent")}<small>${t("Optional für kräftige Farben")}</small></span>
              <span><input type="checkbox" name="useAccent" aria-label="${t("Eigenen Akzent verwenden")}">
             <input type="color" name="accent" aria-label="${t("Akzentfarbe")}"></span>
             </label>
             <details class="dark-surfaces">
               <summary>${t("Dunkle Flächen anpassen")}</summary>
               <small>${t("Gilt im Dunkelmodus mit „Farben und Flächen“. Ohne eigene Farbe gilt der bisherige Standard.")}</small>
               <fieldset>
                 ${Object.entries(darkSurfaces).map(([key, [title]]) => `
                   <div class="surface-row">
                     <label>${t(title)}<input type="color" name="surface-${key}"></label>
                     <button type="button" data-reset-surface="${key}" aria-label="${t("{name}: Standard wiederherstellen", { name: t(title) })}">${t("Standard")}</button>
                   </div>`).join("")}
               </fieldset>
               <div class="surface-preview" aria-label="${t("Live-Vorschau")}">
                 <div class="preview-card">
                   <svg viewBox="0 0 40 40" aria-hidden="true"><path d="M 9 31 A 16 16 0 1 1 31 31"/></svg>
                   <span>24 °C</span>
                 </div>
                 <div class="preview-overlay">${t("Menüs und Dialoge")}</div>
               </div>
             </details>
          </fieldset>
          <fieldset>
            <h2>${t("Dashboard-Karten")}</h2>
            ${switches(true, t)}
          </fieldset>
          <label>${t("HA-Theme")}<select name="theme"><option value="">${t("Server-Vorgabe")}</option>
            <option value="default">${t("Home Assistant (Original)")}</option></select></label>
          <label>${t("Darstellung")}<select name="mode"><option value="auto">System</option>
            <option value="light">${t("Hell")}</option><option value="dark">${t("Dunkel")}</option></select></label>
          <div class="actions">
            <button type="submit">${t("Speichern")}</button>
            <button type="button" id="original">${t("HA-Original wiederherstellen")}</button>
          </div>
        </form>
        <p>${t("„HA-Original“ schaltet auch die mitgelieferten Karten auf Standardvarianten um und wählt das Original-Theme. Normales Speichern aktiviert wieder deine oben gewählten Karten.")}</p>
        <p role="status"></p>
      </main>`;
    const form = root.querySelector("form");
    const status = root.querySelector("[role=status]");
    const field = name => form.elements.namedItem(name);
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
      const [preferences, themeResponse] = await Promise.all([
        readPreferences(this._hass),
        this._hass.callWS({ type: "frontend/get_user_data", key: "theme" }),
      ]);
      current = preferences;
      currentTheme = themeResponse.value ?? this._hass.selectedTheme ?? {};
      field("enabled").checked = current.enabled !== false;
      for (const key of Object.keys(features)) field(key).checked = current[key] === true;
      field("accentStyle").value = current.accentStyle === "theme" ? "theme" : "vivid";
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
      for (const name of Object.keys(this._hass.themes?.themes ?? {})) {
        if (name !== "default") field("theme").add(new Option(name, name));
      }
      field("theme").value = currentTheme.theme ?? "";
      field("mode").value = currentTheme.dark === undefined ? "auto" : currentTheme.dark ? "dark" : "light";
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
        if (themeChanged || dark !== currentTheme.dark) {
          const value = { ...currentTheme, theme, dark };
          if (themeChanged) {
            delete value.primaryColor;
            delete value.accentColor;
          }
          await this._hass.callWS({ type: "frontend/set_user_data", key: "theme", value });
        }
        await writePreferences(this._hass, preferences);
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
      selected.enabled = field("enabled").checked;
      selected.accentStyle = field("accentStyle").value;
      if (field("useAccent").checked) selected.accent = field("accent").value;
      if (Object.keys(surfaceColors).length) selected.darkSurfaces = { ...surfaceColors };
      void save(selected, field("theme").value, field("mode").value);
    });
    root.querySelector("#original").addEventListener("click", () =>
      void save({ ...current, enabled: false, original: true }, "default", field("mode").value));
  }
}

customElements.define("material-you-design-settings", MaterialYouDesignSettings);
