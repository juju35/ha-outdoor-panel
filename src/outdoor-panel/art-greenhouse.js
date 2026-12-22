// The greenhouse (ha-greenhouse-card).
// The card's own drawing, inlined: this repository stays independent of the cards.
const GH_LOOP = 1.2;
const ghLeaves = (x, top, n, dry) =>
  Array.from({ length: n }, (_, k) => {
    const side = k % 2 ? 1 : -1;
    const y = top + 4 + k * 6;
    const rot = dry ? side * 55 : side * 20;
    const fill = dry ? (k % 2 ? "#b5b85a" : "#9ea64a") : k % 2 ? "#5aa05a" : "#4c8f4c";
    return `<ellipse cx="${x + 3 * side}" cy="${y}" rx="4" ry="2.2" fill="${fill}" transform="rotate(${rot} ${x} ${y})"/>`;
  }).join("");

export const ghScene = ({ night, vent, dry, watering, animate }) => {
  const o = Math.min(1, Math.max(0, vent ?? 0));
  const plants = [
    [52, 22],
    [74, 30],
    [96, 34],
    [140, 32],
    [162, 26],
  ]
    .map(([x, h]) => {
      const fruit = h > 28 && !dry ? `<circle cx="${x + 3}" cy="${80 - h + 14}" r="2.2" fill="#d6463e"/><circle cx="${x - 2}" cy="${80 - h + 20}" r="2" fill="#e9653e"/><circle cx="${x + 2}" cy="${80 - h + 25}" r="1.8" fill="#9bc15a"/>` : "";
      return `<path d="M${x} 74 V${74 - h}" stroke="#8a6a46" stroke-width="1"/>${ghLeaves(x, 74 - h, Math.floor(h / 6), dry)}${fruit}`;
    })
    .join("");
  const pots = [58, 66, 146, 154, 166].map((x) => `<path d="M${x - 3} 66 H${x + 3} L${x + 2.2} 70 H${x - 2.2} Z" fill="#c4703e"/><circle cx="${x}" cy="64.5" r="2.6" fill="${dry ? "#a8ad55" : "#6fb36a"}"/>`).join("");
  const ribs = [58, 76, 94, 126, 144, 162].map((x) => `<line x1="${x}" y1="80" x2="${x}" y2="${(x <= 110 ? 46 - ((x - 40) * 22) / 70 : 24 + ((x - 110) * 22) / 70).toFixed(1)}"/>`).join("");
  // The roof vent: hinged at its high edge, opened outwards by `o`.
  const [ax, ay, bx, by] = [124, 28.4, 146, 35.4];
  const [vx, vy] = [4 * o, -8.4 * o];
  const flap = `<path d="M${ax} ${ay} L${bx} ${by} L${(bx + vx).toFixed(1)} ${(by + vy).toFixed(1)} L${(ax + vx).toFixed(1)} ${(ay + vy).toFixed(1)} Z" fill="#e3f3f4" stroke="#9fb7bb" stroke-width="1.2"/>${o > 0.05 ? `<path d="M136 32 L${(136 + vx * 1.2).toFixed(1)} ${(32 + vy * 0.7).toFixed(1)}" stroke="#7b8794" stroke-width="1"/>` : ""}`;
  const drops = watering
    ? `<path d="M46 46 H174" stroke="#7b8794" stroke-width="1.2"/>${[54, 70, 90, 136, 152, 168]
        .map((x, i) => {
          const fall = animate ? `<animateTransform attributeName="transform" type="translate" values="0 0;0 16" dur="${GH_LOOP}s" begin="${((i * GH_LOOP) / 6).toFixed(2)}s" repeatCount="indefinite"/><animate attributeName="opacity" values="1;1;0" dur="${GH_LOOP}s" begin="${((i * GH_LOOP) / 6).toFixed(2)}s" repeatCount="indefinite"/>` : "";
          return `<path class="drop" d="M${x} 48 q1.6 2.6 0 3.6 q-1.6 -1 0 -3.6 Z" fill="#4f9bd6">${fall}</path>`;
        })
        .join("")}`
    : "";
  const base = `
    <g transform="translate(8 80) scale(.8)"><path d="M-2 0 L-1.5 -20 Q0 -24 1.5 -20 L2 0 Z" fill="#7a5a3c"/><circle cx="-7" cy="-24" r="8" fill="#6aa258"/><circle cx="6" cy="-26" r="8.5" fill="#79b265"/><circle cx="0" cy="-33" r="9" fill="#86bd70"/><circle cx="-3" cy="-36" r="4" fill="#9bcb84" opacity=".8"/></g>
    <g fill="#c9c2b3"><ellipse cx="108" cy="80" rx="4" ry="1.3"/><ellipse cx="118" cy="80" rx="4" ry="1.3"/></g>
    ${plants}
    <rect x="44" y="70" width="44" height="2" fill="#a57a4a"/><rect x="132" y="70" width="44" height="2" fill="#a57a4a"/>
    <path d="M47 72 V80 M85 72 V80 M135 72 V80 M173 72 V80" stroke="#8d6a3a" stroke-width="1.2"/>
    ${pots}${drops}
    <path d="M40 80 V46 L110 24 L180 46 V80 Z" fill="#dff1f2" fill-opacity=".72"/>
    <path d="M40 80 V46 L110 24 L180 46 V80" fill="none" stroke="#9fb7bb" stroke-width="2"/>
    <g stroke="#a9c0c3" stroke-width="1.1">${ribs}</g>
    <path d="M110 24 V80 M40 60 H180 M40 46 H180" stroke="#a9c0c3" stroke-width="1"/>
    <g stroke="#fff" stroke-width="1.6" opacity=".55"><path d="M44 78 L54 62"/><path d="M80 78 L90 62"/><path d="M148 78 L158 62"/></g>
    <rect x="100" y="56" width="20" height="24" fill="#dcefef" fill-opacity=".6" stroke="#9fb7bb" stroke-width="1.2"/><circle cx="117" cy="68" r=".9" fill="#7b8794"/>
    ${flap}
    <rect x="176" y="52" width="3" height="10" rx="1.5" fill="#fff" stroke="#9aa3ad" stroke-width=".6"/><rect x="177" y="56" width="1" height="5" fill="#d6463e"/>
    <rect x="194" y="58" width="18" height="22" rx="3" fill="#3a8452"/><rect x="193" y="57" width="20" height="2.6" rx="1.2" fill="#2a5e3b"/>
    <path d="M194 66 H212 M194 73 H212" stroke="#2a5e3b" stroke-width=".8"/><path d="M200 77 h-4 v2" stroke="#9aa3ad" stroke-width="1.4" fill="none"/>`;
  return `${base}${night ? '<rect width="230" height="80" fill="#0b1426" opacity=".42"/>' : ""}`;
};

// The sky behind the whole banner: two rows of hills.
