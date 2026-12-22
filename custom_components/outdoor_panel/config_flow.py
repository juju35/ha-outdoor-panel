"""Config flow: one entry, no question; the options pick the entities of each zone (else they are found by name)."""

from __future__ import annotations

from typing import Any

import voluptuous as vol
from homeassistant.config_entries import ConfigEntry, ConfigFlow, ConfigFlowResult, OptionsFlow
from homeassistant.core import callback
from homeassistant.helpers.selector import EntitySelector, EntitySelectorConfig

from .const import DEFAULTS, DOMAIN

SENSOR = ["sensor"]
SWITCH = ["switch", "input_boolean"]
# The entities of each step: option -> the domains it may be picked from, and whether several may be
STEPS: dict[str, dict[str, tuple[list[str], bool]]] = {
    "garden": {
        "list__soil": (SENSOR, True),
        "list__watering": (["valve", "switch"], True),
        "list__plants": (["plant"], True),
        "todo": (["todo"], False),
        "garden__harvest": (["input_number", "counter"], False),
        "weather": (["weather"], False),
        "outside": (SENSOR, False),
    },
    "greenhouse": {
        "greenhouse__temperature": (SENSOR, False),
        "greenhouse__humidity": (SENSOR, False),
        "greenhouse__soil_moisture": (SENSOR, False),
        "greenhouse__illuminance": (SENSOR, False),
        "greenhouse__vent": (["cover", "fan", "valve", *SWITCH], False),
        "greenhouse__watering": (["valve", *SWITCH], False),
        "compost__temperature": (SENSOR, False),
        "compost__moisture": (SENSOR, False),
        "compost__last_turned": (["input_datetime", "input_button"], False),
        "compost__started": (["input_datetime"], False),
    },
    "animals": {
        "coop__door": (["cover", "switch", "lock", "binary_sensor"], False),
        "coop__eggs": (["counter", "input_number", "sensor"], False),
        "coop__feed": (SENSOR, False),
        "coop__water": (SENSOR, False),
        "coop__temperature": (SENSOR, False),
        "list__hives": (SENSOR, True),
    },
    "pool": {
        "pool__water_temperature": (SENSOR, False),
        "pool__ph": (SENSOR, False),
        "pool__orp": (SENSOR, False),
        "pool__chlorine": (SENSOR, False),
        "pool__salt": (SENSOR, False),
        "pool__pump": (SWITCH, False),
        "pool__heat_pump": (["climate", "water_heater"], False),
        "pool__electrolyser": (SWITCH, False),
        "pool__light": (["light", "switch"], False),
        "pool__cover": (["cover", *SWITCH], False),
        "pool__robot": (["vacuum", *SWITCH], False),
        "pool__filtration_time": (SENSOR, False),
        "pool__filtration_target": (SENSOR, False),
        "pool__power": (SENSOR, False),
        "pool__energy": (SENSOR, False),
    },
    "equipment": {
        "list__mowers": (["lawn_mower"], True),
        "list__pumps": (["switch", "input_boolean", "binary_sensor", "sensor"], True),
        "tank__level": (SENSOR, False),
        "tank__volume": (SENSOR, False),
        "list__lights": (["light", "switch"], True),
        "list__batteries": (SENSOR, True),
    },
}


class OutdoorPanelConfigFlow(ConfigFlow, domain=DOMAIN):
    """Add the Outdoor panel to the sidebar."""

    VERSION = 1

    async def async_step_user(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        if user_input is None:
            return self.async_show_form(step_id="user")
        return self.async_create_entry(title="Outdoor Panel", data={}, options=dict(DEFAULTS))

    @staticmethod
    @callback
    def async_get_options_flow(config_entry: ConfigEntry) -> OptionsFlow:
        return OutdoorPanelOptionsFlow()


class OutdoorPanelOptionsFlow(OptionsFlow):
    """The entities of each zone: an option left empty keeps what the panel finds by itself."""

    async def async_step_init(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        return self.async_show_menu(step_id="init", menu_options=list(STEPS))

    def _step(self, step: str, user_input: dict[str, Any] | None) -> ConfigFlowResult:
        fields = STEPS[step]
        options = self.config_entry.options
        if user_input is not None:
            # A field emptied is not sent back: its option goes
            kept = {k: v for k, v in options.items() if k not in fields}
            return self.async_create_entry(data={**kept, **{k: v for k, v in user_input.items() if v}})
        schema = vol.Schema(
            {
                vol.Optional(key, description={"suggested_value": options.get(key)}): EntitySelector(
                    EntitySelectorConfig(domain=domains, multiple=multiple)
                )
                for key, (domains, multiple) in fields.items()
            }
        )
        return self.async_show_form(step_id=step, data_schema=schema)

    async def async_step_garden(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        return self._step("garden", user_input)

    async def async_step_greenhouse(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        return self._step("greenhouse", user_input)

    async def async_step_animals(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        return self._step("animals", user_input)

    async def async_step_pool(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        return self._step("pool", user_input)

    async def async_step_equipment(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        return self._step("equipment", user_input)
