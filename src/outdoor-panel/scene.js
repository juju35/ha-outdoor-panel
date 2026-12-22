// ── Illustrations ──
// The plan of the garden (first tab), the top bar's picture and the picture of each zone. The devices are the cards'
// own drawings (art-*.js), and follow their state: the coop's door, the greenhouse's vent, the dry bed, the pump…
import { bhScene } from "./art-hives.js";
import { vgScene } from "./art-beds.js";
import { cpScene } from "./art-compost.js";
import { ccScene } from "./art-coop.js";
import { ghScene } from "./art-greenhouse.js";
import { opHouse, opHouseDefs, opTree } from "./art-house.js";
import { MOWER_COLORS, mowerShape } from "./art-mower.js";
import { wpScene } from "./art-pump.js";

const opLg = (id, a, b) => `<linearGradient id="${id}" x2="0" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
// A drawing of the cards placed on the plan: `base` is its ground line
const opAt = (g, x, y, s, base = 80) => `<g transform="translate(${x} ${y - base * s}) scale(${s})">${g}</g>`;
// The clouds each card draws for its own banner are left out: the plan has its sky
const opNoSky = (s) => s.replace(/<g fill="#fff" opacity="\.85"><ellipse[\s\S]*?<\/g>/g, "").replace(/<ellipse[^>]*fill="#fff"[^>]*opacity="\.[89]\d?"[^>]*\/>/g, "");
const opCloud = (x, y, s, o = 0.9) =>
  `<g transform="translate(${x} ${y}) scale(${s})" fill="#fff" opacity="${o}"><ellipse rx="26" ry="8"/><ellipse cx="-9" cy="-6" rx="12" ry="9"/><ellipse cx="8" cy="-9" rx="14" ry="11"/></g>`;
const opTuft = (x, y) => `<path d="M${x} ${y}l-3 -7M${x} ${y}v-9M${x} ${y}l3.5 -7" stroke="#4f9a35" stroke-width="1.6" stroke-linecap="round"/>`;
const opFlower = (x, y, c) => `<g transform="translate(${x} ${y})"><path d="M0 0v-8" stroke="#4f9a35" stroke-width="1.5"/><circle cy="-10" r="3.2" fill="${c}"/><circle cy="-10" r="1.3" fill="#f2c230"/></g>`;

// The pool in perspective: coping, water, ladder and ring; its cover drawn over the water when closed.
const opPool = (u, x, y, s, covered) => `<g transform="translate(${x} ${y}) scale(${s})"><defs>${opLg(`${u}w`, "#7fd3ee", "#1f8fc4")}<clipPath id="${u}c"><path d="M58 12H258L300 92H16Z"/></clipPath></defs>
<path d="M44 2H272L322 104H-6Z" fill="#e9e1d2"/><path d="M-6 104H322V110H-6Z" fill="#c9bda7"/>${[0.2, 0.4, 0.6, 0.8].map((f) => `<path d="M${(44 - 50 * f).toFixed(1)} ${(2 + 102 * f).toFixed(1)}H${(58 - 42 * f).toFixed(1)}M${(258 + 42 * f).toFixed(1)} ${(2 + 102 * f).toFixed(1)}H${(272 + 50 * f).toFixed(1)}" stroke="#cfc3ae"/>`).join("")}
<path d="M58 12H258L300 92H16Z" fill="url(#${u}w)"/>${
  covered
    ? `<path d="M58 12H258L300 92H16Z" fill="#e4ebf1"/><g stroke="#b7c3ce" stroke-width="1.4">${[24, 36, 48, 60, 72, 82].map((v) => `<path d="M${(58 - ((v - 12) / 80) * 42).toFixed(1)} ${v}H${(258 + ((v - 12) / 80) * 42).toFixed(1)}"/>`).join("")}</g>`
    : `<path d="M58 12H258L261.5 18.5H54.5Z" fill="#fff" opacity=".45"/><g clip-path="url(#${u}c)" fill="none" stroke="#fff" stroke-width="2" opacity=".5"><path d="M20 38q16 -7 32 0t32 0t32 0t32 0t32 0t32 0t32 0t32 0"/><path d="M0 58q20 -8 40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0" stroke-width="2.5"/><path d="M10 80q22 -9 44 0t44 0t44 0t44 0t44 0t44 0t44 0" stroke-width="3"/></g>
<ellipse cx="196" cy="56" rx="25" ry="10" fill="#e8463e"/><ellipse cx="196" cy="54.5" rx="25" ry="10" fill="#ff6a5e"/><ellipse cx="196" cy="55" rx="11" ry="4" fill="#3ba3d0"/><path d="M174 50l8 3M218 50l-8 3M190 64l2 -5M203 64l-2 -5" stroke="#fff" stroke-width="4"/>`
}<path d="M58 12H258L300 92H16Z" fill="none" stroke="#fff" stroke-width="2.5" opacity=".85"/>
<path d="M36 96V74q0 -8 7 -8t7 8V88M56 96V74q0 -8 7 -8t7 8V88" stroke="#c7ced8" stroke-width="3" fill="none"/><path d="M50 78H56M50 85H56" stroke="#aab3bf" stroke-width="2.5"/></g>`;
const opLounge = (x, y, s) =>
  `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="30" cy="2" rx="44" ry="5" fill="#1d3a1a" opacity=".18"/><path d="M34 0V-74" stroke="#8a6a46" stroke-width="3"/><path d="M-10 -58Q34 -104 78 -58Z" fill="#fff"/><path d="M-10 -58Q2 -86 34 -81Q16 -76 12 -58ZM78 -58Q66 -86 34 -81Q52 -76 56 -58Z" fill="#e8743b"/><path d="M-10 -58q5.5 5 11 0t11 0t11 0t11 0t11 0t11 0t11 0t11 0" fill="none" stroke="#c95a26" stroke-width="1.5"/><path d="M-8 -12H38L56 -30" stroke="#f7f4ec" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path d="M-4 -9V0M34 -9V0" stroke="#8a6a46" stroke-width="3"/></g>`;
const opHeatPump = (x, y, s, on) =>
  `<g transform="translate(${x} ${y}) scale(${s})"><rect y="-30" width="44" height="30" rx="3" fill="#eef1f5" stroke="#aab3bf" stroke-width="1.2"/><circle cx="17" cy="-15" r="11.5" fill="#4b5563"/><path d="M17 -15l0 -9a4 4 0 0 1 4 4zM17 -15l9 0a4 4 0 0 1 -4 4zM17 -15l0 9a4 4 0 0 1 -4 -4zM17 -15l-9 0a4 4 0 0 1 4 -4z" fill="#c8d0da"${on ? ' class="op-spin-fan"' : ""}/><path d="M33 -25H40M33 -21H40M33 -17H40" stroke="#aab3bf" stroke-width="1.5"/><circle cx="36" cy="-7" r="2" fill="${on ? "#43c463" : "#9aa3b0"}"/></g>`;

/** The system asks for reduced motion: the CSS animations stop by themselves, the SVG ones must not be drawn. */
export const opCalm = () => globalThis.matchMedia?.("(prefers-reduced-motion: reduce)") || null;

/** The device of a zone, drawn from its look (see opLook in model.js). `u` makes its gradients' ids its own. */
const opDevice = (kind, look, u) => {
  const move = !opCalm()?.matches;
  switch (kind) {
    case "greenhouse":
      return opNoSky(ghScene({ night: false, vent: look.vent, dry: look.dry, watering: look.watering, animate: move && look.watering }));
    case "coop":
      return opNoSky(ccScene({ night: false, open: look.open, moving: look.moving, eggs: look.eggs, animate: move, uid: u }));
    case "hives":
      return opNoSky(bhScene({ night: false, hives: look.hives, bees: !look.night, animate: move && !look.night, uid: u }));
    case "compost":
      return opNoSky(cpScene({ night: false, phase: look.phase, core: look.core, maturity: look.maturity, animate: move, uid: u }));
    case "garden":
      return opNoSky(vgScene({ night: false, beds: look.beds, water: look.water, animate: move, uid: u }));
    case "pump":
      // The pump alone: its card's wall, ground and hills are left out
      return wpScene({ kind: "well", on: look.on, moving: move && look.on, pressure: look.pressure, night: false })
        .replace(/<rect width="200" height="80"[^>]*>/, "")
        .replace(/<circle cx="30" cy="16"[^>]*>/, "")
        .replace(/<path d="M0 80V62q40-12[^>]*>/, "");
    default:
      return "";
  }
};
const opMower = (look, x, y, s) =>
  mowerShape(`translate(${x} ${y}) scale(${s})`, MOWER_COLORS[look.brand] || MOWER_COLORS.generic, {
    moving: look.moving,
    light: look.error ? "#e53935" : "#43c463",
  });

// Width of each zone on the plan, its picture's scale, where its picture starts, and its row (0: back, 1: front)
const OP_PLACE = {
  greenhouse: { w: 290, s: 1.4, row: 0 },
  coop: { w: 290, s: 1.3, row: 0 },
  hives: { w: 215, s: 1.02, row: 0 },
  pump: { w: 250, s: 1.25, row: 0 },
  pool: { w: 440, s: 1.08, row: 1 },
  mower: { w: 120, s: 0.98, row: 1 },
  garden: { w: 285, s: 1.42, row: 1 },
  compost: { w: 215, s: 0.98, row: 1 },
};
const OP_ORDER = ["greenhouse", "coop", "pump", "hives", "pool", "mower", "garden", "compost"];
/**
 * Where each zone found goes on the plan: the back row beside the house, the front row across the lawn, spread evenly.
 * The pump comes only when the back row has room for it.
 */
export const opPlaces = (kinds) => {
  const out = {};
  for (const row of [0, 1]) {
    const [from, to] = row ? [6, 1146] : [296, 1146];
    let list = OP_ORDER.filter((k) => kinds.includes(k) && OP_PLACE[k].row === row);
    const width = (l) => l.reduce((a, k) => a + OP_PLACE[k].w, 0);
    if (width(list) > to - from) list = list.filter((k) => k !== "pump");
    const gap = Math.max(0, (to - from - width(list)) / (list.length + (row ? 0 : 1) || 1));
    let x = from + (row ? gap / 2 : gap);
    for (const k of list) {
      out[k] = { x, y: row ? 398 : 230, cx: x + OP_PLACE[k].w / 2, top: row ? 286 : 118 };
      x += OP_PLACE[k].w + gap;
    }
  }
  return out;
};

/** The plan of the garden, 1152 × 430: the house, the trees, and each zone found in its place. */
export const opPlanSvg = (looks, night, label) => {
  const u = "opp";
  const places = opPlaces(Object.keys(looks));
  const draw = Object.entries(places).map(([k, p]) => {
    const { s } = OP_PLACE[k];
    const look = looks[k];
    if (k === "pool") return `${opLounge(p.x + 14, 312, 0.82)}${opPool(`${u}l`, p.x + 94, 282, s, look.covered)}${look.heatPump === null ? "" : opHeatPump(p.x + 36, 398, 1, look.heatPump)}`;
    if (k === "mower") return opMower(look, p.x + 8, 392, s);
    return opAt(opDevice(k, look, `${u}${k}`), p.x, p.y, s);
  });
  const stars = [[380, 30], [470, 62], [560, 24], [690, 50], [800, 22], [900, 66], [985, 34], [330, 70], [1110, 80]];
  return `<svg class="plan" viewBox="0 0 1152 430" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${label}"><defs>${opLg(`${u}s`, "#a9d5f3", "#eaf6fd")}${opLg(`${u}g`, "#9fce78", "#6fb04b")}${opLg(`${u}p`, "#e6dcc8", "#d3c5a9")}${opLg(`${u}n`, "#0b1730", "#24385c")}${opHouseDefs(`${u}h`)}</defs>
<rect width="1152" height="430" fill="url(#${u}${night ? "n" : "s"})"/>${
    night
      ? `<circle cx="1052" cy="46" r="20" fill="#f3efd9"/><circle cx="1061" cy="40" r="17" fill="#13223f"/><g fill="#fff">${stars.map(([x, y], n) => `<circle cx="${x}" cy="${y}" r="${n % 2 ? 1.3 : 1.8}"/>`).join("")}</g>`
      : `<circle cx="1052" cy="46" r="24" fill="#ffd75e"/>${opCloud(420, 44, 1.2)}${opCloud(760, 30, 0.9)}${opCloud(610, 70, 0.6, 0.7)}`
  }<g${night ? ' style="filter:brightness(.5) saturate(.8)"' : ""}><path d="M0 150Q140 100 330 132T680 118T1152 128V240H0Z" fill="#c3dfb0"/><path d="M0 168Q220 138 470 158T900 148T1152 160V240H0Z" fill="#abd292"/>
<path d="M0 186Q300 170 620 180T1152 178V430H0Z" fill="url(#${u}g)"/>${[0, 1, 2, 3, 4].map((n) => `<path d="M${330 + n * 60} 430L${470 + n * 22} 236H${481 + n * 22}L${360 + n * 60} 430Z" fill="#fff" opacity=".1"/>`).join("")}
${opTree(`${u}h`, 318, 196, 0.17)}${opTree(`${u}h`, 574, 190, 0.14)}${opTree(`${u}h`, 1134, 200, 0.2)}${opTree(`${u}h`, 884, 188, 0.13)}
${opHouse(`${u}h`, 26, 224, 0.255)}<path d="M20 224H282L300 240H4Z" fill="#dcd3c3"/><path d="M4 240H300V245H4Z" fill="#bfb39d"/><path d="M130 245Q150 262 218 268H258Q196 256 172 245Z" fill="url(#${u}p)"/>
${draw.join("")}${[[20, 270], [470, 262], [612, 256], [890, 270], [1120, 262], [470, 416], [610, 414], [330, 420], [980, 420], [30, 420]].map(([x, y]) => opTuft(x, y)).join("")}${[[300, 258], [452, 300], [905, 296], [1130, 316], [618, 300]].map(([x, y], n) => opFlower(x, y, n % 2 ? "#fff" : "#f7b7cf")).join("")}</g></svg>`;
};

/** The top bar's picture, right-aligned: the house, then the zones found, over the hills and the ground strip. */
export const opBannerSvg = (looks, night) => {
  const u = "opb";
  const scale = { mower: [0.62, 72], greenhouse: [0.86, 176], coop: [0.86, 184], hives: [0.8, 172], garden: [0.86, 176], compost: [0.86, 184], pump: [0.86, 176] };
  // Three devices beside the mower: the banner is 760 wide
  const list = ["mower", ...["greenhouse", "coop", "hives", "garden", "compost", "pump"].filter((k) => looks[k]).slice(0, 3)].filter((k) => looks[k]);
  const width = 190 + list.reduce((a, k) => a + scale[k][1], 0);
  let x = 774 - width;
  const house = `${opHouse(`${u}h`, x, 82, 0.088)}${opTree(`${u}h`, x + 92, 82, 0.075)}`;
  x += 126;
  const drawn = list.map((k) => {
    const [s, w] = scale[k];
    const g = k === "mower" ? opMower(looks[k], x, 82, s) : opAt(opDevice(k, looks[k], `${u}${k}`), x, 82, s);
    x += w;
    return g;
  });
  return `<svg class="op-scene" viewBox="0 0 760 90" preserveAspectRatio="xMaxYMax meet" aria-hidden="true"><defs>${opHouseDefs(`${u}h`)}</defs>${
    night ? '<circle cx="716" cy="20" r="9" fill="#f3efd9"/><circle cx="721" cy="17" r="8" fill="var(--op-sky)"/>' : `${opCloud(120, 24, 0.7)}${opCloud(570, 18, 0.5)}`
  }<g${night ? ' style="filter:brightness(.62) saturate(.85)"' : ""}>${house}${drawn.join("")}</g></svg>`;
};

/** The picture at the head of a zone's card, `w` × `h`. */
export const opZoneSvg = (kind, look, night, w = 560, h = 150) => {
  const u = `opz${kind}`;
  const ground = h - 12;
  const s = { greenhouse: 1.45, coop: 1.45, hives: 1.4, compost: 1.4, garden: 1.4, pump: 1.4 }[kind];
  let inner = "";
  if (kind === "pool") inner = `<path d="M0 ${h * 0.36}H${w}V${h}H0Z" fill="#86c062"/>${opLounge(w * 0.06, h * 0.72, 0.85)}${opPool(u, w * 0.27, h * 0.24, 0.95, look.covered)}${look.heatPump === null ? "" : opHeatPump(w * 0.87, h * 0.86, 1.1, look.heatPump)}`;
  else if (kind === "mower") inner = `${opTree(`${u}h`, 60, ground, 0.17)}${opTree(`${u}h`, w - 40, ground, 0.14)}${opMower(look, w / 2 - 74, ground + 1, 1.45)}`;
  else inner = opAt(opDevice(kind, look, u), w / 2 - 110 * s, ground, s);
  return `<svg class="zone-pic" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs>${opLg(`${u}s`, "#b9dcf4", "#eff8fd")}${opLg(`${u}n`, "#14213d", "#33486b")}${opHouseDefs(`${u}h`)}</defs><rect width="${w}" height="${h}" fill="url(#${u}${night ? "n" : "s"})"/>${night ? `<circle cx="${w - 60}" cy="28" r="9" fill="#f3efd9"/>` : opCloud(w * 0.78, 30, 0.8)}<g${night ? ' style="filter:brightness(.55) saturate(.85)"' : ""}><path d="M0 ${h - 46}Q${w * 0.25} ${h - 84} ${w * 0.5} ${h - 54}T${w} ${h - 64}V${h}H0Z" fill="#c0dcab"/><path d="M0 ${h - 24}Q${w * 0.3} ${h - 40} ${w * 0.6} ${h - 26}T${w} ${h - 30}V${h}H0Z" fill="#8cc468"/>${kind === "pool" ? "" : `<rect y="${ground}" width="${w}" height="12" fill="#5fa53f"/>`}${inner}</g></svg>`;
};
