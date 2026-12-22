import assert from "node:assert/strict";
import { test } from "node:test";
import { op } from "./load.mjs";

test("the plan: every zone in its row, apart from one another and inside the picture", () => {
  const width = { greenhouse: 290, coop: 290, hives: 215, pump: 250, pool: 440, mower: 120, garden: 285, compost: 215 };
  const all = Object.keys(width);
  for (let mask = 0; mask < 1 << all.length; mask++) {
    const places = op.opPlaces(all.filter((_, n) => mask & (1 << n)));
    for (const row of [230, 398]) {
      const list = Object.entries(places).filter(([, p]) => p.y === row).sort((a, b) => a[1].x - b[1].x);
      list.forEach(([k, p], n) => {
        assert.ok(p.x >= (row === 230 ? 290 : 0) && p.x + width[k] <= 1152, `${mask} ${k}`);
        if (n) assert.ok(p.x >= list[n - 1][1].x + width[list[n - 1][0]] - 1, `${mask} ${k}`);
      });
    }
  }
  // The pump gives its place up when the back row is full
  assert.equal(op.opPlaces(all).pump, undefined);
  assert.ok(op.opPlaces(["pump", "coop"]).pump);
});

test("stretches on, from the recorder's rows", () => {
  const h = 36e5;
  const rows = [{ s: "on", lu: -3600 }, { s: "off", lu: 3600 }, { s: "unavailable", lu: 5400 }, { s: "on", lu: 7200 }];
  assert.deepEqual(op.opSpans(rows, "switch", "", 0, 3 * h), [[0, h], [2 * h, 3 * h]]);
  assert.deepEqual(op.opSpans([{ s: "3", lu: 0 }, { s: "850", lu: 3600 }], "sensor", "W", 0, 2 * h), [[h, 2 * h]]);
  assert.deepEqual(op.opSpans(undefined, "switch", "", 0, h), []);
});

test("the eggs of a day are its highest count", () => {
  const now = new Date(2026, 6, 14, 17).getTime();
  const at = (day, h) => new Date(2026, 6, day, h).getTime() / 1000;
  const week = op.opEggsWeek([{ s: "3", lu: at(13, 9) }, { s: "5", lu: at(13, 12) }, { s: "0", lu: at(14, 0) }, { s: "unknown", lu: at(14, 8) }, { s: "2", lu: at(14, 9) }], now);
  assert.deepEqual(week.map((d) => d.n), [0, 0, 0, 0, 0, 5, 2]);
});

test("the compost's phase", () => {
  assert.equal(op.opCompostPhase(null, 10), null);
  assert.equal(op.opCompostPhase(58, 34), "hot");
  assert.equal(op.opCompostPhase(30, 5), "warmup");
  assert.equal(op.opCompostPhase(35, 40), "cooling");
  assert.equal(op.opCompostPhase(35, 90), "curing");
});

test("days are counted from midnight to midnight, a plant is drawn from its name", () => {
  assert.equal(op.opDays(new Date(2026, 6, 13, 23, 50).getTime(), new Date(2026, 6, 14, 0, 10).getTime()), 1);
  assert.equal(op.opPlantKey("Olive tree of the terrace"), "olivier");
  assert.equal(op.opPlantKey("Thing 3"), "generique");
});

test("every crop has its twelve months and its name", () => {
  for (const [key, [months]] of Object.entries(op.OP_CROPS)) {
    assert.match(months, /^[sgh.]{12}$/, key);
    assert.ok(op.OP_EN[`crop_${key}`], key);
  }
});
