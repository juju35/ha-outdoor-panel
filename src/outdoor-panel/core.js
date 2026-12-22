/*
 * Outdoor panel for Home Assistant
 * https://github.com/juju35/ha-outdoor-panel
 *
 * A sidebar panel for everything outside, over the integrations already there: the vegetable garden, the greenhouse,
 * the compost, the chicken coop, the beehives, the pool, the mower, the pumps, the watering, the plants, the lights and
 * the frost. It reads their states in the browser and acts through their services; the integration's own command
 * (outdoor_panel/inventory) says which entity is which, and its sensor holds what there is to do.
 * The illustrated plan of the garden on its first tab; the cards' illustrated header as its top bar, text tabs under it.
 * English is built in; the other languages are loaded on demand from /outdoor_panel/i18n/<lang>.json.
 */

export const OUTDOOR_PANEL_VERSION = "1.0.0";
export const OP_TABS = ["overview", "garden", "animals", "pool", "equipment", "settings"];
export const OP_ACCENT = "#2f7d4a";

export const OP_EN = {
  title: "Outdoor",
  tab_overview: "Overview",
  tab_garden: "Garden",
  tab_animals: "Animals",
  tab_pool: "Pool",
  tab_equipment: "Equipment",
  tab_settings: "Settings",
  zone_garden: "Vegetable garden",
  zone_greenhouse: "Greenhouse",
  zone_compost: "Compost",
  zone_coop: "Chicken coop",
  zone_hives: "Beehives",
  zone_pool: "Pool",
  zone_mower: "Mower",
  zone_pump: "Water pump",
  zone_tank: "Rain tank",
  zone_watering: "Watering",
  zone_plants: "Plants",
  zone_lights: "Lights",
  refresh: "Refresh",
  to_do_n: "{n} to do",
  all_good: "All good",
  failed: "Could not reach Home Assistant",
  empty: "Nothing found outside yet. Give your outdoor devices an area such as Garden, Pool or Greenhouse, or pick them in the settings.",
  today_outside: "Today outside",
  nothing_to_do: "Nothing to do, all is fine.",
  day_outside: "The day outside",
  weather: "Weather",
  air: "Air",
  wind: "Wind",
  rain: "Rain",
  today: "Today",
  sunset_at: "Sunset at {time}",
  task_soil: "{name} is dry: {value} %",
  task_greenhouse_dry: "The greenhouse soil is dry: {value} %",
  task_compost_turn: "Turn the compost",
  task_coop_open: "The coop is still open, {value} min after sunset",
  task_swarm: "{name} lost {value} kg in 24 hours: possible swarm",
  task_ph_high: "The pool's pH is too high: {value}",
  task_ph_low: "The pool's pH is too low: {value}",
  task_orp_high: "The pool's ORP is too high: {value} mV",
  task_orp_low: "The pool's ORP is too low: {value} mV",
  task_chlorine_high: "Too much chlorine in the pool: {value} mg/L",
  task_chlorine_low: "Not enough chlorine in the pool: {value} mg/L",
  task_mower_stuck: "{name} is stuck",
  task_pump_water: "High water: check {name}",
  task_pump_long: "{name} has been running for {value} min without a stop",
  task_frost: "Frost tonight: {value} °C. Cover the plants.",
  water: "Water",
  water_it: "Water",
  done: "Done",
  later: "Later",
  covered: "Plants covered",
  checked: "Checked",
  open: "Open",
  close: "Close",
  opened: "Open",
  closed: "Closed",
  confirm: "Confirm?",
  start: "Start",
  stop: "Stop",
  pause: "Pause",
  dock: "Dock",
  on: "On",
  off: "Off",
  unavailable: "Unavailable",
  running: "Running",
  stopped: "Stopped",
  mowing: "Mowing",
  paused: "Paused",
  docked: "Docked",
  returning: "Returning",
  error: "Error",
  good: "Good",
  dry: "Dry",
  to_turn: "To turn",
  cold: "Cold",
  to_check: "To check",
  heating: "Heating",
  soil: "Soil",
  soil_moisture: "Soil moisture",
  temperature: "Temperature",
  humidity: "Humidity",
  moisture: "Moisture",
  light: "Light",
  vent: "Vent",
  harvest: "Harvest",
  add: "Add",
  core: "Core",
  last_turned: "Last turned",
  phase_warmup: "Warming up",
  phase_hot: "Hot phase",
  phase_cooling: "Cooling",
  phase_curing: "Curing",
  season_calendar: "Season calendar",
  pick_crops: "Pick your crops in the settings to see when to sow and harvest them.",
  sow: "Sow",
  grow: "Grow",
  harvest_now: "Harvest",
  ripe: "To harvest",
  turned: "Turned today",
  todo_list: "To-do list",
  nothing_listed: "The list is empty.",
  eggs_today: "Eggs today",
  eggs_week: "Eggs this week",
  one_egg: "Add an egg",
  feed: "Feed",
  weight_30: "Weight, last 30 days",
  activity: "Activity",
  water_quality: "Water quality",
  water_temperature: "Water temperature",
  last_7_days: "Last 7 days",
  chlorine: "Free chlorine",
  salt: "Salt",
  ideal: "Ideal {a} to {b}",
  filtration: "Filtration today",
  of_hours: "{a} of {b}",
  pump: "Pump",
  power: "Power",
  heat_pump: "Heat pump",
  electrolyser: "Electrolyser",
  robot: "Robot",
  cover: "Cover",
  battery: "Battery",
  batteries: "Batteries",
  progress: "Progress",
  blades: "Blades",
  next_start: "Next start",
  pressure: "Pressure",
  flow: "Flow",
  level: "Level",
  zones: "Zones",
  entities_n: "Entities: {n}",
  not_found: "not found",
  pick_entities: "Choose the entities",
  crops: "Crops",
  alerts: "Alerts",
  soil_min: "Dry soil below",
  frost_below: "Frost at or below",
  coop_grace: "Coop still open after sunset, for",
  phones: "Send the alerts to",
  no_phone: "No phone with the Home Assistant app was found.",
  display: "Display",
  illustration_theme: "Header picture",
  theme_auto: "Follows the theme",
  theme_day: "Always day",
  theme_night: "Always night",
  badge: "Badge in the sidebar",
  admin_only: "Administrators only",
  admin_note: "Only an administrator can change the settings.",
  less: "Less",
  more: "More",
  crop_tomato: "Tomatoes",
  crop_carrot: "Carrots",
  crop_lettuce: "Lettuce",
  crop_courgette: "Courgettes",
  crop_bean: "Beans",
  crop_pea: "Peas",
  crop_radish: "Radishes",
  crop_potato: "Potatoes",
  crop_onion: "Onions",
  crop_garlic: "Garlic",
  crop_leek: "Leeks",
  crop_spinach: "Spinach",
  crop_pepper: "Peppers",
  crop_cucumber: "Cucumbers",
  crop_pumpkin: "Pumpkins",
  crop_strawberry: "Strawberries",
  crop_beetroot: "Beetroots",
  crop_cabbage: "Cabbages",
};

/** HTML-escaped text, for every value written into the panel. */
export const opEsc = (v) =>
  String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

// The language strings, English until the user's language is loaded
let OP_STRINGS = OP_EN;
const OP_LOADED = new Map();
export const opLang = (hass) => String(hass?.locale?.language || hass?.language || "en");
/** Loads the strings of the user's language (once), falling back on English for missing keys. */
export const opLoadStrings = async (hass) => {
  const lang = opLang(hass);
  const base = lang === "sr-Latn" ? lang : lang.split("-")[0];
  if (base === "en") {
    OP_STRINGS = OP_EN;
    return;
  }
  if (!OP_LOADED.has(base)) {
    const file = fetch(`/outdoor_panel/i18n/${base}.json?v=${OUTDOOR_PANEL_VERSION}`).then((r) => (r.ok ? r.json() : {}));
    OP_LOADED.set(
      base,
      file.catch(() => {
        OP_LOADED.delete(base); // asked again next time
        return {};
      }),
    );
  }
  OP_STRINGS = { ...OP_EN, ...(await OP_LOADED.get(base)) };
};
/** A string of the current language, its {placeholders} filled. */
export const opT = (key, vars = {}) =>
  String(OP_STRINGS[key] ?? OP_EN[key] ?? key).replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k] ?? "") : m));
/** "Label: value", with French's space before the colon. */
export const opPair = (hass, label, value) => `${label}${opLang(hass).startsWith("fr") ? "\u00a0" : ""}: ${value}`;
/** A string escaped for HTML. */
export const opTe = (key, vars) => opEsc(opT(key, vars));

// ── States ──
const OP_NONE = new Set(["unknown", "unavailable", "", undefined, null]);
export const opValid = (s) => !!s && !OP_NONE.has(s.state);
/** The number of a state, else null. */
export const opNum = (s) => {
  if (!opValid(s)) return null;
  const n = Number(s.state);
  return Number.isFinite(n) ? n : null;
};
export const opUnit = (s) => String(s?.attributes?.unit_of_measurement ?? "").trim();
/** Is it on: a switch, a valve or a cover open, a mower at work, a power above 20 W? */
export const opOn = (domain, state, unit = "") => {
  if (OP_NONE.has(state)) return false;
  if (domain === "sensor") return Number(state) > (unit === "kW" ? 0.02 : 20);
  if (domain === "lock") return state === "unlocked" || state === "open";
  if (domain === "climate" || domain === "water_heater") return state !== "off";
  return ["on", "open", "opening", "mowing", "cleaning", "closing"].includes(state);
};
export const opIsOn = (hass, id) => {
  const s = hass.states[id];
  return !!s && opOn(id.split(".")[0], s.state, opUnit(s));
};

// ── Numbers and dates, in the user's language ──
const OP_INTL = new Map();
/** The formats, made once per language and options: making one costs far more than using it. */
export const opIntl = (Kind, lang, opts) => {
  const key = `${Kind.name}|${lang}|${JSON.stringify(opts)}`;
  if (!OP_INTL.has(key)) OP_INTL.set(key, new Kind(lang, opts));
  return OP_INTL.get(key);
};
export const opFmt = (hass, v, digits = 1) => (v === null || v === undefined ? "–" : opIntl(Intl.NumberFormat, opLang(hass), { maximumFractionDigits: digits }).format(v));
export const opFahrenheit = (hass) => hass?.config?.unit_system?.temperature === "°F";
/** A temperature kept in °C (a threshold, a task's), in the unit of this Home Assistant. */
export const opDegrees = (hass, c) => (opFahrenheit(hass) ? `${opFmt(hass, (c * 9) / 5 + 32)} °F` : `${opFmt(hass, c)} °C`);
/** A state's value with its unit. */
export const opVal = (hass, s, digits = 1) => {
  const n = opNum(s);
  if (n === null) return "–";
  const u = opUnit(s);
  return `${opFmt(hass, n, digits)}${u ? ` ${u}` : ""}`;
};
// The hours are those of the home when the profile says so, else the browser's
const opZone = (hass) => (hass?.locale?.time_zone === "server" ? hass?.config?.time_zone : undefined);
export const opTime = (hass, t) => {
  const d = new Date(t);
  if (Number.isNaN(d.getTime())) return "–";
  const f = hass?.locale?.time_format;
  const hour12 = f === "12" ? true : f === "24" ? false : undefined;
  return opIntl(Intl.DateTimeFormat, opLang(hass), { hour: hour12 ? "numeric" : "2-digit", minute: "2-digit", hour12, timeZone: opZone(hass) }).format(d);
};
export const opDay = (hass, t, opts = { weekday: "long" }) => opIntl(Intl.DateTimeFormat, opLang(hass), { ...opts, timeZone: opZone(hass) }).format(new Date(t));
/** A length of time from minutes: "1 h 10" or "45 min". */
export const opMinutes = (m) => {
  const v = Math.max(0, Math.round(m));
  return v >= 60 ? `${Math.floor(v / 60)} h${v % 60 ? ` ${String(v % 60).padStart(2, "0")}` : ""}` : `${v} min`;
};
/** Days ago, in words: "6 days ago", "yesterday". */
export const opAgo = (hass, days) => opIntl(Intl.RelativeTimeFormat, opLang(hass), { numeric: "auto" }).format(-days, "day");
export const opMidnight = (now) => new Date(now).setHours(0, 0, 0, 0);
