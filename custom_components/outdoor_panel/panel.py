"""Sidebar panel and its WebSocket commands.

The panel (``frontend/outdoor-panel.js``) has six tabs: Overview, Garden, Animals, Pool, Equipment and Settings. It
reads the states of the entities of other integrations and acts through their services, so it only needs:

- ``outdoor_panel/inventory``: the zones (which entity is which), the settings and the sensor holding the tasks;
- ``outdoor_panel/put_aside``: a task done, or to be shown again later;
- ``outdoor_panel/update_settings``: the settings of the Settings tab (administrators only).

Every user may open the panel unless the "administrators only" setting is on.
"""

from __future__ import annotations

from typing import Any

import voluptuous as vol
from homeassistant.components import frontend, panel_custom, websocket_api
from homeassistant.config_entries import ConfigEntry, ConfigEntryState
from homeassistant.core import HomeAssistant, callback

from .const import (
    CONF_ADMIN_ONLY,
    CONF_BADGE,
    CONF_COOP_GRACE,
    CONF_CROPS,
    CONF_FROST,
    CONF_HIDDEN,
    CONF_ILLUSTRATION_THEME,
    CONF_NOTIFY,
    CONF_SOIL_MIN,
    CROPS,
    DEFAULTS,
    DOMAIN,
    PANEL_ICON,
    PANEL_PATH,
    PANEL_TITLE,
    PANEL_URL,
    THEMES,
    VERSION,
    ZONES,
)
from .manager import OutdoorManager, settings_of


def _manager(hass: HomeAssistant) -> OutdoorManager | None:
    entries = hass.config_entries.async_entries(DOMAIN)
    return entries[0].runtime_data if entries and entries[0].state is ConfigEntryState.LOADED else None


async def async_register_panel(hass: HomeAssistant, entry: ConfigEntry) -> None:
    """Add Outdoor to the sidebar, for every user unless the setting keeps it to administrators."""
    if PANEL_PATH in hass.data.get(frontend.DATA_PANELS, {}):
        frontend.async_remove_panel(hass, PANEL_PATH)
    await panel_custom.async_register_panel(
        hass,
        frontend_url_path=PANEL_PATH,
        webcomponent_name="outdoor-panel",
        sidebar_title=PANEL_TITLE,
        sidebar_icon=PANEL_ICON,
        module_url=f"{PANEL_URL}?v={VERSION}",
        require_admin=settings_of(entry)[CONF_ADMIN_ONLY],
        config={"version": VERSION},
    )


@callback
def async_register_commands(hass: HomeAssistant) -> None:
    """The panel's WebSocket commands."""
    for command in (_ws_inventory, _ws_put_aside, _ws_update_settings):
        websocket_api.async_register_command(hass, command)


def _found(connection: websocket_api.ActiveConnection, msg: dict, manager: OutdoorManager | None) -> bool:
    if manager is None:
        connection.send_error(msg["id"], "not_found", "Outdoor Panel is not set up")
    return manager is not None


@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/inventory"})
@callback
def _ws_inventory(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict) -> None:
    manager = _manager(hass)
    if not _found(connection, msg, manager):
        return
    answer: dict[str, Any] = {
        **manager.inventory,
        "settings": settings_of(manager.entry),
        "sensor": manager.sensor_id,
        "turned": manager.turned,
    }
    if connection.user.is_admin:
        answer["phones"] = sorted(
            s for s in hass.services.async_services_for_domain("notify") if s.startswith("mobile_app_")
        )
    connection.send_result(msg["id"], answer)


@websocket_api.websocket_command(
    {
        vol.Required("type"): f"{DOMAIN}/put_aside",
        vol.Required("key"): vol.All(str, vol.Length(max=300)),
        vol.Optional("hours", default=24): vol.All(vol.Coerce(float), vol.Range(min=0.1, max=24 * 7)),
    }
)
@websocket_api.async_response
async def _ws_put_aside(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict) -> None:
    manager = _manager(hass)
    if not _found(connection, msg, manager):
        return
    if msg["key"] not in {t["key"] for t in manager.tasks} | {"compost_turn"}:
        connection.send_error(msg["id"], "not_found", "No such task")
        return
    await manager.async_put_aside(msg["key"], msg["hours"])
    connection.send_result(msg["id"], {"turned": manager.turned})


@websocket_api.websocket_command(
    {
        vol.Required("type"): f"{DOMAIN}/update_settings",
        vol.Optional(CONF_ADMIN_ONLY): bool,
        vol.Optional(CONF_BADGE): bool,
        vol.Optional(CONF_ILLUSTRATION_THEME): vol.In(THEMES),
        vol.Optional(CONF_HIDDEN): [vol.In(ZONES)],
        vol.Optional(CONF_CROPS): [vol.In(CROPS)],
        vol.Optional(CONF_NOTIFY): [vol.All(str, vol.Match(r"^mobile_app_\w+$"))],
        vol.Optional(CONF_SOIL_MIN): vol.All(vol.Coerce(int), vol.Range(min=5, max=80)),
        vol.Optional(CONF_FROST): vol.All(vol.Coerce(int), vol.Range(min=-10, max=10)),
        vol.Optional(CONF_COOP_GRACE): vol.All(vol.Coerce(int), vol.Range(min=0, max=180)),
    }
)
@websocket_api.require_admin
@websocket_api.async_response
async def _ws_update_settings(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict) -> None:
    manager = _manager(hass)
    if not _found(connection, msg, manager):
        return
    entry = manager.entry
    changes = {key: msg[key] for key in DEFAULTS if key in msg}
    hass.config_entries.async_update_entry(entry, options={**entry.options, **changes})
    if CONF_ADMIN_ONLY in changes:
        await async_register_panel(hass, entry)
    connection.send_result(msg["id"], {"settings": settings_of(entry)})
