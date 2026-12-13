"""Set up a single installation with per-user frontend settings."""

from homeassistant import config_entries


class MaterialYouDesignConfigFlow(
    config_entries.ConfigFlow, domain="material_you_design"
):
    """Offer the integration from Home Assistant's Add Integration dialog."""

    VERSION = 1

    async def async_step_user(self, user_input=None):
        """Register the design integration once."""
        await self.async_set_unique_id("material_you_design")
        self._abort_if_unique_id_configured()
        return self.async_create_entry(title="Material Studio", data={})
