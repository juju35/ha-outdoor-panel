"""What there is to do outside: the rules, over the states of the zones.

Every rule gives tasks, each ``{"key", "kind", "zone", "level", ...values}``: ``level`` is ``alert`` (now), ``todo``
(today) or ``info``; ``values`` are numbers and names, never sentences, which the panel writes in the user's language.
"""

from __future__ import annotations

from datetime import datetime, timedelta
from typing import Any

from homeassistant.const import STATE_UNAVAILABLE, STATE_UNKNOWN, UnitOfTemperature
from homeassistant.core import HomeAssistant, State
from homeassistant.util import dt as dt_util
from homeassistant.util.unit_conversion import MassConverter, TemperatureConverter

from .const import CONF_COOP_GRACE, CONF_FROST, CONF_SOIL_MIN

# Days between two turns of the compost: in the hot phase (45 °C in the core and more), and out of it
COMPOST_HOT = 45
TURN_HOT, TURN = 4, 7
# A hive that loses this much in a day may have swarmed (kg)
SWARM_KG = 1.5
# The pool's ideal ranges, as the pool card has them
POOL_RANGES = {"ph": (7.2, 7.6), "orp": (650, 800), "chlorine": (1, 3)}
# A pit this full, a pump running this long without a stop (min)
LEVEL_ALARM = 85
PUMP_MAX_RUN = 30


def number(state: State | None) -> float | None:
    """A state's number, None when it has none."""
    if state is None:
        return None
    try:
        value = float(state.state)
    except ValueError:
        return None
    return value if value == value and abs(value) != float("inf") else None  # noqa: PLR0124


def celsius(state: State | None) -> float | None:
    """A temperature in °C, whatever its unit."""
    value = number(state)
    if value is None or state is None:
        return None
    unit = state.attributes.get("unit_of_measurement")
    if unit == UnitOfTemperature.FAHRENHEIT:
        return TemperatureConverter.convert(value, unit, UnitOfTemperature.CELSIUS)
    return value


def kilograms(state: State | None) -> float | None:
    """A weight in kg, whatever its unit."""
    value = number(state)
    if value is None or state is None:
        return None
    unit = state.attributes.get("unit_of_measurement")
    return MassConverter.convert(value, unit, "kg") if unit in ("g", "lb") else value


def moment(state: State | None) -> datetime | None:
    """A point in time from an input_datetime, a button's last press or a timestamp."""
    if state is None or state.state in (STATE_UNAVAILABLE, STATE_UNKNOWN):
        return None
    value = dt_util.parse_datetime(state.state)
    if value is None and (day := dt_util.parse_date(state.state)):
        value = dt_util.start_of_local_day(day)
    if value is None:
        return None
    return value if value.tzinfo else value.replace(tzinfo=dt_util.get_default_time_zone())


def door_open(state: State | None) -> bool | None:
    """Is a door (cover, switch, lock, sensor) open? None when unknown."""
    if state is None or state.state in (STATE_UNAVAILABLE, STATE_UNKNOWN):
        return None
    if state.domain == "lock":
        return state.state not in ("locked", "locking")
    if state.domain == "cover":
        return state.state not in ("closed", "closing")
    return state.state == "on"


def _soil(hass: HomeAssistant, zone: dict[str, Any], settings: dict[str, Any], valve: str | None) -> list[dict]:
    out = []
    for entity_id in zone["entities"].get("soil", []):
        state = hass.states.get(entity_id)
        value = number(state)
        if state and value is not None and value < settings[CONF_SOIL_MIN]:
            out.append(
                {
                    "key": f"soil_{entity_id}",
                    "kind": "soil",
                    "zone": zone["id"],
                    "level": "todo",
                    "entity": entity_id,
                    "name": state.name,
                    "value": round(value),
                    "act": valve,
                }
            )
    return out


def _greenhouse(hass: HomeAssistant, zone: dict[str, Any], settings: dict[str, Any]) -> list[dict]:
    e = zone["entities"]
    value = number(hass.states.get(e.get("soil_moisture", "")))
    if value is None or value >= settings[CONF_SOIL_MIN]:
        return []
    return [
        {
            "key": "greenhouse_dry",
            "kind": "greenhouse_dry",
            "zone": zone["id"],
            "level": "todo",
            "value": round(value),
            "act": e.get("watering"),
        }
    ]


def _compost(hass: HomeAssistant, zone: dict[str, Any], turned: datetime | None, now: datetime) -> list[dict]:
    e = zone["entities"]
    last = max(filter(None, (moment(hass.states.get(e.get("last_turned", ""))), turned)), default=None)
    if last is None:
        return []
    core = celsius(hass.states.get(e.get("temperature", "")))
    days = (dt_util.as_local(now).date() - dt_util.as_local(last).date()).days
    if days < (TURN_HOT if core is not None and core >= COMPOST_HOT else TURN):
        return []
    return [{"key": "compost_turn", "kind": "compost_turn", "zone": zone["id"], "level": "todo", "value": days}]


def _coop(hass: HomeAssistant, zone: dict[str, Any], settings: dict[str, Any], now: datetime) -> list[dict]:
    door = zone["entities"].get("door")
    sun = hass.states.get("sun.sun")
    if not door or sun is None or not door_open(hass.states.get(door)):
        return []
    # After sunset only: the sun is down, and it will rise before it sets again
    rising = dt_util.parse_datetime(str(sun.attributes.get("next_rising")))
    setting = dt_util.parse_datetime(str(sun.attributes.get("next_setting")))
    if sun.state != "below_horizon" or not rising or not setting:
        return []
    minutes = int((now - (setting - timedelta(days=1))).total_seconds() // 60)
    if minutes < settings[CONF_COOP_GRACE]:
        return []
    return [
        {
            "key": "coop_open",
            "kind": "coop_open",
            "zone": zone["id"],
            "level": "alert",
            "value": minutes,
            "act": door if not door.startswith("binary_sensor.") else None,
        }
    ]


def _hives(hass: HomeAssistant, zone: dict[str, Any], weights: dict[str, list], now: datetime) -> list[dict]:
    out = []
    for hive in zone["entities"]["hives"]:
        current = kilograms(hass.states.get(hive["weight"]))
        since = (now - timedelta(hours=24)).timestamp()
        day = [kg for at, kg in weights.get(hive["weight"], []) if at >= since]
        if current is None or not day or (lost := max(day) - current) < SWARM_KG:
            continue
        state = hass.states.get(hive["weight"])
        out.append(
            {
                "key": f"swarm_{hive['weight']}",
                "kind": "swarm",
                "zone": zone["id"],
                "level": "alert",
                "name": hive.get("name") or (state.name if state else ""),
                "value": round(lost, 1),
            }
        )
    return out


def _pool(hass: HomeAssistant, zone: dict[str, Any]) -> list[dict]:
    out = []
    for role, (low, high) in POOL_RANGES.items():
        value = number(hass.states.get(zone["entities"].get(role, "")))
        # 0 is a probe out of the water or a controller at rest, not a measure
        if not value or low <= value <= high:
            continue
        out.append(
            {
                "key": f"pool_{role}",
                "kind": f"{role}_{'high' if value > high else 'low'}",
                "zone": zone["id"],
                "level": "todo",
                "value": round(value, 1),
            }
        )
    return out


def _mower(hass: HomeAssistant, zone: dict[str, Any]) -> list[dict]:
    state = hass.states.get(zone["entities"]["mower"])
    if state is None or state.state != "error":
        return []
    return [
        {
            "key": f"{zone['id']}_stuck",
            "kind": "mower_stuck",
            "zone": zone["id"],
            "level": "alert",
            "name": zone["name"] or state.name,
            "since": state.last_changed.isoformat(),
            "act": state.entity_id,
        }
    ]


def _pump(hass: HomeAssistant, zone: dict[str, Any], now: datetime) -> list[dict]:
    e = zone["entities"]
    main = hass.states.get(e.get("switch") or e.get("running") or e.get("power") or "")
    base = {"zone": zone["id"], "level": "alert", "name": zone["name"] or (main.name if main else "")}
    alarm = hass.states.get(e.get("alarm", ""))
    level = number(hass.states.get(e.get("level", "")))
    if (alarm and alarm.state == "on") or (level is not None and level >= LEVEL_ALARM):
        return [
            {
                **base,
                "key": f"{zone['id']}_water",
                "kind": "pump_water",
                "value": round(level) if level is not None else None,
            }
        ]
    # Only a sensor says that it runs: a switch left on may simply feed a pressure booster
    running = hass.states.get(e.get("running", ""))
    if running and running.state == "on":
        minutes = int((now - running.last_changed).total_seconds() // 60)
        if minutes >= PUMP_MAX_RUN:
            return [
                {**base, "key": f"{zone['id']}_long", "kind": "pump_long", "value": minutes, "act": e.get("switch")}
            ]
    return []


def _frost(settings: dict[str, Any], low: float | None) -> list[dict]:
    if low is None or low > settings[CONF_FROST]:
        return []
    return [{"key": "frost", "kind": "frost", "zone": "garden", "level": "alert", "value": round(low, 1)}]


def evaluate(
    hass: HomeAssistant,
    inventory: dict[str, Any],
    settings: dict[str, Any],
    *,
    now: datetime,
    turned: datetime | None = None,
    weights: dict[str, list] | None = None,
    low: float | None = None,
) -> list[dict[str, Any]]:
    """The tasks of every zone shown, the alerts first."""
    zones = [z for z in inventory["zones"] if z["kind"] not in settings["hidden"]]
    valves = next((z["entities"]["items"] for z in zones if z["kind"] == "watering"), [])
    tasks = _frost(settings, low)
    for zone in zones:
        match zone["kind"]:
            case "garden":
                # The only valve waters the only dry bed; with several, the panel cannot know which one
                tasks += _soil(hass, zone, settings, valves[0] if len(valves) == 1 else None)
            case "greenhouse":
                tasks += _greenhouse(hass, zone, settings)
            case "compost":
                tasks += _compost(hass, zone, turned, now)
            case "coop":
                tasks += _coop(hass, zone, settings, now)
            case "hives":
                tasks += _hives(hass, zone, weights or {}, now)
            case "pool":
                tasks += _pool(hass, zone)
            case "mower":
                tasks += _mower(hass, zone)
            case "pump":
                tasks += _pump(hass, zone, now)
    return sorted(tasks, key=lambda t: t["level"] != "alert")
