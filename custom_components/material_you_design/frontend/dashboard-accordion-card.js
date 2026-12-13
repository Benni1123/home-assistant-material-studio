import { withOriginalCard } from "./card-appearance.js";
import { language, translate } from "./i18n.js";

class DashboardAccordionCard extends HTMLElement {
  static async getConfigElement() {
    const { createDashboardEditor } = await import("./material-you-dashboard-editors.js?v=23");
    return createDashboardEditor("accordion");
  }

  static getStubConfig() {
    return { type: "custom:dashboard-accordion-card", groups: [] };
  }

  constructor() {
    super();
    this.attachShadow({ mode: "open" }).innerHTML = `
      <style>
        details + details { border-top: 1px solid var(--divider-color); }
        summary {
          display: flex;
          align-items: center;
          gap: 12px;
          min-height: 48px;
          padding: 0 16px;
          box-sizing: border-box;
          list-style: none;
          cursor: pointer;
          font-weight: 500;
        }
        summary::-webkit-details-marker { display: none; }
        summary:focus-visible { outline: 2px solid var(--primary-color); outline-offset: -3px; }
        summary ha-icon { color: var(--secondary-text-color); flex: none; }
        .chevron { margin-inline-start: auto; }
        details[open] .chevron { transform: rotate(180deg); }
        .content { padding: 0 8px 8px; }
        .error { padding: 8px; color: var(--error-color); }

        @media (prefers-reduced-motion: no-preference) {
          .chevron { transition: transform 220ms ease; }
          @supports (interpolate-size: allow-keywords) and selector(details::details-content) {
            details::details-content {
              interpolate-size: allow-keywords;
              block-size: 0;
              overflow: clip;
              transition: block-size 240ms ease, content-visibility 240ms allow-discrete;
            }
            details[open]::details-content { block-size: auto; }
          }
        }
      </style>
      <ha-card></ha-card>`;
    this.container = this.shadowRoot.querySelector("ha-card");
  }

  setConfig(config) {
    if (!Array.isArray(config.groups) || config.groups.some(group => !Array.isArray(group.cards))) {
      throw new Error(translate(this._hass, "Jede Gruppe braucht eine Kartenliste."));
    }

    this.container.replaceChildren(...config.groups.map(group => {
      const section = document.createElement("details");
      section.name = "dashboard-accordion";
      section.innerHTML = `
        <summary><ha-icon class="category"></ha-icon><span></span>
          <ha-icon class="chevron" icon="mdi:chevron-down" aria-hidden="true"></ha-icon>
        </summary>
        <div class="content"></div>`;
      section.querySelector(".category").setAttribute("icon", group.icon || "mdi:folder-outline");
      section.querySelector("span").textContent = group.title || translate(this._hass, "Klappbereich");
      section.toggleAttribute("data-default-title", !group.title);
      const content = section.querySelector(".content");
      section.addEventListener("toggle", () => {
        if (section.open) this.loadGroup(content, group.cards);
        this.dispatchEvent(new Event("iron-resize", { bubbles: true, composed: true }));
      });
      return section;
    }));
  }

  async loadGroup(content, cards) {
    if (content.childElementCount || content.dataset.loading) return;
    content.dataset.loading = "true";
    try {
      const helpers = await window.loadCardHelpers();
      const stack = helpers.createCardElement({ type: "vertical-stack", cards });
      stack.hass = this._hass;
      content.append(stack);
    } catch (error) {
      const message = document.createElement("div");
      message.className = "error";
      message.textContent = translate(this._hass, "Karten konnten nicht geladen werden: {error}", { error: error.message });
      content.append(message);
    } finally {
      delete content.dataset.loading;
      this.dispatchEvent(new Event("iron-resize", { bubbles: true, composed: true }));
    }
  }

  set hass(hass) {
    const changed = language(this._hass) !== language(hass);
    this._hass = hass;
    if (changed) {
      for (const title of this.container.querySelectorAll("[data-default-title] summary span")) {
        title.textContent = translate(hass, "Klappbereich");
      }
    }
    for (const stack of this.container.querySelectorAll(".content > hui-vertical-stack-card")) {
      stack.hass = hass;
    }
  }

  getCardSize() {
    return this.container.children.length;
  }
}

if (!customElements.get("dashboard-accordion-card")) {
  customElements.define("dashboard-accordion-card", withOriginalCard(DashboardAccordionCard, "accordions", config => ({
    type: "vertical-stack",
    cards: config.groups.map(group => ({ type: "vertical-stack", title: group.title, cards: group.cards })),
  })));
  (window.customCards ??= []).push({
    type: "dashboard-accordion-card", name: `Material You · ${translate(null, "Klappbereiche")}`,
    description: translate(null, "Normale Dashboard-Karten in aufklappbaren Bereichen."), preview: true,
  });
}
