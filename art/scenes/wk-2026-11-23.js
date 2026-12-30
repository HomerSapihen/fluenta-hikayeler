// Signal Hill
const { Scene, mix, lighten, darken, mapPath, capsule, f1, rad } = require("../kit.js");

const ECE = { age: "teen", skin: "light", hair: { style: "pony", color: "#33211f" }, top: { type: "jacket", color: "#ef7a2e", inner: "#fbe6c8", accent: "#ffd9a0" }, bottom: { color: "#3f4f7c" }, boots: "#5a3a30" };
const KEREM = { age: "child", skin: "light", hair: { style: "messy", color: "#4a2d20" }, top: { type: "tee", color: "#ffd23f" }, bottom: { color: "#4a5f8a" }, shoes: "#c9483c" };
const HAMDI = { age: "old", skin: "tan", build: "broad", hair: { style: "crop", color: "#d6d2d2" }, brow: "#bdb7b8", beard: { type: "mustache", color: "#e2dedc" }, hat: { type: "flat", color: "#8b8f9b" }, top: { type: "vest", color: "#6a4a58", sleeve: "long", sleeveColor: "#c9d3dc" }, bottom: { color: "#4a4250" }, boots: "#3a2c34" };
const ALI = { skin: "tan", build: "broad", hair: { style: "crop", color: "#2a1c1c" }, beard: { type: "stubble", color: "#2a1c1c" }, top: { type: "coat", color: "#ece0cb", inner: "#c9d6de", accent: "#a48a68" }, bottom: { color: "#5b5060" }, boots: "#3f3038" };
const GUL = { age: "old", skin: "light", build: "round", hair: { style: "headscarf", color: "#8a4fb0", accent: "#f0c85a" }, top: { type: "coat", color: "#3f7f80", inner: "#e8dcd0", accent: "#dff0ea" }, bottom: { type: "skirt", color: "#5a3f6a" }, boots: "#3a2c3a" };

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
const PH = "#aef4ff";
/* Isildayan telefon, yuzu bize donuk */
function phone(s, x, y, h, a = 0, bar = 0.5) {
  const w = h * 0.54;
  return s.glow(f1(x), f1(y), f1(h * 5), "#7fdcff", 0.55) + `<g transform="rotate(${a} ${f1(x)} ${f1(y)})"><rect x="${f1(x - w / 2)}" y="${f1(y - h / 2)}" width="${f1(w)}" height="${f1(h)}" rx="${f1(h * 0.1)}" fill="#1c1a30"/><rect x="${f1(x - w * 0.42)}" y="${f1(y - h * 0.43)}" width="${f1(w * 0.84)}" height="${f1(h * 0.86)}" rx="${f1(h * 0.05)}" fill="${s.lin([[0, "#e6fdff"], [1, "#6fd0f5"]])}"/><rect x="${f1(x - w * 0.3)}" y="${f1(y - h * 0.03)}" width="${f1(w * 0.6)}" height="${f1(h * 0.08)}" rx="${f1(h * 0.04)}" fill="#fff"/><rect x="${f1(x - w * 0.3)}" y="${f1(y - h * 0.03)}" width="${f1(w * 0.6 * bar)}" height="${f1(h * 0.08)}" rx="${f1(h * 0.04)}" fill="#2f7fe0"/></g>` + s.glow(f1(x), f1(y), f1(h * 1.4), "#d8fbff", 0.7);
}
/* Cay ocaklari: yuvarlak cali siralari */
function teaRows(s, y0, y1, rows, color, curve = 40, k = 1) {
  let out = "";
  for (let r = 0; r < rows; r++) {
    const t = r / Math.max(1, rows - 1), yy = y0 + (y1 - y0) * Math.pow(t, 1.35), q = (9 + 34 * t) * k; let g = "", h = "";
    for (let x = -40; x < 1240; x += q * 1.05) { const u = (x - 600) / 600, by = yy - curve * (1 - u * u) + s.r(-3, 3), rr = q * s.r(0.85, 1.15); g += `<ellipse cx="${f1(x)}" cy="${f1(by)}" rx="${f1(rr)}" ry="${f1(rr * 0.72)}" fill="${mix(color, lighten(color, 0.3), s.rnd() * 0.6)}"/>`; if (t > 0.3) for (let j = 0; j < 3; j++) { const lx = x + s.r(-0.7, 0.7) * q, ly = by - s.r(0.1, 0.62) * q; h += `M${f1(lx)},${f1(ly)} q${f1(q * 0.12)},${f1(-q * 0.2)} ${f1(q * 0.28)},${f1(-q * 0.16)} q${f1(-q * 0.08)},${f1(q * 0.18)} ${f1(-q * 0.28)},${f1(q * 0.16)}Z`; } }
    out += `<g ${s.vol(f1(3 + 8 * t * k))}>${g}</g><path d="${h}" fill="${lighten(color, 0.45)}" opacity=".6"/>`;
  }
  return out;
}
/* Yosunlu tas su deposu */
function tank(s, x, y, w, h) {
  const id = s.id("tk"); s.def(`<clipPath id="${id}"><rect x="${x}" y="${y - h}" width="${w}" height="${h}" rx="8"/></clipPath>`);
  let g = ""; for (let yy = y - h, r = 0; yy < y; r++) { const rh = h / 4.2; for (let xx = x - s.r(0, 50); xx < x + w;) { const rw = s.r(50, 100) * w / 340; g += `<rect x="${f1(xx + 2)}" y="${f1(yy + 2)}" width="${f1(rw - 4)}" height="${f1(rh - 4)}" rx="9" fill="${mix(mix("#8b8f9c", "#c9c7c0", s.rnd() * 0.5), "#4a4a70", s.rnd() * 0.4)}"/>`; xx += rw; } yy += rh; }
  let m = ""; for (let i = 0; i < 22; i++) { const mx = x + s.r(0, w), q = s.r(10, 26); m += `<ellipse cx="${f1(mx)}" cy="${f1(y - h + s.r(-4, 10))}" rx="${f1(q)}" ry="${f1(q * 0.5)}" fill="${mix("#5f9a4c", "#86b85a", s.rnd())}"/>`; }
  for (let i = 0; i < 12; i++) m += `<ellipse cx="${f1(x + s.r(0, w))}" cy="${f1(y - s.r(-4, 16))}" rx="${f1(s.r(14, 30))}" ry="8" fill="#4f8248"/>`;
  return s.shadow(x + w / 2, y, w * 0.58, 18, 0.5) + `<g clip-path="url(#${id})"><rect x="${x}" y="${y - h}" width="${w}" height="${h}" fill="#4a4d66"/><g ${s.vol(6)}>${g}</g></g>` + s.form(6, `<rect x="${x - 12}" y="${y - h - 16}" width="${w + 24}" height="24" rx="6" fill="#a9acb4"/>`) + s.form(4, m);
}
function bamboo(s, x1, y1, x2, y2, w = 11) {
  const L = Math.hypot(x2 - x1, y2 - y1), a = Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI; let n = "";
  for (let i = 1; i < L / 62; i++) n += `<rect x="${i * 62}" y="${-w * 0.66}" width="5" height="${w * 1.32}" rx="2" fill="#8a7a36"/>`;
  return `<g transform="translate(${x1} ${y1}) rotate(${f1(a)})">` + s.form(3.4, `<rect y="${-w / 2}" width="${f1(L)}" height="${w}" rx="${w / 2}" fill="#d8c46a"/>`, n) + `</g>`;
}

module.exports = [
  () => { // alacakaranlikta elma agaci
    const s = new Scene({ light: [0.8, -0.8], rim: "#ffc590", shade: "#251a5c", rimA: 0.95, shadeA: 0.52, seed: 12 });
    s.add(s.sky([[0, "#34488f"], [0.32, "#8c6bb0"], [0.55, "#f0937e"], [0.72, "#ffd19a"], [1, "#ffe0b4"]]), s.stars(46, 220, "#fff4de"), s.glow(880, 430, 560, "#ffb56e", 0.75));
    s.add(s.cloud(960, 250, 300, "#ffb59a", 0.75, "#8f6aa8"), s.cloud(520, 180, 220, "#e59aa8", 0.6, "#7f62a8"));
    s.add(s.mountains(520, 190, "#6f63a4", { n: 9, base: 540, fade: "#f0a58c" }), s.mist(430, 150, "#ffd0a4", 0.7));
    s.add(s.hill(530, 26, "#6f8f7c", "#3f6a66", 3), teaRows(s, 570, 660, 4, "#3f7f62", 26), s.hill(676, 8, "#5f8f58", "#2f5548", 2));
    // ev ve pencerede dede
    s.add(s.shape("M-30,300 H330 V720 H-30Z", s.lin([[0, "#8f6a86"], [1, "#5f4470"]]), 24));
    let bd = ""; for (let i = 0; i < 9; i++) bd += `M-30,${330 + i * 44}H330`; s.add(`<path d="${bd}" stroke="#4a3260" stroke-width="3" opacity=".5"/>`);
    s.add(s.shape("M-60,310 L-60,200 L170,150 L392,300 L380,326 L-60,326Z", s.lin([[0, "#a3525a"], [1, "#6f3350"]]), 16), s.form(6, `<rect x="60" y="120" width="52" height="86" fill="#7a4a58"/>`), `<path d="M88,112 C70,80 112,66 92,30 C84,10 108,-6 100,-30" stroke="#f3d9d0" stroke-width="20" fill="none" opacity=".3" stroke-linecap="round" ${s.blur(8)}/>`);
    s.add(s.glow(176, 470, 380, "#ffb85a", 0.6));
    const hm = s.person({ ...HAMDI, x: 84, y: 492, h: 500, pose: { L: [0, 0], R: [20, 130], lL: [0, 0], lR: [0, 0] }, mood: "smile", look: [4, -3], shadow: false, tilt: -6 });
    s.add(s.window(80, 382, 190, 180, `<rect width="190" height="180" fill="${s.lin([[0, "#ffd98a"], [1, "#ffb457"]])}"/><rect x="130" y="24" width="44" height="54" fill="#c9824a"/><rect x="136" y="30" width="32" height="42" fill="#ffe9bd"/>${hm.svg}`, { frame: "#f0dcc0", cols: 1, rows: 1 }));
    s.add(s.form(5, `<path d="M70,590 h212 l-12,34 h-188Z" fill="#9a5a48"/>`), s.flowers(574, 20, ["#ff8f8b", "#ffd07a", "#fff0e6"], 82, 268, 18));
    s.add(`<path d="M282,600 L560,800 L120,800 L70,640Z" fill="#ffb45a" opacity=".2" style="mix-blend-mode:screen" ${s.blur(16)}/>`);
    // elma agaci
    s.add(s.shadow(770, 742, 230, 24, 0.45));
    const leaf = ["#3f7f58", "#4f9258", "#2f6a58"];
    let back = ""; for (let i = 0; i < 26; i++) { const a = s.r(0, 6.28), q = Math.sqrt(s.rnd()); back += `<circle cx="${f1(800 + Math.cos(a) * q * 330)}" cy="${f1(180 + Math.sin(a) * q * 170)}" r="${f1(s.r(60, 100))}" fill="${darken(s.pick(leaf), 0.25)}"/>`; }
    s.add(s.form(22, back));
    s.add(s.shape("M716,744 C748,690 742,600 734,520 C728,470 690,440 600,410 L606,392 C680,404 730,424 752,452 C756,380 740,300 720,220 L752,214 C776,290 792,340 796,420 C830,392 900,378 1010,384 L1012,404 C920,404 850,424 822,476 C812,560 824,680 862,744 C820,732 760,732 716,744Z", s.lin([[0, "#7a5048"], [1, "#4a2f3c"]], 0, 0, 1, 0), 16));
    s.add(`<path d="M762,700 C776,640 770,560 764,500 M796,690 C790,620 794,560 790,500" stroke="#2f1c30" stroke-width="4" fill="none" opacity=".45"/>`);
    // Ece dalda
    const e = { ...ECE, x: 930, y: 390, h: 348, pose: { lean: 3, lL: [-10, -6], lR: [12, 4], L: [0, 0], R: [166, 176] }, mood: "worried", look: [2, -5], tilt: -14 };
    e.pose.L = [-34, 30];
    const ep = s.person({ ...e, shadow: false, prop: { R: (x, y) => phone(s, x + 4, y - 18, 40, 10, 0.08) }, frontProp: true });
    s.add(ep.svg);
    // on yapraklar ve elmalar
    const clump = (x, y, r, n) => { let g = ""; for (let i = 0; i < n; i++) { const a = s.r(0, 6.28), q = Math.sqrt(s.rnd()) * r; g += `<circle cx="${f1(x + Math.cos(a) * q)}" cy="${f1(y + Math.sin(a) * q * 0.6)}" r="${f1(r * s.r(0.3, 0.5))}" fill="${s.pick(leaf)}"/>`; } let l = ""; for (let i = 0; i < n * 3; i++) { const a = s.r(0, 6.28), q = Math.sqrt(s.rnd()) * r * 1.2, u = x + Math.cos(a) * q, v = y + Math.sin(a) * q * 0.7; l += `<ellipse cx="${f1(u)}" cy="${f1(v)}" rx="10" ry="5" fill="${mix(s.pick(leaf), "#ffc58a", s.r(0.05, 0.4))}" transform="rotate(${f1(s.r(-70, 70))} ${f1(u)} ${f1(v)})"/>`; } return s.form(12, g) + l; };
    s.add(clump(610, 330, 90, 10), clump(690, 190, 100, 12), clump(1090, 380, 80, 9), clump(780, 96, 110, 12), clump(1120, 200, 90, 9));
    for (const [x, y] of [[570, 372], [640, 300], [706, 236], [1068, 420], [1130, 350], [760, 130], [1100, 226], [850, 60], [655, 380]]) s.add(s.form(5, `<circle cx="${x}" cy="${y}" r="15" fill="#e2453c"/>`), `<path d="M${x},${y - 13} q2,-8 7,-11" stroke="#4a2f2c" stroke-width="3" fill="none"/>`);
    // Kerem ekmekle
    s.add(s.person({ ...KEREM, x: 520, y: 752, h: 560, pose: { L: [-10, 2], R: [36, 128], lL: [-5, -2], lR: [7, 2] }, mood: "think", look: [4, -4], tilt: -14, prop: { R: (x, y) => s.form(4, `<path d="M${x - 14},${y - 26} C${x - 16},${y - 44} ${x + 30},${y - 44} ${x + 28},${y - 24} L${x + 24},${y + 2} L${x - 10},${y + 2}Z" fill="#d99a52"/><path d="M${x - 9},${y - 24} C${x - 10},${y - 36} ${x + 24},${y - 36} ${x + 23},${y - 22} L${x + 19},${y - 3} L${x - 6},${y - 3}Z" fill="#fbe6bd"/>`) } }).svg);
    s.add(s.grass(760, 100, "#4f8a58", 34), s.flowers(748, 18, ["#ffd8a8", "#ff9f8b", "#fff"], 300, 1200, 40), s.grass(812, 70, "#254f4a", 60));
    s.add(s.dust(26, 330, 560, 640, 140, "#ffe48a"));
    return s.svg({ tone: ["#ff8a6a", 0.12], vignette: 0.45 });
  },
  () => { // yagmurlu gece, sirik havada
    const s = new Scene({ light: [0.5, -1], rim: "#9fe6ff", shade: "#0c1044", rimA: 0.95, shadeA: 0.6, seed: 24 });
    s.add(s.sky([[0, "#0f1c4c"], [0.5, "#26447f"], [0.8, "#4a7a9c"], [1, "#6f9ea8"]]));
    s.add(`<g ${s.blur(9)}>`, s.cloud(220, 170, 460, "#4f6fa8", 0.8, "#24386f"), s.cloud(1010, 150, 500, "#45649f", 0.8, "#24386f"), s.cloud(640, 50, 420, "#3a578f", 0.7, "#1a2a5c"), `</g>`);
    s.add(s.hill(440, 70, "#35578c", "#3f6a8c", 3), s.hill(500, 40, "#3b6a88", "#2f5f78", 4), s.mist(400, 190, "#8fc4cc", 0.55));
    // koy isiklari asagida
    let vl = ""; for (let i = 0; i < 34; i++) { const x = s.r(40, 520), y = s.r(505, 548); vl += `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(s.r(4, 8))}" height="${f1(s.r(5, 8))}" fill="${s.pick(["#ffd27a", "#ffb65a", "#ffe6a8"])}"/>`; }
    s.add(s.hill(540, 20, "#2f5f70", "#1f4058", 3), vl, s.glow(260, 526, 240, "#ffb65a", 0.35));
    s.add(teaRows(s, 580, 740, 5, "#2f7a62", 40));
    s.add(s.hill(740, 10, "#3f7f5c", "#1a3a44", 2));
    s.add(tank(s, 730, 748, 340, 190));
    s.add(s.glow(560, 90, 620, "#6fd6ff", 0.5));
    s.add(`<path d="M480,110 L640,110 L860,800 L230,800Z" fill="${s.lin([[0, "#aef0ff", 0.34], [1, "#aef0ff", 0]])}" style="mix-blend-mode:screen" ${s.blur(18)}/>`);
    s.add(s.rain(120, 0.3, -12, "#cfeeff"));
    // Dede ve omzunda Kerem
    const dh = { ...HAMDI, x: 450, y: 770, h: 600, pose: { lL: [-9, -4], lR: [9, 3], L: [0, 0], R: [0, 0] }, mood: "worried", look: [2, -4] };
    const base = s.person({ ...dh }), K = { ...KEREM, x: base.head[0] - 4, y: base.head[1] + 34, h: 590, pose: { seat: true, lean: -2, lL: [-14, -4], lR: [-10, -4], L: [0, 0], R: [0, 0] }, mood: "smile", look: [3, -5], tilt: -14 };
    posed(K, { R: [548, 300, -1], L: [552, 336, -1] });
    posed(dh, { L: [K.x - 34, K.y + 128, -1], R: [K.x + 62, K.y + 128, 1] });
    const kid = sx => s.form(6, `<path d="${capsule(K.x + sx * 0.8, K.y + 22, 17, K.x + sx, K.y + 84, 14)}" fill="#4a5f8a"/><path d="${capsule(K.x + sx, K.y + 84, 13, K.x + sx - 2, K.y + 136, 11)}" fill="#4a5f8a"/><path d="${capsule(K.x + sx - 4, K.y + 150, 11, K.x + sx + 16, K.y + 154, 9)}" fill="#c9483c"/>`);
    const dp = s.person(dh), kp = s.person(K);
    s.add(bamboo(s, 536, 470, 566, 96, 12));
    s.add(kp.svg, dp.svg, kid(-42), kid(54), s.form(5, ...[[-40, -4], [52, 4]].map(([a, b]) => `<path d="${capsule(K.x + a - 14, K.y + 122 + b, 8, K.x + a + 12, K.y + 118 + b, 8)}" fill="#d99a6c"/>`)));
    s.add(phone(s, 568, 74, 66, 5, 0.4), `<path d="M548,108 q18,8 38,1 M548,116 q18,8 36,1" stroke="#fff3d0" stroke-width="3.4" fill="none"/>`);
    // Ece depoda isaret ediyor
    const e = { ...ECE, x: 850, y: 552, h: 520, face: "left", pose: { lL: [-7, -3], lR: [9, 2], L: [-24, 30], R: [138, 150], lean: -3 }, mood: "laugh", tilt: -10 };
    s.add(s.person(e).svg);
    // fener ve sandalye
    s.add(s.form(5, `<path d="M1108,770 l40,-120 M1186,770 l-52,-120 M1100,712 h90" stroke="#b0563f" stroke-width="9" stroke-linecap="round" fill="none"/><path d="M1096,704 h100 v12 h-100Z M1136,650 l-10,-84 h64 l6,84Z" fill="#d9764f"/>`));
    s.add(s.glow(160, 742, 260, "#ffc66a", 0.75), s.form(5, `<path d="M136,756 v-46 h50 v46Z" fill="#ffe7a0"/><path d="M130,706 h62 l-12,-16 h-38Z M130,756 h62 v10 h-62Z" fill="#5a4a5c"/><path d="M144,690 q17,-28 34,0" stroke="#5a4a5c" stroke-width="5" fill="none"/>`), s.glow(161, 734, 60, "#fff4cc", 0.9));
    s.add(s.grass(782, 80, "#3f8a62", 34), s.grass(815, 60, "#12303c", 60));
    s.add(`<g ${s.blur(6)}>${[60, 180, 1050, 1170].map(x => `<ellipse cx="${x}" cy="800" rx="90" ry="44" fill="#123440"/>`).join("")}</g>`);
    return s.svg({ tone: ["#6fc8ff", 0.12], vignette: 0.55 });
  },
  () => { // bekleyis
    const s = new Scene({ light: [-0.2, -1], rim: "#bdf0ff", shade: "#14103f", rimA: 0.9, shadeA: 0.58, seed: 39 });
    s.add(s.sky([[0, "#1a1c4c"], [0.55, "#33457c"], [1, "#5a7894"]]));
    s.add(`<g ${s.blur(10)}>`, s.cloud(180, 150, 480, "#4f5a98", 0.8, "#272c60"), s.cloud(1020, 140, 500, "#48538f", 0.8, "#272c60"), `</g>`);
    s.add(s.hill(400, 40, "#2f5a70", "#1f3f56", 3), s.mist(330, 160, "#7fb0c0", 0.45), teaRows(s, 470, 640, 5, "#2f7260", 30, 1.1));
    // minibus farlari asagida
    s.add(`<g transform="translate(1200 -6) scale(-1 1)">`, s.form(6, `<path d="M1010,470 v-52 q4,-22 26,-22 h104 q16,0 20,18 l6,56Z" fill="#e9e2d2"/><path d="M1024,440 v-26 h40 v26Z M1072,440 v-26 h36 v26Z M1116,440 v-26 h26 l5,26Z" fill="#5f86a8"/><path d="M1010,452 h154 v8 h-154Z" fill="#c9463f"/>`), `<circle cx="1036" cy="470" r="13" fill="#1a1830"/><circle cx="1130" cy="470" r="13" fill="#1a1830"/>`);
    s.add(s.glow(1012, 456, 230, "#ffe6a0", 0.9), `<path d="M1012,446 L1012,464 L200,620 L160,430Z" fill="${s.lin([[0, "#ffe9b0", 0], [1, "#ffe9b0", 0.5]], 0, 0, 1, 0)}" style="mix-blend-mode:screen" ${s.blur(12)}/>`, s.glow(1012, 456, 60, "#fffbe6", 1), `</g>`);
    s.add(s.hill(650, 8, "#3f7560", "#17303f", 2));
    s.add(tank(s, 760, 752, 270, 150));
    s.add(s.rain(150, 0.34, -8, "#cfe8ff"));
    const PX = 590;
    s.add(s.glow(PX, 190, 640, "#66cfff", 0.55), `<path d="M${PX - 90},190 L${PX + 90},190 L${PX + 430},800 L${PX - 430},800Z" fill="${s.lin([[0, "#b8f2ff", 0.3], [1, "#b8f2ff", 0]])}" style="mix-blend-mode:screen" ${s.blur(20)}/>`);
    // arkadakiler
    s.add(s.person({ ...HAMDI, x: 478, y: 716, h: 480, pose: { L: [-8, 6], R: [8, 96], lL: [-4, -1], lR: [5, 1] }, mood: "calm", look: [3, -4], tilt: -10 }).svg);
    // sirik, Gul depoda ortuyu tutuyor
    s.add(bamboo(s, PX, 770, PX, 150, 14));
    const g = { ...GUL, x: 868, y: 590, h: 440, face: "left", pose: { lL: [-6, -2], lR: [7, 2], L: [0, 0], R: [0, 0] }, mood: "worried", look: [-4, -2] };
    posed(g, { R: [776, 286], L: [768, 280] }); s.add(s.person(g).svg);
    // Kerem dede omzu yerine sirigi tutuyor
    const hm = { ...KEREM, x: 676, y: 768, h: 520, face: "left", pose: { lL: [-7, -2], lR: [8, 2], L: [0, 0], R: [0, 0] }, mood: "surprise", look: [-3, -5], tilt: -16 };
    posed(hm, { R: [PX + 6, 560], L: [PX + 4, 610] }); s.add(s.person(hm).svg);
    // telefon ve ortu
    s.add(phone(s, PX, 208, 104, 0, 0.99));
    s.add(`<path d="M${PX - 240},246 Q${PX - 130},150 ${PX},104 Q${PX + 130},150 ${PX + 214},300 Q${PX + 150},262 ${PX + 96},272 Q${PX + 40},232 ${PX},240 Q${PX - 60},232 ${PX - 110},264 Q${PX - 170},236 ${PX - 240},246Z" fill="#d6f4ff" opacity=".3" ${s.vol(8)}/><path d="M${PX},104 Q${PX - 50},170 ${PX - 110},264 M${PX},104 Q${PX + 60},170 ${PX + 96},272 M${PX},104 Q${PX + 6},170 ${PX},240" stroke="#f2fdff" stroke-width="3" fill="none" opacity=".6"/>`);
    // Ali guc kaynagi tutuyor
    const al = { ...ALI, x: 300, y: 880, h: 730, pose: { lL: [-4, -1], lR: [5, 1], L: [10, 30], R: [0, 0] }, mood: "calm", look: [4, -5], tilt: -12 };
    posed(al, { R: [448, 420] });
    al.prop = { R: (x, y) => s.form(4, `<rect x="${x - 14}" y="${y - 52}" width="32" height="60" rx="6" fill="#f0f3f8"/>`) + `<circle cx="${x - 4}" cy="${y - 38}" r="3" fill="#5fe08a"/><circle cx="${x + 6}" cy="${y - 38}" r="3" fill="#5fe08a"/>` + `<path d="M${x + 2},${y - 52} C${x + 10},${y - 140} ${PX - 60},${y - 60} ${PX - 6},262" stroke="#f4f6fb" stroke-width="4" fill="none"/>` };
    s.add(s.person(al).svg);
    // Ece on planda
    s.add(s.person({ ...ECE, x: 1070, y: 1010, h: 940, face: "left", pose: { lL: [0, 0], lR: [0, 0], L: [24, 142], R: [30, 150] }, mood: "worried", look: [-6, -7], tilt: -14 }).svg);
    s.add(`<g ${s.blur(7)}>${[30, 150, 260, 1100, 1200].map((x, i) => `<ellipse cx="${x}" cy="${806 - (i % 2) * 14}" rx="100" ry="52" fill="#112c38"/>`).join("")}</g>`);

    return s.svg({ tone: ["#7fb8ff", 0.1], vignette: 0.55 });
  }
];
