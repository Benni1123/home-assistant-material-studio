export const preferenceKey = "material_you_design";
export const cardFeatures = new Set(["lights", "outlets", "accordions", "thermostats"]);

export const features = {
  activity: ["Aktivität", "Material-You-Timeline und Zeitraumwahl"],
  history: ["Verlauf", "Diagramme, Zeitachsen und Zeitraumwahl"],
  energy: ["Energie", "Karten, Diagramme und Zeitraumwahl"],
  entities: ["Entitäten-Dialoge", "Info, Verlauf und Einstellungen"],
  temperatureCurve: ["Kurve nach Temperatur färben", "Gilt für Temperaturverläufe in Entitäten-Dialogen."],
  climate: ["Thermostat-Dialog", "Google-Drehregler mit installierter Material Thermostat Card"],
  thermostats: ["Thermostat-Karten", "Material-Drehregler oder native Thermostat-Karten"],
  menus: ["Dropdown-Menüs", "Dunkle, abgerundete Menüs mit farbiger Auswahl"],
  badges: ["Badges oben", "Dashboard-Badges in die obere Kopfzeile setzen"],
  toolbar: ["Kompaktes Dashboard-Menü", "Auch am Desktop das Dreipunkt-Menü nutzen"],
  navigation: ["Untere Dashboard-Navigation", "Symbol über der Beschriftung"],
  dashboardSwipe: ["Google-Home-Seitenwechsel", "Zieht die nächste Dashboard-Ansicht direkt mit dem Finger ins Bild."],
  materialSymbols: ["Material Symbols zuverlässig laden", "Lädt m3o-Symbole und andere Material-Symbols-Varianten direkt. Benötigt die Integration Material Symbols."],
  palette: ["Farben und Flächen", "Kräftige Akzente und dunkle Flächen für Material You"],
  nativeDark: ["Dunkle Flächen im HA-Standardtheme", "Verwendet im dunklen HA-Standardtheme die Flächen von Material Studio. Benötigt „Farben und Flächen“."],
  lights: ["Lichtkarten", "Klassisch oder Google Home pro Karte; aus zeigt native HA-Kacheln"],
  outlets: ["Steckdosenkarten", "Material-You-Steckdosen oder native HA-Kacheln"],
  accordions: ["Einklappbare Kartenbereiche", "Ein: Bereiche per Klick öffnen. Aus: Alle enthaltenen Karten direkt anzeigen."],
};

export function activeFeatures(preferences) {
  if (preferences.original === true) return [];
  return Object.keys(features).filter(key =>
    preferences[key] === true && (preferences.enabled !== false || cardFeatures.has(key))
  );
}

export async function readProfiles(hass) {
  const [personal, system] = await Promise.all([
    hass.callWS({ type: "frontend/get_user_data", key: preferenceKey }),
    hass.callWS({ type: "material_you_design/preferences/get" }).catch(error => {
      if (error.code !== "unknown_command") throw error;
      return null;
    }),
  ]);
  return { personal: personal.value ?? null, system: system?.value ?? null, sharedAvailable: system !== null };
}

export async function readPreferences(hass) {
  const { personal, system } = await readProfiles(hass);
  return personal ?? system ?? {};
}

export function writePreferences(hass, value, scope = "personal") {
  if (scope === "system") return hass.callWS({ type: "material_you_design/preferences/set", value });
  return hass.callWS({ type: "frontend/set_user_data", key: preferenceKey, value });
}
