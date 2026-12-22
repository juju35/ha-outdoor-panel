// Mock data for the tests and the README screenshots: a garden with everything the panel knows, on a July afternoon.
// NOW is a fixed Tuesday, so every capture shows the same day.
export const NOW = Date.parse("2026-07-14T17:12:00");
const at = (h, m = 0, day = 0) => new Date(2026, 6, 14 + day, h, m).getTime();
const st = (entity_id, state, friendly_name, attributes = {}) => ({ entity_id, state: String(state), attributes: { friendly_name, ...attributes }, last_updated: "2026-07-14T15:00:00Z", last_changed: "2026-07-14T15:00:00Z" });
const sensor = (id, state, name, unit, device_class) => st(`sensor.${id}`, state, name, { unit_of_measurement: unit, device_class });

export const inventory = {
  zones: [
    { id: "garden", kind: "garden", name: "", entities: { soil: ["sensor.bed_1_soil", "sensor.bed_2_soil", "sensor.bed_3_soil", "sensor.lawn_soil"], todo: "todo.garden", harvest: "input_number.garden_harvest" } },
    { id: "greenhouse", kind: "greenhouse", name: "", entities: { temperature: "sensor.greenhouse_temperature", humidity: "sensor.greenhouse_humidity", soil_moisture: "sensor.greenhouse_soil", vent: "cover.greenhouse_vent", watering: "switch.greenhouse_drip" } },
    { id: "compost", kind: "compost", name: "", entities: { temperature: "sensor.compost_core", moisture: "sensor.compost_moisture", last_turned: "input_datetime.compost_turned", started: "input_datetime.compost_started" } },
    { id: "coop", kind: "coop", name: "", entities: { door: "cover.coop_door", eggs: "counter.eggs_today", feed: "sensor.coop_feed", water: "sensor.coop_water", temperature: "sensor.coop_temperature" } },
    { id: "pool", kind: "pool", name: "", entities: { water_temperature: "sensor.pool_temperature", ph: "sensor.pool_ph", orp: "sensor.pool_orp", chlorine: "sensor.pool_chlorine", salt: "sensor.pool_salt", pump: "switch.pool_pump", heat_pump: "climate.pool_heat_pump", light: "light.pool", cover: "cover.pool_cover", robot: "switch.pool_robot", power: "sensor.pool_power", electrolyser: "switch.pool_electrolyser", electrolyser_output: "sensor.pool_electrolyser_output" } },
    { id: "hives", kind: "hives", name: "", entities: { hives: [{ name: "Lavender hive", weight: "sensor.hive_lavender_weight", temperature: "sensor.hive_lavender_temperature", humidity: "sensor.hive_lavender_humidity", activity: "sensor.hive_lavender_activity" }, { name: "Orchard hive", weight: "sensor.hive_orchard_weight", temperature: "sensor.hive_orchard_temperature", humidity: "sensor.hive_orchard_humidity", activity: "sensor.hive_orchard_activity" }] } },
    { id: "mower", kind: "mower", name: "Mower", entities: { mower: "lawn_mower.back_lawn", battery: "sensor.mower_battery", progress: "sensor.mower_progress", next_start: "sensor.mower_next_start", blades: "sensor.mower_blades" } },
    { id: "pump", kind: "pump", name: "Well pump", entities: { switch: "switch.well_pump", running: "binary_sensor.well_pump_running", pressure: "sensor.well_pump_pressure", flow: "sensor.well_pump_flow" } },
    { id: "tank", kind: "tank", name: "", entities: { level: "sensor.rain_tank_level", volume: "sensor.rain_tank_volume" } },
    { id: "watering", kind: "watering", name: "", entities: { items: ["valve.lawn_sprinklers", "valve.vegetable_garden_drip"] } },
    { id: "plants", kind: "plants", name: "", entities: { items: ["plant.olive_tree", "plant.lemon_tree", "plant.lavender", "plant.rose_bush"] } },
    { id: "lights", kind: "lights", name: "", entities: { items: ["light.garden_path", "light.terrace_garland", "light.garden_shed"] } },
  ],
  batteries: ["sensor.bed_2_battery", "sensor.greenhouse_battery", "sensor.coop_door_battery"],
  weather: "weather.home",
  outside: "sensor.outdoor_temperature",
  sensor: "sensor.outdoor_panel_to_do",
  turned: null,
  phones: ["mobile_app_phone", "mobile_app_tablet"],
  settings: { admin_only: false, illustration_theme: "auto", badge: true, hidden: [], crops: ["tomato", "carrot", "lettuce", "courgette", "radish"], notify: ["mobile_app_phone"], soil_min: 30, frost: 1, coop_grace: 30 },
};

export const tasks = [
  { key: "soil_sensor.bed_2_soil", kind: "soil", zone: "garden", level: "todo", entity: "sensor.bed_2_soil", name: "Bed 2 · carrots", value: 18, act: "valve.vegetable_garden_drip" },
  { key: "compost_turn", kind: "compost_turn", zone: "compost", level: "todo", value: 6 },
];
/** Every alert at once, for the tests and the capture of the alerts. */
export const alerts = [
  { key: "frost", kind: "frost", zone: "garden", level: "alert", value: -1 },
  { key: "coop_open", kind: "coop_open", zone: "coop", level: "alert", value: 32, act: "cover.coop_door" },
  { key: "swarm_sensor.hive_lavender_weight", kind: "swarm", zone: "hives", level: "alert", name: "Lavender hive", value: 1.8 },
  { key: "mower_stuck", kind: "mower_stuck", zone: "mower", level: "alert", name: "Mower", act: "lawn_mower.back_lawn" },
  { key: "pump_long", kind: "pump_long", zone: "pump", level: "alert", name: "Well pump", value: 41, act: "switch.well_pump" },
  { key: "pool_ph", kind: "ph_high", zone: "pool", level: "todo", value: 7.9 },
];

const plant = (id, name, moisture, temperature, problem = "") => st(`plant.${id}`, problem ? "problem" : "ok", name, { problem: problem || "none", moisture, temperature });
export const states = Object.fromEntries(
  [
    sensor("outdoor_panel_to_do", tasks.length, "Things to do outside", undefined, undefined),
    sensor("outdoor_temperature", 24.1, "Outdoor temperature", "°C", "temperature"),
    st("weather.home", "sunny", "Home", { temperature: 24, temperature_unit: "°C", wind_speed: 11, wind_speed_unit: "km/h", precipitation_unit: "mm", supported_features: 3 }),
    st("sun.sun", "above_horizon", "Sun", { next_setting: new Date(at(21, 58)).toISOString(), next_rising: new Date(at(6, 12, 1)).toISOString() }),
    sensor("bed_1_soil", 41, "Bed 1 · tomatoes", "%", "moisture"),
    sensor("bed_2_soil", 18, "Bed 2 · carrots", "%", "moisture"),
    sensor("bed_3_soil", 46, "Bed 3 · lettuce", "%", "moisture"),
    sensor("lawn_soil", 33, "Lawn", "%", "moisture"),
    st("todo.garden", 3, "Garden"),
    st("input_number.garden_harvest", 18.4, "Harvest", { unit_of_measurement: "kg" }),
    sensor("greenhouse_temperature", 24.3, "Greenhouse temperature", "°C", "temperature"),
    sensor("greenhouse_humidity", 68, "Greenhouse humidity", "%", "humidity"),
    sensor("greenhouse_soil", 48, "Greenhouse soil", "%", "moisture"),
    st("cover.greenhouse_vent", "open", "Greenhouse vent", { current_position: 50 }),
    st("switch.greenhouse_drip", "off", "Greenhouse drip"),
    sensor("compost_core", 58, "Compost core", "°C", "temperature"),
    sensor("compost_moisture", 55, "Compost moisture", "%", "moisture"),
    st("input_datetime.compost_turned", "2026-07-08", "Compost turned"),
    st("input_datetime.compost_started", "2026-06-10", "Compost started"),
    st("cover.coop_door", "open", "Coop door", { current_position: 100 }),
    st("counter.eggs_today", 4, "Eggs today"),
    sensor("coop_feed", 62, "Coop feed", "%"),
    sensor("coop_water", 80, "Coop water", "%"),
    sensor("coop_temperature", 21.2, "Coop temperature", "°C", "temperature"),
    sensor("pool_temperature", 27.4, "Pool temperature", "°C", "temperature"),
    sensor("pool_ph", 7.3, "Pool pH", "", "ph"),
    sensor("pool_orp", 690, "Pool ORP", "mV"),
    sensor("pool_chlorine", 1.6, "Pool chlorine", "mg/L"),
    sensor("pool_salt", 3.6, "Pool salt", "g/L"),
    st("switch.pool_pump", "on", "Pool pump"),
    st("climate.pool_heat_pump", "heat", "Pool heat pump", { temperature: 28, current_temperature: 27.4, target_temp_step: 0.5, min_temp: 15, max_temp: 35, hvac_action: "heating" }),
    st("light.pool", "off", "Pool light"),
    st("cover.pool_cover", "open", "Pool cover"),
    st("switch.pool_robot", "off", "Pool robot"),
    sensor("pool_power", 2100, "Pool power", "W", "power"),
    st("switch.pool_electrolyser", "on", "Pool electrolyser"),
    sensor("pool_electrolyser_output", 60, "Pool electrolyser output", "%"),
    sensor("hive_lavender_weight", 42.6, "Lavender hive weight", "kg", "weight"),
    sensor("hive_lavender_temperature", 34.8, "Lavender hive temperature", "°C", "temperature"),
    sensor("hive_lavender_humidity", 61, "Lavender hive humidity", "%", "humidity"),
    sensor("hive_lavender_activity", 1240, "Lavender hive activity", "/h"),
    sensor("hive_orchard_weight", 36.1, "Orchard hive weight", "kg", "weight"),
    sensor("hive_orchard_temperature", 34.5, "Orchard hive temperature", "°C", "temperature"),
    sensor("hive_orchard_humidity", 58, "Orchard hive humidity", "%", "humidity"),
    sensor("hive_orchard_activity", 980, "Orchard hive activity", "/h"),
    st("lawn_mower.back_lawn", "mowing", "Mower"),
    sensor("mower_battery", 64, "Mower battery", "%", "battery"),
    sensor("mower_progress", 71, "Mower progress", "%"),
    sensor("mower_next_start", new Date(at(9, 0, 1)).toISOString(), "Mower next start", undefined, "timestamp"),
    sensor("mower_blades", 72, "Mower blades", "h"),
    st("switch.well_pump", "on", "Well pump"),
    st("binary_sensor.well_pump_running", "on", "Well pump running", { device_class: "running" }),
    sensor("well_pump_pressure", 3.2, "Well pump pressure", "bar", "pressure"),
    sensor("well_pump_flow", 18, "Well pump flow", "L/min", "volume_flow_rate"),
    sensor("rain_tank_level", 58, "Rain tank level", "%"),
    sensor("rain_tank_volume", 580, "Rain tank volume", "L", "volume_storage"),
    st("valve.lawn_sprinklers", "closed", "Lawn sprinklers"),
    st("valve.vegetable_garden_drip", "closed", "Vegetable garden drip"),
    plant("olive_tree", "Olive tree", 40, 22),
    plant("lemon_tree", "Lemon tree", 14, 25, "moisture low"),
    plant("lavender", "Lavender", 28, 23),
    plant("rose_bush", "Rose bush", 44, 21),
    st("light.garden_path", "off", "Garden path"),
    st("light.terrace_garland", "on", "Terrace garland"),
    st("light.garden_shed", "off", "Garden shed"),
    sensor("bed_2_battery", 14, "Bed 2 sensor", "%", "battery"),
    sensor("greenhouse_battery", 68, "Greenhouse sensor", "%", "battery"),
    sensor("coop_door_battery", 91, "Coop door", "%", "battery"),
  ].map((s) => [s.entity_id, s]),
);
states["sensor.outdoor_panel_to_do"].attributes = { friendly_name: "Things to do outside", alerts: 0, tasks, badge: true };
/** The states with every alert on. */
export const alertStates = {
  ...states,
  "sensor.outdoor_panel_to_do": { ...states["sensor.outdoor_panel_to_do"], state: String(alerts.length), attributes: { alerts: 5, tasks: alerts, badge: true } },
  "lawn_mower.back_lawn": { ...states["lawn_mower.back_lawn"], state: "error" },
  "sensor.pool_ph": { ...states["sensor.pool_ph"], state: "7.9" },
};

// ── What the recorder, the weather and the to-do list answer ──
const spans = (on, off, list) => [{ s: off, lu: at(0) / 1000 }, ...list.flatMap(([a, b]) => [{ s: on, lu: a / 1000 }, ...(b ? [{ s: off, lu: b / 1000 }] : [])])];
const eggs = [5, 4, 5, 4, 5, 4, 4].flatMap((n, k) => [{ s: "0", lu: at(0, 5, k - 6) / 1000 }, { s: String(n), lu: at(11, 0, k - 6) / 1000 }]);
const history = {
  "lawn_mower.back_lawn": spans("mowing", "docked", [[at(9), at(11, 30)], [at(15, 20)]]),
  "switch.pool_pump": spans("on", "off", [[at(8), at(13)], [at(14)]]),
  "cover.greenhouse_vent": spans("open", "closed", [[at(10, 30)]]),
  "cover.coop_door": spans("open", "closed", [[at(6, 45)]]),
  "valve.lawn_sprinklers": spans("open", "closed", [[at(5, 30), at(5, 48)]]),
  "valve.vegetable_garden_drip": spans("open", "closed", [[at(7), at(7, 30)]]),
  "binary_sensor.well_pump_running": spans("on", "off", [[at(5, 30), at(5, 50)], [at(7), at(7, 32)], [at(12, 10), at(12, 16)], [at(17, 8)]]),
  "counter.eggs_today": eggs,
};
const means = (values) => values.map((mean, k) => ({ start: at(0, 0, k - values.length + 1), mean }));
const statistics = {
  "sensor.hive_lavender_weight": means([36.1, 36.4, 37.2, 38, 38.1, 39.3, 40.2, 40.6, 41.7, 42.2, 42.6]),
  "sensor.hive_orchard_weight": means([31.4, 31.6, 32.1, 32.4, 33.2, 33.6, 34.1, 34.9, 35.2, 35.8, 36.1]),
  "sensor.pool_temperature": means([25.1, 25.4, 25.2, 26, 26.6, 26.9, 27.1, 27.4]),
};
const forecast = [["sunny", 24, 14, 0], ["partlycloudy", 25, 15, 0], ["pouring", 19, 13, 9], ["partlycloudy", 21, 12, 1], ["sunny", 23, 13, 0]].map(([condition, temperature, templow, precipitation], k) => ({ datetime: new Date(at(12, 0, k)).toISOString(), condition, temperature, templow, precipitation }));
const items = [
  { uid: "t1", summary: "Water bed 2", status: "needs_action", due: "2026-07-14" },
  { uid: "t2", summary: "Thin the carrots", status: "needs_action", due: "2026-07-18" },
  { uid: "t3", summary: "Sow radishes", status: "needs_action" },
  { uid: "t4", summary: "Mulch the tomatoes", status: "completed" },
];
/** Home Assistant's answers to the panel's messages. */
export const mockWS = (msg) => {
  const pick = (from, ids) => Object.fromEntries(ids.filter((id) => from[id]).map((id) => [id, from[id]]));
  switch (msg.type) {
    case "outdoor_panel/inventory":
      return inventory;
    case "outdoor_panel/put_aside":
      return { turned: null };
    case "outdoor_panel/update_settings": {
      const { type, id, ...changes } = msg;
      return { settings: { ...inventory.settings, ...changes } };
    }
    case "history/history_during_period":
      return pick(history, msg.entity_ids);
    case "recorder/statistics_during_period":
      return pick(statistics, msg.statistic_ids);
    case "call_service":
      return { response: { "weather.home": { forecast } } };
    case "todo/item/list":
      return { items };
    default:
      throw new Error(`Unexpected message ${msg.type}`);
  }
};
