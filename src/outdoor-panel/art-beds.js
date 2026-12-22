// The raised beds (ha-vegetable-garden-card).
// The card's own drawing, inlined: this repository stays independent of the cards.
const VG_LOOP = 1.6;
export const vgScene = ({ night, beds, water, animate, uid }) => {
  const g = (id, a, b) => `<linearGradient id="${id}${uid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
  let s = `<defs>${g("vp", "#a8774a", "#86583a")}${g("vs", "#5c3d25", "#4a3020")}${g("vd", "#a88864", "#8f7050")}${g("vc", "#c9d1da", "#8e98a5")}</defs>`;
  // The picket fence, with its two rails.
  s += '<path d="M0 54 H230 M0 62 H230" stroke="#cdb48e" stroke-width="1.6"/>';
  for (let x = 4; x < 228; x += 13) s += `<path d="M${x} 70 V50 L${x + 2} 47.5 L${x + 4} 50 V70 Z" fill="#e8dcc6" stroke="#cdb48e" stroke-width=".5"/>`;
  // The sunflower.
  s += '<path d="M14 80 V36" stroke="#5c8f3a" stroke-width="1.6"/><path d="M14 58 q-6 -2 -8 -6 q6 0 8 4 M14 50 q6 -2 8 -6 q-6 0 -8 4" fill="#6aa63f"/>';
  for (let a = 0; a < 360; a += 30) s += `<ellipse cx="14" cy="30" rx="2" ry="5" fill="#f2c230" transform="rotate(${a} 14 36)"/>`;
  s += '<circle cx="14" cy="36" r="4" fill="#7a4a1c"/><circle cx="14" cy="36" r="2.2" fill="#5a3412"/>';
  // A bed: its planks, its soil (lighter when dry), its corner posts, then its crop.
  const bed = (x, b) => {
    const w = 56;
    let r = `<ellipse cx="${x + w / 2}" cy="80.4" rx="30" ry="1.8" fill="#1d2a1a" opacity=".2"/>`;
    r += `<rect x="${x}" y="68" width="${w}" height="12" rx="1" fill="url(#vp${uid})"/><path d="M${x} 74 H${x + w}" stroke="#6e4a2e" stroke-width=".7"/>`;
    r += `<rect x="${x + 1.5}" y="66.5" width="${w - 3}" height="3" rx="1.2" fill="url(#${b?.dry ? "vd" : "vs"}${uid})"/>`;
    r += `<rect x="${x - 1}" y="66.5" width="3" height="14" fill="#7a4f30"/><rect x="${x + w - 2}" y="66.5" width="3" height="14" fill="#7a4f30"/>`;
    if (!b?.crop) return r;
    const { kind, color } = b.crop;
    const phase = b.phase;
    if (phase === ".") return r;
    // Sprouts: a few small shoots, whatever the crop.
    if (phase === "s") {
      for (let k = 0; k < 6; k++) {
        const px = x + 6 + k * 9;
        r += `<path d="M${px} 66.5 q-2 -3 -3 -4 M${px} 66.5 q2 -3 3 -4" stroke="#7fbf4a" stroke-width="1.2" fill="none" stroke-linecap="round"/>`;
      }
      return r;
    }
    const grown = phase === "h";
    if (kind === "fruit") {
      for (const px of [x + 12, x + 30, x + 46]) {
        const top = grown ? 40 : 50;
        r += `<path d="M${px - 5} 67 L${px - 4} ${top} M${px + 5} 67 L${px + 4} ${top} M${px - 4.5} 58 H${px + 4.5}" stroke="#a9b2bd" stroke-width=".7"/>`;
        const n = grown ? 5 : 3;
        for (let k = 0; k < n; k++) {
          const cy = top + 4 + k * 4.5;
          r += `<ellipse cx="${px + (k % 2 ? 3 : -3)}" cy="${cy}" rx="4.2" ry="2.4" fill="${k % 2 ? "#5c9e3e" : "#4c8a34"}" transform="rotate(${k % 2 ? 25 : -25} ${px} ${cy})"/>`;
        }
        if (grown)
          r += `<circle cx="${px - 2}" cy="52" r="2.6" fill="${color}"/><circle cx="${px + 3}" cy="57" r="2.4" fill="${color}"/><circle cx="${px - 1}" cy="61" r="2.1" fill="${color}" opacity=".8"/><circle cx="${px - 2.6}" cy="51.2" r=".7" fill="#fff" opacity=".6"/>`;
      }
    } else if (kind === "root") {
      const h = grown ? 12 : 7;
      for (let px = x + 7; px < x + w - 4; px += 7) {
        r += `<path d="M${px} 66.5 q-3 -${h / 2} -5 -${h - 2} M${px} 66.5 q0 -${h / 2} 0 -${h} M${px} 66.5 q3 -${h / 2} 5 -${h - 2}" stroke="#6aa63f" stroke-width="1.1" fill="none" stroke-linecap="round"/>`;
        if (grown) r += `<path d="M${px - 1.6} 66.5 Q${px} 70 ${px + 1.6} 66.5 Z" fill="${color}"/>`;
      }
    } else {
      const rad = grown ? 6 : 3.5;
      for (const px of [x + 10, x + 24, x + 38, x + 50]) {
        r += `<circle cx="${px}" cy="${67 - rad}" r="${rad}" fill="${color}"/><path d="M${px - rad} ${67 - rad} q${rad / 3} -${rad - 1} ${rad} -${rad - 1} q${(rad * 2) / 3} 0 ${rad} ${rad - 1}" fill="#b4e07c" opacity=".7"/>`;
        if (grown) r += `<circle cx="${px}" cy="${66 - rad}" r="${rad / 2}" fill="#b4e07c"/>`;
      }
    }
    return r;
  };
  const xs = [28, 90, 152];
  xs.forEach((x, i) => {
    s += bed(x, beds[i]);
  });
  // A plant label in front of each planted bed.
  xs.forEach((x, i) => {
    if (beds[i]?.crop) s += `<rect x="${x + 50}" y="60" width="5" height="3" rx=".5" fill="#f4f1ea"/><rect x="${x + 52}" y="63" width="1" height="4" fill="#d9cfbf"/>`;
  });
  // The watering can, and its drops when the garden needs watering.
  s += `<g transform="translate(212 70)"><path d="M-6 10 V0 Q-6 -2 -4 -2 H4 Q6 -2 6 0 V10 Z" fill="url(#vc${uid})"/><path d="M6 2 L14 -6" stroke="#8e98a5" stroke-width="2"/><rect x="12" y="-9" width="5" height="4" rx="1" fill="#8e98a5" transform="rotate(45 14 -7)"/><path d="M-6 1 Q-11 4 -6 8" stroke="#8e98a5" stroke-width="1.6" fill="none"/><path d="M-4 -2 Q0 -8 4 -2" stroke="#8e98a5" stroke-width="1.4" fill="none"/></g>`;
  s += [6, 24, 222].map((x) => `<path d="M${x} 80 l-2 -5 M${x} 80 l0 -6 M${x} 80 l2.5 -5" stroke="#5f9a3a" stroke-width="1.2" stroke-linecap="round"/>`).join("");
  if (night) s += '<rect width="230" height="80" fill="#0b1426" opacity=".42"/>';
  if (water) {
    const drop = (dx, delay) => {
      const fall = animate
        ? `<animateTransform attributeName="transform" type="translate" values="0 0;0 14" dur="${VG_LOOP}s" begin="${delay}s" repeatCount="indefinite"/><animate attributeName="opacity" values="1;0" dur="${VG_LOOP}s" begin="${delay}s" repeatCount="indefinite"/>`
        : "";
      return `<path class="drop" d="M${dx} 64 q1.4 2.2 0 3 q-1.4 -.8 0 -3 Z" fill="#4f9bd6">${fall}</path>`;
    };
    s += drop(224, 0) + drop(227, -VG_LOOP / 3) + drop(230, (-2 * VG_LOOP) / 3);
  }
  return s;
};

// The hills behind, edge to edge (the banner's sky is its background).
