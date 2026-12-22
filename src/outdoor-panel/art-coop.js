// The chicken coop (ha-chicken-coop-card).
// The card's own drawing, inlined: this repository stays independent of the cards.
const CC_LOOP = 2.4;
const CC_BASKET = 6;
const ccHen = (x, y, { flip = false, brown = false, peck = false }) => {
  const [col, wing, tail] = brown ? ["#b4733e", "#9a5f30", "#5a3a1e"] : ["#fbfaf6", "#ebe6da", "#e3ddcf"];
  const bob = peck ? `<animateTransform attributeName="transform" type="rotate" values="0 3 -9;0 3 -9;34 3 -9;0 3 -9;0 3 -9;34 3 -9;0 3 -9" keyTimes="0;.2;.3;.4;.6;.7;.8" dur="${CC_LOOP}s" repeatCount="indefinite"/>` : "";
  return `<g transform="translate(${x} ${y}) scale(${flip ? -1 : 1} 1)">
    <ellipse cx="0" cy="8.6" rx="9" ry="1.6" fill="#1d2a1a" opacity=".2"/>
    <path d="M-9 -4 Q-13 -12 -8 -14 Q-6 -9 -4 -8 Z" fill="${tail}"/>
    <path d="M-9 -5 Q-10 2 -2 3 Q6 4 8 -2 Q9 -8 6 -11 Q3 -9 0 -9 Q-6 -10 -9 -5 Z" fill="${col}"/>
    <path d="M-6 -4 Q-1 -7 3 -3 Q0 1 -5 0 Z" fill="${wing}"/>
    <g class="head">${bob}<circle cx="6" cy="-12" r="3.6" fill="${col}"/><path d="M4.5 -15.5 q1 -2.5 2 -.6 q1 -2 2 .2 q.6 1.6 -1 1.8 Z" fill="#d6463e"/>
      <path d="M9.4 -12.4 l3 1 -3 .9 Z" fill="#e9a23a"/><path d="M8.6 -10.4 q.6 2 -.6 2.2 q-.8 -1 .6 -2.2 Z" fill="#d6463e"/><circle cx="7" cy="-12.6" r=".7" fill="#2b2b2b"/></g>
    <path d="M-1 3 v4 l-1.5 1 M2 3 v4 l1.5 1" stroke="#e9a23a" stroke-width="1.1" fill="none" stroke-linecap="round"/></g>`;
};

export const ccScene = ({ night, open, moving, eggs, animate, uid }) => {
  const o = open == null ? 0 : Math.min(1, Math.max(0, open));
  // The door's panel: 14 px, down over the opening (y 54) when closed, up in its rails (y 40) when open.
  const doorY = (v) => (54 - 14 * v).toFixed(1);
  const slide =
    animate && moving
      ? `<animate attributeName="y" values="${moving === "opening" ? `${doorY(0)};${doorY(1)}` : `${doorY(1)};${doorY(0)}`}" dur="${CC_LOOP}s" repeatCount="indefinite"/>`
      : "";
  const tree = `<g transform="translate(214 80) scale(.85)"><path d="M-2 0 L-1.5 -20 Q0 -24 1.5 -20 L2 0 Z" fill="#7a5a3c"/><path d="M0 -14 l-6 -6 M0 -17 l5 -5" stroke="#7a5a3c" stroke-width="1.4"/>
    <circle cx="-7" cy="-24" r="8" fill="#6aa258"/><circle cx="6" cy="-26" r="8.5" fill="#79b265"/><circle cx="0" cy="-33" r="9" fill="#86bd70"/><circle cx="-3" cy="-36" r="4" fill="#9bcb84" opacity=".8"/></g>`;
  const mesh = `<pattern id="cc${uid}m" width="4" height="4" patternUnits="userSpaceOnUse"><path d="M0 2 L2 0 L4 2 L2 4 Z" fill="none" stroke="#9aa3ad" stroke-width=".35"/></pattern>`;
  const planks = [42, 46, 50, 54, 58, 62, 66].map((y) => `<line x1="56" y1="${y}" x2="132" y2="${y}" stroke="#93402f" stroke-width=".6"/>`).join("");
  const straw = Array.from({ length: 57 }, (_, i) => 30 + i * 3).map((x) => `<path d="M${x} 80 l${(x % 5) - 2} -2" stroke="#d9b860" stroke-width=".8"/>`).join("");
  const n = Math.max(0, Math.min(CC_BASKET, Math.round(eggs || 0)));
  const spots = [[200, 76], [205, 75.6], [210, 76], [202.5, 73], [207.5, 73], [205, 70.4]];
  const basketEggs = spots
    .slice(0, n)
    .map(([x, y], i) => `<ellipse cx="${x}" cy="${y}" rx="2.4" ry="3" fill="${i % 2 ? "#fbfaf6" : "#f3e3c2"}" stroke="#d8c8a6" stroke-width=".3"/>`)
    .join("");
  const hens = night ? "" : ccHen(24, 72, { peck: animate }) + ccHen(146, 72, { flip: true, brown: true, peck: animate });
  const base = `
    <defs>${mesh}<linearGradient id="cc${uid}w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c9634f"/><stop offset="1" stop-color="#a84b3a"/></linearGradient>
      <linearGradient id="cc${uid}r" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5d4a42"/><stop offset="1" stop-color="#463630"/></linearGradient></defs>
    ${tree}
    <rect x="132" y="44" width="56" height="36" fill="#f5f2ea" opacity=".25"/><rect x="132" y="44" width="56" height="36" fill="url(#cc${uid}m)"/>
    <path d="M132 44 H188 V80 M132 44 V80" stroke="#8a6a46" stroke-width="2" fill="none"/><path d="M160 44 V80" stroke="#8a6a46" stroke-width="1.4"/>
    <rect x="56" y="38" width="76" height="30" fill="url(#cc${uid}w)"/>${planks}
    <path d="M56 38 H132 M56 68 H132 M56 38 V68 M132 38 V68 M94 38 V68" stroke="#f1e7d6" stroke-width="1.6"/>
    <path d="M50 39 L94 16 L138 39 Z" fill="url(#cc${uid}r)"/>
    <path d="M60 34 H128 M68 29.5 H120 M76 25 H112 M84 20.6 H104" stroke="#3a2c27" stroke-width=".6"/><rect x="48" y="38.4" width="92" height="2" fill="#f1e7d6"/>
    <rect x="60" y="68" width="3.5" height="12" fill="#7a5a3c"/><rect x="124" y="68" width="3.5" height="12" fill="#7a5a3c"/>
    <rect x="42" y="46" width="14" height="14" fill="#b4573f"/><path d="M40 46 L56 42 V46 Z" fill="#463630"/>
    <rect x="99" y="54" width="14" height="14" rx="1" fill="#2e2320"/>
    <path d="M98.4 40 V68 M113.6 40 V68" stroke="#7b8794" stroke-width="1.2"/>
    <rect class="door" x="99" y="${doorY(o)}" width="14" height="14" fill="#d9d2c3" stroke="#a89f8f" stroke-width=".5">${slide}</rect>
    <rect x="115.5" y="41" width="6" height="5" rx="1" fill="#4a4f58"/><circle cx="118.5" cy="43.5" r=".9" fill="#5fd068"/>
    <path d="M99 68 L84 80 H90 L105 68 Z" fill="#b48a5a"/>${[0, 1, 2, 3, 4].map((i) => `<path d="M${100 - i * 3} ${(68.8 + i * 2.4).toFixed(1)} h5" stroke="#8a6a46" stroke-width=".7"/>`).join("")}
    <rect x="70" y="46" width="14" height="11" fill="#f3e3c2" stroke="#f1e7d6" stroke-width="1.4"/><path d="M77 46 V57 M70 51.5 H84" stroke="#f1e7d6" stroke-width="1"/>
    <rect x="166" y="70" width="8" height="10" rx="1" fill="#c8ced6"/><ellipse cx="170" cy="79.5" rx="6" ry="1.4" fill="#a9b2bd"/>
    <path d="M178 80 Q178 73 182 73 Q186 73 186 80 Z" fill="#e5e9ee"/><rect x="176" y="79" width="12" height="1.6" rx=".8" fill="#4f9bd6"/>
    ${straw}${hens}
    <path d="M196 76 H214 L212 80 H198 Z" fill="#b48a5a"/>${basketEggs}<path d="M195.5 76 H214.5" stroke="#8a6a46" stroke-width="1.2"/>
    <path d="M196 76 Q205 68 214 76" stroke="#8a6a46" stroke-width="1" fill="none"/>`;
  const dim = night ? `<rect width="230" height="80" fill="#0b1426" opacity=".42"/>` : "";
  const lit = night ? `<rect x="70" y="46" width="14" height="11" fill="#ffd27a" opacity=".7"/><circle cx="118.5" cy="43.5" r=".9" fill="#5fd068"/>` : "";
  return base + dim + lit;
};

// The status pill's place, decided by measurement after each render and each new width (the same rule on every
// card): on the title row, right after the title, only when the whole title and the pill's whole label fit there;
// otherwise on its own line under the subtitle (clamped to one line). When the label is still cut there, or the text
// block leaves the banner or runs over its ground strip, the pill keeps its dot alone, on the title row (its label
// stays in title and aria-label). A card of 200 px or less shows the dot alone anyway (CSS), beside the title.
// A text's whole width (px, fractional), cut or not: its text measured by a range, which neither the ellipsis nor the
// box clips — scrollWidth and clientWidth are whole pixels, so a text cut by less than one went unseen.
