// ── The panel ──
import { OP_ACCENT, OP_TABS, OUTDOOR_PANEL_VERSION, opDay, opFmt, opLang, opLoadStrings, opMidnight, opNum, opT, opTe, opValid } from "./core.js";
import { OP_PATHS } from "./icons.js";
import { opFold } from "./fold.js";
import { opBannerSvg, opCalm } from "./scene.js";
import { OP_CSS } from "./styles.js";
import { opAnimals, opEquipment, opGarden, opLanes, opLooks, opOverview, opPoolTab, opSettings, opTabOf } from "./tabs.js";
import { opIcon } from "./widgets.js";

const OP_TAB_ICONS = { overview: OP_PATHS.overview, garden: OP_PATHS.sprout, animals: OP_PATHS.egg, pool: OP_PATHS.pool, equipment: OP_PATHS.mower, settings: OP_PATHS.cog };
const OP_DRAW = { overview: opOverview, garden: opGarden, animals: opAnimals, pool: opPoolTab, equipment: opEquipment, settings: opSettings };
const OP_MINUTE = 60000;
const OP_FETCH_MS = 5 * OP_MINUTE;

export class OutdoorPanel extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._tab = "overview";
    this._inv = null;
    this._history = {};
    this._stats = {};
    this._forecast = [];
    this._todo = [];
    this._armed = "";
    this._toast = "";
    this._blocks = new Map(); // block -> what it holds, so that only what changed is drawn again
    this._fetched = 0;
    // Back on the page: what was not asked meanwhile is
    this._seen = () => {
      if (document.hidden) return;
      if (Date.now() - this._fetched >= OP_FETCH_MS) this._fetch();
      this._render();
    };
    this.shadowRoot.addEventListener("click", (ev) => this._onClick(ev));
  }

  set hass(hass) {
    const first = !this._hass;
    const lang = first ? "" : opLang(this._hass);
    const back = this._hass?.connected === false && hass.connected;
    this._hass = hass;
    if (back) this._fetch();
    this.classList?.toggle("dark", !!hass.themes?.darkMode);
    if (first) this._start();
    else if (lang !== opLang(hass)) opLoadStrings(hass).then(() => this._render(true));
    else if (this._inv && this._signature() !== this._sig) this._render();
    const menu = this.shadowRoot.querySelector("ha-menu-button");
    if (menu) menu.hass = hass;
  }
  get hass() {
    return this._hass;
  }
  set narrow(v) {
    this._narrow = v;
    const menu = this.shadowRoot.querySelector("ha-menu-button");
    if (menu) menu.narrow = v;
  }
  set route(r) {
    const tab = String(r?.path || "").replace(/^\//, "").split("/")[0];
    if (!OP_TABS.includes(tab) || tab === this._tab) return;
    this._tab = tab;
    if (this._inv) this._render();
  }
  set panel(p) {
    this._panel = p;
  }
  connectedCallback() {
    // Home Assistant paints the custom panel's wrapper with the page color: transparent, so that the background a
    // theme sets (ha-panel-background) shows behind the panel
    const wrapper = this.parentElement;
    if (wrapper?.localName === "ha-panel-custom") wrapper.style.backgroundColor = "transparent";
    this._timer = setInterval(() => this._fetch(), OP_FETCH_MS);
    document.addEventListener("visibilitychange", this._seen);
    this._calm = opCalm();
    this._calm?.addEventListener("change", this._seen);
    if (this._inv) this._render(true);
  }
  disconnectedCallback() {
    document.removeEventListener("visibilitychange", this._seen);
    this._calm?.removeEventListener("change", this._seen);
    clearInterval(this._timer);
    clearTimeout(this._armTimer);
    this._fold?.detach();
    this._fold = null;
  }

  async _start() {
    await opLoadStrings(this._hass);
    if (await this._inventory()) {
      this._render(true);
      await this._fetch();
    }
  }
  async _inventory() {
    try {
      this._inv = await this._hass.callWS({ type: "outdoor_panel/inventory" });
      return true;
    } catch (_e) {
      if (!this._inv) this.shadowRoot.innerHTML = `<style>${OP_CSS}</style><main><div class="card empty">${opTe("failed")}</div></main>`;
      return false;
    }
  }

  // ── What the states do not hold: the day's history, the daily means, the forecast, the to-do list ──
  /** The answer, null without one: what was known is kept (no recorder, no forecast: the card is left out). */
  async _ask(message) {
    try {
      return (await this._hass.callWS(message)) ?? null;
    } catch (_e) {
      return null;
    }
  }
  async _fetch() {
    // Home Assistant closes the connection of a page left in the background
    if (!this._inv || !this._hass || document.hidden) return;
    this._fetched = Date.now();
    const c = this._context();
    const ids = [...new Set(opLanes(c).map((l) => l.id))];
    const pump = c.zone("pool")?.entities;
    for (const id of [pump?.pump || pump?.power, ...(c.zone("watering")?.entities.items || []), ...c.all("pump").map(({ entities: e }) => e.running || e.power || e.switch)]) if (id && !ids.includes(id)) ids.push(id);
    const eggs = c.zone("coop")?.entities.eggs;
    const hives = c.all("hives").flatMap((z) => z.entities.hives.map((h) => h.weight));
    const water = pump?.water_temperature;
    const rows = (list, days) => (list.length ? this._ask({ type: "history/history_during_period", start_time: new Date(opMidnight(c.now) - days * 864e5).toISOString(), entity_ids: list, minimal_response: true, no_attributes: true, significant_changes_only: false }) : {});
    const means = (list, days) => (list.length ? this._ask({ type: "recorder/statistics_during_period", start_time: new Date(opMidnight(c.now) - days * 864e5).toISOString(), statistic_ids: list, period: "day", types: ["mean"] }) : {});
    const weather = this._inv.weather;
    const daily = opValid(this._hass.states[weather]) && (this._hass.states[weather].attributes.supported_features & 1) === 1;
    const list = c.zone("garden")?.entities.todo;
    const [today, week, weights, temps, forecast, todo] = await Promise.all([
      rows(ids, 0),
      rows(eggs ? [eggs] : [], 6),
      means(hives, 30),
      means(water ? [water] : [], 7),
      daily ? this._ask({ type: "call_service", domain: "weather", service: "get_forecasts", service_data: { type: "daily" }, target: { entity_id: weather }, return_response: true }) : null,
      list ? this._ask({ type: "todo/item/list", entity_id: list }) : null,
    ]);
    this._history = { ...(today && week ? {} : this._history), ...today, ...week };
    this._stats = { ...(weights && temps ? {} : this._stats), ...weights, ...temps };
    this._forecast = forecast?.response?.[weather]?.forecast || this._forecast;
    this._todo = todo?.items || this._todo;
    this._render();
  }

  // ── Drawing ──
  _night() {
    const t = this._inv.settings.illustration_theme;
    return t === "night" || (t !== "day" && !!this._hass.themes?.darkMode);
  }
  /** Everything the tabs read. */
  _context() {
    const { settings } = this._inv;
    const zones = this._inv.zones.filter((z) => !settings.hidden.includes(z.kind));
    return {
      hass: this._hass,
      inv: this._inv,
      settings,
      zones,
      zone: (kind) => zones.find((z) => z.kind === kind),
      all: (kind) => zones.filter((z) => z.kind === kind),
      tasks: this._hass.states[this._inv.sensor]?.attributes?.tasks || [],
      night: this._night(),
      admin: !!this._hass.user?.is_admin,
      turned: this._inv.turned,
      history: this._history,
      stats: this._stats,
      forecast: this._forecast,
      todo: this._todo,
      now: Date.now(),
    };
  }
  /** The states the panel shows: it is drawn again only when one of them changes. */
  _signature() {
    const h = this._hass;
    if (this._idsFor !== this._inv) {
      const ids = new Set([this._inv.sensor, this._inv.weather, this._inv.outside, "sun.sun", ...this._inv.batteries]);
      const add = (v) => (typeof v === "string" ? ids.add(v) : v && typeof v === "object" && Object.values(v).forEach(add));
      for (const z of this._inv.zones) add(z.entities);
      this._ids = [...ids].filter(Boolean);
      this._idsFor = this._inv;
    }
    return `${h.themes?.darkMode}|${this._ids.map((id) => h.states[id]?.last_updated ?? h.states[id]?.state).join()}`;
  }
  /** The tabs with something to show; the first and the settings always. */
  _tabs(c) {
    const has = new Set(c.zones.map((z) => opTabOf(z.kind)));
    if (["watering", "plants"].some((k) => c.zone(k)) || c.settings.crops.length) has.add("garden");
    if (!["mower", "pump", "watering", "lights", "tank"].some((k) => c.zone(k)) && !c.inv.batteries.length) has.delete("equipment");
    return OP_TABS.filter((t) => t === "overview" || t === "settings" || has.has(t));
  }
  _render(full = false) {
    if (!this._inv || !this._hass) return;
    // A field being filled is not drawn again under the user's fingers
    const field = this.shadowRoot.activeElement;
    if (!full && field?.localName === "input") return;
    this._sig = this._signature();
    const c = this._context();
    const tabs = this._tabs(c);
    const tab = tabs.includes(this._tab) ? this._tab : "overview";
    const blocks = new Map();
    const b = (id, html) => {
      blocks.set(id, html);
      return `<div class="b" data-b="${id}"></div>`;
    };
    const alert = c.tasks.some((t) => t.level === "alert");
    const n = c.tasks.length;
    const tone = alert ? "bad" : n ? "warn" : "good";
    const air = c.hass.states[c.inv.outside];
    const weather = c.hass.states[c.inv.weather]?.attributes;
    const degrees = opNum(air) ?? weather?.temperature;
    b("status", `<span class="pill t-${tone}" style="--c:var(--op-${tone})">${n ? opTe("to_do_n", { n }) : opTe("all_good")}</span>`);
    b("sub", `<span>${[opDay(c.hass, c.now, { weekday: "long", day: "numeric", month: "long" }), Number.isFinite(degrees) ? `${opFmt(c.hass, degrees)}°` : ""].filter(Boolean).join(" · ")}</span>`);
    b("scene", opBannerSvg(opLooks(c), c.night));
    const body = OP_DRAW[tab](c, b);
    const counts = {};
    for (const t of c.tasks) {
      const k = opTabOf(c.zones.find((z) => z.id === t.zone)?.kind || "garden");
      counts[k] = (counts[k] || 0) + 1;
    }
    const nav = tabs.map((t) => `<button class="tab${t === tab ? " active" : ""}" role="tab" aria-selected="${t === tab}" data-tab="${t}">${opTe(`tab_${t}`)}${counts[t] ? `<span class="cnt">${counts[t]}</span>` : ""}</button>`).join("");
    const layout = `<style>${OP_CSS}</style><div class="banner${c.night ? " night" : ""}"><svg class="hills" viewBox="0 0 1200 90" preserveAspectRatio="none" aria-hidden="true"><path d="M0 66Q240 50 504 60T900 54T1200 58V90H0Z" fill="var(--op-hill)"/><path d="M0 76Q360 64 720 71T1200 68V90H0Z" fill="var(--op-hill2)"/><rect y="82" width="1200" height="8" fill="var(--op-ground)"/></svg><div class="b" data-b="scene"></div>
      <div class="htext"><ha-menu-button></ha-menu-button><span class="hicon t-${tone}" style="--c:var(--op-${tone})">${opIcon("tree", 26)}</span><div class="tt"><div class="trow"><span class="n">${opTe("title")}</span><div class="b" data-b="status"></div></div><div class="sub b" data-b="sub"></div></div></div>
      <div class="hbtns"><button class="hbtn" data-action="refresh" aria-label="${opTe("refresh")}" title="${opTe("refresh")}">${opIcon("refresh")}</button></div></div>
      <nav class="tabs" role="tablist">${nav}</nav><main><div class="stack">${body}</div>${this._toast ? `<div class="toast" role="alert">${opTe(this._toast)}</div>` : ""}</main>`;
    // The folded bar copies the status pill: drawn again with it
    const stale = !!this.hasAttribute?.("pf-folded") && this._blocks.get("status") !== blocks.get("status");
    if (full || stale || layout !== this._layout) this._drawAll(layout, blocks, tone);
    else for (const [id, html] of blocks) if (this._blocks.get(id) !== html) this._fill(id, html);
    this._blocks = blocks;
    this._arm();
  }
  _fill(id, html) {
    const el = this.shadowRoot.querySelector(`[data-b="${id}"]`);
    if (el) el.innerHTML = html;
  }
  _drawAll(layout, blocks, tone) {
    const folded = !!this.hasAttribute?.("pf-folded");
    this._fold?.detach();
    this._layout = layout;
    // Each block in its place at once: the page keeps its height, and its scroll
    this.shadowRoot.innerHTML = layout.replace(/(<div class="[^"]*\bb" data-b="([\w-]+)">)<\/div>/g, (m, open, id) => (blocks.has(id) ? `${open}${blocks.get(id)}</div>` : m));
    const menu = this.shadowRoot.querySelector("ha-menu-button");
    if (menu) {
      menu.hass = this._hass;
      menu.narrow = this._narrow;
    }
    // On a phone, the active tab may be past the edge
    const nav = this.shadowRoot.querySelector(".tabs");
    const active = nav?.querySelector(".active");
    if (active) nav.scrollLeft = active.offsetLeft - (nav.clientWidth - active.offsetWidth) / 2;
    this._fold = opFold(this, {
      top: ".banner",
      tabs: ".tabs",
      tab: ".tab",
      key: (x) => x.dataset.tab,
      icons: OP_TAB_ICONS,
      name: ".tt .n",
      sub: ".tt .sub",
      icon: ".hicon",
      status: ".tt .pill",
      acts: ".hbtns > .hbtn",
      statusColor: () => `var(--op-${tone})`,
      accent: "var(--op-accent)",
      menu: () => ({ hass: this._hass, narrow: this._narrow }),
      folded,
    });
  }

  // ── Actions ──
  /** A button that asks once more shows it until it is pressed again, or for four seconds. */
  _arm() {
    if (!this._armed) return;
    for (const el of this.shadowRoot.querySelectorAll?.("[data-ask]") || []) {
      if (`${el.dataset.service}|${el.dataset.entity}` !== this._armed) continue;
      el.classList.add("arm");
      el.textContent = opT("confirm");
    }
  }
  _disarm() {
    clearTimeout(this._armTimer);
    this._armed = "";
  }
  async _onClick(ev) {
    const el = ev.composedPath().find((n) => n instanceof Element && (n.dataset?.tab || n.dataset?.goto || n.dataset?.action));
    if (!el || el.disabled) return;
    const d = el.dataset;
    const tab = d.tab || d.goto;
    if (tab) {
      this._disarm();
      this._tab = tab;
      history.replaceState(null, "", `/${this._panel?.url_path || "outdoor"}/${tab}`);
      this._render();
      return;
    }
    if (d.ask) {
      const key = `${d.service}|${d.entity}`;
      if (this._armed !== key) {
        this._disarm();
        this._armed = key;
        this._armTimer = setTimeout(() => {
          this._disarm();
          this._render(true);
        }, 4000);
        this._arm();
        return;
      }
      this._disarm();
    }
    try {
      await this._act(d, el);
      if (this._toast) {
        this._toast = "";
        this._render(true);
      }
    } catch (_e) {
      this._toast = "failed";
      this._render(true);
    }
  }
  async _act(d, el) {
    const s = this._inv.settings;
    const flip = (list, v) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);
    switch (d.action) {
      case "refresh":
        el.classList.add("spin");
        await this._inventory();
        await this._fetch();
        this._render(true);
        return;
      case "call": {
        const [domain, service] = d.service.split(".");
        await this._hass.callService(domain, service, d.data ? JSON.parse(d.data) : {}, { entity_id: d.entity });
        return;
      }
      case "goal": {
        const st = this._hass.states[d.entity];
        const { temperature, target_temp_step: step = 0.5, min_temp: min = -99, max_temp: max = 199 } = st.attributes;
        await this._hass.callService(d.entity.split(".")[0], "set_temperature", { temperature: Math.min(max, Math.max(min, temperature + step * Number(d.by))) }, { entity_id: d.entity });
        return;
      }
      case "aside":
        await this._putAside(d.key, Number(d.hours));
        return;
      case "turned": {
        // The helper that holds the date, when there is one, else the panel's own memory
        if (d.helper.startsWith("input_datetime.")) await this._hass.callService("input_datetime", "set_datetime", { timestamp: Math.floor(Date.now() / 1000) }, { entity_id: d.helper });
        else if (d.helper.startsWith("input_button.")) await this._hass.callService("input_button", "press", {}, { entity_id: d.helper });
        await this._putAside("compost_turn", 24);
        return;
      }
      case "harvest": {
        const input = this.shadowRoot.querySelector("input[data-harvest]");
        const id = input?.dataset.harvest;
        const kg = Number(String(input?.value || "").replace(",", "."));
        if (!id || !(kg > 0)) return;
        if (id.startsWith("counter.")) await this._hass.callService("counter", "increment", {}, { entity_id: id });
        else await this._hass.callService("input_number", "set_value", { value: Math.round(((opNum(this._hass.states[id]) || 0) + kg) * 1000) / 1000 }, { entity_id: id });
        input.value = "";
        input.blur();
        return;
      }
      case "tick":
        await this._hass.callService("todo", "update_item", { item: d.uid, status: "completed" }, { entity_id: d.entity });
        this._todo = this._todo.filter((i) => i.uid !== d.uid);
        this._render();
        return;
      case "options":
        history.pushState(null, "", "/config/integrations/integration/outdoor_panel");
        window.dispatchEvent(new CustomEvent("location-changed", { detail: { replace: false } }));
        return;
      case "hide":
        return this._save({ hidden: flip(s.hidden, d.kind) });
      case "crop":
        return this._save({ crops: flip(s.crops, d.value) });
      case "phone":
        return this._save({ notify: flip(s.notify, d.value) });
      case "theme":
        return this._save({ illustration_theme: d.value });
      case "flag":
        return this._save({ [d.key]: !s[d.key] });
      case "step":
        return this._save({ [d.key]: s[d.key] + Number(d.by) * Number(d.unit) });
      default:
    }
  }
  async _putAside(key, hours) {
    const { turned } = await this._hass.callWS({ type: "outdoor_panel/put_aside", key, hours });
    this._inv = { ...this._inv, turned };
    this._render();
  }
  async _save(changes) {
    const { settings } = await this._hass.callWS({ type: "outdoor_panel/update_settings", ...changes });
    this._inv = { ...this._inv, settings };
    this._render();
  }
}
if (!customElements.get("outdoor-panel")) customElements.define("outdoor-panel", OutdoorPanel);
console.info(`%c OUTDOOR-PANEL %c v${OUTDOOR_PANEL_VERSION} `, `color:#fff;background:${OP_ACCENT};font-weight:700`, "");
