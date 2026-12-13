import { activeFeatures, readPreferences } from "./preferences.js?v=8";
import { darkSurfaces, validSurfaceColor } from "./dark-surfaces.js?v=2";

const pageFeatures = { logbook: "activity", history: "history", energy: "energy" };
const modules = {
  entities: () => import("./material-you-entity-info.js?v=11"),
  climate: () => import("./material-you-climate-dialog.js?v=2"),
  menus: () => import("./material-you-menu-surfaces.js"),
  palette: () => import("./material-you-vivid-palette.js?v=31"),
};

async function applyPreferences(preferences, hass) {
  const enabled = activeFeatures(preferences);

  const root = document.documentElement;
  root.toggleAttribute("data-material-design-original", preferences.original === true);
  if ((preferences.backgroundGradients ?? preferences.entityChartTint) === false) {
    root.style.setProperty("--studio-background-gradient", "none");
  }
  if (enabled.includes("palette")) {
    for (const key of Object.keys(darkSurfaces)) {
      const color = preferences.darkSurfaces?.[key];
      if (validSurfaceColor(color)) root.style.setProperty(`--studio-dark-${key}`, color);
    }
  }
  root.toggleAttribute("data-material-design-theme-accent", preferences.accentStyle === "theme");
  if (enabled.includes("palette") && /^#[\da-f]{6}$/i.test(preferences.accent ?? "")) {
    root.dataset.materialDesignAccent = preferences.accent;
  }
  for (const key of enabled) root.setAttribute(`data-material-design-${key}`, "");
  if (enabled.includes("entities")) {
    root.dataset.materialDesignCurveSettings = JSON.stringify({
      temperature: enabled.includes("temperatureCurve") ? preferences.temperatureRange ?? {} : null,
      entities: preferences.entityCurves,
    });
  }
  const page = () => {
    const feature = pageFeatures[location.pathname.split("/")[1]];
    root.toggleAttribute("data-material-design-native", enabled.includes(feature));
  };
  const imports = [
    import("./material-you-light-grid.js?v=11"),
    import("./material-you-outlet-board.js?v=14"),
    import("./dashboard-accordion-card.js?v=5"),
    import("./thermostat-card.js"),
    ...enabled.filter(key => modules[key]).map(key => modules[key]()),
  ];
  if (enabled.includes("materialSymbols") && hass.config?.components?.includes("material_symbols")) {
    imports.push(import("./material-symbols-loader.js"));
  }
  if (enabled.includes("dashboardSwipe")) {
    imports.push(import("./dashboard-swipe.js?v=16").then(module => module.enableDashboardSwipe(preferences.swipeDashboards)));
  }
  if (preferences.original === true || ["badges", "toolbar", "navigation"].some(key => enabled.includes(key))) {
    imports.push(import("./material-you-dashboard-toolbar.js?v=4"));
  }
  if (Object.values(pageFeatures).some(key => enabled.includes(key))) {
    page();
    window.addEventListener("location-changed", page);
    window.addEventListener("popstate", page);
    imports.push(import("./material-you-native-pages.js?v=6"));
  }
  for (const result of await Promise.allSettled(imports)) {
    if (result.status === "rejected") console.error("Material Studio", result.reason);
  }
}

await customElements.whenDefined("home-assistant");
const app = document.querySelector("home-assistant");
let started = false;
let currentHass;
let retryDelay = 250;

async function initialize() {
  if (started || !currentHass?.user || !currentHass.connected) return;
  started = true;
  let preferences;
  try {
    preferences = await readPreferences(currentHass);
  } catch (error) {
    setTimeout(() => {
      started = false;
      void initialize();
    }, retryDelay);
    retryDelay = Math.min(retryDelay * 2, 8000);
    console.warn("Material Studio: could not read preferences; retrying", error);
    return;
  }
  await applyPreferences(preferences, currentHass);
}

app.provideHass({
  set hass(hass) {
    currentHass = hass;
    void initialize().catch(error => console.error("Material Studio", error));
  },
});
