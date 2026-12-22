// The compost bin (ha-compost-card).
// The card's own drawing, inlined: this repository stays independent of the cards.
const CP_LOOP = 3;
const CP_DIAL_MAX = 80;
const cpTuft = (x) => `<path d="M${x} 80 l-2 -5 M${x} 80 l0 -6 M${x} 80 l2.5 -5" stroke="#5f9a3a" stroke-width="1.2" stroke-linecap="round"/>`;
export const cpScene = ({ night, phase, core, maturity, animate, uid }) => {
  const m = Math.min(1, Math.max(0, maturity ?? 0.3));
  const top = 48 + m * 8;
  const heap = [m < 0.5 ? "#6b4a2b" : "#57391f", m < 0.5 ? "#4a3020" : "#3a2616"];
  const fresh = Math.max(0, 1 - m * 1.4);
  const g = (id, a, b) => `<linearGradient id="cp${uid}${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
  const tree = `<g transform="translate(16 80) scale(.85)"><path d="M-2 0 L-1.5 -20 Q0 -24 1.5 -20 L2 0 Z" fill="#7a5a3c"/>
    <path d="M0 -14 l-6 -6 M0 -17 l5 -5" stroke="#7a5a3c" stroke-width="1.4"/><circle cx="-7" cy="-24" r="8" fill="#6aa258"/>
    <circle cx="6" cy="-26" r="8.5" fill="#79b265"/><circle cx="0" cy="-33" r="9" fill="#86bd70"/><circle cx="-3" cy="-36" r="4" fill="#9bcb84" opacity=".8"/></g>`;
  const slats = [52, 59, 66, 73]
    .map((y, i) => `<rect x="70" y="${y}" width="92" height="5" rx=".6" fill="url(#cp${uid}w)"/><path d="M71 ${y + 2.5} H161" stroke="#7a5a33" stroke-width=".4"/>
      <rect x="70" y="${y + 5}" width="92" height="2" fill="${["#7fae4a", "#5c3d25", "#a8784a", "#4a3020"][i]}" opacity="${i === 0 ? fresh.toFixed(2) : 1}"/>`)
    .join("");
  const peel = [
    [84, "#e8a23a"],
    [100, "#d6463e"],
    [122, "#9bcb84"],
    [138, "#c48a52"],
    [110, "#e9e1c8"],
  ]
    .map(([x, c]) => `<path d="M${x} ${top - 1 + (x % 3)} q3 -2 6 0" stroke="${c}" stroke-width="1.6" fill="none" opacity="${fresh.toFixed(2)}"/>`)
    .join("");
  // The needle: 0 °C at the lower left of the dial, 80 °C at the lower right, through the top.
  const t = core == null ? 0 : Math.min(CP_DIAL_MAX, Math.max(0, core));
  const a = ((135 + (t / CP_DIAL_MAX) * 270) * Math.PI) / 180;
  const ticks = [135, 180, 225, 270, 315, 360, 405]
    .map((d) => {
      const r = (d * Math.PI) / 180;
      return `<path d="M${(139.5 + 4.2 * Math.cos(r)).toFixed(2)} ${(37 + 4.2 * Math.sin(r)).toFixed(2)} L${(139.5 + 5 * Math.cos(r)).toFixed(2)} ${(37 + 5 * Math.sin(r)).toFixed(2)}" stroke="#5d6472" stroke-width=".5"/>`;
    })
    .join("");
  const hot = phase === "hot";
  const base = `<defs>${g("w", "#b08452", "#8d6a3e")}${g("h", heap[0], heap[1])}</defs>${tree}${cpTuft(34)}
    <ellipse cx="116" cy="79.4" rx="46" ry="1.8" fill="#1d2a1a" opacity=".25"/><rect x="70" y="44" width="92" height="36" fill="#4a3424"/>
    <path d="M74 80 V${top} Q116 ${top - 12 + m * 4} 158 ${top} V80 Z" fill="url(#cp${uid}h)"/>
    <path d="M76 ${top + 2} Q96 ${top - 6} 116 ${top - 3} Q136 ${top - 6} 156 ${top + 2}" stroke="#7fae4a" stroke-width="4" fill="none" opacity="${fresh.toFixed(2)}"/>
    ${peel}${slats}
    <rect x="66" y="44" width="6" height="36" fill="#8d6a3e"/><rect x="160" y="44" width="6" height="36" fill="#8d6a3e"/>
    <path d="M70 44 L162 44 L166 30 L74 30 Z" fill="#a57a4a" opacity=".95"/><path d="M74 30 L166 30" stroke="#7a5a33" stroke-width="1"/><path d="M118 44 L122 30" stroke="#7a5a33" stroke-width="1.2"/>
    <path d="M140 40 L143 66" stroke="#9aa3ad" stroke-width="2"/><circle cx="139.5" cy="37" r="6" fill="#fff" stroke="${hot ? "#c27400" : "#8d6a3e"}" stroke-width="1.6"/>${ticks}
    <path class="needle" d="M139.5 37 L${(139.5 + 3.9 * Math.cos(a)).toFixed(2)} ${(37 + 3.9 * Math.sin(a)).toFixed(2)}" stroke="${hot ? "#c27400" : "#5d6472"}" stroke-width="1.2" stroke-linecap="round"/><circle cx="139.5" cy="37" r=".9" fill="#5d6472"/>
    <path d="M196 26 L186 80" stroke="#9a6b3c" stroke-width="2.2"/><path d="M193 22 L191.6 30 M196 22.6 L194.6 30.6 M199 23.2 L197.6 31.2 M191.6 30 L197.6 31.2" stroke="#9aa3ad" stroke-width="1.2"/>
    <path d="M200 70 H216 L214 80 H202 Z" fill="#4f9bd6"/><ellipse cx="208" cy="70" rx="8" ry="1.6" fill="#3a7fb8"/><path d="M202 70 q3 -3 5 0 q3 -4 6 0" fill="#9bcb84"/><circle cx="210" cy="68.6" r="1.4" fill="#e87a26"/>
    ${cpTuft(176)}${cpTuft(224)}`;
  const sky = night
    ? `<circle cx="52" cy="12" r="6" fill="#eef1f6"/><circle cx="55" cy="10" r="5.4" fill="#13203a"/><circle cx="20" cy="8" r=".8" fill="#c9d3e6"/><circle cx="88" cy="18" r=".7" fill="#c9d3e6"/><circle cx="210" cy="10" r=".8" fill="#c9d3e6"/>`
    : `<g fill="#fff" opacity=".85"><ellipse cx="48" cy="14" rx="13" ry="3.6"/><ellipse cx="57" cy="11" rx="7.5" ry="3.6"/></g>`;
  // The steam: three wisps rising and fading, one after the other.
  const steam = hot
    ? [92, 110, 126]
        .map((x, i) => {
          const motion = animate
            ? `<animateTransform attributeName="transform" type="translate" values="0 4;0 -6" dur="${CP_LOOP}s" begin="-${i}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;.75;0" dur="${CP_LOOP}s" begin="-${i}s" repeatCount="indefinite"/>`
            : "";
          return `<path class="steam" d="M${x} ${top - 8} q-5 -6 0 -12 q5 -6 0 -12" stroke="#f0d2a0" stroke-width="2" fill="none" opacity=".6" stroke-linecap="round">${motion}</path>`;
        })
        .join("")
    : "";
  // By night the scene is dimmed by a filter (no rectangle over the sky), the steam drawn over it.
  const dim = `<filter id="cp${uid}n"><feComponentTransfer>${["R", "G", "B"].map((c) => `<feFunc${c} type="linear" slope=".52"/>`).join("")}</feComponentTransfer></filter>`;
  return night ? `${sky}<defs>${dim}</defs><g filter="url(#cp${uid}n)">${base}</g>${steam}` : `${sky}${base}${steam}`;
};

// The hills behind the scene, edge to edge.
