"""Store the system-wide Material Studio defaults."""

from asyncio import Lock

import probatio

from homeassistant.components import websocket_api
from homeassistant.core import HomeAssistant
from homeassistant.helpers.storage import Store


def register_preferences(hass: HomeAssistant) -> None:
    """Expose shared defaults to users and restrict writes to administrators."""
    store = Store[dict](hass, 1, "material_you_design.preferences")
    lock = Lock()

    @websocket_api.websocket_command({"type": "material_you_design/preferences/get"})
    @websocket_api.async_response
    async def get_preferences(hass, connection, msg):
        async with lock:
            data = await store.async_load()
        connection.send_result(msg["id"], {"value": data})

    @websocket_api.websocket_command(
        {"type": "material_you_design/preferences/set", probatio.Required("value"): dict}
    )
    @websocket_api.require_admin
    @websocket_api.async_response
    async def set_preferences(hass, connection, msg):
        async with lock:
            await store.async_save(msg["value"])
        connection.send_result(msg["id"])

    websocket_api.async_register_command(hass, get_preferences)
    websocket_api.async_register_command(hass, set_preferences)
