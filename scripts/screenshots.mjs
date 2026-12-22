// Renders the sidebar panel with mock data (scripts/mock-states.mjs) and saves the README screenshots and the GIFs of the
// drawings that move (needs ffmpeg).
// Usage: npm run screenshots (CHROMIUM_PATH=/path/to/chrome to use an installed browser)
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import { alertStates, mockWS, NOW, states } from "./mock-states.mjs";
import { writeIfChanged } from "./screenshot-write.mjs";

const root = fileURLToPath(new URL("..", import.meta.url));
const frontend = `${root}custom_components/outdoor_panel/frontend/`;
// The panel is an ES module served from a fake origin whose /outdoor_panel/ files come from the repository.
const ORIGIN = "http://ha.test";

const THEMES = {
  light: {
    "--primary-background-color": "#eef1f5",
    "--secondary-background-color": "#ececec",
    "--card-background-color": "#ffffff",
    "--primary-text-color": "#1f2328",
    "--secondary-text-color": "#5b6470",
    "--divider-color": "rgba(0,0,0,.12)",
  },
  dark: {
    "--primary-background-color": "#111111",
    "--secondary-background-color": "#282828",
    "--card-background-color": "#1c1c1c",
    "--primary-text-color": "#e1e1e1",
    "--secondary-text-color": "#a0a6b2",
    "--divider-color": "rgba(225,225,225,.14)",
  },
};

// Every capture, light and dark: each tab the README shows at a desktop width, the alerts, and the first tab on a phone
const TABS = ["panel-overview", "panel-garden", "panel-animals", "panel-pool", "panel-equipment", "panel-settings"];
export const shots = [...TABS.map((file) => ({ file, tab: file.slice(6), width: 1280 })), { file: "panel-alerts", tab: "overview", width: 1280, alerts: true }, { file: "panel-phone", tab: "overview", width: 390 }].flatMap((s) => [
  { ...s, theme: "light" },
  { ...s, file: `${s.file}-dark`, theme: "dark" },
]);

// The drawings that move: the plan on an ordinary day, then the zones one by one, with something going on in them
const now = (id, state) => ({ [id]: { ...states[id], state } });
const working = { ...states, ...now("switch.greenhouse_drip", "on"), ...now("cover.coop_door", "opening") };
export const gifs = [
  { file: "panel-plan", tab: "overview", part: ".planin", size: 900 },
  { file: "panel-greenhouse-watering", tab: "garden", part: '[data-b="greenhouse"] .pic', size: 560 },
  { file: "panel-coop-opening", tab: "animals", part: '[data-b="coop"] .pic', size: 560 },
  { file: "panel-hives-bees", tab: "animals", part: '[data-b="hives"] .pic', size: 560, day: true, ms: 4000 },
  { file: "panel-pump-running", tab: "equipment", part: '[data-b="pump"] .pic', size: 560, ms: 4000 },
].flatMap((s) => [
  { ...s, width: 1280, working: s.tab !== "overview", theme: "light" },
  { ...s, width: 1280, working: s.tab !== "overview", file: `${s.file}-dark`, theme: "dark" },
]).filter((s) => !(s.day && s.theme === "dark")); // no bee out by night
const GIF_MS = 4800; // two pecks of the hens, three rounds of the drops
const GIF_FPS = 10;

const pageHtml = (theme, width) => `<!doctype html><html><head><meta charset="utf-8">
<style>
  :root { --primary-color: #03a9f4; ${Object.entries(THEMES[theme])
    .map(([k, v]) => `${k}:${v};`)
    .join("")} }
  body { margin: 0; background: var(--primary-background-color); color: var(--primary-text-color);
         font-family: Roboto, "Segoe UI", Helvetica, Arial, sans-serif; width: ${width}px; }
</style></head><body><div id="root"></div></body></html>`;

// --disable-partial-raster: a repaint redraws whole tiles. With partial raster, only the changed area of a tile is
// redrawn over its previous content, so anti-aliased edges depended on the frames drawn before (CI timing).
const browser = await chromium.launch({ args: ["--disable-partial-raster"], ...(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}) });

/** Every animation stopped on the same instant (animations: "disabled" only covers the CSS ones). */
const freeze = (page, ms) =>
  page.evaluate((t) => {
    const root = document.querySelector("outdoor-panel").shadowRoot;
    for (const svg of root.querySelectorAll("svg")) {
      svg.pauseAnimations();
      svg.setCurrentTime(t / 1000);
    }
    for (const a of root.getAnimations()) {
      a.pause();
      a.currentTime = t;
    }
  }, ms);

async function open(s) {
  const page = await browser.newPage({ deviceScaleFactor: 2, viewport: { width: s.width, height: 900 } });
  await page.clock.setFixedTime(NOW);
  page.on("pageerror", (err) => console.error(`${s.file}: ${err.message}`));
  await page.route(`${ORIGIN}/**`, (route) => {
    const path = new URL(route.request().url()).pathname;
    if (path.startsWith("/outdoor_panel/") && path.endsWith(".js"))
      return route.fulfill({ contentType: "text/javascript", body: readFileSync(`${frontend}${path.slice(15)}`, "utf8") });
    if (path.startsWith("/outdoor_panel/i18n/")) return route.fulfill({ status: 404, body: "" });
    return route.fulfill({ contentType: "text/html", body: pageHtml(s.theme, s.width) });
  });
  await page.goto(`${ORIGIN}/`);
  await page.addScriptTag({ url: "/outdoor_panel/outdoor-panel.js", type: "module" });
  await page.exposeFunction("mockWS", mockWS);
  await page.evaluate(
    async ({ s, states }) => {
      const hass = {
        states,
        language: "en",
        locale: { language: "en", time_format: "24" },
        user: { is_admin: true },
        themes: { darkMode: s.theme === "dark" },
        callWS: (msg) => window.mockWS(msg),
        callService: async () => {},
      };
      await customElements.whenDefined("outdoor-panel");
      const el = document.createElement("outdoor-panel");
      el.panel = { url_path: "outdoor", config: { version: "test" } };
      el.route = { path: `/${s.tab}` };
      el.hass = hass;
      document.getElementById("root").appendChild(el);
    },
    { s, states: s.alerts ? alertStates : s.working ? working : states },
  );
  await page.waitForTimeout(800);
  await freeze(page, 1000);
  return page;
}

const only = process.argv.slice(2);
const out = process.env.SHOTS_DIR || `${root}screenshots/`;
for (const s of shots.filter((x) => !only.length || only.includes(x.file))) {
  const page = await open(s);
  const box = await page.locator("#root").boundingBox();
  const png = await page.screenshot({ fullPage: true, clip: { x: 0, y: 0, width: s.width, height: Math.ceil(box.height) }, animations: "disabled" });
  // Rewritten only when the pixels change: an identical picture never shows up as a modified file.
  const written = writeIfChanged(`${out}${s.file}.png`, png);
  console.log(`screenshots/${s.file}.png${written ? "" : " (unchanged)"}`);
  await page.close();
}

for (const s of gifs.filter((x) => !only.length || only.includes(x.file))) {
  const page = await open(s);
  const part = page.locator(s.part);
  const dir = mkdtempSync(join(tmpdir(), "gif-"));
  for (let i = 0; i < ((s.ms || GIF_MS) / 1000) * GIF_FPS; i++) {
    await freeze(page, (i * 1000) / GIF_FPS);
    await part.screenshot({ path: join(dir, `${String(i).padStart(3, "0")}.png`) });
  }
  const gif = join(dir, "out.gif");
  const filter = `scale=${s.size}:-1:flags=lanczos,split[a][b];[a]palettegen=stats_mode=full[p];[b][p]paletteuse=dither=none`;
  execFileSync("ffmpeg", ["-loglevel", "error", "-framerate", String(GIF_FPS), "-i", join(dir, "%03d.png"), "-vf", filter, "-loop", "0", gif]);
  const written = writeIfChanged(`${out}${s.file}.gif`, readFileSync(gif));
  console.log(`screenshots/${s.file}.gif${written ? "" : " (unchanged)"}`);
  rmSync(dir, { recursive: true });
  await page.close();
}

await browser.close();
