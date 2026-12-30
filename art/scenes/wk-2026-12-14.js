// The Fog Choir
const { Scene, mix, lighten, darken, mapPath, capsule, f1, rad } = require("../kit.js");

const NURTEN = { age: "old", skin: "light", build: "avg", hair: { style: "bun", color: "#b7b4c0" }, brow: "#8d8a98", top: { type: "coat", color: "#7d3a68", inner: "#e9dfe6", accent: "#e8b878" }, scarf: "#d99a4e", bottom: { type: "skirt", color: "#46325a" }, tights: "#5a4a60", boots: "#33263a" };
const BERK = { skin: "tan", build: "slim", hair: { style: "short", color: "#241a20" }, hat: { type: "cap", color: "#23345f", accent: "#141d3c" }, top: { type: "jacket", color: "#2a4072", inner: "#eef2f6", accent: "#f3cf6a" }, bottom: { color: "#2d3352" }, boots: "#1e1a2c" };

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
/* Yatay sis kumeleri */
function fog(s, y, h, color, a = 0.5, n = 9, x0 = -100, x1 = 1300) {
  let g = ""; for (let i = 0; i < n; i++) g += `<ellipse cx="${f1(s.r(x0, x1))}" cy="${f1(y + s.r(-0.5, 0.5) * h)}" rx="${f1(s.r(180, 380))}" ry="${f1(h * s.r(0.2, 0.42))}" opacity="${f1(s.r(5, 10)) / 10}"/>`;
  return `<g fill="${color}" opacity="${a}" ${s.blur(Math.round(h * 0.13) + 4)}>${g}</g>`;
}
function megaphone(s, x, y, k, a = 0) {
  return `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${a}) scale(${f1(k * 100) / 100})">` + s.form(5, `<path d="M8,-10 L-52,-36 C-66,-30 -66,34 -52,38 L8,14Z" fill="#ffc62e"/><path d="M6,-12 h22 q6,14 0,28 h-22Z" fill="#e8553a"/><path d="M-10,12 l8,34 h14 l-6,-34Z" fill="#4a4258"/>`) + `<ellipse cx="-54" cy="1" rx="11" ry="36" fill="#c98a1c"/><ellipse cx="-55" cy="1" rx="6" ry="24" fill="#6a4420"/><path d="M-40,-22 L4,-5" stroke="#fff0a8" stroke-width="4" stroke-linecap="round" opacity=".8"/></g>`;
}
function rocks(s, list, c) {
  return s.form(12, list.map(([x, y, w]) => { const h = w * s.r(0.5, 0.75); return `<path d="M${f1(x - w / 2)},${y} L${f1(x - w * 0.42)},${f1(y - h * 0.5)} L${f1(x - w * 0.12)},${f1(y - h)} L${f1(x + w * 0.24)},${f1(y - h * 0.86)} L${f1(x + w * 0.46)},${f1(y - h * 0.36)} L${f1(x + w / 2)},${y}Z" fill="${mix(c, lighten(c, 0.35), s.rnd() * 0.6)}"/>`; }).join(""));
}
const foam = (s, pts, a = 0.8) => `<g fill="#e8f3f8" opacity="${a}" ${s.blur(2.5)}>${pts.map(([x, y, w]) => Array.from({ length: 7 }, () => `<ellipse cx="${f1(x + s.r(-0.5, 0.5) * w)}" cy="${f1(y + s.r(-7, 7))}" rx="${f1(w * s.r(0.08, 0.2))}" ry="${f1(s.r(3, 8))}"/>`).join("")).join("")}</g>`;
function lantern(s, x, y, h, glow = 6) {
  const w = h * 0.52;
  return s.glow(f1(x), f1(y - h * 0.45), f1(h * glow), "#ffb85a", 0.75) + s.form(f1(h * 0.08), `<path d="M${f1(x - w * 0.42)},${f1(y - h * 0.1)} V${f1(y - h * 0.72)} H${f1(x + w * 0.42)} V${f1(y - h * 0.1)}Z" fill="#ffe9a4"/><path d="M${f1(x - w * 0.55)},${y} h${f1(w * 1.1)} v${f1(-h * 0.12)} h${f1(-w * 1.1)}Z M${f1(x - w * 0.55)},${f1(y - h * 0.7)} h${f1(w * 1.1)} l${f1(-w * 0.3)},${f1(-h * 0.18)} h${f1(-w * 0.5)}Z" fill="#4a3a48"/><path d="M${f1(x - w * 0.3)},${f1(y - h * 0.86)} q${f1(w * 0.3)},${f1(-h * 0.3)} ${f1(w * 0.6)},0" stroke="#4a3a48" stroke-width="${f1(h * 0.05)}" fill="none"/>`) + `<path d="M${f1(x)},${f1(y - h * 0.18)} q${f1(-w * 0.3)},${f1(-h * 0.16)} 0,${f1(-h * 0.4)} q${f1(w * 0.3)},${f1(h * 0.24)} 0,${f1(h * 0.4)}Z" fill="#ff9a3c"/>` + s.glow(f1(x), f1(y - h * 0.4), f1(h * 1.3), "#fff2c4", 0.85);
}
const stick = (x, y, yb, k = 1) => `<path d="M${f1(x)},${f1(yb)} L${f1(x)},${f1(y - 10 * k)} C${f1(x)},${f1(y - 30 * k)} ${f1(x - 26 * k)},${f1(y - 30 * k)} ${f1(x - 26 * k)},${f1(y - 12 * k)}" stroke="#a9713f" stroke-width="${f1(7 * k)}" fill="none" stroke-linecap="round"/>`;
function boat(s, x, y, w, c, hull = 0.3) {
  const K = w / 200, m = d => mapPath(d, (a, b) => [x + a * K, y + b * K]);
  return s.form(f1(9 * K), `<path d="${m("M-2,-20 L-2,-160 L6,-160 L6,-20Z M4,-150 L70,-30 L4,-30Z")}" fill="${mix(c, "#f0e6d8", 0.5)}"/>`, `<path d="${m("M-46,-24 V-70 H20 V-24Z")}" fill="${mix(c, "#ffffff", 0.55)}"/><path d="${m("M-54,-70 H28 V-80 H-54Z")}" fill="${darken(c, 0.2)}"/>`, `<path d="${m("M-108,-46 C-60,-26 50,-24 112,-52 C104,-18 86,6 70,10 L-70,10 C-90,0 -102,-20 -108,-46Z")}" fill="${c}"/>`, `<path d="${m("M-107,-42 C-60,-22 50,-20 110,-47 L108,-38 C50,-12 -60,-14 -104,-33Z")}" fill="${lighten(c, hull)}"/>`);
}

module.exports = [
  () => { // sisli rihtim
    const s = new Scene({ light: [0.7, -0.8], rim: "#ffdc9c", shade: "#1a2350", rimA: 0.9, shadeA: 0.5, seed: 14 });
    s.add(s.sky([[0, "#4f6f94"], [0.5, "#93aebc"], [1, "#c9d3c8"]]));
    s.add(`<g opacity=".28">${s.skyline(420, 170, "#6f8299", { lit: 0.1, n: 15, litColor: "#ffe2a4" })}</g>`, fog(s, 330, 220, "#c3d2d4", 0.75));
    s.add(s.water(440, "#a9bcc1", "#5f7f90", null, 680));
    s.add(`<g opacity=".42">${boat(s, 250, 470, 190, "#6f8fa0")}</g>`, fog(s, 450, 120, "#d6dedb", 0.75), `<g opacity=".8">${boat(s, 110, 566, 300, "#3f7f9a")}</g>`, fog(s, 540, 90, "#cfd9d8", 0.6, 7));
    // rihtim
    s.add(s.form(12, `<path d="M-20,640 L1220,560 L1220,600 L-20,690Z" fill="#7f7f8f"/>`), `<path d="M-20,650 L1220,566 L1220,810 L-20,810Z" fill="${s.lin([[0, "#a8a2a4"], [1, "#6f6a80"]])}"/>`);
    let pv = ""; for (let i = 0; i < 6; i++) { const y = 664 + i * i * 5 + i * 14; pv += `M-20,${y + 24} L1220,${y - 50}`; } for (let i = 0; i < 24; i++) { const x = s.r(0, 1200), t = Math.floor(s.r(0, 5)), y = 664 + t * t * 5 + t * 14 + 22 - x * 0.06; pv += `M${f1(x)},${f1(y)} l${f1(-6 - t * 3)},${19 + t * 9}`; }
    s.add(`<path d="${pv}" stroke="#565270" stroke-width="3" opacity=".45" fill="none"/>`);
    // lamba
    s.add(s.glow(700, 190, 520, "#ffc46a", 0.85), s.glow(700, 190, 210, "#fff0c4", 0.9));
    s.add(s.form(6, `<path d="M690,620 L694,230 H706 L710,620Z M676,624 h48 v-18 h-48Z" fill="#33304a"/><path d="M668,232 h64 l-12,-14 h-40Z M664,156 h72 l-24,-24 h-24Z M694,132 v-14 h12 v14Z" fill="#33304a"/><path d="M672,218 L664,158 H736 L728,218Z" fill="#fff1bd"/>`), `<path d="M700,158 V218" stroke="#33304a" stroke-width="4"/>`, s.glow(700, 188, 90, "#fffbe6", 0.95));
    s.add(`<ellipse cx="690" cy="700" rx="270" ry="54" fill="#ffd58a" opacity=".45" style="mix-blend-mode:screen" ${s.blur(18)}/>`);
    // babalar, halat, kasalar
    s.add(s.shadow(520, 668, 50, 8), s.form(8, `<path d="M494,666 C500,640 498,624 490,612 C490,594 548,594 548,612 C540,624 540,640 546,666Z" fill="#3f4058"/>`), `<path d="M500,644 C440,650 380,620 250,560" stroke="#d9bd8a" stroke-width="9" fill="none"/><path d="M500,640 q20,10 40,0 M500,650 q20,10 40,0" stroke="#d9bd8a" stroke-width="8" fill="none"/>`);
    // Berk
    const b = { ...BERK, x: 330, y: 752, h: 590, face: "left", pose: { lL: [-10, -5], lR: [13, 4], lean: 6, L: [0, 0], R: [0, 0] }, mood: "worried", look: [-3, -1], tilt: 6 };
    posed(b, { R: [226, 344], L: [222, 366] });
    s.add(s.person(b).svg, megaphone(s, 214, 320, 1.35, 6));
    const hp = s.person({ ...b, shadow: false }).hand; s.add(s.form(4, `<path d="${capsule(hp.R[0] - 8, hp.R[1] - 6, 10, hp.R[0] + 6, hp.R[1] + 6, 10)}" fill="#d99a6c"/>`));
    s.add(`<path d="M116,268 q-26,52 0,104 M84,246 q-38,74 0,148 M50,224 q-48,96 0,192" stroke="#fff8e0" stroke-width="6" fill="none" opacity=".5" stroke-linecap="round"/>`);
    // bank ve Nurten
    const BX = 800, BY = 640; let sl = "";
    for (let i = 0; i < 3; i++) sl += `<rect x="${BX}" y="${BY - 118 + i * 26}" width="370" height="19" rx="6" fill="${lighten("#8a5a44", i * 0.06)}"/>`;
    s.add(s.shadow(BX + 180, 752, 230, 20, 0.45), s.form(6, `<path d="M${BX + 24},${BY - 124} h15 v220 h-15Z M${BX + 330},${BY - 124} h15 v220 h-15Z" fill="#3f3850"/>`, sl), s.form(6, `<rect x="${BX - 12}" y="${BY}" width="394" height="22" rx="6" fill="#a8705a"/><path d="M${BX},${BY + 20} h14 v90 h-14Z M${BX + 356},${BY + 20} h14 v90 h-14Z" fill="#3f3850"/>`));
    const n = { ...NURTEN, x: 990, y: 640, h: 600, face: "left", pose: { seat: true, lean: 6, lL: [80, 4], lR: [86, 0], L: [26, 76], R: [28, 88] }, mood: "calm", look: [-1, 3], tilt: 8 };
    const np = s.person(n); s.add(np.svg);
    // ag
    const id = s.id("nt"), NP = "M812,560 C850,530 930,536 970,556 C1010,566 1010,600 980,630 C950,690 960,740 900,764 C840,776 780,770 742,758 C770,700 780,620 812,560Z"; s.def(`<clipPath id="${id}"><path d="${NP}"/></clipPath>`);
    let mesh = ""; for (let i = -10; i < 26; i++) mesh += `M${700 + i * 17},520 q60,130 -40,270 M${600 + i * 17},520 q-10,130 130,270`;
    s.add(`<path d="${NP}" fill="#4f8f86" opacity=".32"/><g clip-path="url(#${id})"><path d="${mesh}" stroke="#d8ecd8" stroke-width="2.6" fill="none" opacity=".85"/></g><path d="${NP}" stroke="#e9d9a8" stroke-width="6" fill="none" stroke-linejoin="round"/>`);
    for (const [x, y] of [[742, 758], [790, 768], [846, 772], [900, 764]]) s.add(s.form(3, `<ellipse cx="${x}" cy="${y}" rx="15" ry="10" fill="#e8743c"/>`));
    s.add(s.form(3, ...["L", "R"].map(q => `<path d="${capsule(np.hand[q][0] - 8, np.hand[q][1], 9, np.hand[q][0] + 8, np.hand[q][1] - 2, 9)}" fill="#eebb93"/>`)), `<path d="M${f1(np.hand.R[0] - 30)},${f1(np.hand.R[1] - 24)} l46,20" stroke="#f3e0b0" stroke-width="7" stroke-linecap="round"/>`);
    s.add(`<g transform="translate(1144 756) rotate(9)">${stick(0, -170, 0, 1.1)}</g>`);
    s.add(fog(s, 806, 60, "#c3d2da", 0.5, 7));
    return s.svg({ tone: ["#ffd9a0", 0.12], vignette: 0.46 });
  },
  () => { // dalgakiranda koro
    const s = new Scene({ light: [-0.6, -1], rim: "#ffcf8e", shade: "#0f1244", rimA: 0.95, shadeA: 0.55, seed: 22 });
    s.add(s.sky([[0, "#16204f"], [0.4, "#3b4f86"], [0.62, "#7f95b4"], [1, "#4a6288"]]));
    s.add(s.glow(430, 300, 520, "#a9c4e4", 0.6), fog(s, 260, 240, "#8fa6c8", 0.6), s.water(380, "#5f7ca4", "#152550"));
    s.add(fog(s, 390, 150, "#a5bad4", 0.8, 11));
    // kayalar sagda ve solda
    const VX = 430, VY = 352, edge = (t, q) => [VX + (q - VX) * t, VY + (820 - VY) * t];
    let rk = [], fo = []; for (let i = 0; i < 26; i++) { const t = Math.pow(i / 25, 1.5) * 0.95 + 0.05, [x, y] = edge(t, -90); rk.push([x - 40 * t + s.r(-50, 40) * t, y + 46 * t, 170 * t + 8]); if (i % 3 === 0) fo.push([x - 170 * t, y + 52 * t, 190 * t]); }
    s.add(rocks(s, rk, "#26284c"), foam(s, fo, 0.7));
    let rk2 = []; for (let i = 0; i < 22; i++) { const t = Math.pow(i / 21, 1.5) * 0.95 + 0.05, [x, y] = edge(t, 1130); rk2.push([x + 70 * t + s.r(-40, 60) * t, y + 30 * t, 180 * t + 8]); }
    // set
    s.add(rocks(s, rk2, "#232448"));
    s.add(`<path d="M${VX - 5},${VY} L${VX + 7},${VY} L1130,820 L-90,820Z" fill="${s.lin([[0, "#8fa0bd"], [0.25, "#73799c"], [1, "#5d5878"]])}" ${s.vol(14)}/>`);
    let bl = ""; for (let i = 1; i < 14; i++) { const t = Math.pow(i / 13, 1.9), [a, y] = edge(t, -90), [b] = edge(t, 1130); bl += `M${f1(a)},${f1(y)} L${f1(b)},${f1(y)}`; } for (const q of [160, 420, 680, 900]) bl += `M${VX},${VY} L${q},820`;
    s.add(`<path d="${bl}" stroke="#2f2d55" stroke-width="3" opacity=".45" fill="none"/>`);
    s.add(fog(s, 340, 100, "#c3d4e6", 0.7, 7, 200, 800));
    // uzaktan yakina koro
    const L = [
      [0.09, 60, { skin: "light", hair: { style: "short", color: "#3a2a2a" }, top: { type: "coat", color: "#7f6ab8" } }, "surprise"],
      [0.14, 60, { skin: "light", hair: { style: "short", color: "#3a2a2a" }, top: { type: "coat", color: "#d9a23c" } }, "surprise"],
      [0.21, 60, { skin: "tan", hair: { style: "bob", color: "#5a2f2a" }, top: { type: "coat", color: "#c9483f" } }, "laugh"],
      [0.31, 60, { skin: "light", age: "teen", hair: { style: "messy", color: "#2a1c20" }, top: { type: "puffer", color: "#3f9f8f" } }, "surprise"],
      [0.46, 60, { skin: "light", build: "round", hair: { style: "headscarf", color: "#f3e3c4", accent: "#d9573f" }, top: { type: "coat", color: "#e0703a" }, bottom: { type: "skirt", color: "#6a3f50" } }, "laugh"],
      [0.7, 70, { skin: "tan", build: "broad", hair: { style: "crop", color: "#2a1c1c" }, beard: { type: "mustache", color: "#2a1c1c" }, top: { type: "coat", color: "#e8b832" } }, "surprise"]
    ];
    L.forEach(([t, q, o, mood], i) => {
      const [x, y] = edge(t, q), h = 640 * t + 18;
      s.add(s.glow(f1(x + 40 * t), f1(y - 160 * t), f1(330 * t), "#ffb65e", 0.5));
      const p = s.person({ boots: "#2a2238", bottom: { color: "#3f3a58" }, ...o, x, y, h, face: "left", pose: { L: [-8, 6], R: [30, 84], lL: [-4, -1], lR: [5, 1] }, mood, tilt: -8, prop: { R: (a, b, k) => lantern(s, a, b + 58 * k, 52 * k, 3.4) } });
      s.add(p.svg);
      if (i < 4) s.add(`<g opacity="${[0.6, 0.42, 0.26, 0.12][i]}">${fog(s, y - 120 * t, 260 * t + 40, "#9fb4d2", 1, 3, x - 60, x + 80)}</g>`);
    });

    // Nurten on planda
    const n = { ...NURTEN, x: 830, y: 850, h: 800, face: "left", pose: { lL: [-6, -2], lR: [8, 2], lean: 2, L: [34, 74], R: [22, 40] }, mood: "calm", look: [-3, 0], tilt: 3, prop: { R: (a, b) => stick(a + 2, b + 2, 822, 1.25) } };
    posed(n, { L: [610, 420, -1] });
    s.add(s.shadow(850, 800, 150, 18), s.person(n).svg);
    s.add(lantern(s, 1040, 786, 92, 4.5));
    s.add(fog(s, 780, 90, "#7f92b8", 0.35, 5, -100, 500));
    return s.svg({ tone: ["#7f9cff", 0.1], vignette: 0.6 });
  },
  () => { // ucta tek basina
    const s = new Scene({ light: [-0.8, -0.5], rim: "#e9f6ff", shade: "#10163f", rimA: 1, shadeA: 0.55, seed: 51 });
    s.add(s.sky([[0, "#22366a"], [0.4, "#6f90b0"], [0.62, "#c9dcdc"], [1, "#7f9db4"]]));
    s.add(s.glow(360, 330, 620, "#f3f7e4", 0.8), s.glow(330, 340, 260, "#fffbe4", 0.75));
    s.add(fog(s, 160, 200, "#5f7ea6", 0.5, 8), fog(s, 300, 240, "#e3edea", 0.75, 12), s.water(470, "#8fb0bc", "#122347"));
    let sw = ""; for (let i = 0; i < 9; i++) { const y = 130 + i * 38, x = s.r(-60, 240); sw += `M${f1(x)},${f1(y)} C${f1(x + 180)},${f1(y - 50)} ${f1(x + 300)},${f1(y + 46)} ${f1(x + 520)},${f1(y - 8)} S${f1(x + 760)},${f1(y - 30)} ${f1(x + 860)},${f1(y + 6)}`; }
    s.add(`<path d="${sw}" stroke="#ffffff" stroke-width="20" fill="none" opacity=".2" stroke-linecap="round" ${s.blur(9)}/>`);
    let gl = ""; for (let i = 0; i < 36; i++) { const t = i / 36, y = 486 + t * 300, w = 60 + 230 * t * s.r(0.4, 1); gl += `<rect x="${f1(330 - w / 2 + s.r(-40, 40))}" y="${f1(y)}" width="${f1(w)}" height="${f1(2 + t * 4)}" rx="3" opacity="${f1(s.r(2, 7)) / 10}"/>`; } s.add(`<g fill="#f3fbf4" opacity=".6" style="mix-blend-mode:screen" ${s.blur(2.5)}>${gl}</g>`);
    s.add(fog(s, 470, 90, "#dfeaea", 0.85, 10));
    // set: sagdan ortaya
    const rk = []; for (let i = 0; i < 24; i++) { const t = i / 23; rk.push([470 + 760 * t + s.r(-20, 20), 664 + 70 * t * t + s.r(0, 14), 120 + 110 * t]); } for (let i = 0; i < 34; i++) { const t = i / 33; rk.push([400 + 830 * t + s.r(-16, 16), 690 + 86 * t * t + s.r(-6, 16), s.r(60, 100) + 60 * t]); }
    s.add(s.form(16, `<path d="M456,596 C452,584 470,574 520,572 L1240,520 L1240,700 L620,650 C540,650 470,630 456,596Z" fill="${s.lin([[0, "#8f97ae"], [1, "#4a4c70"]])}"/>`));
    s.add(`<path d="M560,574 L600,650 M660,566 L720,658 M780,556 L860,668 M920,546 L1020,680 M1070,534 L1190,694 M480,606 C560,626 800,622 1240,600" stroke="#2a2c54" stroke-width="3.4" opacity=".5" fill="none"/>`);
    s.add(rocks(s, rk, "#25294f"), foam(s, [[400, 700, 160], [500, 706, 200], [620, 712, 220], [760, 726, 240], [900, 748, 240], [1040, 770, 240], [1160, 790, 220]], 0.8));
    s.add(`<path d="M330,640 q30,-60 60,-6 M372,632 q24,-80 60,-10 M352,626 q10,-40 34,-46" stroke="#f3fbff" stroke-width="7" fill="none" opacity=".6" stroke-linecap="round" ${s.blur(2)}/>`);
    // uzakta bekleyenler
    [[1010, 556, "#c9584a"], [1066, 556, "#d9a23c"], [1118, 554, "#3f9f8f"], [1166, 552, "#8f6ab0"]].forEach(([x, y, c], i) => s.add(s.person({ x, y, h: 150 + i * 5, face: "left", hair: { style: ["short", "bob", "messy", "crop"][i], color: "#2f2430" }, top: { type: "coat", color: c }, bottom: { color: "#3a3654" }, pose: { L: [-8, 8], R: [8, 20 + i * 12], lL: [-3, -1], lR: [4, 1] }, mood: "worried" }).svg));
    s.add(lantern(s, 1092, 566, 30, 5), fog(s, 480, 170, "#c5d6de", 0.5, 5, 960, 1260));
    // Nurten: arkadan, isiga karsi
    s.add(lantern(s, 640, 612, 58, 6));
    const n = { ...NURTEN, x: 560, y: 606, h: 372, view: "back", pose: { lL: [-4, -1], lR: [4, 1], L: [-26, -8], R: [14, 6] }, tilt: 3 };
    const p = s.person(n); s.add(`<path d="M${f1(p.hand.L[0])},${f1(p.hand.L[1])} L${f1(p.hand.L[0] - 8)},604" stroke="#a9713f" stroke-width="6" stroke-linecap="round"/>`, p.svg, s.form(4, `<circle cx="${f1(p.head[0] + 1)}" cy="${f1(p.head[1] - 46 * p.k)}" r="${f1(19 * p.k)}" fill="#cfccd6"/>`));
    s.add(`<path d="M540,618 L620,612 L900,800 L700,810Z" fill="#0f1640" opacity=".34" ${s.blur(9)}/>`);
    s.add(fog(s, 640, 80, "#dbe7ea", 0.4, 5, -100, 420), fog(s, 790, 70, "#5f7ba4", 0.4, 6));
    return s.svg({ tone: ["#a4d0ff", 0.1], vignette: 0.58 });
  }
];
