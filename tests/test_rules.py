"""What there is to do: each rule, at its limits."""

from datetime import UTC, datetime, timedelta

from homeassistant.core import HomeAssistant

from custom_components.outdoor_panel.const import DEFAULTS
from custom_components.outdoor_panel.rules import evaluate, moment

NOW = datetime(2026, 7, 14, 20, 30, tzinfo=UTC)


def _run(hass, *zones, settings=None, **more):
    inv = {"zones": [{"id": k, "kind": k, "name": "", "entities": e} for k, e in zones]}
    return evaluate(hass, inv, {**DEFAULTS, **(settings or {})}, now=NOW, **more)


async def test_dry_soil_and_its_only_valve(hass: HomeAssistant):
    hass.states.async_set("sensor.bed", "29", {"friendly_name": "Bed"})
    hass.states.async_set("sensor.lawn", "30")
    garden = ("garden", {"soil": ["sensor.bed", "sensor.lawn", "sensor.gone"]})
    [task] = _run(hass, garden, ("watering", {"items": ["valve.a"]}))
    assert (task["kind"], task["name"], task["value"], task["act"]) == ("soil", "Bed", 29, "valve.a")
    # Two valves: the panel cannot know which one waters the bed
    assert _run(hass, garden, ("watering", {"items": ["valve.a", "valve.b"]}))[0]["act"] is None
    assert _run(hass, garden, settings={"hidden": ["garden"]}) == []


async def test_compost_turned_sooner_in_the_hot_phase(hass: HomeAssistant):
    zone = ("compost", {"temperature": "sensor.core", "last_turned": "input_datetime.turned"})
    hass.states.async_set("input_datetime.turned", "2026-07-10")
    hass.states.async_set("sensor.core", "58", {"unit_of_measurement": "°C"})
    assert _run(hass, zone)[0]["value"] == 4
    hass.states.async_set("sensor.core", "30", {"unit_of_measurement": "°C"})
    assert _run(hass, zone) == []
    # Turned from the panel since then
    hass.states.async_set("sensor.core", "58", {"unit_of_measurement": "°C"})
    assert _run(hass, zone, turned=NOW - timedelta(days=1)) == []


async def test_coop_open_after_sunset_only(hass: HomeAssistant):
    zone = ("coop", {"door": "cover.door"})
    hass.states.async_set("cover.door", "open")
    sunset = NOW - timedelta(minutes=32)
    sun = {
        "next_setting": (sunset + timedelta(days=1)).isoformat(),
        "next_rising": (NOW + timedelta(hours=8)).isoformat(),
    }
    hass.states.async_set("sun.sun", "above_horizon", sun)
    assert _run(hass, zone) == []
    hass.states.async_set("sun.sun", "below_horizon", sun)
    [task] = _run(hass, zone)
    assert (task["level"], task["value"], task["act"]) == ("alert", 32, "cover.door")
    assert _run(hass, zone, settings={"coop_grace": 45}) == []
    hass.states.async_set("cover.door", "closed")
    assert _run(hass, zone) == []


async def test_swarm_on_the_last_day_only(hass: HomeAssistant):
    zone = ("hives", {"hives": [{"name": "Lavender", "weight": "sensor.w"}]})
    hass.states.async_set("sensor.w", "40.8", {"unit_of_measurement": "kg"})
    hour = 3600
    at = NOW.timestamp()
    assert _run(hass, zone, weights={"sensor.w": [[at - 30 * hour, 43.0], [at - hour, 41.0]]}) == []
    [task] = _run(hass, zone, weights={"sensor.w": [[at - 20 * hour, 42.6], [at - hour, 41.0]]})
    assert (task["name"], task["value"]) == ("Lavender", 1.8)


async def test_pool_out_of_its_ranges(hass: HomeAssistant):
    zone = ("pool", {"ph": "sensor.ph", "orp": "sensor.orp"})
    hass.states.async_set("sensor.ph", "7.9")
    hass.states.async_set("sensor.orp", "0")
    assert [t["kind"] for t in _run(hass, zone)] == ["ph_high"]
    hass.states.async_set("sensor.ph", "unavailable")
    assert _run(hass, zone) == []


async def test_mower_pump_and_frost_come_first(hass: HomeAssistant):
    hass.states.async_set("lawn_mower.m", "error")
    hass.states.async_set("sensor.level", "91")
    hass.states.async_set("sensor.ph", "8")
    tasks = _run(
        hass,
        ("pool", {"ph": "sensor.ph"}),
        ("mower", {"mower": "lawn_mower.m"}),
        ("pump", {"level": "sensor.level", "switch": "switch.p"}),
        low=-1.2,
    )
    assert [t["kind"] for t in tasks] == ["frost", "mower_stuck", "pump_water", "ph_high"]
    assert _run(hass, low=1.4) == []


async def test_moments(hass: HomeAssistant):
    hass.states.async_set("input_button.b", "2026-07-10T08:00:00+00:00")
    hass.states.async_set("input_datetime.d", "2026-07-10 08:00:00")
    assert moment(hass.states.get("input_button.b")) == datetime(2026, 7, 10, 8, tzinfo=UTC)
    assert moment(hass.states.get("input_datetime.d")).tzinfo is not None
    hass.states.async_set("input_button.b", "unknown")
    assert moment(hass.states.get("input_button.b")) is None
