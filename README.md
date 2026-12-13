# Material Studio for Home Assistant

<img src="custom_components/material_you_design/brand/icon.png" width="72" height="72" alt="Material Studio icon">

[Deutsche Anleitung](README.de.md)

Material Studio brings configurable Material You styling to Activity, History, Energy, entity dialogs, dropdowns, dashboard badges and navigation. It includes visual editors for light tiles, outlets and collapsible sections. No devices, helpers, automations or dashboard layouts from another installation are imported.

## Screenshots

Both modes show the same devices and readings. The Energy screenshots are cropped from a running Home Assistant dashboard and show its daily power profile, electricity and gas charts.

| Dark mode | Light mode |
| --- | --- |
| [![Dashboard in dark mode: Google Home and Classic light tiles, brightness percentages and outlet readings](docs/screenshots/dashboard-en-dark.jpg)](docs/screenshots/dashboard-en-dark.jpg) | [![Same dashboard in light mode](docs/screenshots/dashboard-en-light.jpg)](docs/screenshots/dashboard-en-light.jpg) |

<details>
<summary>Energy, History, Activity and Material Studio settings</summary>

| View | Dark mode | Light mode |
| --- | --- | --- |
| Energy | [![Energy distribution, totals, power profile, electricity and gas in dark mode](docs/screenshots/energy-en-dark.jpg)](docs/screenshots/energy-en-dark.jpg) | [![Same energy charts in light mode](docs/screenshots/energy-en-light.jpg)](docs/screenshots/energy-en-light.jpg) |
| History | [![Temperature history in dark mode](docs/screenshots/history-en-dark.jpg)](docs/screenshots/history-en-dark.jpg) | [![Same history in light mode](docs/screenshots/history-en-light.jpg)](docs/screenshots/history-en-light.jpg) |
| Activity | [![Activity timeline in dark mode](docs/screenshots/activity-en-dark.jpg)](docs/screenshots/activity-en-dark.jpg) | [![Same timeline in light mode](docs/screenshots/activity-en-light.jpg)](docs/screenshots/activity-en-light.jpg) |
| Settings | <a href="docs/screenshots/settings-en-dark.webp"><img src="docs/screenshots/settings-en-dark.webp" alt="Settings, including dark surface colors and live preview, in dark mode" width="290"></a> | <a href="docs/screenshots/settings-en-light.webp"><img src="docs/screenshots/settings-en-light.webp" alt="The same settings in light mode" width="290"></a> |

</details>

## What you need

| Component | Purpose |
| --- | --- |
| Home Assistant with a dashboard and an administrator account | Install the integration. The included cards and their native fallbacks are provided by the integration. Tested on HA 2026.12. |
| [Nerwyn’s Material You Theme](https://github.com/Nerwyn/material-you-theme) | Install this theme from the Marketplace and select **Material You** for the full look, including the vivid accent and dark surfaces. |
| [Nerwyn’s Material You Utilities](https://github.com/Nerwyn/material-you-utilities) | Install this companion from the Marketplace for the Material 3 base styling and bottom navigation. This integration adjusts the bottom bar when Utilities already provides it. |
| [Material Thermostat Card by lageorgem](https://github.com/lageorgem/ha-material-thermostat-card) | Optional Marketplace dashboard card for the Google-style thermostat dial. Without it, the native controls remain available. |

## Install

<!-- ha-marketplace:exclude-start -->
[![Open in the Home Assistant Marketplace](https://my.home-assistant.io/badges/marketplace_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=Benni1123&repository=home-assistant-material-studio&category=integration)

Use the button to add Material Studio as a **custom repository** in **Settings → Marketplace** and install it. Alternatively, download the ZIP from [GitHub Releases](https://github.com/Benni1123/home-assistant-material-studio/releases).
<!-- ha-marketplace:exclude-end -->

1. Install the theme and Utilities using their linked instructions. In `configuration.yaml`, load the theme directory and register the Utilities module. For the Utilities sidebar panel, add the `panel_custom` block below. Merge these keys into your existing configuration; do not duplicate `frontend` or `panel_custom`.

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

2. If installing manually, extract `custom_components/material_you_design` from the ZIP into `/config/custom_components/material_you_design`. With the Marketplace, this folder is installed for you. Do not add a YAML integration block or manually register its JavaScript as dashboard resources.
3. If you changed `configuration.yaml` or copied the integration manually, check the HA configuration and restart Home Assistant. Under **Settings → Devices & services → Add integration**, select **Material Studio**.
4. Open **Material Studio** in the sidebar. Set **HA theme** to **Material You** for the full look, choose **System**, **Light**, or **Dark**, and enable the desired features. The individual changes start disabled. Settings are per HA user and saving reloads only the browser tab.

## Cards and appearance

- Add **Light tiles**, **Outlets**, or **Collapsible sections** from the dashboard card picker. Configure your own entities and labels in the visual editor. Outlets take optional power and daily-energy sensors. Light tiles offer **Classic** and **Google Home**, with a choice of light color or warm white for the Google-style brightness bar.
- To make an existing Material Thermostat Card switchable, change only its YAML type from `custom:material-thermostat-card` to `custom:material-you-design-thermostat-card`. The native thermostat is used when the card option is off or the Material Thermostat Card is missing.
- The badge switch moves existing badges on supported dashboard views. It does not create badges or copy their conditions. History and Energy show the data already recorded and configured by HA.
- Turn off **Colors and surfaces** to keep the theme’s default palette. Turn off **Global Material You changes** to pause page styling while keeping your card choices. **Restore original HA** selects the default HA theme and shows the included cards in native layouts. To return to Material You, select the theme again and save your preferred switches.
- Under **Customize dark surfaces**, set the page, card, menu and dialog backgrounds and the inactive climate dial track. Each color has a preview and can be reset independently. The dial setting supports the native HA thermostat, Material Thermostat Card and Better Thermostat UI Card.
- Labels follow the HA profile language: German for German, English otherwise. Your own dashboard titles, device names and sensor labels are kept as entered.

## Updating or troubleshooting

- To update an existing installation, replace the integration directory with the one from the ZIP and reload the browser without cache (`Ctrl+Shift+R` in Firefox). Changes to the Python integration or its translations take effect after the next HA restart.
- If an earlier standalone version of these design scripts is installed, remove its duplicate Lovelace resources and old `frontend.extra_module_url` entries after setting up the integration. Keep the upstream theme, Material You Utilities and the optional thermostat resource. Changes to `configuration.yaml` require an HA restart.
- **Restore original HA** only controls this integration and the selected theme. Independent custom cards, custom CSS and other extensions keep their own settings.
