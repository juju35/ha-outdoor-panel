// The beehives (ha-beehive-card).
// The card's own drawing, inlined: this repository stays independent of the cards.
const BH_LOOP = 4;
const BH_SUPERS = 2;
const BH_MAX_SUPERS = 4;
const bhLg = (id, a, b, horizontal) =>
  `<linearGradient id="${id}" x1="0" y1="0" x2="${horizontal ? 1 : 0}" y2="${horizontal ? 0 : 1}"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
const bhBee = (x, y, r) =>
  `<g transform="translate(${x} ${y}) rotate(${r})"><ellipse cx="-1.5" cy="-2.6" rx="2.4" ry="1.5" fill="#fff" opacity=".85" transform="rotate(-25 -1.5 -2.6)"/><ellipse cx="1" cy="-2.8" rx="2.2" ry="1.4" fill="#fff" opacity=".7" transform="rotate(20 1 -2.8)"/><ellipse rx="3.4" ry="2.3" fill="#f2b632"/><path d="M-1 -2.2v4.4M1.2 -2.2v4.4" stroke="#2b2b2b" stroke-width="1"/><circle cx="-3.4" cy="-.2" r="1.3" fill="#2b2b2b"/></g>`;
const bhLavender = (x) =>
  `<ellipse cx="${x}" cy="78" rx="9" ry="4" fill="#7c9a6a"/>${Array.from(
    { length: 7 },
    (_, k) => `<path d="M${(x - 7 + k * 2.4).toFixed(1)} 78V${68 + (k % 3) * 2}" stroke="#7c9a6a" stroke-width=".8"/><ellipse cx="${(x - 7 + k * 2.4).toFixed(1)}" cy="${67 + (k % 3) * 2}" rx="1.1" ry="2.6" fill="#9b7fd0"/>`,
  ).join("")}`;
const bhTuft = (x) => `<path d="M${x} 80l-2-5M${x} 80v-6M${x} 80l2.5-5" stroke="#5f9a3a" stroke-width="1.2" stroke-linecap="round"/>`;

export const bhScene = ({ night, hives, animate, uid, bees }) => {
  const n = Math.max(1, Math.min(3, hives.length));
  const xs = { 1: [94], 2: [62, 132], 3: [28, 94, 160] }[n];
  const g = (s) => `bh${uid}${s}`;
  let out = `<defs>${bhLg(g("box"), "#f0c75a", "#d9a93a", true)}${bhLg(g("lid"), "#c6ccd4", "#9aa3ad")}</defs>`;
  if (night) out += `<circle cx="20" cy="14" r="6.5" fill="#eef1f6"/><circle cx="23" cy="12" r="5.8" fill="#13203a"/><circle cx="48" cy="8" r=".9" fill="#c9d3e6"/><circle cx="6" cy="30" r=".7" fill="#c9d3e6"/>`;
  out += (n < 3 ? bhLavender(30) : "") + bhLavender(214) + bhTuft(48) + bhTuft(124) + bhTuft(188);
  for (let i = 0; i < n; i++) {
    const h = hives[i] || {};
    const x = xs[i];
    const supers = Math.max(0, Math.min(BH_MAX_SUPERS, Number.isFinite(Number(h.supers)) && h.supers !== "" && h.supers != null ? Math.round(Number(h.supers)) : BH_SUPERS));
    out += `<ellipse cx="${x + 22}" cy="80.6" rx="26" ry="1.8" fill="#1d2a1a" opacity=".25"/>`;
    out += `<rect x="${x - 2}" y="74" width="8" height="6" fill="#9aa1a9"/><rect x="${x + 38}" y="74" width="8" height="6" fill="#9aa1a9"/><rect x="${x - 4}" y="71" width="52" height="3.5" fill="#7a5a3c"/>`;
    if (h.weighed) out += `<rect x="${x - 2}" y="76" width="48" height="2.2" rx=".6" fill="#5d6472"/><rect x="${x + 38}" y="73.4" width="6" height="2.6" rx=".6" fill="#2f343c"/><rect x="${x + 39}" y="74.2" width="3" height="1" fill="#5fd068"/>`;
    let y = 71;
    out += `<path d="M${x + 2} ${y}H${x + 42}L${x + 46} ${y + 3}H${x - 2}Z" fill="#c99a2e"/>`;
    for (const bh of [16, ...Array(supers).fill(11)]) {
      y -= bh;
      out += `<rect x="${x}" y="${y}" width="44" height="${bh}" fill="url(#${g("box")})" stroke="#c4922c" stroke-width=".6"/><rect x="${x + 17}" y="${(y + bh / 2 - 1.4).toFixed(1)}" width="10" height="2.8" rx="1.4" fill="#b07f22"/>`;
    }
    out += `<rect x="${x + 14}" y="68" width="16" height="2.4" fill="#3a2a1c"/>`;
    out += `<rect x="${x - 3}" y="${y - 5}" width="50" height="5.5" rx="1" fill="url(#${g("lid")})"/><rect x="${x - 3}" y="${y - 5}" width="50" height="1.4" fill="#e3e7ec"/>`;
    if (h.alert) out += `<g class="mark"><circle cx="${x + 40}" cy="${y - 9}" r="5" fill="#e8590c" stroke="#fff" stroke-width="1.2"/><path d="M${x + 40} ${y - 11.6}v3.2" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/><circle cx="${x + 40}" cy="${y - 6.2}" r=".9" fill="#fff"/></g>`;
  }
  if (night) return `${out}<rect width="230" height="80" fill="#0b1426" opacity=".42"/>`;
  if (!bees) return out;
  // The bees: around the entrances and on their way to the flowers.
  const spots = [];
  for (let i = 0; i < n; i++) spots.push([xs[i] + 14, 62, -10], [xs[i] + 30, 58, 15]);
  spots.push([xs[0] - 8, 50, 10], [xs[n - 1] + 52, 46, -15]);
  const fly = (k) =>
    animate
      ? `<animateTransform attributeName="transform" type="translate" values="0 0;${k % 2 ? 4 : -4} -3;0 -5;${k % 2 ? -3 : 3} -2;0 0" dur="${BH_LOOP}s" begin="${(-k * 0.6).toFixed(1)}s" repeatCount="indefinite"/>`
      : "";
  const path = `<path d="M${xs[0] + 20} 62q14-14 30-18t${n > 1 ? 40 : 30} 4" stroke="#5d6472" stroke-width=".7" stroke-dasharray="1.5 2.5" fill="none" opacity=".55"/>`;
  return `${out}${path}${spots.map(([x, y, r], k) => `<g class="bee">${bhBee(x, y, r)}${fly(k)}</g>`).join("")}`;
};

// The sky and the hills behind the scene, edge to edge.
