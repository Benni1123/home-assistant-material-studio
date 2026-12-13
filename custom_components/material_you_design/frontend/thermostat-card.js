import { withOriginalCard } from "./card-appearance.js";

class ThermostatCard extends HTMLElement {}

function nativeThermostat({ entity, name, features }, hass) {
  const modes = hass.states[entity]?.attributes.hvac_modes ?? [];
  const configured = features?.find?.(feature => feature.type === "climate-hvac-modes")?.hvac_modes;
  const supported = Array.isArray(configured) ? modes.filter(mode => configured.includes(mode)) : modes;
  return {
    type: "thermostat",
    entity,
    name,
    ...(supported.length && { features: [{ type: "climate-hvac-modes", hvac_modes: supported }] }),
  };
}

customElements.define("material-you-design-thermostat-card", withOriginalCard(
  ThermostatCard, "thermostats", nativeThermostat,
  async (config, hass) => {
    const tag = "material-thermostat-card";
    if (!customElements.get(tag)) {
      const resources = await hass.callWS({ type: "lovelace/resources" }).catch(() => []);
      const url = resources.filter(resource => resource.type === "module")
        .map(resource => new URL(resource.url, location.origin))
        .find(url => url.origin === location.origin && url.pathname.endsWith("/ha-material-thermostat-card/material-thermostat-card.js"));
      if (url) await import(url.href).catch(() => {});
    }
    if (!customElements.get(tag)) return null;
    const card = document.createElement(tag);
    card.setConfig({ ...config, type: `custom:${tag}` });
    return card;
  },
));
