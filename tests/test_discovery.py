"""The zones and their entities, found from the areas, the devices and the names."""

import pytest
from homeassistant.core import HomeAssistant
from homeassistant.helpers import area_registry as ar
from homeassistant.helpers import device_registry as dr
from homeassistant.helpers import entity_registry as er
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.outdoor_panel import discovery
from custom_components.outdoor_panel.discovery import async_inventory


@pytest.fixture
def add(hass: HomeAssistant):
    """Add an entity: its state, and its device and area when it has some."""
    entry = MockConfigEntry(domain="test")
    entry.add_to_hass(hass)

    def _add(entity_id, state="1", name=None, device=None, area=None, **attributes):
        domain, object_id = entity_id.split(".")
        device_id = area_id = None
        if device:
            device_id = (
                dr.async_get(hass)
                .async_get_or_create(config_entry_id=entry.entry_id, identifiers={("test", device)}, name=device)
                .id
            )
        if area:
            area_id = ar.async_get(hass).async_get_or_create(area).id
        reg = er.async_get(hass).async_get_or_create(
            domain, "test", entity_id, suggested_object_id=object_id, config_entry=entry, device_id=device_id
        )
        if area_id:
            er.async_get(hass).async_update_entity(reg.entity_id, area_id=area_id)
        hass.states.async_set(entity_id, state, {"friendly_name": name or object_id, **attributes})

    return _add


def _zone(inv, zone_id):
    return next((z["entities"] for z in inv["zones"] if z["id"] == zone_id), None)


async def test_nothing_outside(hass: HomeAssistant, add):
    add("sensor.kitchen_temperature", device_class="temperature", unit_of_measurement="°C", area="Kitchen")
    add("switch.heating_circulation_pump")
    add("lock.front_door_serrure")
    assert async_inventory(hass, {})["zones"] == []


async def test_coop_by_area_whatever_the_language(hass: HomeAssistant, add):
    add("cover.trappe", "open", "Trappe", area="Poulailler")
    add("counter.oeufs", "4", "Œufs du jour", area="Poulailler")
    add("sensor.mangeoire", "62", "Mangeoire", area="Poulailler", unit_of_measurement="%")
    add("sensor.eau", "80", "Abreuvoir", area="Poulailler", unit_of_measurement="%")
    add("sensor.temp", "21", area="Poulailler", device_class="temperature", unit_of_measurement="°C")
    assert _zone(async_inventory(hass, {}), "coop") == {
        "door": "cover.trappe",
        "eggs": "counter.oeufs",
        "feed": "sensor.mangeoire",
        "water": "sensor.eau",
        "temperature": "sensor.temp",
    }


async def test_a_door_sensor_alone_is_the_door(hass: HomeAssistant, add):
    add("binary_sensor.coop_door", "on", "Coop door", device_class="door")
    assert _zone(async_inventory(hass, {}), "coop") == {"door": "binary_sensor.coop_door"}


async def test_pool_roles(hass: HomeAssistant, add):
    pool = {"device": "Pool controller"}
    add("sensor.pool_water", "27", "Pool water", device_class="temperature", unit_of_measurement="°C", **pool)
    add("sensor.pool_ph", "7.3", "Pool pH", **pool)
    add("sensor.pool_ph_setpoint", "7.2", "Pool pH setpoint", **pool)
    add("sensor.pool_orp", "690", "Pool ORP", unit_of_measurement="mV", **pool)
    add("switch.pool_filter_pump", "on", "Pool filter pump", **pool)
    add("switch.pool_ph_dosing_pump", "on", "Pool pH dosing pump", **pool)
    add("climate.pool_heat_pump", "heat", "Pool heat pump", **pool)
    add("switch.pool_light", "off", "Pool light", **pool)
    entities = _zone(async_inventory(hass, {}), "pool")
    assert entities == {
        "water_temperature": "sensor.pool_water",
        "ph": "sensor.pool_ph",
        "orp": "sensor.pool_orp",
        "pump": "switch.pool_filter_pump",
        "heat_pump": "climate.pool_heat_pump",
        "light": "switch.pool_light",
    }


async def test_hives_one_per_device_with_a_scale(hass: HomeAssistant, add):
    for name in ("Lavender hive", "Orchard hive"):
        slug = name.split(maxsplit=1)[0].lower()
        add(f"sensor.{slug}_weight", "40", device=name, device_class="weight", unit_of_measurement="kg")
        add(f"sensor.{slug}_temp", "34", device=name, device_class="temperature", unit_of_measurement="°C")
    add("sensor.hive_app_status", "ok", device="Hive app")
    hives = _zone(async_inventory(hass, {}), "hives")["hives"]
    assert [h["name"] for h in hives] == ["Lavender hive", "Orchard hive"]
    assert hives[0]["temperature"] == "sensor.lavender_temp"


async def test_mower_pump_tank_and_lists(hass: HomeAssistant, add):
    add("lawn_mower.robot", "docked", "Robot", device="Robot")
    add("sensor.robot_battery", "64", device="Robot", device_class="battery", unit_of_measurement="%")
    add("sensor.robot_next_start", "2026-07-15T07:00:00+00:00", device="Robot", device_class="timestamp")
    add("switch.well_pump", "on", "Well pump", device="Well pump")
    add("sensor.well_pump_pressure", "3", device="Well pump", device_class="pressure", unit_of_measurement="bar")
    add("sensor.rain_tank", "58", "Rain tank", unit_of_measurement="%")
    add("valve.arrosage_pelouse", "closed", "Arrosage pelouse")
    add("sensor.bed_1", "41", area="Garden", device_class="moisture", unit_of_measurement="%")
    add("light.path", "off", area="Garden")
    add("todo.garden", "2", "Garden")
    inv = async_inventory(hass, {})
    assert _zone(inv, "mower") == {
        "mower": "lawn_mower.robot",
        "battery": "sensor.robot_battery",
        "next_start": "sensor.robot_next_start",
    }
    assert _zone(inv, "pump") == {"switch": "switch.well_pump", "pressure": "sensor.well_pump_pressure"}
    assert _zone(inv, "tank") == {"level": "sensor.rain_tank"}
    assert _zone(inv, "watering") == {"items": ["valve.arrosage_pelouse"]}
    assert _zone(inv, "garden") == {"soil": ["sensor.bed_1"], "todo": "todo.garden"}
    assert _zone(inv, "lights") == {"items": ["light.path"]}


async def test_hidden_entities_are_left_out(hass: HomeAssistant, add):
    add("cover.coop_door", "open", "Coop door")
    er.async_get(hass).async_update_entity("cover.coop_door", hidden_by=er.RegistryEntryHider.USER)
    assert async_inventory(hass, {})["zones"] == []


async def test_options_win_over_what_is_found(hass: HomeAssistant, add):
    add("cover.coop_door", "open", "Coop door")
    add("switch.relay_3", "off", "Relay 3")
    add("sensor.scale", "40", device="Scale", device_class="weight", unit_of_measurement="kg")
    add("sensor.a1", "30", unit_of_measurement="%")
    inv = async_inventory(
        hass, {"coop__door": "switch.relay_3", "list__hives": ["sensor.scale"], "list__soil": ["sensor.a1"]}
    )
    assert _zone(inv, "coop")["door"] == "switch.relay_3"
    assert _zone(inv, "hives")["hives"] == [{"name": "Scale", "weight": "sensor.scale"}]
    assert _zone(inv, "garden")["soil"] == ["sensor.a1"]


def _entries(words):
    return [
        e.replace(r"\w*", "").replace(r"\d+", "2")
        for e in words.pattern.split("(?:", 1)[1].rsplit(")(?!", 1)[0].split("|")
    ]


def test_every_word_that_places_an_entity_is_found():
    for words in (*discovery.NAMES.values(), discovery.OUTSIDE, discovery.PUMP, discovery.IRRIGATION):
        for entry in _entries(words):
            for name in (entry, f"The {entry} 2"):
                own = discovery.norm(name)
                item = discovery.Item("sensor.a", "sensor", own, "", "", None, "", None, None, "")
                assert item.says(words), entry
                assert item.placed(), entry


def test_an_ordinary_name_places_nothing():
    item = discovery.Item("sensor.a", "sensor", "living room lamp power", "plug 3", "kitchen", None, "", None, None, "")
    assert not item.placed()


@pytest.mark.parametrize(
    ("name", "kind"),
    [("Бассейн", "pool"), ("Басейн", "pool"), ("Улей", "hives"), ("Piscine", "pool"), ("Bazén", "pool")],
)
def test_zones_are_named_as_people_write_them(name, kind):
    assert discovery.NAMES[kind].search(discovery.norm(name))


def test_eggs_in_russian():
    assert discovery.EGGS.search(discovery.norm("Яйца сегодня"))
