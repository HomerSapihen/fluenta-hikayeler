// The Goat on the Roof
const { Scene, mix, lighten, darken, mapPath, f1, rad } = require("../kit.js");

const KEMAL = { age: "child", skin: "tan", hair: { style: "messy", color: "#241a1c" }, top: { type: "sweater", color: "#2f6fa6", stripe: "#f3d9a0" }, bottom: { color: "#5b4a44" }, shoes: "#7a3a2a" };
const ZEYNEP = { age: "child", skin: "light", hair: { style: "braid", color: "#5a3423" }, top: { type: "dress", color: "#d9573f" }, tights: "#f4e6cf", shoes: "#3d2a33" };
const DENIZ = { age: "child", skin: "light", hair: { style: "pony", color: "#b8733a" }, top: { type: "hoodie", color: "#f0b43c" }, bottom: { color: "#5f7fa8" } };
const SADIK = { skin: "tan", build: "slim", hair: { style: "ring", color: "#4a4046" }, beard: { type: "mustache", color: "#4a4046" }, glasses: "#3a2a26", top: { type: "suit", color: "#8a5a35", inner: "#f3ead8", tie: "#3f7a5c" }, bottom: { color: "#4b4038" } };
const AYDIN = { skin: "light", build: "slim", hair: { style: "bob", color: "#4a2d28" }, top: { type: "coat", color: "#8b919c", inner: "#f4ede2", accent: "#d9dce2" }, scarf: "#b03a48", bottom: { color: "#3b3f52" }, boots: "#4a2c2c" };

/* Beyaz keci: (x,y) ayak hizasi, h boynuza kadar boy. head: basin egimi, step: yurur */
function goat(s, x, y, h, face = 1, { head = 0, step = false, mouth = false } = {}) {
  const K = h / 100, m = d => mapPath(d, (a, b) => [x + a * face * K, y + b * K]);
  const hx = 34, hy = -70, c = Math.cos(rad(head)), q = Math.sin(rad(head));
  const Hp = (a, b) => [hx + a * c - b * q, hy + a * q + b * c];
  const H = d => m(mapPath(d, Hp)), W = "#fdf8ee", W2 = "#d8cfd6", pt = (a, b) => { const [u, v] = Hp(a, b); return [f1(x + u * face * K), f1(y + v * K)]; };
  const leg = (a, b, far) => `<path d="${m(`M${a - 5},-38 L${a + 6},-38 L${(a + b) / 2 + 4},-18 L${b + 3.4},-4 L${b - 3},-4 L${(a + b) / 2 - 3},-18Z`)}" fill="${far ? W2 : W}"/><path d="${m(`M${b - 3.6},-6 L${b + 3.6},-6 L${b + 5},0 L${b - 4},0Z`)}" fill="#5a4450"/>`;
  const L = step ? [[-30, -38], [22, 30], [-26, -20], [18, 12]] : [[-30, -31], [19, 20], [-24, -23], [14, 13]];
  const e = pt(11, -7), n = pt(27, 6);
  return s.form(h * 0.03, leg(...L[0], true), leg(...L[1], true))
    + s.form(h * 0.1,
      `<path d="${m("M-38,-58 C-50,-62 -54,-76 -46,-82 C-44,-74 -38,-70 -32,-66Z")}" fill="${W}"/>`,
      leg(...L[2]), leg(...L[3]),
      `<path d="${m("M-40,-46 C-44,-66 -28,-70 -6,-67 C8,-66 14,-72 22,-84 L42,-78 C40,-62 32,-52 28,-42 C27,-34 22,-32 18,-29 C14,-33 11,-30 7,-28 C3,-31 -1,-28 -5,-27 C-9,-30 -13,-28 -17,-29 C-21,-32 -25,-31 -29,-32 C-36,-34 -39,-40 -40,-46Z")}" fill="${W}"/>`)
    + s.form(h * 0.03, `<path d="${H("M-2,-16 C-4,-30 -16,-38 -26,-34 C-16,-32 -10,-24 -9,-12Z")}" fill="#a98a72"/>`)
    + s.form(h * 0.06,
      `<path d="${H("M17,12 C18,20 15,26 11,30 C9,24 8,18 9,12Z")}" fill="${W}"/>`,
      `<path d="${H("M-12,-6 C-10,-20 6,-22 14,-14 C20,-8 28,-3 31,3 C32,10 26,13 19,13 C8,15 -10,14 -12,-6Z")}" fill="${W}"/>`)
    + s.form(h * 0.03, `<path d="${H("M4,-16 C4,-30 -6,-40 -16,-40 C-8,-34 -4,-24 -4,-13Z")}" fill="#c4a386"/>`, `<path d="${H("M-6,-8 C-18,-16 -30,-12 -34,-4 C-26,2 -14,2 -5,-1Z")}" fill="${W2}"/>`)
    + `<path d="${H("M-9,-6 C-18,-11 -26,-9 -29,-5 C-22,-1 -14,-1 -8,-3Z")}" fill="#efb0a2"/>`
    + `<ellipse cx="${e[0]}" cy="${e[1]}" rx="${f1(h * 0.024)}" ry="${f1(h * 0.03)}" fill="#2a1b22"/><circle cx="${f1(e[0] - h * 0.007)}" cy="${f1(e[1] - h * 0.011)}" r="${f1(h * 0.009)}" fill="#fff"/><ellipse cx="${n[0]}" cy="${n[1]}" rx="${f1(h * 0.02)}" ry="${f1(h * 0.014)}" fill="#d98a86"/>`
    + `<path d="${H(mouth ? "M18,9 Q23,14 28,9" : "M17,9 Q22,11 27,9")}" stroke="#a0706c" stroke-width="${f1(h * 0.012)}" fill="none" stroke-linecap="round"/><path d="${m("M-26,-52 Q-20,-46 -12,-50 M-8,-44 Q-2,-38 6,-43 M-30,-42 Q-26,-38 -20,-40")}" stroke="#b9aeb8" stroke-width="${f1(h * 0.012)}" fill="none" stroke-linecap="round" opacity=".7"/>`;
}
/* Tas duvar */
function stones(s, x, y, w, h, base, size = 46) {
  const id = s.id("st"); s.def(`<clipPath id="${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}"/></clipPath>`);
  let g = "";
  for (let yy = y, r = 0; yy < y + h; r++) {
    const rh = size * s.r(0.62, 0.86);
    for (let xx = x - s.r(0, size); xx < x + w;) { const rw = size * s.r(0.8, 1.9); g += `<rect x="${f1(xx + 2)}" y="${f1(yy + 2)}" width="${f1(rw - 4)}" height="${f1(rh - 4)}" rx="${f1(rh * 0.28)}" fill="${mix(mix(base, "#fff1d8", s.r(0, 0.3)), "#4b3a55", s.r(0, 0.28))}"/>`; xx += rw; }
    yy += rh;
  }
  return `<g clip-path="url(#${id})"><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${darken(base, 0.38)}"/><g ${s.vol(5)}>${g}</g></g>`;
}
/* Kiremit cati: ust kenar (x1..x2,y1), alt kenar (x3..x4,y2) */
function tiles(s, x1, x2, y1, x3, x4, y2, rows, cols, base = "#c2543a", hole = null) {
  let g = "";
  for (let r = rows - 1; r >= 0; r--) {
    const t0 = r / rows, t1 = (r + 1) / rows, ya = y1 + (y2 - y1) * t0, yb = y1 + (y2 - y1) * t1;
    const a0 = x1 + (x3 - x1) * t0, b0 = x2 + (x4 - x2) * t0, a1 = x1 + (x3 - x1) * t1, b1 = x2 + (x4 - x2) * t1;
    for (let c = 0; c < cols; c++) {
      if (hole && hole(r, c)) continue;
      const p = c / cols, q = (c + 1) / cols, u = a0 + (b0 - a0) * p, v = a0 + (b0 - a0) * q, w = a1 + (b1 - a1) * q, z = a1 + (b1 - a1) * p, d = (yb - ya) * 0.42;
      g += `<path d="M${f1(u)},${f1(ya - 2)} L${f1(v)},${f1(ya - 2)} L${f1(w - 1)},${f1(yb - d * 0.2)} Q${f1((w + z) / 2)},${f1(yb + d)} ${f1(z + 1)},${f1(yb - d * 0.2)}Z" fill="${mix(mix(base, "#ffb36a", s.r(0, 0.32)), "#5a2140", s.r(0, 0.32))}"/>`;
    }
  }
  return `<path d="M${x1},${y1} L${x2},${y1} L${x4},${y2} L${x3},${y2}Z" fill="${darken(base, 0.6)}"/><g ${s.vol(6)}>${g}</g>`;
}
function chimney(s, x, y, w, h) {
  return s.form(14, `<rect x="${x}" y="${y - h}" width="${w}" height="${h}" fill="#a8573f"/>`) + stoneRows(s, x, y - h, w, h) + s.form(6, `<rect x="${x - 10}" y="${y - h - 18}" width="${w + 20}" height="22" rx="3" fill="#c98a66"/>`, `<rect x="${x + w * 0.22}" y="${y - h - 42}" width="${w * 0.24}" height="26" fill="#8a4636"/><rect x="${x + w * 0.56}" y="${y - h - 42}" width="${w * 0.24}" height="26" fill="#8a4636"/>`);
}
function stoneRows(s, x, y, w, h) {
  let d = ""; const n = Math.round(h / 20);
  for (let i = 1; i < n; i++) { const yy = f1(y + h * i / n); d += `M${x + 2},${yy}h${w - 4}`; for (let j = 0; j < 3; j++) d += `M${f1(x + w * (j + (i % 2 ? 0.35 : 0.8)) / 3)},${yy}v${f1(-h / n)}`; }
  return `<path d="${d}" stroke="#e8b48f" stroke-width="2.4" opacity=".5" fill="none"/>`;
}
/* Yamactaki cay siralari */
function teaRows(s, y0, y1, rows, color, curve = 40, x0 = -40, x1 = 1240) {
  let out = "";
  for (let r = 0; r < rows; r++) {
    const t = r / Math.max(1, rows - 1), yy = y0 + (y1 - y0) * Math.pow(t, 1.35), rad0 = 8 + 30 * t;
    let g = "";
    for (let x = x0; x < x1; x += rad0 * 1.05) { const u = (x - 600) / 600, by = yy + curve * u * u * (r % 2 ? 1 : 0.8) + s.r(-3, 3); g += `<ellipse cx="${f1(x)}" cy="${f1(by)}" rx="${f1(rad0 * s.r(0.85, 1.15))}" ry="${f1(rad0 * s.r(0.6, 0.8))}" fill="${mix(color, lighten(color, 0.35), s.rnd() * 0.7)}"/>`; }
    out += `<g ${s.vol(f1(3 + 7 * t))}>${g}</g>`;
  }
  return out;
}
function teaBox(s, x, y, w, c = "#b9824c") {
  const leaf = mapPath("M0,14 C-16,4 -12,-14 0,-20 C12,-14 16,4 0,14Z", (a, b) => [x + w / 2 + a * w / 80, y - w * 0.46 + b * w / 80]);
  return s.form(8, `<rect x="${x}" y="${y - w * 0.94}" width="${w}" height="${w * 0.94}" fill="${s.lin([[0, lighten(c, 0.16)], [1, darken(c, 0.2)]])}"/>`)
    + `<path d="M${x + 4},${f1(y - w * 0.63)}h${w - 8}M${x + 4},${f1(y - w * 0.32)}h${w - 8}" stroke="${darken(c, 0.5)}" stroke-width="2.5" opacity=".7"/>`
    + s.form(3, `<rect x="${x}" y="${f1(y - w * 0.94)}" width="${w * 0.13}" height="${w * 0.94}" fill="${lighten(c, 0.12)}"/><rect x="${x + w * 0.87}" y="${f1(y - w * 0.94)}" width="${w * 0.13}" height="${w * 0.94}" fill="${lighten(c, 0.12)}"/>`)
    + `<path d="${leaf}" fill="#3f7a4c" opacity=".85"/><path d="M${x + w / 2},${f1(y - w * 0.3)} V${f1(y - w * 0.66)}" stroke="#d9e2a8" stroke-width="2"/>`;
}
const shard = (x, y, w, a, c = "#c9603f") => `<path transform="rotate(${a} ${x} ${y})" d="M${x - w / 2},${y - w * 0.3} L${x + w * 0.3},${y - w * 0.36} L${x + w / 2},${y + w * 0.1} L${x + w * 0.1},${y + w * 0.34} L${x - w * 0.42},${y + w * 0.2}Z" fill="${c}"/>`;

module.exports = [
  () => { // sabah: kutu merdiveni kesfeden keci
    const s = new Scene({ light: [1, -0.7], rim: "#ffe2a0", shade: "#22225a", rimA: 0.95, seed: 14 });
    s.add(s.sky([[0, "#6fb2d8"], [0.4, "#bfe0dc"], [0.62, "#ffe9b8"], [1, "#fff2cf"]]), s.sun(930, 215, 38));
    s.add(s.cloud(660, 150, 250, "#fff8ea", 0.9, "#c9c4e0"), s.cloud(1110, 110, 200, "#fff3dc", 0.85, "#c9c4e0"));
    s.add(s.mountains(440, 210, "#7f9fc4", { n: 9, snow: 0.22, fade: "#f7e6c4", base: 470 }), s.mist(330, 150, "#fff0cc", 0.75));
    s.add(s.hill(440, 30, "#8cc08a", "#5da070", 3), s.pine(610, 452, 70, "#4d8a72"), s.pine(645, 456, 56, "#4d8a72"), s.building(1080, 452, 60, 38, "#f0dfc4", { roof: "#c65f45", cols: 2, rows: 1, lit: 0 }), s.building(1010, 462, 48, 32, "#e8cfae", { roof: "#b5533f", cols: 2, rows: 1, lit: 0 }));
    s.add(teaRows(s, 480, 610, 5, "#4f9b58", 26), s.mist(430, 130, "#ffeec4", 0.4));
    s.add(s.hill(640, 10, "#8bbb5c", "#4c8650", 2));
    // cit ve yeni boyali kapi
    let f = ""; for (let x = 700; x < 1240; x += 34) f += `<path d="M${x},640 v-66 l8,-10 l8,10 v66Z" fill="#f6ead2"/>`;
    s.add(s.form(4, f, `<rect x="690" y="586" width="560" height="9" fill="#e6d4b4"/><rect x="690" y="616" width="560" height="9" fill="#e6d4b4"/>`));
    // okul
    s.add(stones(s, -20, 250, 500, 420, "#cdb491", 58));
    s.add(s.window(90, 360, 150, 170, `<rect width="150" height="170" fill="${s.lin([[0, "#3f6f92"], [1, "#a8cfd0"]])}"/><path d="M0,120 q40,-30 80,-6 t80,-12 v80 h-160Z" fill="#7fb07e"/>`, { frame: "#3f87a6", cols: 2, rows: 2 }));
    s.add(s.form(6, `<path d="M88,560 h156 l-10,34 h-136Z" fill="#b5623f"/>`), s.flowers(540, 22, ["#ff6f5e", "#ffcf56", "#fff3ea"], 96, 236, 20));
    s.add(tiles(s, -60, 440, 40, -60, 545, 262, 6, 13), s.form(6, `<rect x="-20" y="262" width="566" height="16" fill="#7a4a34"/><path d="M436,36 L452,36 L562,270 L544,274Z" fill="#8a5538"/>`));
    s.add(chimney(s, 210, 60, 84, 96));
    s.add(s.shadow(470, 694, 210, 20, 0.45));
    s.add(teaBox(s, 334, 692, 100, "#a8713f"), teaBox(s, 340, 598, 96), teaBox(s, 332, 508, 98, "#c4905a"), teaBox(s, 434, 692, 98), teaBox(s, 438, 600, 96, "#ad7844"), teaBox(s, 534, 692, 100, "#c4905a"));
    s.add(s.shaft(900, 1200, 60, 420, 900, 760, "#fff0bd", 0.35));
    s.add(s.shadow(735, 712, 100, 14), goat(s, 738, 712, 215, -1, { head: -20 }));
    s.add(s.person({ ...KEMAL, x: 985, y: 752, h: 640, face: "left", pose: { L: [30, 60], R: [48, 214], lL: [-9, -4], lR: [10, 3], lean: -5 }, mood: "surprise", look: [-3, -1], backpack: "#b5533f" }).svg);
    s.add(s.grass(720, 90, "#5f9a4c", 30, 0, 1200), s.flowers(730, 34, ["#ff8f6b", "#ffd45e", "#ffffff"], 0, 1200, 60), s.grass(806, 80, "#3d7446", 60));
    s.add(s.fgLeaves("br", "#1f4a3a", 130), s.birds(5, 700, 210, 160, 60, "#5a6a8a", 11));
    return s.svg({ tone: ["#ffc86a", 0.14] });
  },
  () => { // bahceden catiya bakis
    const s = new Scene({ light: [-0.8, -1], rim: "#fff0c0", shade: "#24215c", rimA: 0.9, seed: 27 });
    s.add(s.sky([[0, "#2f8fd0"], [0.45, "#8fd0ea"], [0.75, "#e2f4e6"]]), s.glow(120, 40, 520, "#fff3c4", 0.7));
    s.add(s.cloud(330, 200, 320, "#ffffff", 0.95, "#b8cbe8"), s.cloud(960, 130, 260, "#ffffff", 0.95, "#b8cbe8"), s.cloud(1160, 300, 200, "#ffffff", 0.8, "#b8cbe8"));
    s.add(s.hill(430, 46, "#7dbb74", "#4c8f62", 2), teaRows(s, 470, 560, 4, "#4c9a58", -20), s.mist(400, 130, "#e8f6e0", 0.4), s.tree(1130, 600, 330, "#4b9a55"), s.tree(60, 600, 290, "#3f8f5c"));
    s.add(s.hill(590, 6, "#b5c674", "#74994f", 2));
    // okul cephesi
    s.add(stones(s, 210, 370, 760, 236, "#dcc39c", 40));
    const glass = `<rect width="100" height="120" fill="${s.lin([[0, "#2f6a92"], [1, "#9ccbd6"]])}"/>`;
    for (const x of [270, 420, 810]) s.add(s.window(x, 430, 96, 108, glass, { frame: "#f4ead4", cols: 2, rows: 2 }));
    s.add(s.form(7, `<path d="M596,606 V436 Q656,400 716,436 V606Z" fill="#2f86a0"/>`), `<path d="M656,420V606M610,470h34M668,470h34M610,540h34M668,540h34" stroke="#1d5468" stroke-width="4" opacity=".7"/><circle cx="668" cy="522" r="6" fill="#ffd98a"/>`);
    s.add(tiles(s, 280, 900, 190, 170, 1010, 380, 7, 26, "#cf5a3c", (r, c) => (r === 2 && c > 17 && c < 20) || (r === 6 && (c === 8 || c === 12 || c === 13)) || (r === 5 && c === 8)));
    s.add(s.form(6, `<rect x="166" y="378" width="848" height="14" fill="#f0e0c0"/><rect x="272" y="180" width="636" height="17" rx="8" fill="#e0764f"/>`));
    s.add(chimney(s, 770, 196, 72, 88));
    s.add(goat(s, 590, 184, 142, 1, { step: true, head: 6, mouth: true }));
    // dusen kiremitler
    s.add(s.form(4, shard(612, 412, 36, 20), shard(636, 474, 30, 70, "#b54f36"), shard(604, 540, 26, 130)), `<path d="M602,372v18M618,364v22M630,430v20M643,424v22M602,502v18" stroke="#fff6df" stroke-width="4" stroke-linecap="round" opacity=".75"/>`);
    s.add(s.form(6, `<path d="M220,612 h350 q12,14 0,30 h-350 q-14,-16 0,-30Z" fill="#7a5136"/>`), s.grass(626, 50, "#5b9a4c", 26, 224, 566), s.flowers(606, 26, ["#ff5f6e", "#ffd24e", "#ffffff"], 230, 560, 26));
    s.add(s.form(3, shard(310, 634, 30, 10), shard(388, 638, 26, 60, "#b54f36"), shard(470, 632, 32, -20), shard(545, 648, 24, 40)));
    s.add(s.person({ ...SADIK, x: 1010, y: 738, h: 470, view: "front", pose: { L: [-138, 142], R: [138, -142], lL: [-8, -4], lR: [8, 4] }, tilt: -5, mood: "scared", look: [-3, -2] }).svg);
    // on planda cocuklar, arkadan
    s.add(s.shadow(250, 790, 200, 26), s.shadow(660, 795, 150, 22));
    s.add(s.person({ ...ZEYNEP, x: 150, y: 960, h: 900, view: "back", pose: { L: [-20, -6], R: [160, 172], lL: [-4, -1], lR: [4, 1] }, tilt: 8, prop: { R: (x, y) => cabbage(s, x + 4, y - 30, 46) } }).svg);
    s.add(s.person({ ...KEMAL, x: 400, y: 960, h: 960, view: "back", pose: { L: [-16, -4], R: [150, 166], lL: [-4, -1], lR: [4, 1] }, tilt: 8, backpack: "#b5533f" }).svg);
    s.add(s.person({ ...DENIZ, x: 715, y: 930, h: 760, view: "back", pose: { L: [-26, 20], R: [22, -16], lL: [-4, -1], lR: [4, 1] }, tilt: -12 }).svg);
    s.add(s.grass(812, 60, "#4c7f3f", 50));
    return s.svg({ tone: ["#fff0a0", 0.1], vignette: 0.36 });
  },
  () => { // catida elma
    const s = new Scene({ light: [1, -0.55], rim: "#ffdc98", shade: "#2c1c56", rimA: 1, seed: 33 });
    s.add(s.sky([[0, "#5d9fd0"], [0.36, "#ffd9b0"], [0.6, "#ffedc4"], [1, "#ffedc4"]]), s.sun(1010, 190, 40));
    s.add(s.cloud(190, 150, 300, "#fff0de", 0.9, "#c7a9c6"), s.cloud(720, 110, 230, "#fff0de", 0.85, "#c7a9c6"));
    s.add(s.mountains(400, 170, "#8fa3cf", { n: 10, snow: 0.26, fade: "#ffe6bd", base: 430 }), s.mist(290, 140, "#ffeccb", 0.8));
    s.add(s.hill(395, 26, "#a7c98a", "#7fb27c", 4), s.mist(360, 90, "#fff0c8", 0.6), s.hill(440, 30, "#83b873", "#569663", 3));
    // koy ve dere
    s.add(`<path d="M470,430 C560,460 420,490 540,520 C680,556 560,590 640,640 L760,640 C700,590 760,560 640,516 C560,486 620,458 520,430Z" fill="#bfe4ea" opacity=".9"/>`);
    for (const [x, y, w, c] of [[90, 486, 44, "#f3e0c0"], [150, 498, 52, "#e9c9a2"], [700, 480, 46, "#f3e0c0"], [762, 492, 54, "#f0d6b4"], [845, 478, 40, "#e9c9a2"], [1090, 500, 58, "#f3e0c0"]]) s.add(s.building(x, y, w, w * 0.62, c, { roof: "#c8593f", cols: 2, rows: 1, lit: 0 }));
    s.add(s.tree(660, 500, 60, "#5f9f58"), s.tree(1040, 512, 74, "#5f9f58"), s.pine(230, 500, 62, "#4b8468"), s.pine(262, 506, 74, "#4b8468"), teaRows(s, 505, 640, 7, "#5aa356", 40));
    s.add(s.shaft(960, 1130, 60, 300, 800, 720, "#ffe7ae", 0.35));
    // cati
    s.add(tiles(s, -80, 1280, 560, -190, 1390, 850, 5, 20, "#cc5638", (r, c) => (r === 1 && c > 5 && c < 8) || (r === 2 && c === 6)));
    s.add(s.form(8, `<rect x="-40" y="546" width="1280" height="28" rx="14" fill="#e07a50"/>`), `<path d="M80,548v24M210,548v24M340,548v24M470,548v24M600,548v24M730,548v24M860,548v24M990,548v24M1120,548v24" stroke="#8f3a34" stroke-width="3" opacity=".6"/>`);
    s.add(chimney(s, 130, 560, 130, 250));
    // merdiven ucu
    s.add(s.form(6, `<path d="M1084,830 L1062,470 L1078,470 L1102,830Z M1188,830 L1158,470 L1174,470 L1206,830Z" fill="#c79a5e"/><path d="M1068,520 h98 v12 h-98Z M1073,600 h100 v13 h-100Z M1079,684 h104 v14 h-104Z M1085,768 h106 v14 h-106Z" fill="#dcb274"/>`));
    s.add(s.shadow(470, 562, 130, 12, 0.5), s.shadow(850, 556, 120, 10, 0.5));
    s.add(goat(s, 850, 550, 262, -1, { head: -2, mouth: true }));
    s.add(s.person({ ...AYDIN, x: 440, y: 560, h: 620, view: "34", pose: { lean: 7, L: [26, 60], R: [74, 92], lL: [70, 14], lR: [82, -4], seat: true }, mood: "smile", look: [3, 0], prop: { R: (x, y) => s.form(5, `<path d="M${x},${y - 30} C${x + 24},${y - 40} ${x + 28},${y - 2} ${x + 6},${y + 6} C${x + 2},${y + 8} ${x - 4},${y + 8} ${x - 8},${y + 5} C${x - 28},${y - 4} ${x - 22},${y - 40} ${x},${y - 30}Z" fill="#d8402f"/>`) + `<path d="M${x},${y - 30} q2,-10 8,-14" stroke="#5a3826" stroke-width="4" fill="none"/><path d="M${x + 4},${y - 38} q14,-12 22,-2 q-12,10 -22,2Z" fill="#6fa84a"/>` } }).svg);
    s.add(s.birds(6, 360, 170, 420, 100, "#6a6488", 13), s.dust(24, 980, 260, 200, 220));
    return s.svg({ tone: ["#ffb35a", 0.16] });
  }
];
function cabbage(s, x, y, r) {
  return s.form(8, `<circle cx="${f1(x)}" cy="${f1(y)}" r="${r}" fill="#8fc46a"/>`, `<path d="M${f1(x - r * 1.1)},${f1(y + r * 0.2)} Q${f1(x - r)},${f1(y - r)} ${f1(x - r * 0.1)},${f1(y - r * 0.7)} Q${f1(x - r * 0.4)},${f1(y + r * 0.4)} ${f1(x - r * 0.3)},${f1(y + r)} Q${f1(x - r)},${f1(y + r)} ${f1(x - r * 1.1)},${f1(y + r * 0.2)}Z" fill="#a9d67e"/>`, `<path d="M${f1(x + r * 1.1)},${f1(y + r * 0.2)} Q${f1(x + r)},${f1(y - r)} ${f1(x + r * 0.2)},${f1(y - r * 0.8)} Q${f1(x + r * 0.5)},${f1(y + r * 0.4)} ${f1(x + r * 0.2)},${f1(y + r)} Q${f1(x + r)},${f1(y + r)} ${f1(x + r * 1.1)},${f1(y + r * 0.2)}Z" fill="#b8e08c"/>`)
    + `<path d="M${f1(x - r * 0.8)},${f1(y + r * 0.6)} Q${f1(x - r * 0.6)},${f1(y - r * 0.2)} ${f1(x - r * 0.3)},${f1(y - r * 0.5)} M${f1(x + r * 0.8)},${f1(y + r * 0.6)} Q${f1(x + r * 0.7)},${f1(y - r * 0.2)} ${f1(x + r * 0.4)},${f1(y - r * 0.5)}" stroke="#eaf7cf" stroke-width="3" fill="none"/>`;
}
