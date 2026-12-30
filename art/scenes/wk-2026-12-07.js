// The Giant Lemon
const { Scene, mix, lighten, darken, mapPath, capsule, f1, rad } = require("../kit.js");

const ORHAN = { age: "old", skin: "tan", hair: { style: "crop", color: "#b9b4b4" }, brow: "#8f898a", beard: { type: "mustache", color: "#a8a3a4" }, hat: { type: "straw", color: "#e6bf6c", accent: "#b5533a" }, top: { type: "vest", color: "#4f8a4a", sleeve: "roll", sleeveColor: "#fbf3e2" }, bottom: { color: "#7a5a44" }, shoes: "#5a3a2e" };
const MERT = { age: "child", skin: "light", hair: { style: "short", color: "#4a2c20" }, hat: { type: "cap", color: "#2f78c4", accent: "#1f5596" }, top: { type: "tee", color: "#f47c30", sleeve: "short" }, bottom: { type: "shorts", color: "#4a6a9a" }, shoes: "#f4eee2" };
const DEFNE = { age: "child", skin: "light", hair: { style: "bob", color: "#3a221e" }, top: { type: "dress", color: "#ffd02e", collar: "#fff6dc", sleeve: "short" }, shoes: "#ffb400" };
const HATICE = { age: "old", skin: "light", build: "round", hair: { style: "headscarf", color: "#e88a9c", accent: "#fff0e0" }, top: { type: "shirt", color: "#6fa0b8" }, bottom: { type: "skirt", color: "#6a4f7c" } };
const YILDIZ = { skin: "light", hair: { style: "bun", color: "#5a2f2a" }, glasses: "#3a2440", top: { type: "suit", color: "#7d4aa6", inner: "#fdf1e2", accent: "#ffd98a" }, bottom: { type: "skirt", color: "#6a3d90" }, tights: "#e9c9b4", shoes: "#4a2a5c" };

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
/* Iki yandan toplanmis sac: basin arkasina cizilir */
function pigtails(s, p, color, tie, hs = 1.36, l = 1) {
  const K = p.k * hs, [x, y] = p.head, o = [];
  for (const g of [-1, 1]) o.push(`<path d="${mapPath("M26,-14 C44,-30 66,-16 64,10 C64,34 54,48 46,58 C42,40 30,20 28,2Z", (a, b) => [x + g * a * K, y + b * K * l])}" fill="${color}"/>`, `<circle cx="${f1(x + g * 33 * K)}" cy="${f1(y - 9 * K)}" r="${f1(8.5 * K)}" fill="${tie}"/>`);
  return s.form(f1(8 * K), ...o);
}
/* Dev limon; (x,y) merkez, w en */
function lemon(s, x, y, w, { tilt = 0, face = true, scarf = false, leaf = true, rot = 0 } = {}) {
  const K = w / 200, id = s.id("lm"), P = "M-100,4 C-92,-6 -88,-14 -82,-26 C-62,-70 -28,-80 4,-80 C40,-80 66,-62 82,-28 C88,-14 94,-8 104,0 C96,10 88,16 82,30 C62,68 32,80 0,80 C-34,80 -64,66 -82,28 C-88,16 -92,12 -100,4Z";
  s.def(`<clipPath id="${id}"><path d="${P}"/></clipPath>`);
  let sp = ""; for (let i = 0; i < 70; i++) sp += `<circle cx="${f1(s.r(-90, 90))}" cy="${f1(s.r(-76, 76))}" r="${f1(s.r(1.2, 2.8))}"/>`;
  return `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${tilt}) scale(${f1(K * 100) / 100})">`
    + (leaf ? s.form(4, `<path d="M-96,2 C-110,-14 -122,-18 -132,-16" stroke="#6a7a35" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M-112,-14 C-118,-46 -92,-62 -66,-66 C-70,-40 -86,-18 -112,-14Z" fill="#5c9c46"/>`) + `<path d="M-108,-18 Q-92,-42 -72,-60" stroke="#c4dc8a" stroke-width="2" fill="none"/>` : "")
    + s.form(16, `<path d="${P}" fill="${s.rad([[0, "#fff07a"], [0.5, "#ffd92e"], [1, "#f2a81c"]], 0.38, 0.32, 0.8)}"/>`) + `<g clip-path="url(#${id})"><g fill="#d98c10" opacity=".35">${sp}</g><ellipse cx="-34" cy="-46" rx="34" ry="14" fill="#fff" opacity=".45" transform="rotate(-24 -34 -46)" ${s.blur(4)}/></g>`
    + (face ? `<g transform="rotate(${rot})" stroke="#d8342c" fill="none" stroke-linecap="round" stroke-linejoin="round"><circle cx="-26" cy="-14" r="8" fill="#d8342c" stroke-width="3"/><circle cx="28" cy="-14" r="8" fill="#d8342c" stroke-width="3"/><path d="M-42,14 Q-34,44 2,44 Q36,44 44,13" stroke-width="7"/><path d="M-41,16 Q-32,47 3,46 Q35,46 43,16" stroke-width="3" opacity=".6"/><path d="M-48,10 q6,-2 10,3 M38,12 q6,-5 11,-2" stroke-width="5"/></g><g fill="#ff8f5a" opacity=".5"><ellipse cx="-52" cy="8" rx="12" ry="8"/><ellipse cx="55" cy="8" rx="12" ry="8"/></g>` : "")
    + (scarf ? s.form(7, `<path d="M-78,40 C-50,66 48,68 78,38 L70,66 C40,92 -42,92 -70,66Z" fill="#e0413a"/><path d="M34,66 L62,60 L74,118 L46,124Z" fill="#c9342f"/>`) + `<path d="M-60,58 l-4,14 M-30,68 l-3,15 M2,71 l0,15 M30,68 l3,15 M46,112 l24,-5 M43,98 l24,-5" stroke="#ffe3c4" stroke-width="5" opacity=".85"/>` : "") + `</g>`;
}
const small = (s, x, y, r, a = 0) => s.form(f1(r * 0.4), `<path transform="rotate(${a} ${x} ${y})" d="M${f1(x - r * 1.36)},${y} C${f1(x - r)},${f1(y - r * 0.4)} ${f1(x - r * 0.7)},${f1(y - r)} ${x},${f1(y - r)} C${f1(x + r * 0.7)},${f1(y - r)} ${f1(x + r)},${f1(y - r * 0.4)} ${f1(x + r * 1.36)},${y} C${f1(x + r)},${f1(y + r * 0.4)} ${f1(x + r * 0.7)},${f1(y + r)} ${x},${f1(y + r)} C${f1(x - r * 0.7)},${f1(y + r)} ${f1(x - r)},${f1(y + r * 0.4)} ${f1(x - r * 1.36)},${y}Z" fill="#ffd633"/>`) + `<ellipse cx="${f1(x - r * 0.3)}" cy="${f1(y - r * 0.45)}" rx="${f1(r * 0.32)}" ry="${f1(r * 0.18)}" fill="#fff" opacity=".6"/>`;
function foliage(s, pts, r0, r1, cols, form = 14) {
  let g = "", l = ""; for (const [x, y, r] of pts) { g += `<circle cx="${x}" cy="${y}" r="${r}" fill="${s.pick(cols)}"/>`; for (let i = 0; i < r / 6; i++) { const a = s.r(0, 6.28), q = Math.sqrt(s.rnd()) * r * 1.12, u = x + Math.cos(a) * q, v = y + Math.sin(a) * q; l += `<path d="M-13,0 Q0,-8 13,0 Q0,8 -13,0Z" transform="translate(${f1(u)} ${f1(v)}) rotate(${f1(s.r(-80, 80))}) scale(${f1(s.r(r0, r1) * 10) / 10})" fill="${mix(s.pick(cols), s.L.rim, s.r(0.05, 0.42))}"/>`; } }
  return s.form(form, g) + l;
}
function stones(s, x, y, w, h, base, size) {
  const id = s.id("st"); s.def(`<clipPath id="${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}"/></clipPath>`); let g = "";
  for (let yy = y; yy < y + h;) { const rh = size * s.r(0.62, 0.86); for (let xx = x - s.r(0, size); xx < x + w;) { const rw = size * s.r(0.8, 1.9); g += `<rect x="${f1(xx + 2)}" y="${f1(yy + 2)}" width="${f1(rw - 4)}" height="${f1(rh - 4)}" rx="${f1(rh * 0.3)}" fill="${mix(mix(base, "#fff1d8", s.r(0, 0.35)), "#5b3a55", s.r(0, 0.25))}"/>`; xx += rw; } yy += rh; }
  return `<g clip-path="url(#${id})"><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${darken(base, 0.35)}"/><g ${s.vol(5)}>${g}</g></g>`;
}

module.exports = [
  () => { // bos dal
    const s = new Scene({ light: [1, -0.8], rim: "#fff0b0", shade: "#3a2468", rimA: 0.95, seed: 70 });
    s.add(s.sky([[0, "#5fb8d8"], [0.45, "#bfe6da"], [0.75, "#fff0c4"]]), s.sun(1060, 130, 40, "#fffbe6", "#ffe09a"));
    s.add(s.cloud(820, 170, 230, "#ffffff", 0.9, "#c9cbe6"));
    s.add(`<rect y="370" width="1200" height="80" fill="${s.lin([[0, "#58b6c6"], [1, "#9fdcd6"]])}"/><path d="M640,392h90M760,406h120M900,388h70M700,424h80M1010,410h90" stroke="#f4ffff" stroke-width="4" opacity=".7" stroke-linecap="round"/>`);
    s.add(s.hill(440, 30, "#b9cf8c", "#7fae6c", 3));
    for (const [x, y, w, h, c] of [[640, 452, 84, 66, "#fff6e6"], [735, 458, 70, 54, "#ffe9cc"], [1080, 462, 110, 90, "#fff6e6"]]) s.add(s.building(x, y, w, h, c, { roof: "#dd7348", cols: 2, rows: 1, lit: 0, glass: "#3f86b0" }));
    s.add(s.pine(850, 470, 130, "#4f8a62"), s.pine(890, 474, 104, "#4f8a62"), s.pine(1040, 474, 120, "#4f8a62"));
    s.add(stones(s, -20, 470, 1240, 116, "#d9bd96", 40), s.form(5, `<rect x="-20" y="456" width="1240" height="20" rx="8" fill="#f0dcb8"/>`));
    s.add(s.plant(940, 458, 100, "#5fa04e", "#d0643c"), s.plant(560, 458, 84, "#5fa04e", "#d0643c"));
    s.add(s.hill(586, 6, "#a8cf62", "#5f9a48", 2));
    s.add(s.lightPatch(620, 640, 420, 110, -100, "#fff6b0", 0.35));
    // iz ve minik ayak izleri
    s.add(`<path d="M420,690 C560,720 760,700 900,640 C960,612 1040,596 1130,590" stroke="#cfe486" stroke-width="42" fill="none" opacity=".75" stroke-linecap="round" ${s.blur(3)}/>`);
    for (let i = 0; i < 8; i++) { const t = i / 7, x = 520 + 540 * t, y = 742 - 128 * t + Math.sin(t * 3.1) * 14 + (i % 2 ? 14 : 0), q = 1 - t * 0.45; s.add(`<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(15 * q)}" ry="${f1(7 * q)}" fill="#4f7a3c" opacity=".7" transform="rotate(-16 ${f1(x)} ${f1(y)})"/>`); }
    // limon agaci
    const cols = ["#4f8f45", "#639f4c", "#3f7f4c"];
    s.add(s.shadow(210, 720, 220, 24, 0.4));
    s.add(foliage(s, [[60, 130, 130], [230, 70, 130], [370, 40, 110], [130, 250, 110], [310, 190, 100]], 0.9, 1.5, cols.map(c => darken(c, 0.22)), 20));
    s.add(s.shape("M150,724 C186,640 182,520 172,420 C160,340 110,290 40,250 L52,232 C120,258 170,290 196,330 C204,250 220,180 250,110 L276,118 C254,190 244,260 242,320 C320,250 470,214 640,206 C690,204 730,214 760,236 C716,226 690,226 650,230 C480,240 330,290 258,384 C250,520 262,640 300,724 C250,708 200,708 150,724Z", s.lin([[0, "#7d5644"], [1, "#a8785a"]], 0, 0, 1, 0), 15));
    s.add(`<path d="M206,690 C214,600 208,500 204,420 M240,690 C230,600 232,500 238,430 M330,300 C420,252 520,230 620,222" stroke="#4f3038" stroke-width="4" fill="none" opacity=".4"/>`);
    // kopuk sap
    s.add(s.form(4, `<path d="M700,218 C716,238 716,262 706,286" stroke="#7d8a3c" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M712,248 C740,232 770,240 786,262 C758,272 730,268 712,248Z" fill="#6fae4c"/><path d="M698,286 l16,-4 l-2,12 l-10,2Z" fill="#f3e6a0"/>`), `<path d="M650,262l-26,-10M660,304l-26,12M744,308l22,14M704,330v26" stroke="#fff6cc" stroke-width="7" stroke-linecap="round" opacity=".9"/>`);
    s.add(foliage(s, [[40, 200, 92], [160, 120, 96], [300, 90, 90], [420, 60, 80], [90, 320, 70], [330, 180, 54]], 0.9, 1.5, cols, 14));
    s.add(foliage(s, [[520, 214, 34], [566, 196, 30]], 0.8, 1.2, cols, 8));
    for (const [x, y, r, a] of [[70, 250, 24, 60], [150, 190, 26, 80], [250, 150, 24, 100], [350, 130, 25, 70], [30, 130, 22, 80], [130, 60, 23, 60], [240, 40, 22, 100], [430, 110, 22, 90], [120, 360, 22, 80], [330, 214, 21, 90]]) s.add(small(s, x, y, r, a));
    // Mert ve Dede
    const m = { ...MERT, x: 880, y: 756, h: 580, face: "left", pose: { lL: [-6, -3], lR: [9, 2], L: [-30, 42], R: [36, 150] }, mood: "surprise", look: [-3, -5], tilt: -14 };
    s.add(s.person(m).svg);
    const o = { ...ORHAN, x: 580, y: 768, h: 530, face: "right", pose: { lL: [-7, -2], lR: [8, 2], L: [-44, 36], R: [0, 0], lean: -4 }, mood: "worried", look: [2, -5], tilt: -14 };
    posed(o, { R: [700, 330, -1] }); s.add(s.person(o).svg);
    s.add(s.form(6, `<path d="M1030,760 L1050,668 H1170 L1190,760Z" fill="#c98f52"/>`), `<path d="M1042,700h136M1036,728h148" stroke="#8a5a34" stroke-width="4" opacity=".6"/>`, small(s, 1074, 660, 24, 10), small(s, 1140, 662, 24, -20), small(s, 1108, 644, 25, 30));
    s.add(s.grass(752, 100, "#7db04e", 32), s.flowers(748, 30, ["#ff7f6b", "#fff", "#c78af0"], 0, 1200, 44), s.grass(812, 70, "#4c7f3c", 58));
    s.add(s.fgLeaves("tr", "#3f7a3c", 130), s.dust(40, 900, 160, 260, 260, "#fff8c8"));
    return s.svg({ tone: ["#ffe27a", 0.14], vignette: 0.36 });
  },
  () => { // limonla cay partisi
    const s = new Scene({ light: [-0.9, -0.9], rim: "#fff2b8", shade: "#2f2a6c", rimA: 0.95, seed: 81 });
    s.add(s.sky([[0, "#7fd0e8"], [1, "#e6f6dc"]], 400), s.glow(60, 40, 520, "#fff4c0", 0.8), s.cloud(760, 90, 240, "#ffffff", 0.9, "#c4d2ec"));
    s.add(s.tree(1080, 420, 380, "#5fa85c"), s.tree(170, 420, 300, "#6fb45c"));
    // delikten gorunen Mert
    const HX = 640, HY = 392;
    const mo = { ...MERT, x: 640, y: 0, h: 560, pose: { lL: [0, 0], lR: [0, 0], L: [10, 40], R: [10, 40] }, mood: "surprise", look: [1, 3], shadow: false, view: "front" };
    const h0 = s.person(mo).head; mo.x += HX - h0[0]; mo.y += HY - 2 - h0[1];
    s.add(`<circle cx="${HX}" cy="${HY}" r="120" fill="#6fa05a"/>`, `<g clip-path="url(#dlk)">${s.person(mo).svg}</g>`); s.def(`<clipPath id="dlk"><circle cx="${HX}" cy="${HY}" r="98"/></clipPath>`);
    let fp = "", ln = ""; const id = s.id("fh");
    s.def(`<mask id="${id}"><rect width="1200" height="800" fill="#fff"/><path d="M${HX - 84},${HY - 20} L${HX - 60},${HY - 74} L${HX - 20},${HY - 64} L${HX + 14},${HY - 92} L${HX + 50},${HY - 66} L${HX + 86},${HY - 24} L${HX + 76},${HY + 40} L${HX + 34},${HY + 72} L${HX - 6},${HY + 60} L${HX - 50},${HY + 78} L${HX - 80},${HY + 36}Z" fill="#000"/></mask>`);
    for (let i = 0; i < 17; i++) { const x = -30 + i * 74, t = 236 + s.r(-8, 8); fp += `<path d="M${x},590 V${f1(t + 18)} L${x + 35},${f1(t)} L${x + 70},${f1(t + 18)} V590Z" fill="${mix("#7fc4bd", s.pick(["#a9dcc8", "#5fa8ac", "#8fd0c4"]), 0.6)}"/>`; ln += `M${x + 20},${f1(t + 40)}v${f1(s.r(60, 240))}M${x + 48},${f1(s.r(320, 420))}v${f1(s.r(50, 130))}`; }
    s.add(`<g mask="url(#${id})">${s.form(6, fp)}<path d="${ln}" stroke="#3f8088" stroke-width="2.6" opacity=".4"/>${s.form(5, `<rect x="-20" y="290" width="1240" height="20" fill="#6fb4b0"/><rect x="-20" y="500" width="1240" height="20" fill="#6fb4b0"/>`)}</g>`);
    // begonvil
    s.add(foliage(s, [[40, 250, 70], [130, 236, 50], [20, 350, 56], [1130, 250, 76], [1190, 340, 70], [1040, 238, 44]], 0.8, 1.3, ["#4f9250", "#66a854"], 12));
    let bg = ""; for (let i = 0; i < 70; i++) { const L = i % 2, x = L ? s.r(-10, 170) : s.r(1010, 1210), y = L ? 210 + s.r(0, 190) * (1 - x / 260) : 210 + s.r(0, 190) * ((x - 960) / 250); bg += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(s.r(7, 13))}" fill="${s.pick(["#f0559a", "#ff7fb4", "#e0408a"])}"/>`; } s.add(s.form(4, bg));
    s.add(s.hill(586, 6, "#9ed063", "#4f9a4c", 2));
    s.add(s.lightPatch(180, 620, 720, 150, 120, "#fbffb0", 0.35), s.shaft(-60, 260, -20, 340, 900, 740, "#fff6c4", 0.35));
    // ortu
    s.add(s.shadow(600, 722, 420, 34, 0.3), s.form(6, `<path d="M250,690 L880,664 L980,754 L200,790Z" fill="#fff7ec"/>`), `<path d="M330,687 L290,784 M460,682 L440,777 M590,677 L595,770 M720,671 L752,763 M838,666 L902,757 M236,716 L910,690 M218,750 L948,722" stroke="#f08a9c" stroke-width="9" opacity=".55"/>`);
    // sandalye ve limon
    const CX = 850;
    s.add(s.shadow(CX + 10, 716, 160, 18, 0.45), s.form(7, `<path d="M${CX - 104},716 l14,-124 h16 l-8,124Z M${CX + 100},716 l-14,-124 h-16 l8,124Z M${CX - 70},690 l8,-96 h14 l-4,96Z M${CX + 66},690 l-8,-96 h-14 l4,96Z" fill="#c9565a"/>`));
    s.add(s.form(7, `<path d="M${CX - 100},596 L${CX - 112},330 h20 L${CX - 78},596Z M${CX + 100},596 L${CX + 112},330 h-20 L${CX + 78},596Z" fill="#d9666a"/><rect x="${CX - 112}" y="346" width="224" height="24" rx="10" fill="#e87a78"/><rect x="${CX - 108}" y="396" width="216" height="18" rx="8" fill="#e87a78"/>`), s.form(8, `<rect x="${CX - 118}" y="584" width="236" height="26" rx="10" fill="#e87a78"/>`));
    s.add(s.shadow(CX, 588, 100, 12, 0.5), lemon(s, CX, 488, 268, { tilt: -4, scarf: true }));
    s.add(`<g transform="translate(${CX - 38} 400) rotate(-14)">${s.form(4, `<path d="M-40,8 C-30,-10 30,-10 40,8 C30,16 -30,16 -40,8Z" fill="#f7efe0"/><path d="M-22,2 C-22,-34 22,-34 22,2Z" fill="#f7efe0"/><path d="M-22,-2 C-10,-8 10,-8 22,-2 v-8 C10,-15 -10,-15 -22,-10Z" fill="#7fb8d8"/>`)}</g>`);
    // cay takimi
    s.add(s.form(6, `<path d="M560,728 C536,728 530,690 544,668 C560,654 610,654 626,668 C640,690 634,728 610,728Z" fill="#7fb8e0"/><path d="M626,682 C654,676 652,664 668,656 L676,664 C664,678 660,702 630,706Z" fill="#7fb8e0"/><path d="M546,676 C516,664 512,708 542,708" stroke="#7fb8e0" stroke-width="10" fill="none"/><path d="M552,664 C560,648 610,648 618,664Z" fill="#9fd0ee"/><circle cx="585" cy="646" r="8" fill="#ffd34a"/>`), `<g fill="#fff"><circle cx="570" cy="694" r="6"/><circle cx="598" cy="700" r="6"/><circle cx="584" cy="682" r="5"/></g>`);
    s.add(s.form(3, `<ellipse cx="744" cy="730" rx="42" ry="10" fill="#fff"/>`), s.cup(744, 726, 44, "#ff9fb4", true), s.form(3, `<ellipse cx="480" cy="752" rx="52" ry="12" fill="#fff"/>`, `<circle cx="462" cy="742" r="13" fill="#d99a52"/><circle cx="486" cy="740" r="13" fill="#e2a860"/><circle cx="502" cy="746" r="12" fill="#d99a52"/>`));
    // Defne
    const d = { ...DEFNE, x: 330, y: 716, h: 760, pose: { lean: 6, seat: true, lL: [84, 74], lR: [92, 78], L: [0, 0], R: [0, 0] }, mood: "smile", look: [4, 0], tilt: 5 };
    posed(d, { R: [470, 520], L: [440, 600] });
    d.prop = { R: (x, y) => s.form(4, `<path d="M${x - 8},${y - 34} h40 c0,24 -8,34 -14,34 h-12 c-6,0 -14,-10 -14,-34Z" fill="#ff9fb4"/><path d="M${x - 8},${y - 26} c-16,0 -14,20 2,18" stroke="#ff9fb4" stroke-width="5" fill="none"/>`) };
    const dp = s.person(d);
    s.add(s.shadow(400, 744, 190, 18, 0.4), pigtails(s, dp, "#3a221e", "#e0413a"), dp.svg);
    s.add(s.form(4, `<rect x="640" y="752" width="70" height="13" rx="6" fill="#e0413a" transform="rotate(-12 675 758)"/>`));
    s.add(s.grass(782, 110, "#6fb04a", 34), s.flowers(770, 34, ["#ffffff", "#ffd84a", "#ff9fc0"], 0, 1200, 30), s.grass(818, 60, "#3f8040", 58));
    s.add(`<g ${s.vol(2)}><path d="M520,250 C500,226 478,236 484,256 C488,268 508,266 520,254 C532,266 552,268 556,256 C562,236 540,226 520,250Z" fill="#ff9a3c"/></g><path d="M520,246v18" stroke="#3a221e" stroke-width="4" stroke-linecap="round"/>`);
    s.add(s.fgLeaves("bl", "#2f7a48", 140));
    return s.svg({ tone: ["#fff08a", 0.12], vignette: 0.34 });
  },
  () => { // fuar cadiri
    const s = new Scene({ light: [0.5, -1], rim: "#ffe9b0", shade: "#4a1a50", rimA: 0.95, shadeA: 0.5, seed: 93 });
    s.add(s.sky([[0, "#ffe6b0"], [1, "#fff4d8"]]), s.glow(650, 340, 700, "#fff0c0", 0.9));
    s.add(s.hill(470, 24, "#c4d690", "#94bb74", 3), s.building(420, 500, 90, 80, "#fff2dc", { roof: "#dd7348", cols: 2, rows: 1, lit: 0 }), s.building(760, 500, 110, 96, "#ffe6c4", { roof: "#dd7348", cols: 2, rows: 2, lit: 0 }), s.tree(600, 510, 170, "#86b464"));
    s.add(`<g opacity=".8">${s.crowd(550, 13, "#b98a7a", 74, 330, 930)}</g>`);
    // cadir tavani
    const N = 14, red = "#d8433c", cr = "#fff3da"; let tn = "", vl = "";
    for (let i = 0; i < N; i++) { const a = -80 + 1360 * i / N, b = -80 + 1360 * (i + 1) / N, ta = 520 + 160 * i / N, tb = 520 + 160 * (i + 1) / N; tn += `<path d="M${f1(ta)},-60 L${f1(tb)},-60 Q${f1((tb + b) / 2)},120 ${f1(b)},232 L${f1(a)},232 Q${f1((ta + a) / 2)},120 ${f1(ta)},-60Z" fill="${i % 2 ? cr : red}"/>`; vl += `<path d="M${f1(a)},224 H${f1(b)} V252 Q${f1((a + b) / 2)},296 ${f1(a)},252Z" fill="${i % 2 ? red : cr}"/>`; }
    s.add(s.form(20, tn), s.form(7, vl), `<rect x="-20" y="220" width="1240" height="10" fill="#f3c25a"/>`);
    let sl = ""; for (const [x, w] of [[-40, 62], [22, 44], [66, 30]]) sl += `<path d="M${x},230 H${x + w} L${x + w - 14},640 H${x - 20}Z" fill="${x === 22 ? cr : red}"/><path d="M${1200 - x},230 H${1200 - x - w} L${1200 - x - w + 14},640 H${1220 - x}Z" fill="${x === 22 ? cr : red}"/>`; s.add(s.form(12, sl));
    s.add(s.form(6, `<rect x="112" y="150" width="20" height="500" fill="#a86f44"/><rect x="1068" y="150" width="20" height="500" fill="#a86f44"/>`));
    // ampuller
    let bl = "", gl = ""; for (let i = 0; i < 13; i++) { const t = i / 12, x = 122 + 956 * t, y = 262 + 200 * t * (1 - t); bl += `<circle cx="${f1(x)}" cy="${f1(y + 14)}" r="9" fill="#fff6cc"/>`; gl += s.glow(f1(x), f1(y + 14), 46, "#ffd98a", 0.8); }
    s.add(`<path d="M122,262 Q600,362 1078,262" stroke="#7a4a3a" stroke-width="3" fill="none"/>`, gl, bl);
    s.add(`<rect y="596" width="1200" height="210" fill="${s.lin([[0, "#d9b074"], [1, "#a8743f"]])}"/>`, s.lightPatch(330, 640, 560, 120, 60, "#fff6c4", 0.5));
    // tezgahlar
    const stall = (x, w, c) => { let g = s.shadow(x + w / 2, 694, w * 0.55, 16, 0.4) + s.shape(`M${x},540 h${w} v146 q${-w / 8},-12 ${-w / 4},2 q${-w / 8},-12 ${-w / 4},2 q${-w / 8},-12 ${-w / 4},2 q${-w / 8},-12 ${-w / 4},0Z`, c, 10) + s.form(5, `<rect x="${x - 10}" y="528" width="${w + 20}" height="20" rx="5" fill="#fff6e4"/>`); for (let r = 0; r < 3; r++) for (let i = 0; i < 6 - r; i++) g += small(s, f1(x + w * 0.16 + (i + r * 0.5) * w * 0.135) * 1, f1(516 - r * 27) * 1, 17, s.r(-30, 30) | 0); return g; };
    s.add(stall(-10, 300, "#4f9a86"), stall(920, 300, "#4f9a86"));
    // altin kupa
    s.add(s.glow(1000, 390, 130, "#ffe07a", 0.6));
    // seyirciler
    s.add(s.person({ ...HATICE, x: 250, y: 700, h: 430, pose: { L: [30, 130], R: [34, 138], lL: [-3, -1], lR: [4, 1] }, mood: "smile", look: [3, -3] }).svg);
    s.add(s.person({ ...MERT, x: 350, y: 720, h: 500, pose: { L: [-140, -165], R: [146, 166], lL: [-9, -3], lR: [10, 3] }, mood: "laugh", tilt: -6 }).svg);
    s.add(s.person({ x: 780, y: 672, h: 420, face: "left", skin: "brown", hair: { style: "curly", color: "#2a1a1c" }, top: { type: "shirt", color: "#4f8fc0" }, pose: { L: [30, 124], R: [36, 132], lL: [-3, -1], lR: [4, 1] }, mood: "smile", look: [-3, -2] }).svg);
    // Dede, omuzlarinda Defne ve limon
    const o = { ...ORHAN, hat: null, x: 560, y: 794, h: 530, pose: { lL: [-12, -8], lR: [13, 3], L: [0, 0], R: [0, 0] }, mood: "laugh" };
    const b = s.person({ ...o }), D = { ...DEFNE, x: b.head[0] - 6, y: b.head[1] + 26, h: 460, view: "front", pose: { seat: true, lL: [-10, 0], lR: [10, 0], L: [0, 0], R: [0, 0] }, mood: "laugh" };
    const LX = D.x + 2, LY = D.y - 246;
    posed(D, { L: [LX - 62, LY + 48, -1], R: [LX + 62, LY + 48, 1] });
    posed(o, { L: [D.x - 44, D.y + 112, -1], R: [D.x + 62, D.y + 114, 1] });
    const dp = s.person({ ...D, shadow: false });
    s.add(s.shadow(560, 790, 130, 16), s.glow(LX, LY, 260, "#ffe98a", 0.55), lemon(s, LX, LY, 210, { tilt: -5 }), pigtails(s, dp, "#3a221e", "#e0413a"), dp.svg);
    s.add(s.person(o).svg);
    const kid = sx => s.form(6, `<path d="${capsule(D.x + sx * 0.8, D.y + 12, 17, D.x + sx, D.y + 74, 13)}" fill="#ffd02e"/><path d="${capsule(D.x + sx, D.y + 78, 10, D.x + sx, D.y + 122, 8)}" fill="#eebb93"/><path d="${capsule(D.x + sx - 2, D.y + 134, 10, D.x + sx + 14, D.y + 138, 8)}" fill="#ffb400"/>`);
    s.add(kid(-44), kid(54), s.form(5, ...[-44, 54].map(a => `<path d="${capsule(D.x + a - 12, D.y + 106, 8, D.x + a + 12, D.y + 103, 8)}" fill="#d99a6c"/>`)));

    // hakem
    const y = { ...YILDIZ, x: 965, y: 850, h: 660, face: "left", pose: { lL: [-4, -1], lR: [5, 1], L: [16, 92], R: [30, 112] }, mood: "surprise", look: [-4, -5], tilt: -10, prop: { L: (a, c) => s.form(4, `<path d="M${a - 44},${c - 58} l66,-10 l12,78 l-66,10Z" fill="#fff7e4"/><path d="M${a - 44},${c - 58} l66,-10 l2,12 l-66,10Z" fill="#e0413a"/>`), R: (a, c) => s.form(2, `<path d="M${a - 14},${c + 4} L${a + 20},${c - 44} l8,5 L${a - 6},${c + 9}Z" fill="#ffcf4a"/>`) } };
    s.add(s.person(y).svg);
    s.add(`<g ${s.blur(5)}>${[[40, 780, 46], [120, 806, 50], [-20, 800, 50], [1190, 800, 50], [1120, 816, 44]].map(([a, c, r]) => `<circle cx="${a}" cy="${c}" r="${r}" fill="#f2b92a"/>`).join("")}</g>`);
    return s.svg({ tone: ["#ffbf5a", 0.16], vignette: 0.4 });
  }
];
