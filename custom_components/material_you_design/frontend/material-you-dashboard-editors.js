import { language, translate } from "./i18n.js?v=19";
import { materialButtonStyles } from "./material-you-buttons.js";
import { lightColorCapabilities, supportsMagicHomeWhiteChannel } from "./light-color-capabilities.js?v=2";

const text = (name, label) => ({ name, label, selector: { text: {} } });
const icon = { name: "icon", label: "Symbol", selector: { icon: {} } };
const boolean = (name, label) => ({ name, label, selector: { boolean: {} } });
const entity = (name, label, domain) => ({
  name, label, selector: { entity: { filter: [{ domain }] } },
});

class DashboardEditor extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" }).innerHTML = `
      <style>
        :host { display: block; }
        #editor, .body { display: grid; gap: 12px; }
        details { border: 1px solid var(--divider-color); border-radius: 12px; min-width: 0; }
        summary { padding: 12px; cursor: pointer; font-weight: 600; }
        .body { padding: 0 10px 10px; }
        .actions { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; }
        select {
          font: inherit; color: var(--primary-text-color);
          background: var(--secondary-background-color); border: 1px solid var(--divider-color);
          border-radius: 999px; padding: 7px 12px; min-height: 40px;
        }
        ${materialButtonStyles}
        .studio-button.reorder { min-inline-size: 44px; padding-inline: 0; }
        p { margin: 0; color: var(--secondary-text-color); }
        .color-row { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
        .color-row label { display: flex; align-items: center; gap: 8px; }
        .color-row input { inline-size: 44px; block-size: 36px; cursor: pointer; }
      </style><div id="editor"></div>`;
    this.root = this.shadowRoot.querySelector("#editor");
    this.expanded = new WeakSet();
  }

  set hass(value) {
    const redraw = !this._hass || language(this._hass) !== language(value)
      || (this.config?.entities ?? []).some(({ entity }) =>
        supportsMagicHomeWhiteChannel(this._hass, entity) !== supportsMagicHomeWhiteChannel(value, entity)
      );
    this._hass = value;
    if (redraw && this.config) {
      this.render();
      return;
    }
    for (const control of this.root.querySelectorAll("ha-form, hui-stack-card-editor")) {
      control.hass = value;
    }
  }

  t(message, values) {
    return translate(this._hass, message, values);
  }

  setConfig(config) {
    if (JSON.stringify(this.config) === JSON.stringify(config)) return;
    this.config = structuredClone(config);
    this.render();
  }

  commit(redraw = false) {
    if (redraw) this.render();
    this.dispatchEvent(new CustomEvent("config-changed", {
      detail: { config: structuredClone(this.config) }, bubbles: true, composed: true,
    }));
  }

  form(schema, data, onChange) {
    const form = document.createElement("ha-form");
    form.hass = this._hass;
    form.schema = schema;
    form.computeLabel = field => this.t(field.label);
    let previous = Object.fromEntries(schema.map(({ name }) => [name, data[name]]));
    form.data = previous;
    form.addEventListener("value-changed", event => {
      event.stopPropagation();
      const value = event.detail.value;
      // HA updates form.data before emitting the event.
      if (schema.every(({ name }) => previous[name] === value[name])) return;
      previous = value;
      form.data = value;
      onChange(value);
    });
    return form;
  }

  fill(target, schema, value) {
    for (const { name } of schema) {
      if (value[name] === undefined || value[name] === "") delete target[name];
      else target[name] = value[name];
    }
  }

  layoutField(name) {
    const field = {
      name, label: "Anordnung",
      selector: { select: { mode: "dropdown", options: [
        { value: "auto", label: this.t("Automatisch") },
        { value: "vertical", label: this.t("Untereinander") },
        { value: "horizontal", label: this.t("Nebeneinander") },
      ] } },
    };
    return this.form([field], { [name]: this.config[name] ?? "auto" }, value => {
      if (value[name] === "vertical" || value[name] === "horizontal") this.config[name] = value[name];
      else delete this.config[name];
      this.commit();
    });
  }

  button(label, action, disabled = false, hint = label) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "studio-button";
    button.dataset.variant = ["↑", "↓", "Entfernen", "Standard"].includes(label) ? "outlined" : "tonal";
    button.classList.toggle("reorder", label === "↑" || label === "↓");
    button.textContent = this.t(label);
    button.title = this.t(hint);
    button.setAttribute("aria-label", this.t(hint));
    button.disabled = disabled;
    button.addEventListener("click", action);
    return button;
  }

  order(list, item, label, remove = () => {}) {
    const toolbar = document.createElement("div");
    toolbar.className = "actions";
    const index = list.indexOf(item);
    const move = direction => {
      list.splice(index, 1);
      list.splice(index + direction, 0, item);
      this.commit(true);
    };
    const values = { item: this.t(label) };
    toolbar.append(
      this.button("↑", () => move(-1), index === 0, this.t("{item} nach oben", values)),
      this.button("↓", () => move(1), index === list.length - 1, this.t("{item} nach unten", values)),
      this.button("Entfernen", () => {
        list.splice(index, 1);
        remove();
        this.commit(true);
      }, false, this.t("{item} entfernen", values)),
    );
    return toolbar;
  }

  fold(item, label) {
    const details = document.createElement("details");
    details.open = this.expanded.has(item);
    const summary = document.createElement("summary");
    summary.textContent = label;
    const body = document.createElement("div");
    body.className = "body";
    details.append(summary, body);
    details.addEventListener("toggle", () => {
      if (details.open) this.expanded.add(item);
      else this.expanded.delete(item);
    });
    return { details, summary, body };
  }
}

class OutletBoardEditor extends DashboardEditor {
  connectedCallback() {
    for (const fields of this.root.querySelectorAll(".outlet-colors")) {
      fields.dispatchEvent(new Event("inherited-color-changed"));
    }
  }

  titleSize() {
    return {
      name: "title_size", label: "Größe der Überschrift",
      selector: { select: { mode: "dropdown", options: [
        { value: "small", label: this.t("Klein") },
        { value: "medium", label: this.t("Mittel") },
        { value: "large", label: this.t("Groß") },
      ] } },
    };
  }

  render() {
    const savedGroups = this.config.groups;
    if (Array.isArray(savedGroups) && (savedGroups.length === 0 || (
      savedGroups.length === 1 && Object.keys(savedGroups[0]).every(key => key === "outlets")
      && !savedGroups[0].outlets?.length
    ))) {
      delete this.config.groups;
      this.config.outlets ??= [{}];
      if (!this.config.title && !this.config.power && !this.config.energy) {
        this.config.show_overview ??= false;
        this.config.show_title ??= false;
      }
    }
    const groups = this.config.groups;
    const previousOptions = this.root.querySelector("[data-board-options]");
    if (previousOptions?.open) this.expanded.add(this.boardOptions);
    else if (previousOptions) this.expanded.delete(this.boardOptions);
    this.root.replaceChildren();
    const advanced = this.fold(this.boardOptions, this.t("Optionen"));
    advanced.details.setAttribute("data-board-options", "");
    if (!groups) {
      this.config.outlets ??= [];
      const quick = { outlets: this.config.outlets };
      for (const item of quick.outlets) this.root.append(this.outletPanel(quick, item, advanced.body));
      this.root.append(this.addOutletButton(quick, "+ Schalter"));
    }
    if (groups || this.config.outlets.length > 1) {
      const placement = groups ? advanced.body : this.root;
      placement.append(this.layoutField("outlet_layout"));
    }

    const headingVisible = this.config.show_overview !== false && this.config.show_title !== false;
    const headingTarget = groups ? this.root : advanced.body;
    headingTarget.prepend(this.form([boolean("show_title", "Überschrift anzeigen")], {
      show_title: headingVisible,
    }, ({ show_title }) => {
      this.config.show_title = show_title === true;
      if (show_title) this.config.show_overview = true;
      this.commit(true);
    }));
    if (headingVisible) {
      const headingFields = [
        text("title", groups ? "Überschrift (Standard: Steckdosen)" : "Überschrift (Standard: Schalter)"),
        this.titleSize(),
      ];
      const heading = this.form(headingFields, { ...this.config, title_size: this.config.title_size ?? "medium" }, value => {
        this.fill(this.config, headingFields, value);
        this.commit();
      });
      headingTarget.children[0].after(heading);
    }

    const summaryFields = [
      boolean("show_overview", "Übersicht anzeigen"),
      boolean("show_title_icon", "Symbol neben der Überschrift anzeigen"),
      { ...icon, name: "title_icon", label: "Symbol der Übersicht" },
      entity("power", "Übersicht · aktuelle Gesamtleistung", "sensor"),
      text("power_label", "Beschriftung der Gesamtleistung"),
      entity("energy", "Übersicht · Verbrauch heute", "sensor"),
      text("energy_label", "Beschriftung des Gesamtverbrauchs"),
    ];
    advanced.body.append(this.form(summaryFields, {
      ...this.config, show_overview: this.config.show_overview !== false,
      show_title_icon: this.config.show_title_icon !== false,
    }, value => {
      const wasVisible = this.config.show_overview !== false;
      this.fill(this.config, summaryFields, value);
      this.commit(wasVisible !== value.show_overview);
    }));
    const roles = [
      ["general", "Normale Steckdosen"], ["parent", "Übergeordnete Steckdosen"], ["child", "Angeschlossene Geräte"],
    ];
    for (const [role, label] of groups ? roles : roles.slice(0, 1)) {
      const panel = this.fold(this.colorPanels[role], this.t("Farben · {group}", { group: this.t(label) }));
      panel.body.append(this.colorFields(this.config.colors?.[role], (state, color) => {
        this.setColor(this.config, role, state, color);
        for (const fields of this.root.querySelectorAll(`[data-outlet-role="${role}"]`)) {
          fields.dispatchEvent(new Event("inherited-color-changed"));
        }
      }, "Theme-Standard", state => this.themeColor(state)));
      advanced.body.append(panel.details);
    }
    this.root.append(advanced.details);

    if (!groups) {
      advanced.body.append(this.button("In Bereiche gliedern", () => {
        const group = { show_title: false, outlets: this.config.outlets };
        this.config.groups = [group];
        delete this.config.outlets;
        this.expanded.add(group);
        this.commit(true);
      }));
      return;
    }

    for (const group of groups) {
      group.outlets ??= [];
      const panel = this.fold(group, group.name || this.t("Neuer Bereich"));
      const groupFields = [
        text("name", "Bereichsname"), boolean("show_title", "Bereichsüberschrift anzeigen"),
        this.titleSize(),
        icon, boolean("show_icon", "Bereichssymbol anzeigen"),
        boolean("show_children_title", "Überschrift für angeschlossene Geräte anzeigen"),
        text("children_title", "Überschrift für angeschlossene Geräte"),
      ];
      const parentFields = [{
        name: "parent", label: "Übergeordnete Steckdose (optional)",
        selector: { select: { mode: "dropdown", options: [
          { value: "", label: this.t("Keine") },
          ...group.outlets.filter(item => item.entity).map(item => ({
            value: item.entity, label: item.name || item.entity,
          })),
        ] } },
      }];
      panel.body.append(
        this.form(groupFields, {
          ...group, title_size: group.title_size ?? "medium", show_title: group.show_title !== false, show_icon: group.show_icon !== false,
          show_children_title: group.show_children_title !== false,
        }, value => {
          this.fill(group, groupFields, value);
          panel.summary.textContent = group.name || this.t("Neuer Bereich");
          this.commit();
        }),
        this.form(parentFields, { parent: group.parent || "" }, value => {
          this.fill(group, parentFields, value);
          this.commit(true);
        }),
        this.order(groups, group, "Bereich"),
      );
      for (const item of group.outlets) panel.body.append(this.outletPanel(group, item));
      panel.body.append(this.addOutletButton(group));
      this.root.append(panel.details);
    }
    this.root.append(this.button("+ Bereich", () => {
      const group = { show_title: false, outlets: [] };
      groups.push(group);
      this.expanded.add(group);
      this.commit(true);
    }));
  }

  addOutletButton(group, label = "+ Steckdose") {
    return this.button(label, () => {
      const item = {};
      group.outlets.push(item);
      if (this.config.groups) {
        this.expanded.add(group);
        this.expanded.add(item);
      }
      this.commit(true);
    });
  }

  outletPanel(group, item, options) {
    const label = () => item.name || this._hass?.states?.[item.entity]?.attributes.friendly_name
      || item.entity || this.t(options ? "Schalter {number}" : "Neue Steckdose", { number: group.outlets.indexOf(item) + 1 });
    const panel = this.fold(item, label());
    const device = entity("entity", options ? "Schalter {number}" : "Steckdose", ["switch", "input_boolean"]);
    if (options) device.label = this.t(device.label, { number: group.outlets.indexOf(item) + 1 });
    const fields = [
      ...(options ? [] : [device]), text("name", "Anzeigename"), icon,
      boolean("show_icon", "Gerätesymbol anzeigen"),
      boolean("show_state", "An/Aus-Text anzeigen"),
      entity("power", "Leistungssensor (optional)", "sensor"),
      text("power_label", "Beschriftung der Leistung"),
      entity("energy", "Tagesverbrauchssensor (optional)", "sensor"),
      text("energy_label", "Beschriftung des Verbrauchs"),
      entity("weekly_energy", "Wochenverbrauchssensor (optional)", "sensor"),
      entity("monthly_energy", "Monatsverbrauchssensor (optional)", "sensor"),
      boolean("confirm_switch", "Ein- und Ausschalten bestätigen"),
    ];
    const clearParent = () => {
      if (group.parent === item.entity) delete group.parent;
    };
    const toolbar = this.order(group.outlets, item, "Steckdose", clearParent);
    if (this.config.groups?.length > 1) {
      const move = document.createElement("select");
      move.setAttribute("aria-label", this.t("Steckdose in einen anderen Bereich verschieben"));
      move.add(new Option(this.t("Verschieben nach …"), ""));
      this.config.groups.forEach((destination, index) => {
        if (destination !== group) move.add(new Option(destination.name || this.t("Neuer Bereich"), String(index)));
      });
      move.addEventListener("change", () => {
        if (move.value === "") return;
        const destination = this.config.groups[Number(move.value)];
        clearParent();
        group.outlets.splice(group.outlets.indexOf(item), 1);
        destination.outlets.push(item);
        this.expanded.add(destination);
        this.commit(true);
      });
      toolbar.append(move);
    }
    const role = !group.parent ? "general" : group.parent === item.entity ? "parent" : "child";
    const colors = this.colorFields(item.colors, (state, color) => {
      this.setColor(item, null, state, color);
    }, "Standard der Geräteart", state => this.config.colors?.[role]?.[state] ?? this.themeColor(state));
    colors.dataset.outletRole = role;
    panel.body.append(this.form(fields, {
      ...item, confirm_switch: item.confirm_switch !== false,
      show_icon: item.show_icon !== false, show_state: item.show_state !== false,
    }, value => {
      const previousEntity = item.entity;
      this.fill(item, fields, value);
      if (previousEntity && group.parent === previousEntity) group.parent = item.entity;
      panel.summary.textContent = label();
      this.commit(previousEntity !== item.entity);
    }), colors, toolbar);
    if (options) {
      options.append(panel.details);
      return this.form([device], item, value => {
        this.fill(item, [device], value);
        panel.summary.textContent = label();
        this.commit();
      });
    }
    return panel.details;
  }

  boardOptions = {};
  colorPanels = { general: {}, parent: {}, child: {} };

  themeColor(state) {
    const fallback = state === "on" ? "#256ba2" : this._hass?.themes?.darkMode ? "#0e0f16" : "#f5f6f8";
    if (!this.isConnected) return fallback;
    const sample = document.createElement("span");
    const surface = "var(--md-sys-color-surface-container, var(--card-background-color))";
    sample.style.backgroundColor = state === "on"
      ? `var(--md-sys-color-secondary-container, ${surface})` : surface;
    this.shadowRoot.append(sample);
    const color = getComputedStyle(sample).backgroundColor;
    sample.remove();
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 1;
    const context = canvas.getContext("2d");
    context.fillStyle = color;
    context.fillRect(0, 0, 1, 1);
    const [red, green, blue, alpha] = context.getImageData(0, 0, 1, 1).data;
    return alpha ? `#${[red, green, blue].map(channel => channel.toString(16).padStart(2, "0")).join("")}` : fallback;
  }

  colorFields(colors, change, fallback, inheritedColor) {
    const fields = document.createElement("div");
    fields.className = "body outlet-colors";
    for (const [state, name] of [["on", "Farbe bei An"], ["off", "Farbe bei Aus"]]) {
      const row = document.createElement("div");
      row.className = "color-row";
      const label = document.createElement("label");
      const input = document.createElement("input");
      input.type = "color";
      const value = document.createElement("span");
      let selected = /^#[0-9a-f]{6}$/i.test(colors?.[state] ?? "") ? colors[state].toLowerCase() : undefined;
      const reset = this.button("Zurücksetzen", () => {
        selected = undefined;
        render();
        change(state, null);
      }, false, this.t("{name} zurücksetzen", { name: this.t(name) }));
      const render = () => {
        const custom = /^#[0-9a-f]{6}$/.test(selected ?? "");
        const inherited = custom ? selected : inheritedColor(state);
        const color = /^#[0-9a-f]{6}$/i.test(inherited) ? inherited.toLowerCase() : this.themeColor(state);
        if (input.value !== color) input.value = color;
        value.textContent = custom ? input.value.toUpperCase() : this.t(fallback);
        reset.disabled = !custom;
      };
      render();
      fields.addEventListener("inherited-color-changed", render);
      const selectColor = () => {
        if (selected === input.value) return;
        selected = input.value;
        render();
        change(state, selected);
      };
      input.addEventListener("input", selectColor);
      input.addEventListener("change", selectColor);
      label.append(this.t(name), input);
      row.append(label, value, reset);
      fields.append(row);
    }
    return fields;
  }

  setColor(target, role, state, color) {
    target.colors ??= {};
    const colors = role ? (target.colors[role] ??= {}) : target.colors;
    if (color) colors[state] = color;
    else delete colors[state];
    if (role && !Object.keys(colors).length) delete target.colors[role];
    if (!Object.keys(target.colors).length) delete target.colors;
    this.commit();
  }
}

class LightGridEditor extends DashboardEditor {
  lightOptions = {};

  render() {
    const dynamic = Boolean(this.config.list_entity) && !Array.isArray(this.config.entities);
    const previousOptions = this.root.querySelector("[data-light-options]");
    if (previousOptions?.open) this.expanded.add(this.lightOptions);
    else if (previousOptions) this.expanded.delete(this.lightOptions);
    const options = this.fold(this.lightOptions, this.t("Optionen"));
    options.details.setAttribute("data-light-options", "");
    const source = [entity("list_entity", "Automatische Geräteliste (optional)", "sensor")];
    const design = [{
      name: "design",
      label: "Design",
      selector: { select: { options: [
        { value: "classic", label: this.t("Klassisch") },
        { value: "google-home", label: "Google Home" },
      ] } },
    }];
    if (this.config.design === "google-home") design.push({
      name: "brightness_fill",
      label: "Farbe des Helligkeitsreglers",
      selector: { select: { options: [
        { value: "white", label: this.t("Warmweiß (Google Home)") },
        { value: "light", label: this.t("Lichtfarbe") },
      ] } },
    }, {
      name: "brightness_drag",
      label: "Helligkeit beim Schieben",
      selector: { select: { options: [
        { value: "direct", label: this.t("Direkt (Fingerposition)") },
        { value: "relative", label: this.t("Relativ (ab aktueller Helligkeit)") },
      ] } },
    });
    this.root.replaceChildren();
    options.body.append(this.form(design, {
      design: this.config.design ?? "classic",
      brightness_fill: this.config.brightness_fill ?? "light",
      brightness_drag: this.config.brightness_drag ?? "direct",
    }, value => {
      const designChanged = value.design !== (this.config.design ?? "classic");
      if (value.design === "google-home") this.config.design = value.design;
      else delete this.config.design;
      if (value.brightness_fill === "white") this.config.brightness_fill = "white";
      else if (!designChanged) delete this.config.brightness_fill;
      if (value.brightness_drag === "relative") this.config.brightness_drag = "relative";
      else if (!designChanged) delete this.config.brightness_drag;
      this.commit(designChanged);
    }), this.form(source, this.config, value => {
      this.fill(this.config, source, value);
      if (value.list_entity) delete this.config.entities;
      else this.config.entities ??= [];
      this.commit(true);
    }));
    if (!dynamic && !this.config.entities?.length) this.config.entities = [{}];
    const items = dynamic ? [] : this.config.entities;
    if (dynamic) {
      const list = this._hass?.states[this.config.list_entity]?.attributes.geraete || {};
      const names = this.config.names || {};
      const icons = this.config.icons || {};
      for (const id of new Set([...Object.keys(list), ...Object.keys(names), ...Object.keys(icons)])) {
        items.push({ entity: id, name: names[id], icon: icons[id] });
      }
      const help = document.createElement("p");
      help.textContent = this.t("Die Geräteliste legt fest, welche Geräte angezeigt werden. Hier kannst du deren Namen und Symbole ändern.");
      this.root.append(help);
    }
    for (const [index, item] of items.entries()) {
      const deviceLabel = this.t("Lampe {number}", { number: index + 1 });
      const label = () => item.name || this._hass?.states?.[item.entity]?.attributes.friendly_name
        || item.entity || deviceLabel;
      const panel = this.fold(item, label());
      const fields = [text("name", "Anzeigename"), icon];
      const isLight = item.entity?.startsWith("light.");
      const { known, color, temperature } = lightColorCapabilities(this._hass?.states?.[item.entity]);
      if (!dynamic) {
        if (isLight && (!known || color || temperature)) {
          fields.push(boolean("color_controls", !known || color && temperature
            ? "Farbe und Farbtemperatur" : color ? "Farbe" : "Farbtemperatur"));
        }
        if (isLight && supportsMagicHomeWhiteChannel(this._hass, item.entity)) {
          fields.push(entity("warm_white_button", "Weißkanal-Helfer (optional)", "input_button"));
        }
      }
      panel.body.append(this.form(fields, item, value => {
        this.fill(item, fields, value);
        if (dynamic) {
          for (const [field, map] of [["name", "names"], ["icon", "icons"]]) {
            this.config[map] ??= {};
            if (item[field]) this.config[map][item.entity] = item[field];
            else delete this.config[map][item.entity];
          }
        }
        panel.summary.textContent = label();
        this.commit();
      }));
      if (!dynamic) {
        if (isLight && (!known || color)) this.renderPresets(panel.body, item);
        panel.body.append(this.order(items, item, "Gerät"));
      }
      options.body.append(panel.details);
      if (!dynamic) {
        const device = entity("entity", deviceLabel, ["light", "switch"]);
        this.root.append(this.form([device], item, value => {
          this.fill(item, [device], value);
          this.commit(true);
        }));
      }
    }
    if (!dynamic) this.root.append(this.button("+ Lampe", () => {
      items.push({});
      this.commit(true);
    }));
    if (dynamic || items.length > 1) this.root.append(this.layoutField("light_layout"));
    this.root.append(options.details);
  }

  renderPresets(body, item) {
    const presets = item.color_presets ?? [];
    for (const preset of presets) {
      const label = () => preset.name || `RGB ${(preset.rgb_color ?? []).join(", ")}`;
      const panel = this.fold(preset, label());
      const fields = [
        text("name", "Anzeigename"),
        { name: "rgb_color", label: "Farbe", selector: { color_rgb: {} } },
        { name: "brightness", label: "Helligkeit (0–255)", selector: { number: { min: 0, max: 255, mode: "box" } } },
        { name: "transition", label: "Übergang (Sekunden)", selector: { number: { min: 0, step: 0.1, mode: "box" } } },
      ];
      panel.body.append(this.form(fields, preset, value => {
        this.fill(preset, fields, value);
        panel.summary.textContent = label();
        this.commit();
      }), this.order(presets, preset, "Farbpunkt"));
      body.append(panel.details);
    }
    body.append(this.button("+ Farbpunkt", () => {
      item.color_presets = presets;
      const preset = { rgb_color: [255, 255, 255] };
      presets.push(preset);
      this.expanded.add(preset);
      this.commit(true);
    }));
  }
}

class AccordionEditor extends DashboardEditor {
  render() {
    const groups = this.config.groups;
    this.root.replaceChildren();
    for (const group of groups) {
      const panel = this.fold(group, group.title || this.t("Neuer Klappbereich"));
      const fields = [icon];
      panel.body.append(this.form(fields, group, value => {
        this.fill(group, fields, value);
        this.commit();
      }), this.order(groups, group, "Klappbereich"));
      const openEditor = () => {
        if (!panel.details.open || panel.body.querySelector("hui-stack-card-editor")) return;
        const stack = document.createElement("hui-stack-card-editor");
        stack.hass = this._hass;
        stack.lovelace = this.lovelace;
        stack.setConfig({ type: "vertical-stack", title: group.title, cards: group.cards });
        stack.addEventListener("config-changed", event => {
          event.stopPropagation();
          const { title, cards } = event.detail.config;
          group.title = title || "";
          group.cards = cards;
          panel.summary.textContent = group.title || this.t("Neuer Klappbereich");
          this.commit();
        });
        panel.body.append(stack);
      };
      panel.details.addEventListener("toggle", openEditor);
      openEditor();
      this.root.append(panel.details);
    }
    this.root.append(this.button("+ Klappbereich", () => {
      const group = { title: "", cards: [] };
      groups.push(group);
      this.expanded.add(group);
      this.commit(true);
    }));
  }

  get lovelace() {
    return this._lovelace;
  }

  set lovelace(value) {
    this._lovelace = value;
    for (const stack of this.root.querySelectorAll("hui-stack-card-editor")) stack.lovelace = value;
  }
}

export async function createDashboardEditor(kind) {
  const helpers = await window.loadCardHelpers();
  const nativeType = kind === "accordion" ? "vertical-stack" : "tile";
  helpers.createCardElement(nativeType === "tile" ? { type: "tile", entity: "sensor.example" } : { type: nativeType, cards: [] });
  const native = await customElements.whenDefined(`hui-${nativeType}-card`);
  if (!customElements.get("ha-form") || kind === "accordion" && !customElements.get("hui-stack-card-editor")) {
    await native.getConfigElement?.();
    await native.getConfigEditor?.();
  }
  const editors = { outlets: OutletBoardEditor, lights: LightGridEditor, accordion: AccordionEditor };
  const tag = `material-you-${kind}-editor`;
  if (!customElements.get(tag)) customElements.define(tag, editors[kind]);
  return document.createElement(tag);
}

