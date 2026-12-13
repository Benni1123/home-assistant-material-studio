export const defaultTemperatureRange = { min: 0, max: 30 };
export const defaultCurveColors = ["#397fe9", "#f0bf45", "#e75950"];

export function validCurveColors(colors) {
  return Array.isArray(colors) && colors.length === 3
    && colors.every(color => typeof color === "string" && /^#[\da-f]{6}$/i.test(color));
}

export function supportsCurve(state) {
  const { device_class: type, unit_of_measurement: unit } = state?.attributes ?? {};
  return typeof unit === "string" && (["temperature", "power", "energy"].includes(type)
    || ["°C", "°F", "K", "W", "kW", "MW", "Wh", "kWh", "MWh", "J", "kJ", "MJ"].includes(unit));
}

export function validTemperatureRange(range) {
  return Number.isFinite(range?.min) && Number.isFinite(range?.max) && range.min < range.max
    && (range.middle === undefined || (range.min < range.middle && range.middle < range.max));
}

function gradientColors(colors, { min, middle, max }) {
  if (middle === undefined || middle === (min + max) / 2) return colors;
  const breakpoint = (middle - min) / (max - min);
  const rgb = colors.map(color => color.slice(1).match(/../g).map(channel => parseInt(channel, 16)));
  return Array.from({ length: 101 }, (_, index) => {
    const position = index / 100;
    const section = position < breakpoint ? 0 : 1;
    const mix = section === 0 ? position / breakpoint : (position - breakpoint) / (1 - breakpoint);
    return `rgb(${rgb[section].map((value, channel) =>
      Math.round(value + (rgb[section + 1][channel] - value) * mix)).join(",")})`;
  });
}

export function curveColorAt(visualMap, value) {
  if (!Number.isFinite(value)) return undefined;
  if (visualMap.type === "piecewise") {
    return visualMap.pieces.find(piece =>
      (piece.gte === undefined || value >= piece.gte) &&
      (piece.lt === undefined || value < piece.lt))?.color;
  }
  const { min, max, inRange: { color: colors } } = visualMap;
  const position = Math.max(0, Math.min(1, (value - min) / (max - min))) * (colors.length - 1);
  const first = Math.floor(position);
  const last = Math.ceil(position);
  if (first === last) return colors[first];
  const channels = color => color.startsWith("#")
    ? color.slice(1).match(/../g).map(channel => parseInt(channel, 16))
    : color.match(/\d+/g).map(Number);
  const end = channels(colors[last]);
  return `rgb(${channels(colors[first]).map((channel, index) =>
    Math.round(channel + (end[index] - channel) * (position - first))).join(",")})`;
}

export function colorTemperatureCurve(options, unit, range, entityRule) {
  if (entityRule?.enabled === false) return options;
  const scale = unit === "°C" ? value => value
    : unit === "°F" ? value => value * 9 / 5 + 32
    : unit === "K" ? value => value + 273.15 : null;
  const rule = entityRule?.enabled === true && validTemperatureRange(entityRule) ? entityRule : undefined;
  if ((!rule && (!scale || !range)) || options.visualMap) return options;
  const lines = options.series?.flatMap((series, index) =>
    series.type === "line" && series.data?.length && series.lineStyle?.opacity !== 0
      && !series.stack ? [index] : []);
  if (!lines?.length) return options;
  const thresholds = rule ?? (validTemperatureRange(range) ? range : defaultTemperatureRange);
  const { min, max } = thresholds;
  const chosenColors = (rule ?? range)?.colors;
  const colors = validCurveColors(chosenColors) ? chosenColors : defaultCurveColors;
  const toChartUnit = rule ? value => value : scale;
  const base = { show: false, dimension: 1, seriesIndex: lines };
  if ((rule ?? range)?.mode === "steps") {
    const middle = toChartUnit(thresholds.middle ?? (min + max) / 2);
    const high = toChartUnit(max);
    return {
      ...options,
      visualMap: { ...base, type: "piecewise", pieces: [
        { lt: middle, color: colors[0] },
        { gte: middle, lt: high, color: colors[1] },
        { gte: high, color: colors[2] },
      ] },
    };
  }
  return {
    ...options,
    visualMap: {
      ...base,
      type: "continuous",
      min: toChartUnit(min),
      max: toChartUnit(max),
      inRange: { color: gradientColors(colors, thresholds) },
      outOfRange: { color: [colors[0], colors[2]] },
    },
  };
}
