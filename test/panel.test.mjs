import assert from "node:assert/strict";
import { test } from "node:test";
import { alertStates, inventory, mockWS, NOW, states } from "../scripts/mock-states.mjs";
import { defined, op } from "./load.mjs";

const TABS = ["overview", "garden", "animals", "pool", "equipment", "settings"];
Date.now = () => NOW;
const makeHass = (extra = {}) => ({
  states,
  locale: { language: "en", time_format: "24" },
  user: { is_admin: true },
  themes: { darkMode: false },
  calls: [],
  sent: [],
  async callWS(msg) {
    this.sent.push(msg);
    return mockWS(msg);
  },
  async callService(...args) {
    this.calls.push(args);
  },
  ...extra,
});
const open = async (tab, hass = makeHass()) => {
  const el = new (defined.get("outdoor-panel"))();
  el.route = { path: `/${tab}` };
  el.hass = hass;
  await new Promise((r) => setTimeout(r, 20));
  // The stand-in DOM has no blocks to fill: drawn whole, with what was fetched
  el._render(true);
  return el;
};
const withInventory = (changes) => ({ callWS: async (msg) => (msg.type === "outdoor_panel/inventory" ? { ...inventory, ...changes } : mockWS(msg)) });
const click = (el, dataset) => el._onClick({ composedPath: () => [Object.assign(Object.create(Element.prototype), { dataset, classList: { add() {} } })] });
/** What the panel says, its markup and its pictures left out. */
const words = (el) => el.shadowRoot.innerHTML.replace(/<style>[\s\S]*?<\/style>|<svg[\s\S]*?<\/svg>/g, " ").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");

test("the panel is defined, in its version", () => {
  assert.ok(defined.get("outdoor-panel"));
  assert.match(op.OUTDOOR_PANEL_VERSION, /^\d+\.\d+\.\d+$/);
});

test("every tab draws, with nothing undefined, in both sets of states and by night", async () => {
  for (const tab of TABS)
    for (const extra of [{}, { states: alertStates }, { themes: { darkMode: true } }]) {
      const el = await open(tab, makeHass(extra));
      const html = el.shadowRoot.innerHTML;
      assert.doesNotMatch(html, /undefined|NaN|\[object|Infinity/, tab);
      assert.match(html, new RegExp(`class="tab active"[^>]*data-tab="${tab}"`));
      // Each block found its place
      assert.doesNotMatch(html, /data-b="(?:plan|pool|zones|day|status|scene)"><\/div>/, tab);
    }
});

test("nothing breaks when every entity is gone or unavailable", async () => {
  const off = Object.fromEntries(Object.entries(states).map(([id, s]) => [id, { ...s, state: "unavailable", attributes: { friendly_name: s.attributes.friendly_name } }]));
  for (const gone of [{}, off])
    for (const tab of TABS) assert.doesNotMatch((await open(tab, makeHass({ states: gone }))).shadowRoot.innerHTML, /undefined|NaN|\[object|Infinity/, tab);
});

test("without anything outside: a word on how to begin, and two tabs", async () => {
  const el = await open("pool", makeHass(withInventory({ zones: [], batteries: [], weather: null, outside: null, settings: { ...inventory.settings, crops: [] } })));
  assert.match(words(el), /Nothing found outside yet/);
  assert.equal((el.shadowRoot.innerHTML.match(/role="tab"/g) || []).length, 2);
});

test("a tab without a zone is not shown, a hidden zone neither", async () => {
  const el = await open("overview", makeHass(withInventory({ settings: { ...inventory.settings, hidden: ["pool"] } })));
  assert.doesNotMatch(el.shadowRoot.innerHTML, /data-tab="pool"|data-goto="pool"/);
  assert.match(el.shadowRoot.innerHTML, /data-tab="animals"/);
});

test("Overview: the plan's labels, the tasks and the weather", async () => {
  const text = words(await open("overview"));
  assert.match(text, /Chicken coop Open · Eggs today: 4/);
  assert.match(text, /Bed 2 · carrots is dry: 18 %/);
  assert.match(text, /Turn the compost Last turned: 6 days ago/);
  assert.match(text, /Sunset at 21:58/);
  assert.match(text, /Rain 10 mm/);
});

test("the figures of the other tabs", async () => {
  assert.match(words(await open("animals")), /Eggs this week 31/);
  // 27.4 °C halved: 13 h 42 of filtration, 8 h 12 done
  assert.match(words(await open("pool")), /8 h 12 of 13 h 42/);
  assert.match(words(await open("equipment")), /Next start Wed 09:00/);
  assert.match(words(await open("garden")), /To harvest Tomatoes, Lettuce/);
});

test("names coming from Home Assistant are escaped", async () => {
  const evil = "<img src=x onerror=alert(1)>";
  const named = Object.fromEntries(Object.entries(alertStates).map(([id, s]) => [id, { ...s, attributes: { ...s.attributes, friendly_name: evil } }]));
  const tasks = alertStates["sensor.outdoor_panel_to_do"].attributes.tasks.map((t) => ({ ...t, name: evil, key: `"><u data-x>${t.key}` }));
  named["sensor.outdoor_panel_to_do"] = { ...named["sensor.outdoor_panel_to_do"], attributes: { alerts: 1, tasks } };
  const zones = inventory.zones.map((z) => ({ ...z, name: evil }));
  for (const tab of TABS) assert.doesNotMatch((await open(tab, makeHass({ states: named, ...withInventory({ zones, phones: [evil] }) }))).shadowRoot.innerHTML, /<img|<u data-x>/, tab);
});

test("closing the pool cover or the coop asks once more", async () => {
  const hass = makeHass();
  const el = await open("pool", hass);
  const close = { action: "call", service: "cover.close_cover", entity: "cover.pool_cover", ask: "1" };
  await click(el, close);
  assert.deepEqual(hass.calls, []);
  await click(el, close);
  assert.deepEqual(hass.calls, [["cover", "close_cover", {}, { entity_id: "cover.pool_cover" }]]);
  // Another button in between: asked again
  await click(el, close);
  await click(el, { action: "call", service: "cover.close_cover", entity: "cover.coop_door", ask: "1" });
  await click(el, close);
  assert.equal(hass.calls.length, 1);
  el._disarm();
});

test("the actions call Home Assistant", async () => {
  const hass = makeHass();
  const el = await open("overview", hass);
  await click(el, { action: "goal", entity: "climate.pool_heat_pump", by: "1" });
  await click(el, { action: "turned", helper: "input_datetime.compost_turned" });
  await click(el, { action: "tick", uid: "t1", entity: "todo.garden" });
  await click(el, { action: "call", service: "input_number.set_value", entity: "input_number.x", data: '{"value":5}' });
  assert.deepEqual(hass.calls, [
    ["climate", "set_temperature", { temperature: 28.5 }, { entity_id: "climate.pool_heat_pump" }],
    ["input_datetime", "set_datetime", { timestamp: Math.floor(NOW / 1000) }, { entity_id: "input_datetime.compost_turned" }],
    ["todo", "update_item", { item: "t1", status: "completed" }, { entity_id: "todo.garden" }],
    ["input_number", "set_value", { value: 5 }, { entity_id: "input_number.x" }],
  ]);
  assert.deepEqual(hass.sent.at(-1), { type: "outdoor_panel/put_aside", key: "compost_turn", hours: 24 });
  await click(el, { action: "crop", value: "tomato" });
  assert.deepEqual(hass.sent.at(-1), { type: "outdoor_panel/update_settings", crops: ["carrot", "lettuce", "courgette", "radish"] });
  await click(el, { action: "step", key: "soil_min", by: "-1", unit: "5" });
  assert.equal(el._inv.settings.soil_min, 25);
});

test("a failed action is said, and forgotten at the next one", async () => {
  const hass = makeHass({ callService: async () => Promise.reject(new Error("no")) });
  const el = await open("overview", hass);
  await click(el, { action: "call", service: "valve.open_valve", entity: "valve.x" });
  assert.match(el.shadowRoot.innerHTML, /class="toast"/);
  hass.callService = async () => {};
  await click(el, { action: "call", service: "valve.open_valve", entity: "valve.x" });
  assert.doesNotMatch(el.shadowRoot.innerHTML, /class="toast"/);
});

test("a visitor sees the settings without being able to change them", async () => {
  const html = (await open("settings", makeHass({ user: { is_admin: false } }))).shadowRoot.innerHTML;
  assert.match(html, /Only an administrator/);
  assert.match(html, /class="grid g2" inert/);
});

test("the charter: no filled button, outlined at rest", async () => {
  const css = /<style>([\s\S]*?)<\/style>/.exec((await open("overview")).shadowRoot.innerHTML)[1];
  const rule = /\n\.btn \{([^}]*)\}/.exec(css)[1];
  assert.match(rule, /background:transparent/);
  assert.match(rule, /border:1px solid/);
  assert.doesNotMatch(/\.btn\.on \{([^}]*)\}/.exec(css)[1], /background/);
});

test("in Fahrenheit, the frost and its threshold are", async () => {
  const hass = (states_) => makeHass({ states: states_, config: { unit_system: { temperature: "°F" } } });
  assert.match(words(await open("overview", hass(alertStates))), /Frost tonight: 30\.2 °F/);
  assert.match(words(await open("settings", hass(states))), /33\.8 °F/);
  assert.match(words(await open("settings")), /\b1 °C/);
});

test("what cannot be asked again keeps what was known, and nothing is asked from a page in the background", async () => {
  const el = await open("overview");
  const { _stats: stats, _forecast: forecast } = el;
  assert.ok(Object.keys(stats).length && forecast.length);
  el._hass.callWS = async () => {
    throw new Error("connection lost");
  };
  await el._fetch();
  assert.deepEqual(el._stats, stats);
  assert.equal(el._forecast, forecast);
  let asked = 0;
  el._hass.callWS = async () => {
    asked++;
    return null;
  };
  document.hidden = true;
  await el._fetch();
  el._seen();
  assert.equal(asked, 0);
  document.hidden = false;
  el._seen();
  assert.equal(asked, 0, "asked a moment ago");
  el._fetched = 0;
  el._seen();
  assert.ok(asked > 0);
});

test("drawn again without a change, no block is written again", async () => {
  for (const tab of ["overview", "garden", "animals", "pool", "equipment"]) {
    const el = await open(tab);
    const before = new Map(el._blocks);
    el._render();
    for (const [id, html] of el._blocks) assert.equal(html, before.get(id), `${tab}: ${id}`);
  }
});

test("nothing moves when the system asks for reduced motion", async () => {
  const moving = async () => {
    let n = 0;
    for (const tab of ["overview", "garden", "animals", "equipment"]) for (const html of (await open(tab))._blocks.values()) n += (html.match(/<animate/g) || []).length;
    return n;
  };
  assert.ok((await moving()) > 0);
  globalThis.matchMedia = () => ({ matches: true, addEventListener() {}, removeEventListener() {} });
  try {
    assert.equal(await moving(), 0);
  } finally {
    delete globalThis.matchMedia;
  }
});
