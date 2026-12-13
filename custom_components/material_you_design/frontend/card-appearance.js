// Keep the card configuration and editor while choosing which card renders it.
export function withOriginalCard(Card, feature, original, createStyled) {
  if (!createStyled) {
    const tag = `material-you-design-${Card.name.replace(/([a-z])([A-Z])/g, "$1-$2").toLowerCase()}`;
    customElements.define(tag, Card);
    createStyled = config => {
      const card = document.createElement(tag);
      card.setConfig(config);
      return card;
    };
  }
  return class extends HTMLElement {
    static getConfigElement = Card.getConfigElement?.bind(Card);
    static getStubConfig = Card.getStubConfig?.bind(Card);

    constructor() {
      super();
      this.attachShadow({ mode: "open" });
    }

    setConfig(config) {
      this.config = config;
      this.renderedConfig = undefined;
      void this.updateCard();
    }

    set hass(hass) {
      this._hass = hass;
      if (this.card) this.card.hass = hass;
      void this.updateCard();
    }

    async updateCard() {
      const { config, _hass: hass } = this;
      if (!config || !hass || this.renderedConfig === config) return;
      this.renderedConfig = config;
      try {
        let card;
        if (document.documentElement.hasAttribute(`data-material-design-${feature}`)) {
          card = await createStyled(config, hass);
        }
        if (this.config !== config) return;
        if (!card) {
          const helpers = await window.loadCardHelpers();
          if (this.config !== config) return;
          const native = await original(config, this._hass, helpers);
          if (this.config !== config) return;
          card = native instanceof HTMLElement ? native : helpers.createCardElement(native);
        }
        card.hass = this._hass;
        this.card = card;
        this.shadowRoot.replaceChildren(card);
      } catch (error) {
        if (this.config === config) this.shadowRoot.textContent = error.message;
      }
    }

    getCardSize() {
      return this.card?.getCardSize?.() ?? 1;
    }

    getGridOptions() {
      return this.card?.getGridOptions?.() ?? { columns: 12, rows: "auto" };
    }
  };
}
