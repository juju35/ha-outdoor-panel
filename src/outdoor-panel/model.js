// ── What the zones say: their look on the plan, their state in one line, their curves ──
import { opFmt, opIsOn, opMidnight, opNum, opOn, opPair, opT, opUnit, opVal, opValid } from "./core.js";
import { PlantArt } from "./art-plants.js";

// The crop catalogue of the vegetable garden card, for a temperate climate of the northern hemisphere: what each month
// is for (`s` sow or plant, `g` grow, `h` harvest), how the crop grows and the colour of what is harvested.
export const OP_CROPS = {
  tomato: ["..ssgghhh...", "fruit", "#d6463e"],
  carrot: ["..sssgghhhh.", "root", "#e87a26"],
  lettuce: [".sssghhhhh..", "leaf", "#8cc95a"],
  courgette: ["...ssghhh...", "fruit", "#3f8f3a"],
  bean: ["....ssghhh..", "fruit", "#6aa63f"],
  pea: [".sssgghh....", "fruit", "#7fbf4a"],
  radish: ["..sshhhhhh..", "root", "#d94c6a"],
  potato: ["...ssgghhh..", "root", "#c9a46a"],
  onion: ["..ssggghh...", "root", "#c98a4a"],
  garlic: ["ggggghh..ssg", "root", "#e9e1d0"],
  leek: ["hhsssggghhhh", "root", "#7fbf5a"],
  spinach: ["..sshh..sshh", "leaf", "#3f8f3a"],
  pepper: [".ssggghhhh..", "fruit", "#e0552a"],
  cucumber: ["...ssghhh...", "fruit", "#4c9a3a"],
  pumpkin: ["...ssggghh..", "fruit", "#e8892a"],
  strawberry: ["gggghhh.ssgg", "fruit", "#e23b4a"],
  beetroot: ["..sssgghhh..", "root", "#8b2a4a"],
  cabbage: ["..ssggghhhh.", "leaf", "#9cc96a"],
};
/** The month of a crop, six months later in the southern hemisphere. */
export const opPhaseOf = (crop, month, south) => OP_CROPS[crop][0][(month + (south ? 6 : 0)) % 12];
export const opSouth = (hass) => Number(hass?.config?.latitude) < 0;

/** A temperature in °C, whatever its unit. */
export const opCelsius = (s) => {
  const n = opNum(s);
  return n !== null && /F/.test(opUnit(s)) ? ((n - 32) * 5) / 9 : n;
};
/** A weight in kg, whatever its unit. */
export const opKilos = (s) => {
  const n = opNum(s);
  return n === null ? null : n * ({ g: 0.001, lb: 0.4536 }[opUnit(s)] ?? 1);
};

// ── The compost: its phase, from the core's temperature and the age of the heap ──
export const OP_PHASES = ["warmup", "hot", "cooling", "curing"];
/** Hot from 45 °C in the core; before the first weeks are over it warms up, then it cools and matures. */
export const opCompostPhase = (core, days) => {
  if (core === null) return null;
  if (core >= 45) return "hot";
  if (days === null || days < 14) return days === null && core < 25 ? "curing" : "warmup";
  return days >= 75 || core < 25 ? "curing" : "cooling";
};
/** A moment from an input_datetime, a button or a date. */
export const opMoment = (s) => {
  if (!opValid(s)) return null;
  const t = Date.parse(s.state.includes(" ") ? s.state.replace(" ", "T") : /^\d{4}-\d\d-\d\d$/.test(s.state) ? `${s.state}T00:00` : s.state);
  return Number.isNaN(t) ? null : t;
};
/** Whole days between two moments, from midnight to midnight. */
export const opDays = (from, now) => Math.round((opMidnight(now) - opMidnight(from)) / 86400000);

const OP_BRANDS = [["husqvarna", /husqvarna|automower/i], ["gardena", /gardena/i], ["landroid", /worx|landroid|kress/i], ["ecovacs", /ecovacs|goat/i], ["mammotion", /mammotion|luba|yuka/i], ["zcs", /zcs|ambrogio/i], ["indego", /bosch|indego/i], ["dreame", /dreame/i]];

/** How a zone is drawn: the state of its devices, as the drawings read it. */
export const opLook = (hass, zone, { settings, tasks, night, turned, now }) => {
  const e = zone.entities;
  const S = (id) => (id ? hass.states[id] : undefined);
  switch (zone.kind) {
    case "greenhouse": {
      const pos = Number(S(e.vent)?.attributes?.current_position);
      const vent = e.vent ? (Number.isFinite(pos) ? pos / 100 : opIsOn(hass, e.vent) ? 1 : 0) : 0;
      return { vent, dry: tasks.some((t) => t.kind === "greenhouse_dry"), watering: !!e.watering && opIsOn(hass, e.watering) };
    }
    case "coop": {
      const door = S(e.door);
      const pos = Number(door?.attributes?.current_position);
      const open = !opValid(door) ? 0 : Number.isFinite(pos) ? pos / 100 : opIsOn(hass, e.door) ? 1 : 0;
      return { open, moving: ["opening", "closing"].includes(door?.state) ? door.state : null, eggs: Math.max(0, Math.min(6, Math.round(opNum(S(e.eggs)) ?? 0))) };
    }
    case "hives":
      return { night, hives: e.hives.slice(0, 3).map((h) => ({ weighed: true, supers: 2, alert: tasks.some((t) => t.key === `swarm_${h.weight}`) })) };
    case "compost": {
      const core = opCelsius(S(e.temperature));
      const started = opMoment(S(e.started));
      const days = started === null ? null : opDays(started, now);
      const phase = opCompostPhase(core, days) || "warmup";
      const last = Math.max(opMoment(S(e.last_turned)) ?? 0, turned ? Date.parse(turned) : 0);
      return { phase, core, maturity: days === null ? { warmup: 0.1, hot: 0.3, cooling: 0.6, curing: 0.85 }[phase] : Math.min(1, days / 120), days: last ? opDays(last, now) : null };
    }
    case "garden": {
      const south = opSouth(hass);
      const month = new Date(now).getMonth();
      const dry = tasks.filter((t) => t.kind === "soil").length;
      const crops = (settings.crops.length ? settings.crops : ["tomato", "carrot", "lettuce"]).slice(0, 3);
      return {
        beds: crops.map((c, n) => {
          const p = opPhaseOf(c, month, south);
          return { crop: { kind: OP_CROPS[c][1], color: OP_CROPS[c][2] }, phase: settings.crops.length ? p : "g", dry: n < dry };
        }),
      };
    }
    case "pool":
      return { covered: !!e.cover && opValid(S(e.cover)) && opCoverClosed(hass, e.cover), heatPump: e.heat_pump ? opIsOn(hass, e.heat_pump) : null };
    case "mower": {
      const state = S(e.mower)?.state;
      const reg = hass.devices?.[hass.entities?.[e.mower]?.device_id];
      const name = `${reg?.manufacturer || ""} ${reg?.model || ""} ${zone.name} ${e.mower}`;
      return { brand: OP_BRANDS.find(([, re]) => re.test(name))?.[0] || "generic", moving: state === "mowing" || state === "returning", error: state === "error" };
    }
    case "pump":
      return { on: opPumpOn(hass, e), pressure: Math.min(1, Math.max(0, (opNum(S(e.pressure)) ?? 3) / 5)) };
    default:
      return {};
  }
};
/** A pool cover over the water: a cover closed, or a switch on (covering). */
export const opCoverClosed = (hass, id) => {
  const s = hass.states[id]?.state;
  return id.startsWith("cover.") ? s === "closed" : s === "on";
};
/** Does a pump run: its running sensor, its power, else its switch. */
export const opPumpOn = (hass, e) => {
  const id = e.running || e.power || e.switch;
  return !!id && opIsOn(hass, id);
};
export const opZoneName = (zone) => zone.name || opT(`zone_${zone.kind}`);

const OP_ICON_OF = { greenhouse: "greenhouse", coop: "egg", hives: "hive", compost: "compost", garden: "sprout", pool: "pool", mower: "mower", pump: "pump", tank: "barrel", watering: "sprinkler", plants: "plant", lights: "lamp" };
/** A zone in one line: its icon, the tone of its state and its text. */
export const opSummary = (hass, zone, ctx) => {
  const e = zone.entities;
  const S = (id) => (id ? hass.states[id] : undefined);
  const mine = ctx.tasks.filter((t) => t.zone === zone.id && t.kind !== "frost");
  const alert = mine.some((t) => t.level === "alert");
  const out = (tone, ...text) => ({ icon: OP_ICON_OF[zone.kind], tone: alert ? "bad" : mine.length ? "warn" : tone, text: text.filter(Boolean).join(" · ") });
  const v = (id, d) => (opNum(S(id)) === null ? "" : opVal(hass, S(id), d));
  switch (zone.kind) {
    case "greenhouse":
      return out("good", v(e.temperature), mine.length ? opT("dry") : e.vent ? `${opT("vent")} ${opT(opIsOn(hass, e.vent) ? "opened" : "closed").toLowerCase()}` : v(e.humidity, 0));
    case "coop":
      return out("info", e.door ? (opValid(S(e.door)) ? opT(opIsOn(hass, e.door) ? "opened" : "closed") : opT("unavailable")) : "", e.eggs ? opPair(hass, opT("eggs_today"), opFmt(hass, opNum(S(e.eggs)), 0)) : v(e.temperature));
    case "hives":
      return out("good", ...e.hives.slice(0, 2).map((h) => v(h.weight)));
    case "compost":
      return out("good", mine.length ? opT("to_turn") : opT(`phase_${opLook(hass, zone, ctx).phase}`), v(e.temperature, 0));
    case "garden": {
      const levels = e.soil.map((id) => opNum(S(id))).filter((n) => n !== null);
      return out("good", levels.length ? `${opT("soil")} ${opFmt(hass, Math.min(...levels), 0)} %` : opT("good"), mine.length ? opT("dry") : "");
    }
    case "pool":
      return out("good", v(e.water_temperature), e.ph && opNum(S(e.ph)) !== null ? `pH ${opFmt(hass, opNum(S(e.ph)))}` : "", !e.water_temperature && !e.ph && e.pump ? opT(opIsOn(hass, e.pump) ? "running" : "stopped") : "");
    case "mower": {
      const s = S(e.mower)?.state;
      return out(s === "mowing" ? "info" : "idle", opT(["mowing", "paused", "docked", "returning", "error"].includes(s) ? s : "unavailable"), v(e.battery, 0));
    }
    case "pump":
      return out(opPumpOn(hass, e) ? "info" : "idle", opT(opPumpOn(hass, e) ? "running" : "stopped"), v(e.pressure) || v(e.level, 0));
    default:
      return out("idle");
  }
};

/** A pool measure against its ideal range (the pool card's ranges). */
export const OP_RANGES = { ph: [6.6, 8.2, 7.2, 7.6], orp: [500, 900, 650, 800], chlorine: [0, 4, 1, 3], salt: [1, 7, 3, 5] };

/** Recorder rows as stretches on, from midnight to now: [start, end][] in ms. */
export const opSpans = (rows, domain, unit, from, now) => {
  const out = [];
  let start = null;
  for (const r of rows || []) {
    const t = Math.max(from, (r.lu ?? r.lc ?? 0) * 1000);
    const on = opOn(domain, r.s, unit);
    if (on && start === null) start = t;
    if (!on && start !== null) {
      out.push([start, t]);
      start = null;
    }
  }
  if (start !== null) out.push([start, now]);
  return out.filter(([a, b]) => b > a);
};
export const opTotal = (spans) => spans.reduce((a, [x, y]) => a + y - x, 0) / 60000;

/** Eggs of each of the last seven days: the highest count of the day (the counter goes back to 0 at night). */
export const opEggsWeek = (rows, now) => {
  const today = opMidnight(now);
  const days = Array.from({ length: 7 }, (_, n) => ({ t: new Date(today).setDate(new Date(today).getDate() - 6 + n), n: 0 }));
  for (const r of rows || []) {
    const v = Number(r.s);
    const day = days.find((d) => d.t === opMidnight((r.lu ?? r.lc ?? 0) * 1000));
    if (day && Number.isFinite(v)) day.n = Math.max(day.n, v);
  }
  return days;
};

const opPlain = (s) => String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, " ").trim();
/** The drawing of a plant, from the words of its name: "Olive tree of the terrace" is an olive tree. */
export const opPlantKey = (text) => {
  const n = opPlain(text);
  let best = null;
  for (const p of PlantArt.list)
    for (const label of [p.fr, p.en, p.key.replace(/-/g, " ")]) {
      const l = opPlain(label);
      if (l.length > 2 && n.includes(l) && (!best || l.length > best.n)) best = { key: p.key, n: l.length };
    }
  return best?.key || "generique";
};
/** A plant as it is shown: its drawing, its state and its measures. */
export const opPlant = (hass, id) => {
  const s = hass.states[id];
  const a = s?.attributes || {};
  const m = (k) => (Number.isFinite(Number(a[k])) && a[k] !== null && a[k] !== "" ? Number(a[k]) : null);
  const sensors = a.sensors || {};
  const from = (k) => m(k) ?? opNum(hass.states[sensors[k]]);
  return { id, name: a.friendly_name || id, key: opPlantKey(`${a.species || ""} ${a.friendly_name || ""} ${id}`), bad: s?.state === "problem", off: !opValid(s), dry: /moisture low/.test(String(a.problem || "")), moisture: from("moisture"), temperature: from("temperature") };
};
