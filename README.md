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
<summary>Energy, entity charts, History, Activity and settings</summary>

| View | Dark mode | Light mode |
| --- | --- | --- |
| Energy | [![Energy distribution, totals, power profile, electricity and gas in dark mode](docs/screenshots/energy-en-dark.jpg)](docs/screenshots/energy-en-dark.jpg) | [![Same energy charts in light mode](docs/screenshots/energy-en-light.jpg)](docs/screenshots/energy-en-light.jpg) |
| Single-entity power chart (sample data) | [![Power chart with a green minimum of 58 W, yellow average of 94 W, and red maximum of 177 W](docs/screenshots/entity-power-en-dark.webp)](docs/screenshots/entity-power-en-dark.webp) | [![Same power chart with colored tooltip markers in light mode](docs/screenshots/entity-power-en-light.webp)](docs/screenshots/entity-power-en-light.webp) |
| History | [![Temperature history in dark mode](docs/screenshots/history-en-dark.jpg)](docs/screenshots/history-en-dark.jpg) | [![Same history in light mode](docs/screenshots/history-en-light.jpg)](docs/screenshots/history-en-light.jpg) |
| Activity | [![Activity timeline in dark mode](docs/screenshots/activity-en-dark.jpg)](docs/screenshots/activity-en-dark.jpg) | [![Same timeline in light mode](docs/screenshots/activity-en-light.jpg)](docs/screenshots/activity-en-light.jpg) |
| Settings overview | <a href="docs/screenshots/settings-en-dark.webp"><img src="docs/screenshots/settings-en-dark.webp" alt="Material Studio settings overview in dark mode" width="290"></a> | <a href="docs/screenshots/settings-en-light.webp"><img src="docs/screenshots/settings-en-light.webp" alt="The same settings overview in light mode" width="290"></a> |
| Chart colors and navigation | <a href="docs/screenshots/settings-controls-en-dark.webp"><img src="docs/screenshots/settings-controls-en-dark.webp" alt="Chart colors, swipe navigation, and Material Symbols settings in dark mode" width="290"></a> | <a href="docs/screenshots/settings-controls-en-light.webp"><img src="docs/screenshots/settings-controls-en-light.webp" alt="The same chart and navigation controls in light mode" width="290"></a> |

</details>

## What you need

| Component | Purpose |
| --- | --- |
| Home Assistant with a dashboard and an administrator account | Install the integration. The included cards and their native fallbacks are provided by the integration. Tested on HA 2026.12. |
| [Nerwyn’s Material You Theme](https://github.com/Nerwyn/material-you-theme) | Install this theme from the Marketplace and select **Material You** for the full look, including the vivid accent and dark surfaces. |
| [Nerwyn’s Material You Utilities](https://github.com/Nerwyn/material-you-utilities) | Install this companion from the Marketplace for the Material 3 base styling and bottom navigation. This integration adjusts the bottom bar when Utilities already provides it. |
| [Material Symbols](https://github.com/beecho01/material-symbols) | Optional. If `m3o:` or another Material Symbols variant sometimes disappears, enable **Load Material Symbols reliably** in Material Studio. It is off by default and uses the installed integration's local icons without waiting for the icon picker lists. |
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

In **Material Studio**, administrators can switch between **My account** and **System-wide defaults** under **Scope**. Defaults apply to accounts without a personal Material Studio profile. Existing personal settings are preserved. Select **Use system-wide defaults** to make your account follow the defaults again. The native Home Assistant theme and light/dark mode remain per user.

- Add **Light tiles**, **Material You · Switches**, or **Material You · Collapsible sections** from the dashboard card picker. Configure your own entities and labels in the visual editor. Switch cards take optional power and daily, weekly, or monthly energy sensors. Light tiles offer **Classic** and **Google Home**, with a choice of light color or warm white for the Google-style brightness bar.
- Per light, the editor can add **Color swatches** and a shortcut to the light’s color controls. A swatch uses its saved RGB color and optional brightness and transition.
- The optional **White channel helper** is available only for **Magic Home RGBW/RGBWW LED controllers** (`flux_led`). It is a workaround when Home Assistant’s standard light controls cannot select the white channel directly. The button triggers an existing `input_button` and your automation. The warm-white brightness bar does not need a helper.
- To make an existing Material Thermostat Card switchable, change only its YAML type from `custom:material-thermostat-card` to `custom:material-you-design-thermostat-card`. The native thermostat is used when the card option is off or the Material Thermostat Card is missing.
- The badge switch moves existing badges on supported dashboard views. It does not create badges or copy their conditions. History and Energy show the data already recorded and configured by HA.
- Turn off **Colors and surfaces** to keep the theme’s default palette. Turn off **Global Material You changes** to pause page styling while keeping your card choices. **Restore original HA** selects the default HA theme and shows the included cards in native layouts. To return to Material You, select the theme again and save your preferred switches.
- Under **Customize dark surfaces**, set the page and card backgrounds, neutral buttons, menus and dialogs, and the inactive climate dial track. Neutral buttons share one color across light and outlet cards. Each color has a preview and can be reset independently. The dial setting supports the native HA thermostat, Material Thermostat Card and Better Thermostat UI Card.
- **Color curve by temperature** is off by default on new installs and after updating from a version without this feature. When enabled, it colors temperature history in entity dialogs by measured value. Choose three values in °C and their colors (defaults: 0, 15 and 30 °C). **Smooth** blends between colors; **At thresholds** switches at the middle and upper values.
- Under **Chart colors by entity**, configure individual temperature, power and energy sensors in their own units. A disabled rule excludes a sensor from global temperature coloring. With no rule and global coloring disabled, the chart remains a single color.
- **Dark surfaces in the default HA theme** is off by default. Enable it along with **Colors and surfaces** to apply the dark surfaces in **Home Assistant (original)** without changing its native accent color.
- For a small **Switches** card, select the first switch directly and use **+ Switch** to add another. **Arrangement** offers automatic, stacked, or side-by-side layouts for switch and light cards. Groups, readings, and the heading are under **Options**. Existing cards keep their layout.

Enable the **Google Home-style page swipe** under **Navigation and icons** for your user and selected dashboards. On touchscreens, the neighboring view follows your finger. Hidden views and subviews are skipped.
- Labels follow the HA profile language: German for German, English otherwise. Your own dashboard titles, device names and sensor labels are kept as entered.

## Updating or troubleshooting

- To update an existing installation, replace the integration directory with the one from the ZIP and reload the browser without cache (`Ctrl+Shift+R` in Firefox). Changes to the Python integration or its translations take effect after the next HA restart.
- If an earlier standalone version of these design scripts is installed, remove its duplicate Lovelace resources and old `frontend.extra_module_url` entries after setting up the integration. Keep the upstream theme, Material You Utilities and the optional thermostat resource. Changes to `configuration.yaml` require an HA restart.
- **Restore original HA** only controls this integration and the selected theme. Independent custom cards, custom CSS and other extensions keep their own settings.
