"""Setup, the flows, the panel, its commands, the sensor, the notifications and what survives a restart."""

from datetime import timedelta
from unittest.mock import patch

import pytest
from homeassistant.components import frontend
from homeassistant.core import HomeAssistant
from homeassistant.setup import async_setup_component
from homeassistant.util import dt as dt_util
from homeassistant.util.unit_system import US_CUSTOMARY_SYSTEM
from pytest_homeassistant_custom_component.common import (
    MockConfigEntry,
    async_fire_time_changed,
    async_mock_service,
)

from custom_components.outdoor_panel.const import DEFAULTS, DOMAIN, PANEL_ICON, PANEL_PATH
from custom_components.outdoor_panel.diagnostics import async_get_config_entry_diagnostics
from custom_components.outdoor_panel.manager import OutdoorManager

SENSOR = "sensor.outdoor_panel_to_do"


@pytest.fixture(autouse=True)
def extra_urls(hass: HomeAssistant):
    """The frontend is stubbed: the list of its extra modules too."""
    hass.data[frontend.DATA_EXTRA_MODULE_URL] = frontend.UrlManager(lambda *_: None, [])


async def _setup(hass: HomeAssistant, options=None) -> MockConfigEntry:
    assert await async_setup_component(hass, "http", {})
    entry = MockConfigEntry(domain=DOMAIN, title="Outdoor Panel", data={}, options={**DEFAULTS, **(options or {})})
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    return entry


def _stuck(hass: HomeAssistant, state="error"):
    hass.states.async_set("lawn_mower.robot", state, {"friendly_name": "Robot"})


async def _evaluated(hass: HomeAssistant):
    async_fire_time_changed(hass, dt_util.utcnow() + timedelta(seconds=5))
    await hass.async_block_till_done()


async def test_config_flow_single_entry(hass: HomeAssistant):
    result = await hass.config_entries.flow.async_init(DOMAIN, context={"source": "user"})
    assert result["type"] == "form"
    result = await hass.config_entries.flow.async_configure(result["flow_id"], {})
    assert result["type"] == "create_entry"
    assert result["options"] == DEFAULTS
    result = await hass.config_entries.flow.async_init(DOMAIN, context={"source": "user"})
    assert result["reason"] == "single_instance_allowed"


async def test_options_pick_and_unpick_entities(hass: HomeAssistant):
    entry = await _setup(hass, {"coop__eggs": "counter.eggs", "soil_min": 40})
    for picked in ({"coop__door": "cover.door"}, {}):
        result = await hass.config_entries.options.async_init(entry.entry_id)
        assert result["type"] == "menu"
        result = await hass.config_entries.options.async_configure(result["flow_id"], {"next_step_id": "animals"})
        result = await hass.config_entries.options.async_configure(result["flow_id"], picked)
        assert result["type"] == "create_entry"
        await hass.async_block_till_done()
        assert {k: v for k, v in entry.options.items() if k.startswith("coop__")} == picked
        # The settings of the Settings tab are kept
        assert entry.options["soil_min"] == 40


async def test_panel_for_every_user_then_admins_only(hass: HomeAssistant, hass_ws_client):
    entry = await _setup(hass)
    panel = hass.data[frontend.DATA_PANELS][PANEL_PATH]
    assert panel.sidebar_icon == PANEL_ICON
    assert panel.require_admin is False
    client = await hass_ws_client(hass)
    await client.send_json_auto_id({"type": f"{DOMAIN}/update_settings", "admin_only": True, "crops": ["tomato"]})
    res = await client.receive_json()
    assert res["result"]["settings"]["crops"] == ["tomato"]
    assert hass.data[frontend.DATA_PANELS][PANEL_PATH].require_admin is True
    assert await hass.config_entries.async_unload(entry.entry_id)
    assert PANEL_PATH not in hass.data[frontend.DATA_PANELS]
    await client.send_json_auto_id({"type": f"{DOMAIN}/inventory"})
    assert (await client.receive_json())["error"]["code"] == "not_found"


@pytest.mark.parametrize(
    "change", [{"illustration_theme": "sunset"}, {"crops": ["moss"]}, {"notify": ["persistent"]}, {"soil_min": 200}]
)
async def test_settings_are_checked(hass: HomeAssistant, hass_ws_client, change):
    await _setup(hass)
    client = await hass_ws_client(hass)
    await client.send_json_auto_id({"type": f"{DOMAIN}/update_settings", **change})
    assert not (await client.receive_json())["success"]


async def test_settings_need_an_administrator(hass: HomeAssistant, hass_ws_client, hass_admin_user):
    await _setup(hass)
    hass_admin_user.groups = []
    client = await hass_ws_client(hass)
    await client.send_json_auto_id({"type": f"{DOMAIN}/update_settings", "badge": False})
    assert (await client.receive_json())["error"]["code"] == "unauthorized"
    await client.send_json_auto_id({"type": f"{DOMAIN}/inventory"})
    assert "phones" not in (await client.receive_json())["result"]


async def test_sensor_follows_the_tasks_and_they_can_be_put_aside(hass: HomeAssistant, hass_ws_client):
    _stuck(hass, "mowing")
    entry = await _setup(hass)
    assert hass.states.get(SENSOR).state == "0"
    _stuck(hass)
    await _evaluated(hass)
    state = hass.states.get(SENSOR)
    assert (state.state, state.attributes["alerts"]) == ("1", 1)
    assert state.attributes["tasks"][0]["kind"] == "mower_stuck"
    client = await hass_ws_client(hass)
    await client.send_json_auto_id({"type": f"{DOMAIN}/inventory"})
    result = (await client.receive_json())["result"]
    assert result["sensor"] == SENSOR
    assert result["zones"][0]["kind"] == "mower"
    await client.send_json_auto_id({"type": f"{DOMAIN}/put_aside", "key": "nothing"})
    assert not (await client.receive_json())["success"]
    await client.send_json_auto_id({"type": f"{DOMAIN}/put_aside", "key": "mower_stuck", "hours": 1})
    assert (await client.receive_json())["success"]
    assert hass.states.get(SENSOR).state == "0"
    diagnostics = await async_get_config_entry_diagnostics(hass, entry)
    assert diagnostics["settings"]["notify"] == 0


async def test_each_alert_notified_once_in_the_home_language(hass: HomeAssistant):
    hass.config.language = "fr"
    calls = async_mock_service(hass, "notify", "mobile_app_phone")
    _stuck(hass, "docked")
    await _setup(hass, {"notify": ["mobile_app_phone", "mobile_app_gone"]})
    for state in ("error", "error", "docked", "error"):
        _stuck(hass, state)
        await _evaluated(hass)
    assert len(calls) == 2
    assert calls[0].data["message"] == "Robot : tondeuse bloquée"
    assert calls[0].data["data"]["url"] == "/outdoor"


async def test_the_frost_is_notified_in_fahrenheit(hass: HomeAssistant):
    hass.config.units = US_CUSTOMARY_SYSTEM
    calls = async_mock_service(hass, "notify", "mobile_app_phone")
    task = {"key": "frost", "kind": "frost", "zone": "garden", "level": "alert", "value": -1.0}
    with patch("custom_components.outdoor_panel.manager.evaluate", return_value=[task]):
        await _setup(hass, {"notify": ["mobile_app_phone"]})
    assert calls[0].data["message"] == "Frost tonight: 30.2 °F. Cover the plants."


async def test_what_is_stored_survives_a_restart(hass: HomeAssistant, hass_storage):
    _stuck(hass)
    calls = async_mock_service(hass, "notify", "mobile_app_phone")
    hass.states.async_set("sensor.hive_weight", "42", {"device_class": "weight", "unit_of_measurement": "kg"})
    entry = await _setup(hass, {"notify": ["mobile_app_phone"]})
    assert len(calls) == 1
    await entry.runtime_data.async_put_aside("compost_turn", 24)
    turned = entry.runtime_data.turned
    async_fire_time_changed(hass, dt_util.utcnow() + timedelta(seconds=30))
    await hass.async_block_till_done()
    assert await hass.config_entries.async_reload(entry.entry_id)
    await hass.async_block_till_done()
    assert entry.runtime_data.turned == turned
    assert len(calls) == 1
    stored = hass_storage[f"{DOMAIN}.{entry.entry_id}"]["data"]
    assert len(stored["weights"]["sensor.hive_weight"]) == 1
    await hass.config_entries.async_remove(entry.entry_id)
    assert f"{DOMAIN}.{entry.entry_id}" not in hass_storage


def test_low_of_the_night():
    now = dt_util.parse_datetime("2026-12-22T20:00:00+00:00")
    dt_util.set_default_time_zone(dt_util.UTC)
    hourly = [
        {"datetime": "2026-12-22T23:00:00+00:00", "temperature": 28},
        {"datetime": "2026-12-23T11:00:00+00:00", "temperature": 5},
    ]
    assert OutdoorManager._night_low(hourly, "hourly", now, "°F") == pytest.approx(-2.2, abs=0.1)
    daily = [
        {"datetime": "2026-12-22T00:00:00+00:00", "templow": -8},
        {"datetime": "2026-12-23T00:00:00+00:00", "templow": -1},
    ]
    assert OutdoorManager._night_low(daily, "daily", now, "°C") == -1
    assert OutdoorManager._night_low([], "daily", now, "°C") is None


async def test_what_was_just_put_aside_survives_a_reload(hass: HomeAssistant, hass_storage):
    entry = await _setup(hass)
    await entry.runtime_data.async_put_aside("compost_turn", 24)
    turned = entry.runtime_data.turned
    assert await hass.config_entries.async_reload(entry.entry_id)
    await hass.async_block_till_done()
    assert turned
    assert entry.runtime_data.turned == turned
    await hass.config_entries.async_remove(entry.entry_id)
    assert f"{DOMAIN}.{entry.entry_id}" not in hass_storage
