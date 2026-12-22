"""Keeps the inventory and the tasks up to date, and tells the phones about the new ones.

What must survive a restart is stored: the weights of the hives over the last day (a swarm is a loss over 24 hours),
the tasks put aside by the user, the last turn of the compost when no helper holds it, and the tasks already notified.
"""

from __future__ import annotations

import json
import logging
from collections.abc import Callable
from datetime import datetime, timedelta
from pathlib import Path
from typing import Any

from homeassistant.config_entries import ConfigEntry
from homeassistant.const import EVENT_HOMEASSISTANT_STARTED, UnitOfTemperature
from homeassistant.core import CoreState, Event, HomeAssistant, callback
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers import area_registry as ar
from homeassistant.helpers import device_registry as dr
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers.debounce import Debouncer
from homeassistant.helpers.event import async_track_state_change_event, async_track_time_interval
from homeassistant.helpers.storage import Store
from homeassistant.util import dt as dt_util
from homeassistant.util.unit_conversion import TemperatureConverter

from .const import CONF_NOTIFY, DEFAULTS, DOMAIN, PANEL_PATH
from .discovery import async_inventory
from .rules import evaluate, kilograms

_LOGGER = logging.getLogger(__name__)
INTERVAL = timedelta(minutes=5)
FORECAST_EVERY = timedelta(hours=1)
WEIGHT_EVERY = 55 * 60


def settings_of(entry: ConfigEntry) -> dict[str, Any]:
    """The settings, defaults filled in."""
    return {key: entry.options.get(key, default) for key, default in DEFAULTS.items()}


def _texts(language: str) -> dict[str, str]:
    """The panel's strings, for the notifications: the language's over the English ones."""
    base = Path(__file__).parent / "frontend" / "i18n"
    out: dict[str, str] = {}
    for name in ("en", language.split("-")[0], language):
        path = base / f"{name}.json"
        if path.is_file():
            out.update(json.loads(path.read_text(encoding="utf-8")))
    return out


class OutdoorManager:
    """The zones, their tasks, and what is stored about them."""

    def __init__(self, hass: HomeAssistant, entry: ConfigEntry) -> None:
        self.hass = hass
        self.entry = entry
        self.inventory: dict[str, Any] = {"zones": [], "batteries": [], "weather": None, "outside": None}
        self.tasks: list[dict[str, Any]] = []
        self.sensor_id: str | None = None
        self._store: Store[dict[str, Any]] = Store(hass, 1, f"{DOMAIN}.{entry.entry_id}")
        self._data: dict[str, Any] = {"weights": {}, "aside": {}, "turned": None, "notified": []}
        self._low: float | None = None
        self._forecast_at: datetime | None = None
        self._listeners: list[Callable[[], None]] = []
        self._untrack: Callable[[], None] | None = None
        self._scan = Debouncer(hass, _LOGGER, cooldown=10, immediate=False, function=self.async_rescan)
        self._check = Debouncer(hass, _LOGGER, cooldown=2, immediate=False, function=self.async_evaluate)

    async def async_start(self) -> None:
        """Read what is stored, find the zones, and follow what changes."""
        self._data |= await self._store.async_load() or {}
        await self.async_rescan()
        on_unload = self.entry.async_on_unload
        on_unload(async_track_time_interval(self.hass, self._tick, INTERVAL))
        for event in (
            er.EVENT_ENTITY_REGISTRY_UPDATED,
            dr.EVENT_DEVICE_REGISTRY_UPDATED,
            ar.EVENT_AREA_REGISTRY_UPDATED,
        ):
            on_unload(self.hass.bus.async_listen(event, self._rescan_soon))
        if self.hass.state is not CoreState.running:
            # The integrations loaded after this one bring their entities
            on_unload(self.hass.bus.async_listen(EVENT_HOMEASSISTANT_STARTED, self._rescan_soon))
        on_unload(self._stop)

    @callback
    def _stop(self) -> None:
        self._scan.async_shutdown()
        self._check.async_shutdown()
        if self._untrack:
            self._untrack()

    async def async_flush(self) -> None:
        """Write what waits to be written: read again after a reload, and not written after a removal."""
        await self._store.async_save(self._data)

    @callback
    def _rescan_soon(self, _: Event) -> None:
        self._scan.async_schedule_call()

    @callback
    def _check_soon(self, _: Event) -> None:
        self._check.async_schedule_call()

    async def _tick(self, _: datetime) -> None:
        await self.async_evaluate()

    async def async_rescan(self) -> None:
        """Find the zones again, and follow the states the rules read."""
        self.inventory = async_inventory(self.hass, dict(self.entry.options))
        watched: set[str] = {"sun.sun"}
        for zone in self.inventory["zones"]:
            for value in zone["entities"].values():
                if isinstance(value, str):
                    watched.add(value)
                else:
                    watched.update(v if isinstance(v, str) else v.get("weight") or "" for v in value)
        watched.discard("")
        if self._untrack:
            self._untrack()
        self._untrack = async_track_state_change_event(self.hass, watched, self._check_soon)
        await self.async_evaluate()

    # ── The forecast's low of the night ──
    async def _async_forecast(self, now: datetime) -> None:
        weather = self.inventory["weather"]
        if not weather or (self._forecast_at and now - self._forecast_at < FORECAST_EVERY):
            return
        state = self.hass.states.get(weather)
        # Bit 1: daily, bit 2: hourly forecasts (WeatherEntityFeature)
        features = state.attributes.get("supported_features", 0) if state else 0
        kind = "hourly" if features & 2 else "daily" if features & 1 else None
        if state is None or kind is None:
            return
        try:
            answer = await self.hass.services.async_call(
                "weather",
                "get_forecasts",
                {"entity_id": weather, "type": kind},
                blocking=True,
                return_response=True,
            )
        except (HomeAssistantError, ValueError) as err:
            _LOGGER.debug("No forecast from %s: %s", weather, err)
            return
        self._forecast_at = now
        rows = ((answer or {}).get(weather) or {}).get("forecast") or []
        unit = state.attributes.get("temperature_unit", UnitOfTemperature.CELSIUS)
        self._low = self._night_low(rows, kind, now, unit)

    @staticmethod
    def _night_low(rows: list[dict[str, Any]], kind: str, now: datetime, unit: str) -> float | None:
        """The lowest temperature until 9 in the morning (hourly), else the next morning's low (daily)."""
        local = dt_util.as_local(now)
        end = local.replace(hour=9, minute=0, second=0, microsecond=0)
        if local.hour >= 9:
            end += timedelta(days=1)
        lows = []
        for row in rows:
            at = dt_util.parse_datetime(str(row.get("datetime")))
            low = row.get("temperature") if kind == "hourly" else row.get("templow")
            if at is None or low is None:
                continue
            at = dt_util.as_local(at)
            if (kind == "hourly" and now - timedelta(hours=1) <= at <= end) or (
                kind == "daily" and at.date() == end.date()
            ):
                lows.append(float(low))
        return TemperatureConverter.convert(min(lows), unit, UnitOfTemperature.CELSIUS) if lows else None

    # ── The tasks ──
    async def async_evaluate(self) -> None:
        """Read the rules again; tell the panel, the sensor and the phones when the tasks change."""
        now = dt_util.utcnow()
        await self._async_forecast(now)
        changed = self._sample_weights(now)
        turned = self._data["turned"] and dt_util.parse_datetime(self._data["turned"])
        settings = settings_of(self.entry)
        tasks = evaluate(
            self.hass,
            self.inventory,
            settings,
            now=now,
            turned=turned,
            weights=self._data["weights"],
            low=self._low if self.inventory["weather"] else None,
        )
        aside = {k: v for k, v in self._data["aside"].items() if (at := dt_util.parse_datetime(v)) and at > now}
        if aside != self._data["aside"]:
            self._data["aside"] = aside
            changed = True
        tasks = [t for t in tasks if t["key"] not in aside]
        changed |= await self._async_notify(tasks, settings[CONF_NOTIFY])
        if changed:
            self._store.async_delay_save(lambda: self._data, 5)
        if tasks != self.tasks:
            self.tasks = tasks
            self._update()

    @callback
    def _sample_weights(self, now: datetime) -> bool:
        """One weight per hive and hour, over the last day."""
        weights, at, changed = self._data["weights"], now.timestamp(), False
        for zone in self.inventory["zones"]:
            for hive in zone["entities"].get("hives", []) if zone["kind"] == "hives" else []:
                kg = kilograms(self.hass.states.get(hive["weight"]))
                rows = [r for r in weights.get(hive["weight"], []) if at - r[0] <= 25 * 3600]
                if kg is not None and (not rows or at - rows[-1][0] >= WEIGHT_EVERY):
                    weights[hive["weight"]] = [*rows, [at, kg]]
                    changed = True
        return changed

    async def _async_notify(self, tasks: list[dict[str, Any]], targets: list[str]) -> bool:
        """Send each new alert once to the phones picked in the settings; said again only after it is over."""
        keys = [t["key"] for t in tasks if t["level"] == "alert" or t["kind"] == "soil"]
        new = [t for t in tasks if t["key"] in keys and t["key"] not in self._data["notified"]]
        if keys == self._data["notified"]:
            return False
        self._data["notified"] = keys
        if not new or not targets:
            return True
        texts = await self.hass.async_add_executor_job(_texts, self.hass.config.language)
        for task in new:
            values = {k: "" if v is None else str(v) for k, v in task.items()}
            message = texts.get(f"task_{task['kind']}", task["kind"])
            if task["kind"] == "frost" and self.hass.config.units.temperature_unit == UnitOfTemperature.FAHRENHEIT:
                degrees = TemperatureConverter.convert(task["value"], "°C", UnitOfTemperature.FAHRENHEIT)
                values["value"], message = str(round(degrees, 1)), message.replace("°C", "°F")
            for key, value in values.items():
                message = message.replace(f"{{{key}}}", value)
            for target in targets:
                if not self.hass.services.has_service("notify", target):
                    _LOGGER.debug("No notify.%s", target)
                    continue
                await self.hass.services.async_call(
                    "notify",
                    target,
                    {
                        "title": texts.get("title", "Outdoor"),
                        "message": message.strip(),
                        "data": {"tag": f"{DOMAIN}_{task['key']}", "url": f"/{PANEL_PATH}"},
                    },
                    blocking=False,
                )
        return True

    async def async_options_updated(self) -> None:
        """The settings or the picked entities changed: the sensor carries one of them, so it is written anyway."""
        await self.async_rescan()
        self._update()

    async def async_put_aside(self, key: str, hours: float) -> None:
        """The user dealt with a task, or wants it later: hidden until then; the compost's turn is remembered."""
        now = dt_util.utcnow()
        if key == "compost_turn":
            self._data["turned"] = now.isoformat()
        else:
            self._data["aside"][key] = (now + timedelta(hours=hours)).isoformat()
        self._store.async_delay_save(lambda: self._data, 1)
        await self.async_evaluate()

    @property
    def turned(self) -> str | None:
        """When the compost was turned from the panel."""
        return self._data["turned"]

    @callback
    def async_listen(self, update: Callable[[], None]) -> Callable[[], None]:
        """Call ``update`` when the tasks change."""
        self._listeners.append(update)
        return lambda: self._listeners.remove(update)

    @callback
    def _update(self) -> None:
        for update in list(self._listeners):
            update()
