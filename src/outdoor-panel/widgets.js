// ── The pieces every tab is made of ──
import { opEsc, opFmt, opTe, opVal } from "./core.js";
import { OP_PATHS } from "./icons.js";

export const opIcon = (name, size = 20) => `<svg class="i" width="${size}" height="${size}" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="${OP_PATHS[name]}"/></svg>`;
/** A round tinted icon. */
export const opDot = (name, tone, size = 36) => `<span class="ico t-${tone}" style="width:${size}px;height:${size}px">${opIcon(name, Math.round(size * 0.55))}</span>`;
/** An outlined button; `data` becomes its data-* attributes, the action read by the panel. */
export const opBtn = (label, icon, data, { on = false, wide = true } = {}) =>
  `<button class="btn${on ? " on" : ""}${wide ? "" : " round"}"${on ? ' aria-pressed="true"' : ""}${Object.entries(data).map(([k, v]) => ` data-${k}="${opEsc(typeof v === "object" ? JSON.stringify(v) : v)}"`).join("")}${wide ? "" : ` aria-label="${opEsc(label)}" title="${opEsc(label)}"`}>${icon ? opIcon(icon, 16) : ""}${wide ? opEsc(label) : ""}</button>`;
/** A call of a Home Assistant service, as the data of a button. */
export const opCall = (service, entity, data) => ({ action: "call", service, entity, ...(data ? { data } : {}) });
export const opCard = (title, note, body, cls = "") => `<div class="card ${cls}">${title ? `<h2 class="h"><b>${opEsc(title)}</b>${note ? `<span>${note}</span>` : ""}</h2>` : ""}${body}</div>`;
/** A line of a card: icon, name, state, what ends it. */
export const opRow = (icon, tone, name, sub, end = "") => `<div class="row">${icon ? opDot(icon, tone, 32) : ""}<div class="g"><div class="n">${opEsc(name)}</div>${sub ? `<div class="s t-${tone}">${sub}</div>` : ""}</div>${end}</div>`;
export const opRows = (rows) => `<div class="rows">${rows.filter(Boolean).join("")}</div>`;
/** A figure: its label, its value and its unit. */
export const opFig = (label, value, tone = "") => `<div class="fig"><span>${opEsc(label)}</span><b${tone ? ` class="t-${tone}"` : ""}>${opEsc(value)}</b></div>`;
export const opFigs = (figs) => {
  const list = figs.filter(Boolean);
  return list.length ? `<div class="figs">${list.join("")}</div>` : "";
};
export const opBar = (pct, tone) => `<span class="track"><i class="t-${tone}" style="width:${Math.max(0, Math.min(100, pct || 0)).toFixed(0)}%"></i></span>`;
/** A measure on its scale [low, high, ideal from, ideal to]. */
export const opRange = (hass, label, s, value, [lo, hi, a, b]) => {
  const at = (v) => Math.max(0, Math.min(100, ((v - lo) / (hi - lo)) * 100));
  const ok = value >= a && value <= b;
  return `<div class="fig range"><span>${opEsc(label)}</span><b class="t-${ok ? "good" : "warn"}">${opEsc(opVal(hass, s, 2))}</b>
    <div class="scale"><i style="left:${at(a).toFixed(1)}%;width:${(at(b) - at(a)).toFixed(1)}%"></i><u class="t-${ok ? "good" : "warn"}" style="left:${at(value).toFixed(1)}%"></u></div><span>${opTe("ideal", { a: opFmt(hass, a), b: opFmt(hass, b) })}</span></div>`;
};
export const opStepper = (value, data, less, more) => `<span class="step">${opBtn(less, "minus", { ...data, by: -1 }, { wide: false })}<b>${opEsc(value)}</b>${opBtn(more, "plus", { ...data, by: 1 }, { wide: false })}</span>`;
export const opSwitch = (on, label, data) => `<button class="sw${on ? " on" : ""}" role="switch" aria-checked="${!!on}" aria-label="${opEsc(label)}"${Object.entries(data).map(([k, v]) => ` data-${k}="${opEsc(typeof v === "object" ? JSON.stringify(v) : v)}"`).join("")}><i></i></button>`;
export const opEmpty = (key) => `<p class="empty">${opTe(key)}</p>`;

// A smooth line through its points (Catmull-Rom), never past the points' own range
const opLine = (p) => {
  let d = `M${p[0][0].toFixed(1)} ${p[0][1].toFixed(1)}`;
  for (let n = 0; n < p.length - 1; n++) {
    const [a, b, c, e] = [p[n - 1] || p[n], p[n], p[n + 1], p[n + 2] || p[n + 1]];
    const f = (v) => v.toFixed(1);
    d += ` C${f(b[0] + (c[0] - a[0]) / 6)} ${f(b[1] + (c[1] - a[1]) / 6)} ${f(c[0] - (e[0] - b[0]) / 6)} ${f(c[1] - (e[1] - b[1]) / 6)} ${f(c[0])} ${f(c[1])}`;
  }
  return d;
};
/** Curves over the same days: `series` [[t, value][], colour][], with the words under both ends. */
export const opCurve = (hass, series, left, right) => {
  const all = series.flatMap(([pts]) => pts);
  if (all.length < 2) return "";
  const ys = all.map((p) => p[1]);
  const xs = all.map((p) => p[0]);
  const pad = Math.max(0.5, (Math.max(...ys) - Math.min(...ys)) * 0.15);
  const [lo, hi] = [Math.min(...ys) - pad, Math.max(...ys) + pad];
  const [from, to] = [Math.min(...xs), Math.max(...xs)];
  const X = (t) => 44 + ((t - from) / (to - from || 1)) * 508;
  const Y = (v) => 126 - ((v - lo) / (hi - lo)) * 112;
  return `<svg class="curve" viewBox="0 0 560 150" role="img" aria-label="${opEsc(`${left} – ${right}`)}">${[lo + pad, (lo + hi) / 2, hi - pad].map((v) => `<path class="gl" d="M44 ${Y(v).toFixed(1)}H556"/><text x="38" y="${(Y(v) + 4).toFixed(1)}" text-anchor="end">${opEsc(opFmt(hass, v))}</text>`).join("")}${series
    .filter(([pts]) => pts.length > 1)
    .map(([pts, c]) => `<path d="${opLine(pts.map(([t, v]) => [X(t), Y(v)]))}" fill="none" stroke="${c}" stroke-width="2.5" stroke-linecap="round"/>`)
    .join("")}<text x="44" y="146">${opEsc(left)}</text><text x="556" y="146" text-anchor="end">${opEsc(right)}</text></svg>`;
};
