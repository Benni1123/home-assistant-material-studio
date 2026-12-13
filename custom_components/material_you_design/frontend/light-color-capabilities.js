export function lightColorCapabilities(state) {
  const modes = state?.attributes?.supported_color_modes;
  const known = Array.isArray(modes);
  return {
    known,
    color: known && modes.some(mode => ["hs", "xy", "rgb", "rgbw", "rgbww"].includes(mode)),
    temperature: known && modes.includes("color_temp"),
  };
}

export function supportsMagicHomeWhiteChannel(hass, entity) {
  if (hass?.entities?.[entity]?.platform !== "flux_led") return false;
  const modes = hass.states?.[entity]?.attributes?.supported_color_modes;
  return Array.isArray(modes) && (modes.includes("rgbw") || modes.includes("rgbww"));
}
