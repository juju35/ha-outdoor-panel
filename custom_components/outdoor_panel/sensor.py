"""The sensor: how many things there are to do outside, each in its attributes."""

from __future__ import annotations

from typing import Any

from homeassistant.components.sensor import SensorEntity, SensorStateClass
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant
from homeassistant.helpers.device_registry import DeviceEntryType, DeviceInfo
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback

from .const import CONF_BADGE, DOMAIN
from .manager import OutdoorManager, settings_of


async def async_setup_entry(
    hass: HomeAssistant, entry: ConfigEntry, async_add_entities: AddConfigEntryEntitiesCallback
) -> None:
    """Add the sensor."""
    async_add_entities([ToDoSensor(entry.runtime_data)])


class ToDoSensor(SensorEntity):
    """The number of tasks; ``tasks`` holds them, ``alerts`` counts the urgent ones."""

    _attr_should_poll = False
    _attr_has_entity_name = True
    _attr_translation_key = "to_do"
    _attr_state_class = SensorStateClass.MEASUREMENT
    _unrecorded_attributes = frozenset({"tasks"})

    def __init__(self, manager: OutdoorManager) -> None:
        self._manager = manager
        self._attr_unique_id = f"{manager.entry.entry_id}_to_do"
        self._attr_device_info = DeviceInfo(
            identifiers={(DOMAIN, manager.entry.entry_id)}, name="Outdoor Panel", entry_type=DeviceEntryType.SERVICE
        )

    async def async_added_to_hass(self) -> None:
        self._manager.sensor_id = self.entity_id
        self.async_on_remove(self._manager.async_listen(self.async_write_ha_state))

    @property
    def native_value(self) -> int:
        return len(self._manager.tasks)

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        tasks = self._manager.tasks
        return {
            "alerts": sum(t["level"] == "alert" for t in tasks),
            "tasks": tasks,
            # Read by the sidebar's badge, which loads on every page
            "badge": settings_of(self._manager.entry)[CONF_BADGE],
        }
