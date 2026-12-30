// The Ringing Box
const { Scene, mix, lighten, darken, mapPath, f1, rad } = require("../kit.js");

const LEO = { age: "child", skin: "light", hair: { style: "messy", color: "#6b3f26" }, top: { type: "hoodie", color: "#d63f36", accent: "#ffe9d0" }, bottom: { color: "#3c4f78" }, shoes: "#f0e6d6" };
const VOS = { age: "old", skin: "fair", hair: { style: "side", color: "#f1ede6" }, beard: { type: "mustache", color: "#ece6dc" }, brow: "#d9d2c8", glasses: "#6a4a2c", top: { type: "sweater", color: "#3f7d56" }, apron: "#7a5a3c", bottom: { color: "#4a4452" } };
const ANNA = { age: "old", skin: "fair", hair: { style: "bun", color: "#b9b4bd" }, brow: "#8f8a94", top: { type: "dress", color: "#f4c63d", collar: "#fff4d8" } };

/* Eli ya da ayagi (tx,ty) noktasina goturen acilar. o: s.person'a verilecek nesne; limb: L R lL lR */
function ik(o, limb, tx, ty, bend) {
  const [ak, , al] = { child: [0.66, 0, 0.88], teen: [0.88, 0, 0.98], adult: [1, 0, 1], old: [0.95, 0, 0.95] }[o.age || "adult"];
  const [SW, HW] = { slim: [32, 20], avg: [37, 25], broad: [45, 32], round: [40, 39] }[o.build || "avg"];
  const k = (o.h || 400) / 412 * ak, f = o.face === "left" ? -1 : 1, view = o.view || "34", side = view === "side", tq = view === "34", p = o.pose, le = rad(p.lean || 0);
  const wide = side ? 0.42 : tq ? 0.78 : 1, sw = SW * (side ? 0.62 : tq ? 0.88 : 1), hw = HW * (side ? 0.86 : 1), sp = sw - 7, left = limb.endsWith("L");
  const lowOf = a => { const kn = 2 + Math.cos(rad(a[0])) * 88 * al; return Math.max(kn, kn + Math.cos(rad(a[1])) * 86 * al); };
  const oy = p.seat ? -20 : -(Math.max(lowOf(p.lL), lowOf(p.lR)) + 13), leg = limb[0] === "l";
  const x0 = side ? (left ? 3 : -2) : left ? -sp * (tq ? 0.92 : 1) : sp * (tq ? 0.82 : 1);
  const S = leg ? [(left ? -1 : 1) * hw * 0.5 * wide, 2] : [x0 * Math.cos(le) + 114 * Math.sin(le), x0 * Math.sin(le) - 114 * Math.cos(le)];
  const A = leg ? 88 * al : 64, B = leg ? 86 * al : 67, X = (tx - o.x) / (f * k) - S[0], Y = (ty - o.y) / k - oy - S[1] - (leg ? 13 : 0);
  const d = Math.min(A + B - 0.5, Math.max(Math.abs(A - B) + 1, Math.hypot(X, Y))), a = Math.atan2(X, Y), c = Math.acos((A * A + d * d - B * B) / (2 * A * d));
  const u = a + (bend === undefined ? (leg ? 1 : -1) : bend) * c;
  return [u, Math.atan2(Math.sin(a) * d - Math.sin(u) * A, Math.cos(a) * d - Math.cos(u) * A)].map(v => v * 180 / Math.PI);
}
/* Eller/ayaklar hedefe: to = { R: [x,y], lL: [x,y], ... } */
function posed(o, to) { for (const q of Object.keys(to)) o.pose[q] = ik(o, q, ...to[q]); return o; }
/* Bisiklet: (x,y) arka tekerlek merkezi, R tekerlek yaricapi */
function bike(s, x, y, R, color = "#2f7fc4", { spin = false, basket = true } = {}) {
  const K = R / 92, p = (a, b) => [f1(x + a * K), f1(y + b * K)], P = (...l) => l.map((q, i) => (i ? "L" : "M") + p(...q).join(",")).join(" ");
  const wheel = cx => { let sp = ""; for (let i = 0; i < 14; i++) { const a = Math.PI * 2 * i / 14; sp += P([cx, 0], [cx + Math.cos(a) * 82, Math.sin(a) * 82]); } const [u, v] = p(cx, 0);
    return `<circle cx="${u}" cy="${v}" r="${f1(R * 0.9)}" fill="#dfeaf0" opacity=".13"/><path d="${sp}" stroke="#eef2f4" stroke-width="${f1(1.8 * K)}" opacity="${spin ? 0.55 : 0.9}"/><circle cx="${u}" cy="${v}" r="${f1(R * 0.91)}" fill="none" stroke="#d6d9de" stroke-width="${f1(5 * K)}"/><g ${s.vol(4)}><circle cx="${u}" cy="${v}" r="${f1(R * 0.98)}" fill="none" stroke="#2e2a36" stroke-width="${f1(10 * K)}"/><circle cx="${u}" cy="${v}" r="${f1(9 * K)}" fill="#c9ccd4"/></g>`; };
  const L = (d, w, c) => `<path d="${d}" stroke="${c}" stroke-width="${f1(w * K)}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  const [cx, cy] = p(104, 14), W = 250;
  let s1 = wheel(0) + wheel(W);
  s1 += L(P([0, 0], [104, 14]), 5, "#8f939e");
  s1 += `<g ${s.vol(4)}>${L(P([0, 0], [78, -112], [104, 14], [0, 0]), 8, color)}${L(P([78, -112], [206, -128]), 10, color)}${L(P([104, 14], [212, -104]), 10, color)}${L(P([198, -156], [216, -92], [W, 0]), 9, color)}${L(P([78, -112], [72, -146]), 7, "#c9ccd4")}${L(P([198, -156], [194, -178], [170, -186]), 7, "#c9ccd4")}${L(P([172, -186], [156, -184]), 12, "#5a3a2c")}`
    + `<path d="${mapPath("M36,-150 C50,-162 84,-156 104,-152 C98,-142 70,-142 56,-138 C44,-136 34,-142 36,-150Z", (a, b) => p(a, b))}" fill="#6a412d"/></g>`;
  s1 += s.form(4, `<path d="${mapPath("M-98,-20 C-92,-74 -40,-108 14,-102 L14,-94 C-34,-98 -82,-66 -90,-18Z", (a, b) => p(a, b))}" fill="${lighten(color, 0.35)}"/>`, `<path d="${mapPath("M156,-46 C176,-92 226,-112 276,-96 L272,-88 C230,-102 184,-84 164,-42Z", (a, b) => p(a, b))}" fill="${lighten(color, 0.35)}"/>`);
  s1 += `<circle cx="${cx}" cy="${cy}" r="${f1(25 * K)}" fill="none" stroke="#a9adb8" stroke-width="${f1(7 * K)}"/><path d="${P([78, 14 - 0], [4, -9])} ${P([104, 39], [2, 9])}" stroke="#4a4652" stroke-width="${f1(3.4 * K)}" stroke-dasharray="${f1(4 * K)} ${f1(2.4 * K)}"/>`;
  if (basket) {
    let g = `<path d="${mapPath("M208,-172 L322,-172 L308,-104 L222,-104Z", (a, b) => p(a, b))}" fill="#b98148"/>`, w = "";
    for (let i = 1; i < 5; i++) w += P([208 + 3 * i, -172 + i * 14], [322 - 3 * i, -172 + i * 14]);
    for (let i = 1; i < 9; i++) w += P([208 + i * 12.6, -172], [222 + i * 9.6, -104]);
    s1 += s.form(6, g) + `<path d="${w}" stroke="#7c4d2a" stroke-width="${f1(2.6 * K)}" opacity=".7"/>` + L(P([206, -173], [324, -173]), 9, "#d29a5c");
  }
  return s1;
}
/* Kurdeleli beyaz kutu: (x,y) alt orta */
function box(s, x, y, w, h = w * 0.62) {
  const l = x - w / 2, P = "#ec7fa0";
  return s.form(8, `<rect x="${f1(l)}" y="${f1(y - h)}" width="${w}" height="${h}" rx="4" fill="#fffaf2"/>`)
    + s.form(4, `<rect x="${f1(l - 5)}" y="${f1(y - h - 4)}" width="${w + 10}" height="${f1(h * 0.24)}" rx="4" fill="#ffffff"/>`)
    + s.form(3, `<rect x="${f1(x - w * 0.06)}" y="${f1(y - h - 4)}" width="${f1(w * 0.12)}" height="${f1(h + 4)}" fill="${P}"/>`, `<path d="M${f1(x)},${f1(y - h - 4)} C${f1(x - w * 0.34)},${f1(y - h - w * 0.32)} ${f1(x - w * 0.36)},${f1(y - h + 2)} ${f1(x)},${f1(y - h - 4)}Z M${f1(x)},${f1(y - h - 4)} C${f1(x + w * 0.34)},${f1(y - h - w * 0.32)} ${f1(x + w * 0.36)},${f1(y - h + 2)} ${f1(x)},${f1(y - h - 4)}Z" fill="${P}"/><circle cx="${f1(x)}" cy="${f1(y - h - 6)}" r="${f1(w * 0.055)}" fill="${lighten(P, 0.3)}"/>`);
}
/* Kanal evi */
function house(s, x, y, w, h, c, kind) {
  const t = y - h, tr = "#fff6e6", m = x + w / 2; let g;
  if (kind === 0) { const n = 4, st = w / 2 / (n + 0.6); let d = `M${x},${t}`; for (let i = 1; i <= n; i++) d += ` L${f1(x + (i - 1) * st)},${f1(t - i * st)} L${f1(x + i * st)},${f1(t - i * st)}`; d += ` L${f1(x + n * st)},${f1(t - (n + 0.8) * st)} L${f1(x + w - n * st)},${f1(t - (n + 0.8) * st)}`; for (let i = n; i >= 1; i--) d += ` L${f1(x + w - i * st)},${f1(t - i * st)} L${f1(x + w - (i - 1) * st)},${f1(t - i * st)}`; g = d + ` L${x + w},${t} L${x + w},${y} L${x},${y}Z`; }
  else if (kind === 1) g = `M${x},${y} L${x},${t} C${f1(x + w * 0.12)},${t} ${f1(x + w * 0.2)},${f1(t - w * 0.2)} ${f1(x + w * 0.24)},${f1(t - w * 0.46)} Q${m},${f1(t - w * 0.72)} ${f1(x + w * 0.76)},${f1(t - w * 0.46)} C${f1(x + w * 0.8)},${f1(t - w * 0.2)} ${f1(x + w * 0.88)},${t} ${x + w},${t} L${x + w},${y}Z`;
  else g = `M${x},${y} L${x},${t} L${m},${f1(t - w * 0.62)} L${x + w},${t} L${x + w},${y}Z`;
  let o = s.shape(g, s.lin([[0, lighten(c, 0.16)], [1, darken(c, 0.12)]]), 12);
  const rows = Math.max(2, Math.round(h / 92)), rh = h / rows;
  for (let r = 0; r < rows; r++) for (let i = 0; i < 2; i++) {
    const ww = w * 0.27, wh = rh * 0.62, wx = x + w * (0.15 + 0.43 * i), wy = t + r * rh + rh * 0.12;
    if (r === rows - 1 && i === 1) { o += s.form(3, `<path d="M${f1(wx)},${y} V${f1(wy + 6)} Q${f1(wx + ww / 2)},${f1(wy - 14)} ${f1(wx + ww)},${f1(wy + 6)} V${y}Z" fill="${darken(c, 0.55)}"/>`); continue; }
    o += `<rect x="${f1(wx - 4)}" y="${f1(wy - 4)}" width="${f1(ww + 8)}" height="${f1(wh + 8)}" fill="${tr}"/><rect x="${f1(wx)}" y="${f1(wy)}" width="${f1(ww)}" height="${f1(wh)}" fill="${s.lin([[0, "#cfeaf0"], [1, "#4d7c9c"]])}"/><path d="M${f1(wx + ww / 2)},${f1(wy)}v${f1(wh)}M${f1(wx)},${f1(wy + wh * 0.45)}h${f1(ww)}" stroke="${tr}" stroke-width="3"/>`;
  }
  return o + `<circle cx="${m}" cy="${f1(t - w * 0.16)}" r="${f1(w * 0.08)}" fill="#4d7c9c" stroke="${tr}" stroke-width="4"/><path d="M${x},${t}h${w}" stroke="${tr}" stroke-width="4" opacity=".8"/>`;
}
function duck(s, x, y, h, face = -1) {
  const K = h / 100, m = d => mapPath(d, (a, b) => [x + a * face * K, y + b * K]);
  return s.form(6, `<path d="${m("M-62,-34 C-54,-20 -50,-2 -20,0 L24,0 C46,-4 48,-34 30,-42 C6,-50 -20,-44 -38,-34 C-46,-32 -56,-32 -62,-34Z")}" fill="#c9a27c"/>`, `<path d="${m("M16,-34 C14,-50 18,-58 20,-68 L42,-66 C40,-52 46,-44 40,-26Z")}" fill="#2f7a5c"/>`, `<path d="${m("M14,-76 C14,-92 44,-94 46,-76 C48,-62 14,-58 14,-76Z")}" fill="#2f7a5c"/>`, `<path d="${m("M44,-80 C54,-78 62,-74 64,-70 C58,-66 48,-66 42,-68Z")}" fill="#f2a83a"/>`)
    + s.form(4, `<path d="${m("M-46,-32 C-30,-44 4,-42 16,-28 C4,-10 -28,-10 -46,-32Z")}" fill="#8f6a4c"/>`) + `<path d="${m("M18,-50 C26,-46 36,-46 42,-49 L42,-45 C34,-41 24,-42 17,-45Z")}" fill="#fff"/><circle cx="${f1(x + 35 * face * K)}" cy="${f1(y - 79 * K)}" r="${f1(3.6 * K)}" fill="#1d1420"/><circle cx="${f1(x + 34 * face * K)}" cy="${f1(y - 80.4 * K)}" r="${f1(1.3 * K)}" fill="#fff"/><path d="${m("M-66,3 C-30,10 30,10 60,3 M-40,10 C-10,15 20,15 40,10")}" stroke="#fff" stroke-width="3" fill="none" opacity=".7" stroke-linecap="round"/>`;
}
const balloon = (s, x, y, r, c, len = 90) => `<path d="M${x},${y + r} q-10,${len * 0.5} 4,${len}" stroke="#fff6e6" stroke-width="2" fill="none" opacity=".8"/>` + s.form(r * 0.35, `<path d="M${x},${y - r * 1.15} C${x + r * 1.15},${y - r * 1.15} ${x + r},${y + r * 0.5} ${x},${y + r} C${x - r},${y + r * 0.5} ${x - r * 1.15},${y - r * 1.15} ${x},${y - r * 1.15}Z" fill="${c}"/><path d="M${x - 5},${y + r + 7} L${x},${y + r - 3} L${x + 5},${y + r + 7}Z" fill="${darken(c, 0.2)}"/>`) + `<ellipse cx="${x - r * 0.38}" cy="${y - r * 0.55}" rx="${r * 0.16}" ry="${r * 0.28}" fill="#fff" opacity=".6" transform="rotate(24 ${x - r * 0.38} ${y - r * 0.55})"/>`;

module.exports = [
  () => { // kanal kiyisinda guneslı surus
    const s = new Scene({ light: [-0.8, -1], rim: "#fff1c4", shade: "#2a2560", rimA: 0.95, seed: 9 });
    s.add(s.sky([[0, "#54b4e4"], [0.5, "#c4ebf0"], [0.8, "#fff4d6"]]), s.glow(90, 60, 460, "#fff0b8", 0.85));
    s.add(s.cloud(420, 110, 280, "#ffffff", 0.95, "#c3d4ee"), s.cloud(980, 90, 240, "#ffffff", 0.9, "#c3d4ee"));
    const cs = ["#e8725a", "#f3c25a", "#5aa7a0", "#e99bb0", "#7d8fc9", "#f0e2c4", "#d9854a", "#74b57f", "#c9606c", "#f0b06a"];
    let row = "", x = -30;
    for (let i = 0; i < 10; i++) { const w = s.r(112, 142); row += house(s, f1(x) * 1, 430, Math.round(w), Math.round(s.r(190, 280)), cs[i], i % 3); x += Math.round(w) + 2; }
    const id = s.id("rf"); s.def(`<clipPath id="${id}"><rect x="0" y="446" width="1200" height="170"/></clipPath>`);
    s.add(row, s.water(440, "#7cc9d2", "#2f7f9c", null, 640));
    s.add(`<g clip-path="url(#${id})"><g transform="translate(0 892) scale(1 -1)" opacity=".5" ${s.blur(5)}>${row}</g></g>`, `<rect y="446" width="1200" height="180" fill="${s.lin([[0, "#7cc9d2", 0], [1, "#2f8aa4", 0.85]])}"/>`);
    let w = ""; for (let i = 0; i < 44; i++) w += `M${f1(s.r(0, 1200))},${f1(s.r(456, 612))}q12,-5 24,0t24,0`;
    s.add(`<path d="${w}" stroke="#f3ffff" stroke-width="2.4" opacity=".55" fill="none" stroke-linecap="round"/>`);
    s.add(s.form(5, `<rect y="428" width="1200" height="20" fill="#b9886a"/>`));
    s.add(duck(s, 985, 590, 96, -1), duck(s, 1110, 548, 60, -1));
    // yol
    s.add(s.form(6, `<rect x="-20" y="612" width="1240" height="26" fill="#d9c3a4"/>`), `<rect y="636" width="1200" height="170" fill="${s.lin([[0, "#c98f70"], [1, "#9a6458"]])}"/>`);
    let b = ""; for (let r = 0; r < 7; r++) { const y = 642 + r * r * 2.4 + r * 11, h = 11 + r * 5; b += `M0,${f1(y)}H1200`; for (let i = -1; i < 26 - r * 2; i++) b += `M${f1(i * (50 + r * 7) + (r % 2) * 26)},${f1(y)}v${h}`; }
    s.add(`<path d="${b}" stroke="#7d4a48" stroke-width="2.4" opacity=".45"/>`);
    for (const bx of [80, 800, 1130]) s.add(s.shadow(bx + 20, 640, 40, 6), s.form(5, `<path d="M${bx - 11},640 V572 Q${bx},556 ${bx + 11},572 V640Z" fill="#6a4a4c"/><rect x="${bx - 14}" y="584" width="28" height="9" fill="#f3e4c8"/>`));
    // Leo
    const X = 370, Y = 664, R = 92, K = R / 92;
    s.add(s.shadow(X + 140, 760, 250, 18, 0.5));
    const o = { ...LEO, x: X + 66, y: Y - 146, h: 745, view: "side", pose: { lean: 17, seat: true, lL: [0, 0], lR: [0, 0], L: [0, 0], R: [0, 0] }, mood: "smile", tilt: -8 };
    posed(o, { L: [X + 168, Y - 190], R: [X + 164, Y - 186], lL: [X + 74, Y - 18], lR: [X + 128, Y + 46] });
    s.add(`<path d="M${X + 104},${Y + 14} l-28,-30 M${X + 104},${Y + 14} l28,30" stroke="#777b88" stroke-width="8" stroke-linecap="round"/>`);
    const p = s.person(o);
    s.add(bike(s, X, Y, R, "#2f7fc4", { spin: true }), box(s, X + 266, Y - 172, 138, 96), p.svg);
    s.add(`<path d="M210,560h70M180,610h84M222,700h60" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".5"/>`);
    // on plan laleler
    for (let i = 0; i < 15; i++) { const tx = i < 9 ? s.r(-10, 330) : s.r(900, 1210), ty = s.r(720, 770), c = s.pick(["#ff5f56", "#ffc73d", "#ff8fb2", "#fff0e0"]); s.add(`<g ${s.blur(i % 3 ? 1.2 : 3)}><path d="M${f1(tx)},820 Q${f1(tx + 6)},${f1(ty + 40)} ${f1(tx)},${f1(ty)} M${f1(tx)},810 Q${f1(tx + 26)},${f1(ty + 60)} ${f1(tx + 30)},${f1(ty + 26)}" stroke="#3f8a4c" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M${f1(tx - 20)},${f1(ty - 34)} Q${f1(tx - 9)},${f1(ty - 22)} ${f1(tx)},${f1(ty - 42)} Q${f1(tx + 9)},${f1(ty - 22)} ${f1(tx + 20)},${f1(ty - 34)} C${f1(tx + 24)},${f1(ty + 8)} ${f1(tx - 24)},${f1(ty + 8)} ${f1(tx - 20)},${f1(ty - 34)}Z" fill="${c}"/></g>`); }
    s.add(s.fgLeaves("tl", "#2f7a4a", 130));
    return s.svg({ tone: ["#ffe08a", 0.12], vignette: 0.34 });
  },
  () => { // yagmurlu ikindi, sicak dukkan
    const s = new Scene({ light: [0.4, -1], rim: "#ffcf86", shade: "#1a1246", rimA: 0.95, shadeA: 0.6, seed: 21 });
    s.add(s.room({ wall: "#8a5f4a", wall2: "#a87550", floor: "#5b3b36", floorY: 590, panel: "#4c6a5e" }));
    // vitrin penceresi, yagmur
    let drops = ""; for (let i = 0; i < 46; i++) { const a = s.r(0, 330), b = s.r(0, 300); drops += `M${f1(a)},${f1(b)}l-3,${f1(s.r(10, 30))}`; }
    let beads = ""; for (let i = 0; i < 40; i++) beads += `<circle cx="${f1(s.r(0, 330))}" cy="${f1(s.r(0, 300))}" r="${f1(s.r(1.4, 4))}"/>`;
    const street = `<rect width="330" height="300" fill="${s.lin([[0, "#51719a"], [1, "#9fb9c9"]])}"/><g ${s.blur(3)}><g fill="#3f5a80"><path d="M0,300V120L40,80L80,120V300Z M90,300V90H170V300Z M180,300V140L226,96L270,140V300Z M276,300V110H340V300Z"/></g><g fill="#ffd48a"><rect x="22" y="150" width="22" height="30"/><rect x="108" y="130" width="22" height="30"/><rect x="204" y="180" width="24" height="32"/></g></g><path d="${drops}" stroke="#e4f1fb" stroke-width="2" opacity=".6"/><g fill="#eaf6ff" opacity=".7">${beads}</g>`;
    s.add(s.window(60, 120, 330, 300, street, { frame: "#e4cfa8", cols: 3, rows: 2 }));
    // duvarda alet panosu ve tekerlekler
    s.add(s.form(6, `<rect x="470" y="96" width="330" height="230" rx="4" fill="#6b4632"/>`));
    const tool = (x, y, l, c, t) => t === 0 ? `<path d="M${x - 5},${y} h10 v${l} h-10Z" fill="${c}"/><path d="M${x - 13},${y - 12} l8,10 h10 l8,-10 l4,16 q-17,14 -34,0Z" fill="${c}"/>` : t === 1 ? `<path d="M${x - 3},${y} h6 v${l * 0.55} h-6Z" fill="#cfd3da"/><rect x="${x - 7}" y="${y + l * 0.5}" width="14" height="${l * 0.5}" rx="5" fill="${c}"/>` : `<path d="M${x - 4},${y} h8 v${l} h-8Z" fill="${c}"/><rect x="${x - 18}" y="${y - 10}" width="36" height="18" rx="3" fill="#8d919c"/>`;
    s.add(s.form(4, [[500, 0, 70, "#c9ccd4"], [540, 0, 90, "#aeb3bf"], [580, 1, 90, "#d8503c"], [612, 1, 80, "#e8b23c"], [644, 1, 96, "#3f86b0"], [688, 2, 100, "#c08a52"], [736, 0, 104, "#c9ccd4"], [774, 1, 70, "#6fa05a"]].map(([x, t, l, c]) => tool(x, 128, l, c, t)).join("")));
    s.add(s.form(4, `<rect x="478" y="266" width="314" height="10" fill="#a8774a"/>`, ...[500, 540, 586, 630, 676, 724, 764].map((x, i) => `<rect x="${x - 14}" y="${i % 2 ? 236 : 226}" width="28" height="${i % 2 ? 30 : 40}" rx="4" fill="${["#c9543f", "#e0b45a", "#4f8f8a", "#efe2c8"][i % 4]}"/>`)));
    const wall = (x, y, r) => { let q = ""; for (let i = 0; i < 16; i++) { const a = Math.PI * i / 8; q += `M${x},${y}L${f1(x + Math.cos(a) * r * 0.9)},${f1(y + Math.sin(a) * r * 0.9)}`; } return `<path d="${q}" stroke="#d9c8a8" stroke-width="1.6" opacity=".7"/>` + s.form(4, `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#2f2834" stroke-width="11"/><circle cx="${x}" cy="${y}" r="9" fill="#c9ccd4"/>`) + `<circle cx="${x}" cy="${y}" r="${r - 9}" fill="none" stroke="#d6d2c8" stroke-width="4"/>`; };
    s.add(wall(910, 150, 82), wall(1070, 210, 92));
    // tezgah
    s.add(s.shadow(1050, 720, 240, 20, 0.5), s.form(12, `<rect x="880" y="452" width="360" height="270" fill="${s.lin([[0, "#a56a41"], [1, "#6a3f30"]])}"/>`), `<path d="M900,480h320v210h-320Z M1060,480v210" stroke="#4f2d28" stroke-width="4" fill="none" opacity=".5"/>`, s.form(6, `<rect x="862" y="432" width="400" height="28" rx="6" fill="#cf9255"/>`));
    s.add(box(s, 1050, 432, 150, 98), s.cup(925, 432, 38, "#efe6d4"), s.form(4, `<path d="M1150,430 l64,-8 l4,8Z" fill="#f2ead8"/><path d="M1142,432 h80 v-8 h-80Z" fill="#dcd2bc"/>`));
    s.add(s.pendant(640, -30, 90, "#2f7a62"));
    s.add(s.glow(640, 420, 520, "#ffb35c", 0.35), s.rug(560, 726, 330, 52, "#7a3f48", "#e0a86a"));
    // bisiklet
    const X = 480, Y = 634, R = 88;
    s.add(s.shadow(X + 120, 728, 240, 16, 0.5), bike(s, X, Y, R, "#2f7fc4"));
    s.add(`<path d="M${X + 10},${Y + 8} C${X + 40},${Y + 70} ${X + 70},${Y + 60} ${X + 92},${Y + 36}" stroke="#d9dce4" stroke-width="5" stroke-dasharray="6 3" fill="none"/>`);
    // Leo islak
    const leo = { ...LEO, hair: { style: "crop", color: "#4f2d1e" }, x: 255, y: 748, h: 640, view: "34", pose: { L: [10, 104], R: [6, 112], lL: [-4, -2], lR: [5, 1], lean: 5 }, tilt: 6, mood: "worried", look: [4, 3] };
    s.add(`<ellipse cx="262" cy="752" rx="120" ry="17" fill="#a9cfe0" opacity=".45"/>`, s.person(leo).svg, `<path d="M206,560v9M222,640v8M300,650v9M196,690v8M316,610v8M250,724v7" stroke="#bfe6f7" stroke-width="5" stroke-linecap="round" opacity=".8"/>`);
    // Bay Vos zinciri takiyor
    const v = { ...VOS, x: 790, y: 690, h: 560, view: "34", face: "left", pose: { lean: 30, seat: true, lL: [86, -14], lR: [96, -4], L: [0, 0], R: [0, 0] }, mood: "think", look: [-1, 4], tilt: 8 };
    posed(v, { L: [X + 100, Y - 26], R: [X + 124, Y + 34] });
    s.add(s.shadow(800, 750, 110, 14), s.form(6, `<rect x="746" y="688" width="100" height="18" rx="7" fill="#c9543f"/><path d="M758,706 l-12,50 h11 l12,-50Z M834,706 l12,50 h-11 l-12,-50Z" fill="#5b4440"/>`), s.person(v).svg);
    s.add(s.form(6, `<path d="M930,756 h150 v-52 h-150Z" fill="#c9443a"/><path d="M966,704 q39,-34 78,0" stroke="#d9dce4" stroke-width="8" fill="none"/>`), s.form(3, `<path d="M890,752 l34,-8 l2,8Z" fill="#cfd3da"/>`));
    s.add(s.dust(40, 420, 120, 420, 260));
    s.add(`<g ${s.blur(7)}><path d="M-20,820 V690 Q60,664 130,700 L150,820Z" fill="#2b1c30"/></g>`);
    return s.svg({ tone: ["#ff9f4a", 0.15], vignette: 0.6 });
  },
  () => { // yagmurdan sonra bahce
    const s = new Scene({ light: [0.9, -0.8], rim: "#ffe8ac", shade: "#2b2460", rimA: 0.95, seed: 45 });
    s.add(s.sky([[0, "#6fb6e0"], [0.5, "#cfeadf"], [0.8, "#fff0c0"]]), s.glow(1120, 70, 520, "#fff0b0", 0.9));
    s.add(s.cloud(180, 150, 260, "#ffffff", 0.9, "#c0c6e6"), s.cloud(660, 110, 220, "#fff8ec", 0.9, "#c0c6e6"));
    const rb = ["#ff7a6b", "#ffb35a", "#ffe97a", "#8fdc9a", "#7ab8f0", "#b99af0"];
    s.add(`<g ${s.blur(4)} opacity=".7" style="mix-blend-mode:screen">${rb.map((c, i) => `<circle cx="360" cy="640" r="${520 - i * 13}" fill="none" stroke="${c}" stroke-width="13"/>`).join("")}</g>`);
    s.add(s.hill(420, 24, "#9fd08c", "#6fae72", 3), s.building(20, 520, 260, 210, "#f3dfc0", { roof: "#c65a44", rows: 1, cols: 2, lit: 0 }));
    s.add(s.hill(510, 8, "#93cf77", "#4f9a58", 2));
    s.add(s.tree(430, 520, 330, "#56a85c"), s.tree(1090, 540, 450, "#4f9f58"), s.tree(760, 512, 300, "#6ab568"));
    // flama ve balonlar
    let fl = ""; const bc = ["#ff6f61", "#ffd04f", "#59b6c9", "#f7a3c0", "#8bcf7a"];
    for (let i = 0; i < 13; i++) { const t = i / 12, x = 430 + 660 * t, y = 262 + 86 * 4 * t * (1 - t); fl += `<path d="M${f1(x - 20)},${f1(y)} h40 l-20,40Z" fill="${bc[i % 5]}"/>`; }
    s.add(`<path d="M400,250 Q760,440 1110,250" stroke="#fff6e4" stroke-width="3" fill="none"/>`, s.form(4, fl));
    s.add(balloon(s, 372, 330, 34, "#ff6f61"), balloon(s, 424, 294, 38, "#ffd04f"), balloon(s, 480, 338, 32, "#59b6c9"), balloon(s, 1020, 290, 40, "#f07fa8"), balloon(s, 1088, 252, 42, "#59b6c9"), balloon(s, 1150, 306, 36, "#ffd04f"));
    // eski bisiklet
    // konuklar
    s.add(s.person({ x: 640, y: 660, h: 500, view: "34", face: "left", skin: "light", build: "broad", hair: { style: "side", color: "#7a4a2c" }, beard: { type: "full", color: "#7a4a2c" }, top: { type: "shirt", color: "#4f9fc0" }, pose: { L: [-14, 6], R: [150, 168], lL: [-3, -1], lR: [4, 1] }, mood: "laugh" }).svg);
    s.add(s.person({ x: 995, y: 660, h: 490, view: "34", face: "left", skin: "brown", hair: { style: "curly", color: "#2b1a1c" }, top: { type: "dress", color: "#e2648a" }, pose: { L: [30, 120], R: [34, 126], lL: [-3, -1], lR: [4, 1] }, mood: "smile", look: [-3, 0] }).svg);
    s.add(s.person({ x: 1105, y: 670, h: 620, age: "child", view: "34", face: "left", hair: { style: "bob", color: "#d9a052" }, top: { type: "tee", color: "#7cc08a" }, pose: { L: [-130, -160], R: [150, 168], lL: [-3, -1], lR: [4, 1] }, mood: "laugh" }).svg);
    s.add(s.person({ x: 740, y: 672, h: 560, age: "child", view: "34", face: "left", skin: "brown", hair: { style: "crop", color: "#23181a" }, top: { type: "tee", color: "#f08a3c", stripe: "#fff0d8" }, pose: { L: [30, 60], R: [30, 70], lL: [-3, -1], lR: [4, 1] }, mood: "surprise", look: [-3, 0] }).svg);
    s.add(s.person({ ...ANNA, x: 872, y: 640, h: 560, view: "34", face: "left", pose: { L: [70, 100], R: [74, 118], lL: [82, 4], lR: [86, 0], seat: true }, mood: "laugh" }).svg);
    // masa
    s.add(s.shadow(890, 772, 380, 22, 0.45));
    s.add(s.shape("M560,604 L1240,604 L1240,770 Q1180,752 1130,772 Q1070,750 1010,772 Q950,750 890,772 Q830,750 770,772 Q710,750 650,770 Q600,752 566,766Z", s.lin([[0, "#ffffff"], [1, "#dfe6f4"]]), 12));
    s.add(s.form(5, `<path d="M548,594 H1240 V616 H548Z" fill="#fffdf6"/>`), `<path d="M560,634 H1240" stroke="#f3a0b4" stroke-width="7" stroke-dasharray="16 12" opacity=".8"/>`);
    const vase = (x, c) => s.form(5, `<path d="M${x - 16},596 C${x - 26},570 ${x - 10},560 ${x - 12},546 h24 C${x + 10},560 ${x + 26},570 ${x + 16},596Z" fill="#6fb8cf"/>`) + [[-22, -26], [0, -44], [22, -28], [-10, -14], [14, -8]].map(([a, b], i) => s.form(4, `<circle cx="${x + a}" cy="${544 + b}" r="15" fill="${c[i % c.length]}"/>`) + `<circle cx="${x + a}" cy="${544 + b}" r="5" fill="#fff0b0"/>`).join("");
    s.add(vase(676, ["#ff7a8a", "#ffd04f", "#fff"]), vase(1066, ["#c79af0", "#fff", "#ff9f6b"]));
    for (const x of [770, 960, 1150]) s.add(s.form(3, `<ellipse cx="${x}" cy="597" rx="38" ry="8" fill="#f3f0ea"/><ellipse cx="${x}" cy="594" rx="26" ry="5" fill="#ffd9a0"/>`));
    s.add(s.form(4, `<path d="M590,594 l-7,-46 h28 l-7,46Z" fill="#ffc7a0"/><path d="M810,594 l-7,-40 h26 l-7,40Z" fill="#ff9fa8"/><path d="M1006,594 l-7,-40 h26 l-7,40Z" fill="#ffd97a"/>`));
    // Leo kutuyla
    s.add(s.lightPatch(120, 690, 330, 90, -80, "#fff3b0", 0.4));
    const leo = { ...LEO, x: 270, y: 764, h: 800, view: "34", pose: { lean: -5, L: [0, 0], R: [0, 0], lL: [-20, -34], lR: [22, 6] }, mood: "smile", look: [3, 0] };
    posed(leo, { L: [440, 510], R: [414, 500] });
    const lp = s.person({ ...leo, prop: { R: () => box(s, 412, 522, 184, 120) } });
    s.add(lp.svg);
    s.add(s.grass(772, 80, "#5fae5a", 34), s.flowers(748, 24, ["#ff8f9b", "#ffd45e", "#ffffff"], 0, 1200, 44), s.grass(815, 60, "#3f8a50", 60), s.fgLeaves("bl", "#2a6a48", 150));
    s.add(s.dust(50, 500, 80, 660, 300, "#fff6cc"));
    return s.svg({ tone: ["#ffd97a", 0.14], vignette: 0.34 });
  }
];
