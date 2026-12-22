// ── The tabs: each one gives its blocks, drawn again one by one when what they say changes ──
import { opAgo, opDay, opEsc, opFmt, opIntl, opIsOn, opMidnight, opMinutes, opNum, opPair, opT, opTe, opTime, opUnit, opVal, opValid, opDegrees } from "./core.js";
import { PlantArt } from "./art-plants.js";
import { OP_CROPS, OP_PHASES, OP_RANGES, opCoverClosed, opEggsWeek, opKilos, opLook, opMoment, opPhaseOf, opPlant, opSouth, opSpans, opSummary, opTotal, opZoneName } from "./model.js";
import { opPlaces, opPlanSvg, opZoneSvg } from "./scene.js";
import { opBar, opBtn, opCall, opCard, opCurve, opDot, opEmpty, opFig, opFigs, opIcon, opRange, opRow, opRows, opStepper, opSwitch } from "./widgets.js";

const OP_PLAN = ["greenhouse", "coop", "hives", "pump", "pool", "mower", "garden", "compost"];
const OP_TAB_OF = { garden: "garden", greenhouse: "garden", compost: "garden", coop: "animals", hives: "animals", pool: "pool" };
export const opTabOf = (kind) => OP_TAB_OF[kind] || "equipment";
/** The first zone of each kind, for the plan and the top bar: their look, their zone. */
export const opLooks = (c) => {
  const out = {};
  for (const z of c.zones) if (OP_PLAN.includes(z.kind) && !out[z.kind]) out[z.kind] = opLook(c.hass, z, c);
  return out;
};
const S = (c, id) => (id ? c.hass.states[id] : undefined);
const opName = (c, id) => c.hass.states[id]?.attributes?.friendly_name || id;
const opHas = (c, id) => opNum(S(c, id)) !== null;
const opFigOf = (c, label, id, digits) => (opHas(c, id) ? opFig(opT(label), opVal(c.hass, S(c, id), digits)) : "");

// ── What there is to do ──
const OP_TASK = { soil: "drop", greenhouse_dry: "drop", compost_turn: "shovel", coop_open: "door", swarm: "hive", mower_stuck: "mower", pump_water: "water", pump_long: "pump", frost: "frost" };
const opTurnOn = (id) => (id.startsWith("valve.") ? "valve.open_valve" : `${id.split(".")[0]}.turn_on`);
const opTurnOff = (id) => (id.startsWith("valve.") ? "valve.close_valve" : `${id.split(".")[0]}.turn_off`);
/** The service that closes a coop's door: a cover, a lock or a switch. */
const opDoorCall = (id, close) => {
  if (id.startsWith("cover.")) return opCall(close ? "cover.close_cover" : "cover.open_cover", id);
  if (id.startsWith("lock.")) return opCall(close ? "lock.lock" : "lock.unlock", id);
  return opCall(`${id.split(".")[0]}.${close ? "turn_off" : "turn_on"}`, id);
};
const opTaskHtml = (c, t) => {
  const acts = [];
  const aside = (label, hours, icon = "check") => opBtn(opT(label), icon, { action: "aside", key: t.key, hours });
  if (["soil", "greenhouse_dry"].includes(t.kind)) acts.push(t.act ? opBtn(opT("water_it"), "play", opCall(opTurnOn(t.act), t.act)) : "", aside("later", 6, "clock"));
  else if (t.kind === "coop_open") acts.push(t.act ? opBtn(opT("close"), "doorClosed", { ...opDoorCall(t.act, true), ask: 1 }) : "", aside("later", 0.5, "clock"));
  else if (t.kind === "mower_stuck") acts.push(opBtn(opT("start"), "play", opCall("lawn_mower.start_mowing", t.act)), opBtn(opT("dock"), "home", opCall("lawn_mower.dock", t.act)));
  else if (t.kind === "pump_long") acts.push(t.act ? opBtn(opT("stop"), "stop", opCall(opTurnOff(t.act), t.act)) : "", aside("later", 1, "clock"));
  else acts.push(aside({ frost: "covered", swarm: "checked", compost_turn: "done", pump_water: "checked" }[t.kind] || "done", { frost: 14, swarm: 24, pump_water: 1 }[t.kind] || 6));
  const vars = { ...t, value: typeof t.value === "number" ? opFmt(c.hass, t.value) : "" };
  return `<div class="task">${opDot(OP_TASK[t.kind] || "ph", t.kind === "frost" ? "cold" : t.level === "alert" ? "bad" : "warn")}<div class="g"><div class="n">${t.kind === "frost" ? opTe("task_frost", { value: "\u0001" }).replace("\u0001 °C", opEsc(opDegrees(c.hass, t.value))) : opTe(`task_${t.kind}`, vars)}</div>${t.kind === "compost_turn" ? `<div class="s t-warn">${opEsc(opPair(c.hass, opT("last_turned"), opAgo(c.hass, t.value)))}</div>` : ""}</div><div class="acts">${acts.join("")}</div></div>`;
};
const opTasksCard = (c) =>
  opCard(opT("today_outside"), c.tasks.length ? opTe("to_do_n", { n: c.tasks.length }) : "", `${c.tasks.length ? `<div class="tasks">${c.tasks.map((t) => opTaskHtml(c, t)).join("")}</div>` : opEmpty("nothing_to_do")}${c.tasks.some((t) => t.kind === "frost") ? opNights(c) : ""}`);
const opNights = (c) => {
  const lows = c.forecast.filter((f) => Number.isFinite(f.templow)).slice(0, 5);
  return lows.length ? `<div class="nights" style="margin-top:12px">${lows.map((f) => opFig(opDay(c.hass, f.datetime, { weekday: "short" }), `${opFmt(c.hass, f.templow, 0)}°`, f.templow <= c.settings.frost ? "cold" : "")).join("")}</div>` : "";
};

// ── The day outside: what ran since midnight, what is known to come ──
/** The lanes of the day: [zone id, icon, tone, name, entity]. */
export const opLanes = (c) => {
  const out = [];
  const add = (icon, tone, name, id) => id && out.push({ icon, tone, name, id });
  for (const z of c.zones) {
    const e = z.entities;
    if (z.kind === "mower") add("mower", "info", opZoneName(z), e.mower);
    if (z.kind === "pool") add("pool", "good", opZoneName(z), e.pump || e.power);
    if (z.kind === "greenhouse") add("greenhouse", "good", opZoneName(z), e.vent);
    if (z.kind === "coop") add("door", "warn", opZoneName(z), e.door);
    if (z.kind === "watering") for (const id of e.items.slice(0, 4)) add("sprinkler", "info", opName(c, id), id);
    if (z.kind === "pump") add("pump", "info", opZoneName(z), e.running || e.power || e.switch);
  }
  return out.slice(0, 9);
};
const opSun = (c) => S(c, "sun.sun")?.attributes || {};
/** Tonight's sunset, in ms, while it is still to come today. */
const opSunset = (c) => {
  const t = Date.parse(opSun(c).next_setting);
  return t && opMidnight(t) === opMidnight(c.now) ? t : null;
};
const opDayCard = (c) => {
  const lanes = opLanes(c);
  if (!lanes.length) return "";
  const from = opMidnight(c.now);
  const X = (t) => (((t - from) / 864e5) * 100).toFixed(2);
  const sunset = opSunset(c);
  const rows = lanes.map((l) => {
    const spans = opSpans(c.history[l.id], l.id.split(".")[0], opUnit(S(c, l.id)), from, c.now);
    // Known to come: the coop's door stays open until the sunset, the mower says when it starts next
    let next = l.id === c.zone("coop")?.entities.door && sunset && opIsOn(c.hass, l.id) ? [c.now, sunset] : null;
    const start = l.icon === "mower" ? Date.parse(S(c, c.zones.find((z) => z.entities.mower === l.id)?.entities.next_start)?.state) : Number.NaN;
    if (start > c.now && start < from + 864e5) next = [start, start + 18e5];
    return `<div class="n t-${l.tone}">${opIcon(l.icon, 18)}<span style="color:var(--primary-text-color)">${opEsc(l.name)}</span></div><div class="lane t-${l.tone}" title="${opEsc(opMinutes(opTotal(spans)))}">${spans.map(([a, b]) => `<i style="left:${X(a)}%;width:${(X(b) - X(a)).toFixed(2)}%"></i>`).join("")}${next ? `<i class="next" style="left:${X(next[0])}%;width:${(X(next[1]) - X(next[0])).toFixed(2)}%"></i>` : ""}<u style="left:${X(c.now)}%"></u></div>`;
  });
  const hours = [0, 6, 12, 18, 24].map((h) => `<span>${opEsc(opTime(c.hass, new Date(from).setHours(h)))}</span>`).join("");
  return opCard(opT("day_outside"), sunset ? opTe("sunset_at", { time: opTime(c.hass, sunset) }) : "", `<div class="day">${rows.join("")}<span></span><div class="hours">${hours}</div></div>`);
};

const opWeatherIcon = (s) => (/rain|pour|snow|hail|lightning/.test(s || "") ? "rain" : /sunny|clear/.test(s || "") ? "sun" : "cloud");
const opWeatherCard = (c) => {
  const w = S(c, c.inv.weather);
  if (!opValid(w)) return "";
  const a = w.attributes;
  const air = opHas(c, c.inv.outside) ? opVal(c.hass, S(c, c.inv.outside)) : Number.isFinite(a.temperature) ? `${opFmt(c.hass, a.temperature)} ${a.temperature_unit || "°C"}` : "–";
  const rain = c.forecast.slice(0, 7).reduce((n, f) => n + (Number(f.precipitation) || 0), 0);
  return opCard(
    opT("weather"),
    "",
    `${opFigs([opFig(opT("air"), air), Number.isFinite(a.wind_speed) ? opFig(opT("wind"), `${opFmt(c.hass, a.wind_speed, 0)} ${a.wind_speed_unit || "km/h"}`) : "", c.forecast.length ? opFig(opT("rain"), `${opFmt(c.hass, rain, 0)} ${a.precipitation_unit || "mm"}`) : ""])}${opRows(
      c.forecast.slice(0, 4).map((f, n) => `<div class="row"><span class="t-${opWeatherIcon(f.condition) === "rain" ? "info" : "warn"}">${opIcon(opWeatherIcon(f.condition))}</span><div class="g n">${opEsc(n || opMidnight(Date.parse(f.datetime)) !== opMidnight(c.now) ? opDay(c.hass, f.datetime) : opT("today"))}</div>${f.precipitation ? `<span class="s t-info">${opEsc(opFmt(c.hass, f.precipitation))} ${opEsc(a.precipitation_unit || "mm")}</span>` : ""}<b>${opEsc(opFmt(c.hass, f.temperature, 0))}°${Number.isFinite(f.templow) ? ` / ${opEsc(opFmt(c.hass, f.templow, 0))}°` : ""}</b></div>`),
    )}`,
  );
};

const opWateringCard = (c) => {
  const items = c.zone("watering")?.entities.items || [];
  const tank = c.zone("tank")?.entities || {};
  if (!items.length && !opHas(c, tank.level) && !opHas(c, tank.volume)) return "";
  const rows = items.map((id) => {
    const on = opIsOn(c.hass, id);
    const min = opTotal(opSpans(c.history[id], id.split(".")[0], "", opMidnight(c.now), c.now));
    return opRow("sprinkler", on ? "info" : "idle", opName(c, id), opEsc([opT(opValid(S(c, id)) ? (on ? "running" : "stopped") : "unavailable"), min >= 1 ? opMinutes(min) : ""].filter(Boolean).join(" · ")), opBtn(opT(on ? "stop" : "start"), on ? "stop" : "play", opCall(on ? opTurnOff(id) : opTurnOn(id), id)));
  });
  if (opHas(c, tank.level) || opHas(c, tank.volume)) {
    const level = opNum(S(c, tank.level));
    rows.push(opRow("barrel", level !== null && level < 15 ? "warn" : "info", opT("zone_tank"), "", `${level === null ? "" : opBar(level, level < 15 ? "warn" : "info")}<b>${opEsc(opVal(c.hass, S(c, opHas(c, tank.volume) ? tank.volume : tank.level), 0))}</b>`));
  }
  return opCard(opT("zone_watering"), "", opRows(rows));
};

export const opOverview = (c, b) => {
  const looks = opLooks(c);
  const kinds = Object.keys(looks);
  if (!c.zones.length) return b("empty", opCard("", "", opEmpty("empty")));
  const places = opPlaces(kinds);
  const tags = Object.entries(places).map(([k, p]) => {
    const zone = c.zone(k);
    const s = opSummary(c.hass, zone, c);
    return `<button class="tag t-${s.tone}${["bad", "warn"].includes(s.tone) ? " look" : ""}" style="--c:var(--op-${s.tone});left:${((p.cx / 1152) * 100).toFixed(2)}%;top:${((p.top / 430) * 100).toFixed(2)}%" data-goto="${opTabOf(k)}">${opDot(s.icon, s.tone, 28)}<span class="tx">${opEsc(opZoneName(zone))}<small class="t-${s.tone}">${opEsc(s.text)}</small></span></button>`;
  });
  return `${kinds.length ? `<div class="planbox"><div class="planin">${b("plan", opPlanSvg(looks, c.night, opTe("title")))}${b("tags", tags.join(""))}</div></div>` : ""}${b("day", opDayCard(c))}<div class="grid g3">${b("tasks", opTasksCard(c))}${b("watering", opWateringCard(c))}${b("weather", opWeatherCard(c))}</div>`;
};

// ── A zone's card ──
const opZoneCard = (c, zone, figs, acts, more = "") => {
  const s = opSummary(c.hass, zone, c);
  const mine = c.tasks.filter((t) => t.zone === zone.id && t.kind !== "frost");
  const pill = { bad: "to_check", warn: { soil: "dry", greenhouse_dry: "dry", compost_turn: "to_turn" }[mine[0]?.kind] || "to_check" }[s.tone];
  return `<div class="card zone"><div class="pic">${opZoneSvg(zone.kind, opLook(c.hass, zone, c), c.night)}<span class="pill t-${s.tone}" style="--c:var(--op-${s.tone})">${opEsc(pill ? opT(pill) : (["coop", "mower", "pump"].includes(zone.kind) && s.text.split(" · ")[0]) || opT("good"))}</span></div><div class="in"><div class="top"><span class="t-${s.tone}">${opIcon(s.icon, 22)}</span><b class="g">${opEsc(opZoneName(zone))}</b><div class="acts">${acts.filter(Boolean).join("")}</div></div>${opFigs(figs)}${more}</div></div>`;
};

// ── Garden ──
const OP_PLANTS = new Map();
/** A plant's drawing, made once: it takes new ids each time, and the whole card would be written again. */
const opPlantSvg = ({ id, key, dry }) => {
  const k = `${id}|${key}|${dry}`;
  if (!OP_PLANTS.has(k)) OP_PLANTS.set(k, PlantArt.svg(key, { state: dry ? "dry" : "ok" }));
  return OP_PLANTS.get(k);
};
export const opGarden = (c, b) => {
  const top = [];
  const garden = c.zone("garden");
  const g = garden?.entities || {};
  if (garden && (g.soil?.length || c.settings.crops.length || g.harvest)) {
    const dry = c.tasks.find((t) => t.kind === "soil");
    const levels = (g.soil || []).map((id) => opNum(S(c, id))).filter((n) => n !== null);
    const month = new Date(c.now).getMonth();
    const ripe = c.settings.crops.filter((k) => opPhaseOf(k, month, opSouth(c.hass)) === "h").map((k) => opT(`crop_${k}`));
    top.push(b("garden", opZoneCard(c, garden, [levels.length ? opFig(opT("soil"), `${opFmt(c.hass, Math.min(...levels), 0)} %`, dry ? "warn" : "") : "", ripe.length ? opFig(opT("ripe"), ripe.slice(0, 2).join(", ")) : "", opHas(c, g.harvest) ? opFig(opT("harvest"), opVal(c.hass, S(c, g.harvest))) : ""], [dry?.act ? opBtn(opT("water_it"), "play", opCall(opTurnOn(dry.act), dry.act)) : ""], opHas(c, g.harvest) ? `<div class="addf"><input type="number" min="0" step="0.1" inputmode="decimal" data-harvest="${opEsc(g.harvest)}" placeholder="${opEsc(opUnit(S(c, g.harvest)))}" aria-label="${opTe("harvest")}">${opBtn(opT("add"), "basket", { action: "harvest" })}</div>` : "")));
  }
  for (const zone of c.all("greenhouse")) {
    const e = zone.entities;
    const vent = e.vent && opIsOn(c.hass, e.vent);
    const ventCall = e.vent && (e.vent.startsWith("cover.") ? opCall(vent ? "cover.close_cover" : "cover.open_cover", e.vent) : opCall(vent ? opTurnOff(e.vent) : opTurnOn(e.vent), e.vent));
    const water = e.watering && opIsOn(c.hass, e.watering);
    top.push(b(zone.id, opZoneCard(c, zone, [opFigOf(c, "temperature", e.temperature), opFigOf(c, "humidity", e.humidity, 0), opFigOf(c, "soil", e.soil_moisture, 0), opFigOf(c, "light", e.illuminance, 0)], [ventCall ? opBtn(opPair(c.hass, opT("vent"), opT(vent ? "close" : "open")), "", ventCall) : "", e.watering ? opBtn(opT(water ? "stop" : "water_it"), water ? "stop" : "play", opCall(water ? opTurnOff(e.watering) : opTurnOn(e.watering), e.watering)) : ""])));
  }
  for (const zone of c.all("compost")) {
    const e = zone.entities;
    const look = opLook(c.hass, zone, c);
    const at = OP_PHASES.indexOf(look.phase);
    const phases = look.core === null ? "" : `<div class="phases">${OP_PHASES.map((p, n) => `<div class="${n <= at ? "on" : ""}${n === at ? " now" : ""}"><i></i>${opTe(`phase_${p}`)}</div>`).join("")}</div>`;
    top.push(b(zone.id, opZoneCard(c, zone, [opFigOf(c, "core", e.temperature), opFigOf(c, "moisture", e.moisture, 0)], [opBtn(opT("turned"), "check", { action: "turned", helper: e.last_turned || "" })], `${look.days === null ? "" : `<p class="empty">${opEsc(opPair(c.hass, opT("last_turned"), opAgo(c.hass, look.days)))}</p>`}${phases}`)));
  }
  const crops = c.settings.crops;
  const month = new Date(c.now).getMonth();
  const letters = Array.from({ length: 12 }, (_, m) => opIntl(Intl.DateTimeFormat, c.hass.locale?.language || "en", { month: "narrow" }).format(new Date(2026, m, 15)));
  const calendar = garden || crops.length
    ? opCard(
        opT("season_calendar"),
        crops.length ? `<span class="legend">${[["sow", "s"], ["grow", "g"], ["harvest_now", "h"]].map(([k, x]) => `<span><i class="c-${x}"></i>${opTe(k)}</span>`).join("")}</span>` : "",
        crops.length
          ? `<div class="cal"><span></span>${letters.map((l, m) => `<span class="m${m === month ? " now" : ""}">${opEsc(l)}</span>`).join("")}${crops.map((k) => `<b>${opTe(`crop_${k}`)}</b>${letters.map((_, m) => `<i class="c-${opPhaseOf(k, m, opSouth(c.hass))}${m === month ? " now" : ""}"></i>`).join("")}`).join("")}</div>`
          : opEmpty("pick_crops"),
      )
    : "";
  const soil = (g.soil || []).filter((id) => opValid(S(c, id)));
  const soilCard = soil.length ? opCard(opT("soil_moisture"), "", opRows(soil.map((id) => [id, opNum(S(c, id))]).sort((x, y) => x[1] - y[1]).map(([id, v]) => opRow("", "", opName(c, id), "", `${opBar(v, v < c.settings.soil_min ? "warn" : "good")}<b>${opEsc(opVal(c.hass, S(c, id), 0))}</b>`)))) : "";
  const plants = (c.zone("plants")?.entities.items || []).map((id) => opPlant(c.hass, id));
  const plantsCard = plants.length
    ? opCard(opT("zone_plants"), String(plants.length), `<div class="plants">${plants.map((p) => `<div class="plantt">${opPlantSvg(p)}<div class="g"><div class="n"><b>${opEsc(p.name)}</b></div><div class="s t-${p.off ? "idle" : p.bad ? "warn" : "good"}">${opTe(p.off ? "unavailable" : p.dry ? "dry" : p.bad ? "to_check" : "good")}</div><div class="s">${opEsc([p.moisture === null ? "" : `${opFmt(c.hass, p.moisture, 0)} %`, p.temperature === null ? "" : `${opFmt(c.hass, p.temperature)}°`].filter(Boolean).join(" · "))}</div></div></div>`).join("")}</div>`)
    : "";
  const items = c.todo.filter((i) => i.status !== "completed");
  const todoCard = g.todo && opValid(S(c, g.todo)) ? opCard(opT("todo_list"), opEsc(opName(c, g.todo)), items.length ? opRows(items.slice(0, 12).map((i) => `<div class="row"><button class="chk" data-action="tick" data-uid="${opEsc(i.uid)}" data-entity="${opEsc(g.todo)}" aria-label="${opTe("done")}: ${opEsc(i.summary)}"></button><div class="g n">${opEsc(i.summary)}</div>${i.due ? `<span class="s t-idle">${opEsc(opDay(c.hass, i.due.length === 10 ? `${i.due}T12:00` : i.due, { day: "numeric", month: "short" }))}</span>` : ""}</div>`)) : opEmpty("nothing_listed")) : "";
  return `<div class="grid g3">${top.join("")}</div><div class="grid g2"><div class="col">${b("calendar", calendar)}${b("plants", plantsCard)}</div><div class="col">${b("todo", todoCard)}${b("soil", soilCard)}${b("watering", opWateringCard(c))}</div></div>`;
};

// ── Animals ──
const OP_HIVE_COLORS = ["#c08a1e", "#8a63d2", "#2f8f8f", "#c2557a"];
export const opAnimals = (c, b) => {
  const cols = [];
  for (const zone of c.all("coop")) {
    const e = zone.entities;
    const open = opIsOn(c.hass, e.door);
    const drives = e.door && !e.door.startsWith("binary_sensor.");
    const sunset = opSunset(c);
    const eggs = e.eggs && opEggsWeek(c.history[e.eggs], c.now);
    const most = eggs ? Math.max(1, ...eggs.map((d) => d.n)) : 1;
    const adds = /^(counter|input_number)\./.test(e.eggs || "");
    cols.push(
      `<div class="col">${b(zone.id, opZoneCard(c, zone, [opFigOf(c, "eggs_today", e.eggs, 0), opFigOf(c, "temperature", e.temperature), open && sunset ? opFig(opT("sunset_at", { time: "" }).trim(), opTime(c.hass, sunset)) : ""], [drives ? opBtn(opT(open ? "close" : "open"), open ? "doorClosed" : "door", { ...opDoorCall(e.door, open), ...(open ? { ask: 1 } : {}) }) : "", adds ? opBtn(opT("one_egg"), "plus", e.eggs.startsWith("counter.") ? opCall("counter.increment", e.eggs) : opCall("input_number.set_value", e.eggs, { value: (opNum(S(c, e.eggs)) || 0) + 1 })) : ""]))}${b("eggs", eggs?.some((d) => d.n) ? opCard(opT("eggs_week"), opEsc(opFmt(c.hass, eggs.reduce((n, d) => n + d.n, 0), 0)), `<div class="bars">${eggs.map((d) => `<div><b>${opEsc(opFmt(c.hass, d.n, 0))}</b><i style="height:${Math.round((d.n / most) * 74) + 2}px"></i>${opEsc(opDay(c.hass, d.t, { weekday: "short" }))}</div>`).join("")}</div>`) : "")}${b("feed", opHas(c, e.feed) || opHas(c, e.water) ? opCard(opT("feed"), "", opRows([["feed", "barley", e.feed], ["water", "cup", e.water]].filter(([, , id]) => opHas(c, id)).map(([k, icon, id]) => {
        const v = opNum(S(c, id));
        const tone = v < 10 ? "bad" : v < 20 ? "warn" : "good";
        return opRow(icon, tone, opT(k), "", `${opBar(v, tone)}<b>${opEsc(opFmt(c.hass, v, 0))} %</b>`);
      }))) : "")}</div>`,
    );
  }
  for (const zone of c.all("hives")) {
    const hives = zone.entities.hives;
    const name = (h, n) => h.name || opName(c, h.weight) || String(n + 1);
    const series = hives.map((h, n) => [(c.stats[h.weight] || []).map((r) => [r.start, opKilos({ state: r.mean, attributes: S(c, h.weight)?.attributes })]).filter((p) => p[1] !== null), OP_HIVE_COLORS[n]]);
    const curve = opCurve(c.hass, series, opAgo(c.hass, 30), opT("today"));
    cols.push(
      `<div class="col">${b(zone.id, opZoneCard(c, zone, hives.map((h, n) => opFig(name(h, n), opVal(c.hass, S(c, h.weight)))), []))}${b("hive-curve", curve ? opCard(opT("weight_30"), `<span class="legend">${hives.map((h, n) => `<span><i style="background:${OP_HIVE_COLORS[n]}"></i>${opEsc(name(h, n))}</span>`).join("")}</span>`, curve) : "")}${b("hive-in", hives.some((h) => h.temperature || h.humidity || h.activity) ? opCard(opT("activity"), "", opRows(hives.map((h, n) => opRow("thermo", "good", name(h, n), opEsc([opHas(c, h.temperature) ? opVal(c.hass, S(c, h.temperature)) : "", opHas(c, h.humidity) ? opVal(c.hass, S(c, h.humidity), 0) : ""].filter(Boolean).join(" · ")), opHas(c, h.activity) ? `<b>${opEsc(opVal(c.hass, S(c, h.activity), 0))}</b>` : "")))) : "")}</div>`,
    );
  }
  return `<div class="grid g2">${cols.join("")}</div>`;
};

// ── Pool ──
export const opPoolTab = (c, b) => {
  const zone = c.zone("pool");
  if (!zone) return "";
  const e = zone.entities;
  const toggle = (label, icon, id) => (id && !/^(binary_)?sensor\./.test(id) ? opBtn(opT(label), icon, opCall(`homeassistant.${opIsOn(c.hass, id) ? "turn_off" : "turn_on"}`, id), { on: opIsOn(c.hass, id) }) : "");
  const closed = e.cover && opCoverClosed(c.hass, e.cover);
  // Closing a cover over the water asks once more: someone may be in it
  const cover = e.cover ? opBtn(opPair(c.hass, opT("cover"), opT(closed ? "open" : "close")), "cover", { ...(e.cover.startsWith("cover.") ? opCall(closed ? "cover.open_cover" : "cover.close_cover", e.cover) : opCall(`homeassistant.${closed ? "turn_off" : "turn_on"}`, e.cover)), ask: 1 }) : "";
  const water = opCard(
    opT("water_quality"),
    "",
    `<div class="figs">${[["ph", "pH"], ["orp", "ORP"], ["chlorine", opT("chlorine")], ["salt", opT("salt")]]
      .filter(([k]) => opHas(c, e[k]))
      .map(([k, label]) => {
        const s = S(c, e[k]);
        // Salt in ppm or mg/L: read in g/L
        const v = k === "salt" && /ppm|mg/i.test(opUnit(s)) ? opNum(s) / 1000 : opNum(s);
        return opRange(c.hass, label, s, v, OP_RANGES[k]);
      })
      .join("")}</div>`,
  );
  const spans = e.pump || e.power ? opSpans(c.history[e.pump || e.power], (e.pump || e.power).split(".")[0], opUnit(S(c, e.pump || e.power)), opMidnight(c.now), c.now) : [];
  const minutes = (id) => (opHas(c, id) ? opNum(S(c, id)) * ({ h: 60, s: 1 / 60 }[opUnit(S(c, id))] ?? 1) : null);
  const done = minutes(e.filtration_time) ?? opTotal(spans);
  const temp = opNum(S(c, e.water_temperature));
  // The usual rule without a target of the controller: the water's temperature (°C) halved, in hours
  const target = minutes(e.filtration_target) ?? (temp === null ? null : Math.max(2, (/F/.test(opUnit(S(c, e.water_temperature))) ? ((temp - 32) * 5) / 9 : temp) / 2) * 60);
  const filtration = opCard(
    opT("filtration"),
    target ? opTe("of_hours", { a: opMinutes(done), b: opMinutes(target) }) : opEsc(opMinutes(done)),
    `${target ? opBar((done / target) * 100, "good") : ""}${opRows([
      e.pump ? opRow("pump", opIsOn(c.hass, e.pump) ? "good" : "idle", opT("pump"), opTe(opIsOn(c.hass, e.pump) ? "running" : "stopped")) : "",
      opHas(c, e.power) ? opRow("bolt", "warn", opT("power"), "", `<b>${opEsc(opVal(c.hass, S(c, e.power)))}</b>`) : "",
    ])}`,
  );
  const hp = S(c, e.heat_pump);
  const goal = Number(hp?.attributes?.temperature);
  const equipment = [
    hp ? opRow("heat", opIsOn(c.hass, e.heat_pump) ? "warn" : "idle", opT("heat_pump"), opTe(opIsOn(c.hass, e.heat_pump) ? (hp.attributes.hvac_action === "idle" ? "on" : "heating") : "off"), Number.isFinite(goal) && goal ? opStepper(`${opFmt(c.hass, goal)}°`, { action: "goal", entity: e.heat_pump }, opT("less"), opT("more")) : opSwitch(opIsOn(c.hass, e.heat_pump), opT("heat_pump"), opCall(`homeassistant.${opIsOn(c.hass, e.heat_pump) ? "turn_off" : "turn_on"}`, e.heat_pump))) : "",
    e.electrolyser || opHas(c, e.electrolyser_output) ? opRow("bolt", "good", opT("electrolyser"), e.electrolyser ? opTe(opIsOn(c.hass, e.electrolyser) ? "on" : "off") : "", opHas(c, e.electrolyser_output) ? `<b>${opEsc(opVal(c.hass, S(c, e.electrolyser_output), 0))}</b>` : opSwitch(opIsOn(c.hass, e.electrolyser), opT("electrolyser"), opCall(`homeassistant.${opIsOn(c.hass, e.electrolyser) ? "turn_off" : "turn_on"}`, e.electrolyser))) : "",
    e.robot ? opRow("robot", opIsOn(c.hass, e.robot) ? "info" : "idle", opT("robot"), opTe(opIsOn(c.hass, e.robot) ? "running" : "stopped"), opBtn(opT(opIsOn(c.hass, e.robot) ? "stop" : "start"), opIsOn(c.hass, e.robot) ? "stop" : "play", e.robot.startsWith("vacuum.") ? opCall(opIsOn(c.hass, e.robot) ? "vacuum.return_to_base" : "vacuum.start", e.robot) : opCall(`homeassistant.${opIsOn(c.hass, e.robot) ? "turn_off" : "turn_on"}`, e.robot))) : "",
  ].filter(Boolean);
  const curve = opCurve(c.hass, [[(c.stats[e.water_temperature] || []).map((r) => [r.start, r.mean]).filter((p) => Number.isFinite(p[1])), "#2f7fd6"]], opT("last_7_days"), opT("today"));
  return `<div class="grid g2"><div class="col">${b("pool", opZoneCard(c, zone, [opFigOf(c, "water_temperature", e.water_temperature), opFigOf(c, "air", e.air_temperature)], [toggle("pump", "pump", e.pump), toggle("light", "bulb", e.light), cover]))}${b("water", ["ph", "orp", "chlorine", "salt"].some((k) => opHas(c, e[k])) ? water : "")}${b("pool-curve", curve ? opCard(opT("water_temperature"), "", curve) : "")}</div><div class="col">${b("tasks", c.tasks.some((t) => t.zone === "pool") ? opCard(opT("to_check"), "", `<div class="tasks">${c.tasks.filter((t) => t.zone === "pool").map((t) => opTaskHtml(c, t)).join("")}</div>`) : "")}${b("filtration", e.pump || e.power || e.filtration_time ? filtration : "")}${b("equipment", equipment.length ? opCard(opT("tab_equipment"), "", opRows(equipment)) : "")}</div></div>`;
};

// ── Equipment ──
export const opEquipment = (c, b) => {
  const cards = [];
  for (const zone of c.all("mower")) {
    const e = zone.entities;
    const s = S(c, e.mower)?.state;
    const next = opMoment(S(c, e.next_start));
    const works = s === "mowing";
    cards.push(b(zone.id, opZoneCard(c, zone, [opFigOf(c, "battery", e.battery, 0), opFigOf(c, "progress", e.progress, 0), opFigOf(c, "blades", e.blades, 0), next ? opFig(opT("next_start"), `${opMidnight(next) === opMidnight(c.now) ? "" : `${opDay(c.hass, next, { weekday: "short" })} `}${opTime(c.hass, next)}`) : ""], [works ? opBtn(opT("pause"), "pause", opCall("lawn_mower.pause", e.mower)) : opBtn(opT("start"), "play", opCall("lawn_mower.start_mowing", e.mower)), s === "docked" ? "" : opBtn(opT("dock"), "home", opCall("lawn_mower.dock", e.mower))])));
  }
  for (const zone of c.all("pump")) {
    const e = zone.entities;
    const id = e.running || e.power || e.switch;
    const ran = opTotal(opSpans(c.history[id], id.split(".")[0], opUnit(S(c, id)), opMidnight(c.now), c.now));
    cards.push(b(zone.id, opZoneCard(c, zone, [opFigOf(c, "pressure", e.pressure), opFigOf(c, "flow", e.flow), opFigOf(c, "level", e.level, 0), opFigOf(c, "power", e.power, 0), opFig(opT("today"), opMinutes(ran))], [e.switch ? opBtn(opT(opIsOn(c.hass, e.switch) ? "stop" : "start"), opIsOn(c.hass, e.switch) ? "stop" : "play", opCall(`homeassistant.${opIsOn(c.hass, e.switch) ? "turn_off" : "turn_on"}`, e.switch)) : ""])));
  }
  const lights = c.zone("lights")?.entities.items || [];
  const lightsCard = lights.length ? opCard(opT("zone_lights"), String(lights.length), opRows(lights.map((id) => opRow("lamp", opIsOn(c.hass, id) ? "warn" : "idle", opName(c, id), opTe(opValid(S(c, id)) ? (opIsOn(c.hass, id) ? "on" : "off") : "unavailable"), opSwitch(opIsOn(c.hass, id), opName(c, id), opCall(`homeassistant.${opIsOn(c.hass, id) ? "turn_off" : "turn_on"}`, id)))))) : "";
  const batteries = c.inv.batteries.filter((id) => opHas(c, id)).map((id) => [id, opNum(S(c, id))]).sort((x, y) => x[1] - y[1]);
  const batteriesCard = batteries.length ? opCard(opT("batteries"), "", opRows(batteries.slice(0, 10).map(([id, v]) => {
    const tone = v < 10 ? "bad" : v < 20 ? "warn" : "good";
    return opRow(v < 20 ? "batteryLow" : "battery", tone, opName(c, id), "", `${opBar(v, tone)}<b>${opEsc(opFmt(c.hass, v, 0))} %</b>`);
  }))) : "";
  return `${b("day", opDayCard(c))}<div class="grid g2">${cards.join("")}</div><div class="grid g2"><div class="col">${b("watering", opWateringCard(c))}${b("lights", lightsCard)}</div><div class="col">${b("batteries", batteriesCard)}</div></div>`;
};

// ── Settings ──
const OP_KINDS = ["garden", "greenhouse", "compost", "coop", "hives", "pool", "mower", "pump", "tank", "watering", "plants", "lights"];
const opCount = (z) => Object.values(z.entities).reduce((n, v) => n + (Array.isArray(v) ? v.reduce((m, h) => m + (typeof h === "string" ? 1 : Object.keys(h).filter((k) => k !== "name").length), 0) : v ? 1 : 0), 0);
export const opSettings = (c, b) => {
  const s = c.settings;
  const off = c.admin ? "" : " inert";
  const zones = OP_KINDS.map((k) => {
    const found = c.inv.zones.filter((z) => z.kind === k);
    const n = found.reduce((a, z) => a + opCount(z), 0);
    const shown = !s.hidden.includes(k);
    const icon = found.length ? opSummary(c.hass, found[0], c).icon : { hives: "hive", coop: "egg", garden: "sprout", tank: "barrel", watering: "sprinkler", plants: "plant", lights: "lamp" }[k] || k;
    return opRow(icon, n && shown ? "good" : "idle", opT(`zone_${k}`), opTe(n ? "entities_n" : "not_found", { n }), n ? opSwitch(shown, opT(`zone_${k}`), { action: "hide", kind: k }) : "");
  });
  const chips = (list, isOn, data) => `<div class="chips">${list.map(([key, label]) => opBtn(label, isOn(key) ? "check" : "", { ...data, value: key }, { on: isOn(key) })).join("")}</div>`;
  const phones = c.inv.phones || [];
  return `${c.admin ? "" : b("note", `<p class="empty">${opTe("admin_note")}</p>`)}<div class="grid g2"${off}><div class="col">${b("zones", opCard(opT("zones"), "", `${opRows(zones)}<div class="acts">${opBtn(opT("pick_entities"), "tune", { action: "options" })}</div>`))}</div><div class="col">${b(
    "crops",
    opCard(opT("crops"), "", chips(Object.keys(OP_CROPS).map((k) => [k, opT(`crop_${k}`)]), (k) => s.crops.includes(k), { action: "crop" })),
  )}${b(
    "alerts",
    opCard(
      opT("alerts"),
      "",
      `${opRows([
        opRow("drop", "warn", opT("soil_min"), "", opStepper(`${s.soil_min} %`, { action: "step", key: "soil_min", unit: 5 }, opT("less"), opT("more"))),
        opRow("frost", "cold", opT("frost_below"), "", opStepper(opDegrees(c.hass, s.frost), { action: "step", key: "frost", unit: 1 }, opT("less"), opT("more"))),
        opRow("door", "info", opT("coop_grace"), "", opStepper(`${s.coop_grace} min`, { action: "step", key: "coop_grace", unit: 15 }, opT("less"), opT("more"))),
      ])}<h2 class="h" style="margin-top:14px"><b>${opTe("phones")}</b></h2>${phones.length ? chips(phones.map((p) => [p, p.replace("mobile_app_", "").replace(/_/g, " ")]), (p) => s.notify.includes(p), { action: "phone" }) : opEmpty("no_phone")}`,
    ),
  )}${b(
    "display",
    opCard(
      opT("display"),
      "",
      `<h2 class="h"><span>${opTe("illustration_theme")}</span></h2>${chips(["auto", "day", "night"].map((t) => [t, opT(`theme_${t}`)]), (t) => s.illustration_theme === t, { action: "theme" })}${opRows([
        opRow("bell", "info", opT("badge"), "", opSwitch(s.badge, opT("badge"), { action: "flag", key: "badge" })),
        opRow("cog", "info", opT("admin_only"), "", opSwitch(s.admin_only, opT("admin_only"), { action: "flag", key: "admin_only" })),
      ])}`,
    ),
  )}</div></div>`;
};
