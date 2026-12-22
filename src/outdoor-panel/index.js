// Entry point: the modules in their order. scripts/build-frontend.mjs (scripts/bundle.mjs) concatenates them in this
// order into the single module the integration serves.
import "./core.js";
import "./icons.js";
import "./art-greenhouse.js";
import "./art-coop.js";
import "./art-hives.js";
import "./art-compost.js";
import "./art-beds.js";
import "./art-pump.js";
import "./art-mower.js";
import "./art-house.js";
import "./art-plants.js";
import "./scene.js";
import "./model.js";
import "./fold.js";
import "./widgets.js";
import "./tabs.js";
import "./styles.js";
import "./panel.js";
// The assembled module's own exports (the other `export`s only join the modules)
export { OUTDOOR_PANEL_VERSION, OP_EN, opEsc, opMinutes, opNum, opOn } from "./core.js";
export { opPlaces } from "./scene.js";
export { opCompostPhase, opDays, opEggsWeek, opPlantKey, opSpans, OP_CROPS } from "./model.js";
export { OutdoorPanel } from "./panel.js";
