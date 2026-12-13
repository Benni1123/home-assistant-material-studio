# Material Studio für Home Assistant

<img src="custom_components/material_you_design/brand/icon.png" width="72" height="72" alt="Material-Studio-Icon">

[English instructions](README.md)

Material Studio bringt einzeln schaltbare Material-You-Anpassungen für Aktivität, Verlauf, Energie, Entitäten-Dialoge, Dropdowns, Dashboard-Badges und Navigation. Lichtkacheln, Steckdosen und Klappbereiche haben visuelle Karteneditoren. Die Integration übernimmt keine Geräte, Helfer, Automatisierungen oder Dashboard-Aufteilungen einer anderen Installation.

## Screenshots

Beide Modi zeigen dieselben Geräte und Messwerte. Die Energie-Screenshots stammen aus einem laufenden Home Assistant und zeigen die Tagesansicht mit Leistungsprofil, Strom und Gas.

| Dunkler Modus | Heller Modus |
| --- | --- |
| [![Dunkles Dashboard: Lichtkacheln im Google-Home- und klassischen Design mit Helligkeit in Prozent und Steckdosenwerten](docs/screenshots/dashboard-de-dark.jpg)](docs/screenshots/dashboard-de-dark.jpg) | [![Dasselbe Dashboard im hellen Modus](docs/screenshots/dashboard-de-light.jpg)](docs/screenshots/dashboard-de-light.jpg) |

<details>
<summary>Energie, Verlauf, Aktivität und Material-Studio-Einstellungen</summary>

| Ansicht | Dunkler Modus | Heller Modus |
| --- | --- | --- |
| Energie | [![Energieverteilung, Summen, Leistungsprofil, Strom und Gas im dunklen Modus](docs/screenshots/energy-de-dark.jpg)](docs/screenshots/energy-de-dark.jpg) | [![Dieselben Energiediagramme im hellen Modus](docs/screenshots/energy-de-light.jpg)](docs/screenshots/energy-de-light.jpg) |
| Verlauf | [![Temperaturverlauf im dunklen Modus](docs/screenshots/history-de-dark.jpg)](docs/screenshots/history-de-dark.jpg) | [![Derselbe Verlauf im hellen Modus](docs/screenshots/history-de-light.jpg)](docs/screenshots/history-de-light.jpg) |
| Aktivität | [![Aktivitätsliste im dunklen Modus](docs/screenshots/activity-de-dark.jpg)](docs/screenshots/activity-de-dark.jpg) | [![Dieselbe Liste im hellen Modus](docs/screenshots/activity-de-light.jpg)](docs/screenshots/activity-de-light.jpg) |
| Einstellungen | <a href="docs/screenshots/settings-de-dark.webp"><img src="docs/screenshots/settings-de-dark.webp" alt="Einstellungen mit Farbauswahl und Live-Vorschau im dunklen Modus" width="290"></a> | <a href="docs/screenshots/settings-de-light.webp"><img src="docs/screenshots/settings-de-light.webp" alt="Dieselben Einstellungen im hellen Modus" width="290"></a> |

</details>

## Voraussetzungen

| Komponente | Wofür sie gebraucht wird |
| --- | --- |
| Home Assistant mit Dashboard und Admin-Konto | Für die Einrichtung der Integration. Die mitgelieferten Karten und ihre nativen Standardvarianten sind bereits enthalten. Getestet mit HA 2026.12. |
| [Material You Theme von Nerwyn](https://github.com/Nerwyn/material-you-theme) | Dieses Theme im Marketplace installieren und **Material You** auswählen, damit Farben und dunkle Flächen wie vorgesehen aussehen. |
| [Material You Utilities von Nerwyn](https://github.com/Nerwyn/material-you-utilities) | Ergänzung aus dem Marketplace für die Material-3-Grundgestaltung und die untere Navigationsleiste. Die Integration passt die untere Leiste an, wenn Utilities sie bereitstellt. |
| [Material Thermostat Card von lageorgem](https://github.com/lageorgem/ha-material-thermostat-card) | Optionale Dashboard-Karte aus dem Marketplace für den Google-ähnlichen Thermostat-Drehregler. Ohne sie stehen die nativen Bedienelemente zur Verfügung. |

## Installation

<!-- ha-marketplace:exclude-start -->
[![Im Home Assistant Marketplace öffnen](https://my.home-assistant.io/badges/marketplace_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=Benni1123&repository=home-assistant-material-studio&category=integration)

Über die Schaltfläche Material Studio unter **Einstellungen → Marketplace** als **benutzerdefiniertes Repository** hinzufügen und installieren. Alternativ gibt es das ZIP unter [GitHub Releases](https://github.com/Benni1123/home-assistant-material-studio/releases).
<!-- ha-marketplace:exclude-end -->

1. Theme und Utilities nach Anleitung der verlinkten Projekte installieren. In `configuration.yaml` das Theme-Verzeichnis und das Utilities-Modul einbinden. Für den Utilities-Menüpunkt den folgenden `panel_custom`-Eintrag hinzufügen. Bereits vorhandene Blöcke ergänzen, statt `frontend` oder `panel_custom` doppelt einzutragen.

   ```yaml
   frontend:
     themes: !include_dir_merge_named themes
     extra_module_url:
       - /local/community/material-you-utilities/material-you-utilities.min.js

   panel_custom:
     - name: material-you-panel
       url_path: material-you-configuration
       sidebar_title: Material You Utilities
       sidebar_icon: mdi:material-design
       module_url: /local/community/material-you-utilities/material-you-utilities.min.js
   ```

2. Nur bei manueller Installation: `custom_components/material_you_design` aus dem ZIP nach `/config/custom_components/material_you_design` kopieren. Der Marketplace übernimmt diesen Schritt automatisch. Für die Integration sind kein eigener YAML-Eintrag und keine manuell eingetragenen Dashboard-Ressourcen nötig.
3. Falls `configuration.yaml` geändert oder die Integration manuell kopiert wurde: HA-Konfiguration prüfen und Home Assistant neu starten. Unter **Einstellungen → Geräte & Dienste → Integration hinzufügen** **Material Studio** auswählen.
4. **Material Studio** in der Seitenleiste öffnen. Für die volle Optik unter **HA-Theme** das Theme **Material You** wählen, **System**, **Hell** oder **Dunkel** einstellen und die gewünschten Funktionen einschalten. Die einzelnen Anpassungen sind anfangs ausgeschaltet. Einstellungen gelten pro HA-Benutzer; Speichern lädt nur den Browser-Tab neu.

## Karten und Darstellung

- **Lichtkacheln**, **Steckdosen** und **Klappbereiche** über die Kartenauswahl hinzufügen. Eigene Entitäten und Beschriftungen im visuellen Editor eintragen. Steckdosen können Leistung und Tagesverbrauch aus optionalen Sensoren anzeigen. Lichtkacheln bieten **Klassisch** und **Google Home**; beim Google-Design wählst du zwischen Lichtfarbe und Warmweiß für den Helligkeitsbalken.
- Für eine umschaltbare Thermostatkarte bei einer vorhandenen Material Thermostat Card nur den YAML-Typ von `custom:material-thermostat-card` auf `custom:material-you-design-thermostat-card` ändern. Ist der Kartenschalter aus oder fehlt die Material Thermostat Card, erscheint die native Thermostatkarte.
- Der Badge-Schalter verschiebt vorhandene Badges in unterstützten Dashboard-Ansichten. Er legt keine Badges und keine Bedingungen an. Verlauf und Energie zeigen die bereits in HA erfassten und eingerichteten Daten.
- **Farben und Flächen** ausschalten, um die normale Theme-Palette zu behalten. **Globale Material-You-Anpassungen** ausschalten, um Seitenanpassungen zu pausieren und die Kartendesigns zu behalten. **HA-Original wiederherstellen** wählt das HA-Standardtheme und zeigt die mitgelieferten Karten in nativen Layouts. Für die Rückkehr zu Material You das Theme erneut wählen und die gewünschten Schalter speichern.
- Unter **Dunkle Flächen anpassen** lassen sich Seiten- und Kartenhintergrund, Menüs und Dialoge sowie der inaktive Klimaring einstellen. Jede Farbe hat eine Vorschau und lässt sich einzeln zurücksetzen. Der Klimaring wird in der nativen HA-Thermostatkarte, der Material Thermostat Card und der Better Thermostat UI Card unterstützt.
- Die Oberfläche folgt der Sprache im HA-Profil: Deutsch bei deutscher Sprache, sonst Englisch. Eigene Dashboard-Titel, Gerätenamen und Sensorbeschriftungen bleiben wie eingetragen.

## Updates und Fehlerbehebung

- Bei einem Update den vorhandenen Integrationsordner durch den aus dem ZIP ersetzen und den Browser ohne Cache neu laden (Firefox: `Strg+Umschalt+R`). Änderungen an Python oder den HA-Übersetzungsdateien werden beim nächsten HA-Neustart wirksam.
- Waren einzelne Designskripte separat installiert, nach der Einrichtung ihre doppelten Lovelace-Ressourcen und alten `frontend.extra_module_url`-Einträge entfernen. Das Originaltheme, Material You Utilities und die optionale Thermostat-Ressource bleiben. Änderungen in `configuration.yaml` brauchen einen HA-Neustart.
- **HA-Original** schaltet nur diese Integration und das ausgewählte Theme um. Unabhängige Custom Cards, eigenes CSS und andere Erweiterungen behalten ihre Einstellungen.
