export const preferenceKey = "material_you_design";
export const cardFeatures = new Set(["lights", "outlets", "accordions", "thermostats"]);

export const features = {
  activity: ["Aktivität", "Material-You-Timeline und Zeitraumwahl"],
  history: ["Verlauf", "Diagramme, Zeitachsen und Zeitraumwahl"],
  energy: ["Energie", "Karten, Diagramme und Zeitraumwahl"],
  entities: ["Entitäten-Dialoge", "Info, Verlauf und Einstellungen"],
  climate: ["Thermostat-Dialog", "Google-Drehregler mit installierter Material Thermostat Card"],
  thermostats: ["Thermostat-Karten", "Material-Drehregler oder native Thermostat-Karten"],
  menus: ["Dropdown-Menüs", "Dunkle, abgerundete Menüs mit farbiger Auswahl"],
  badges: ["Badges oben", "Dashboard-Badges in die obere Kopfzeile setzen"],
  toolbar: ["Kompaktes Dashboard-Menü", "Auch am Desktop das Dreipunkt-Menü nutzen"],
  navigation: ["Untere Dashboard-Navigation", "Symbol über der Beschriftung"],
  palette: ["Farben und Flächen", "Kräftige Akzente und Flächen für das Theme „Material You“"],
  lights: ["Lichtkarten", "Klassisch oder Google Home pro Karte; aus zeigt native HA-Kacheln"],
  outlets: ["Steckdosenkarten", "Material-You-Steckdosen oder native HA-Kacheln"],
  accordions: ["Akkordeons", "Einklappbare Bereiche oder native, offene Stapel"],
};

export function activeFeatures(preferences) {
  if (preferences.original === true) return [];
  return Object.keys(features).filter(key =>
    preferences[key] === true && (preferences.enabled !== false || cardFeatures.has(key))
  );
}

export async function readPreferences(hass) {
  const { value } = await hass.callWS({ type: "frontend/get_user_data", key: preferenceKey });
  return value ?? {};
}

export function writePreferences(hass, value) {
  return hass.callWS({ type: "frontend/set_user_data", key: preferenceKey, value });
}
