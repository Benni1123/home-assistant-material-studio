"""Serve optional Material You styling for Home Assistant."""

from pathlib import Path

from homeassistant.components import frontend, panel_custom
from homeassistant.components.http import StaticPathConfig
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant

from .preferences import register_preferences

ASSET_URL = "/material_you_design_assets"
BOOTSTRAP_URL = f"{ASSET_URL}/bootstrap.js?v=13"
PANEL_PATH = "material-you-design"


async def async_setup_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    """Make the settings panel and the opt-in frontend loader available."""
    if "material_you_design_assets_registered" not in hass.data:
        assets = Path(__file__).parent / "frontend"
        await hass.http.async_register_static_paths(
            [StaticPathConfig(ASSET_URL, str(assets), False)]
        )
        register_preferences(hass)
        hass.data["material_you_design_assets_registered"] = True
    await panel_custom.async_register_panel(
        hass,
        frontend_url_path=PANEL_PATH,
        webcomponent_name="material-you-design-settings",
        sidebar_title="Material Studio",
        sidebar_icon="mdi:palette-outline",
        module_url=f"{ASSET_URL}/settings.js?v=7",
    )
    frontend.add_extra_js_url(hass, BOOTSTRAP_URL)
    return True


async def async_unload_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    """Remove the launcher and global loader on the next browser reload."""
    frontend.remove_extra_js_url(hass, BOOTSTRAP_URL)
    frontend.async_remove_panel(hass, PANEL_PATH)
    return True
