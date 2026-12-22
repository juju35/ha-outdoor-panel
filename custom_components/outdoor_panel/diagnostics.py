"""Diagnostics: what was found, the settings and the tasks (no state, no name of a phone)."""

from __future__ import annotations

from typing import Any

from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant

from .const import CONF_NOTIFY, VERSION
from .manager import settings_of


async def async_get_config_entry_diagnostics(hass: HomeAssistant, entry: ConfigEntry) -> dict[str, Any]:
    """The inventory and the tasks of the entry."""
    settings = settings_of(entry)
    return {
        "version": VERSION,
        "settings": {**settings, CONF_NOTIFY: len(settings[CONF_NOTIFY])},
        "inventory": entry.runtime_data.inventory,
        "tasks": entry.runtime_data.tasks,
    }
