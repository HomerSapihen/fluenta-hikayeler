// The Duck in the Lift
const { Scene, mix, lighten, darken, mapPath, capsule, f1, rad } = require("../kit.js");

const MINA = { age: "child", skin: "light", hair: { style: "bob", color: "#4a2a22" }, top: { type: "coat", color: "#dc3b3b", inner: "#fff0da", accent: "#ffd98a" }, bottom: { color: "#35599a" }, boots: "#f0b43c" };
const KARA = { age: "old", skin: "tan", build: "broad", hair: { style: "side", color: "#a9a6ae" }, brow: "#8a8790", glasses: "#3a3446", beard: { type: "mustache", color: "#a9a6ae" }, top: { type: "coat", color: "#7f8696", inner: "#e9eef4", tie: "#3f7f8a", accent: "#e6e9ee" }, bottom: { color: "#4a4c60" }, shoes: "#35293a" };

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
/* Iki yandan orgu sac */
function pigtails(s, p, color, tie, hs = 1.36) {
  const K = p.k * hs, [x, y] = p.head, o = [];
  for (const g of [-1, 1]) o.push(`<path d="${mapPath("M26,-14 C44,-30 66,-16 64,10 C64,34 54,48 46,58 C42,40 30,20 28,2Z", (a, b) => [x + g * a * K, y + b * K])}" fill="${color}"/>`, `<circle cx="${f1(x + g * 33 * K)}" cy="${f1(y - 9 * K)}" r="${f1(8.5 * K)}" fill="${tie}"/>`);
  return s.form(f1(8 * K), ...o);
}
/* Sari ordek yavrusu; swim: yalniz govdenin ustu; look: bas egimi */
function duckling(s, x, y, h, face = 1, { swim = false, look = 0, open = false, wing = false } = {}) {
  const K = h / 100, m = d => mapPath(d, (a, b) => [x + a * face * K, y + b * K]), c = "#ffd53a", c2 = "#f5b523", hx = 16, hy = -72;
  const Hp = (a, b) => [hx + a * Math.cos(rad(look)) - b * Math.sin(rad(look)), hy + a * Math.sin(rad(look)) + b * Math.cos(rad(look))], H = d => m(mapPath(d, Hp)), pt = (a, b) => { const [u, v] = Hp(a, b); return [f1(x + u * face * K), f1(y + v * K)]; };
  const e = pt(9, -4), ck = pt(3, 7);
  return (swim ? "" : s.shadow(x, y, h * 0.4, h * 0.06, 0.4) + s.form(f1(h * 0.03), `<path d="${m("M-9,-14 L-5,-14 L-5,-3 L8,-3 Q12,1 6,1 L-9,1 Q-13,-2 -9,-5Z M7,-14 L11,-14 L11,-2 L24,-2 Q28,2 22,2 L7,2 Q3,-1 7,-4Z")}" fill="#f08a2c"/>`))
    + s.form(f1(h * 0.1), `<path d="${m("M-46,-46 C-40,-14 -26,-8 0,-8 C28,-8 38,-26 34,-44 C32,-56 20,-60 8,-58 C-8,-56 -22,-40 -46,-46Z")}" fill="${c}"/>`, `<path d="${H("M-24,2 C-26,-32 26,-34 26,0 C26,26 -22,28 -24,2Z")}" fill="${c}"/>`)
    + `<path d="${H("M-6,-24 C-8,-34 0,-36 2,-26 C4,-36 12,-34 6,-23Z")}" fill="${c2}"/>`
    + s.form(f1(h * 0.05), `<path d="${m(wing ? "M-6,-44 C-26,-60 -46,-66 -56,-60 C-50,-40 -24,-22 -4,-30Z" : "M8,-42 C-8,-48 -28,-38 -34,-30 C-24,-16 2,-16 10,-28Z")}" fill="${c2}"/>`)
    + s.form(f1(h * 0.04), open ? `<path d="${H("M20,-2 C30,-10 42,-8 46,-4 C40,2 30,3 20,3Z")}" fill="#f5892a"/><path d="${H("M20,5 C28,6 36,10 40,14 C32,17 24,14 19,10Z")}" fill="#d96a1c"/>` : `<path d="${H("M20,-3 C30,-9 42,-5 46,1 C40,9 28,11 19,8Z")}" fill="#f5892a"/>`) + (open ? "" : `<path d="${H("M22,3 Q34,5 44,1")}" stroke="#b9560f" stroke-width="${f1(1.6 * K)}" fill="none"/>`)
    + `<ellipse cx="${e[0]}" cy="${e[1]}" rx="${f1(3.4 * K)}" ry="${f1(4.2 * K)}" fill="#2a1b22"/><circle cx="${f1(e[0] - 1.1 * K)}" cy="${f1(e[1] - 1.6 * K)}" r="${f1(1.4 * K)}" fill="#fff"/><ellipse cx="${ck[0]}" cy="${ck[1]}" rx="${f1(5 * K)}" ry="${f1(3.4 * K)}" fill="#ff8a4a" opacity=".5"/>`;
}
/* Mavi legen, icinde su ve ordekler */
function tub(s, x, y, w, h, ducks) {
  const t = y - h, rx = w / 2;
  return s.shadow(x, y, w * 0.52, 18, 0.45) + s.form(8, `<ellipse cx="${x}" cy="${t}" rx="${rx}" ry="${w * 0.12}" fill="#5fb0ec"/>`) + `<ellipse cx="${x}" cy="${t + 3}" rx="${rx * 0.92}" ry="${w * 0.1}" fill="${s.lin([[0, "#2f7fb8"], [1, "#a9e6f2"]])}"/><ellipse cx="${x + rx * 0.2}" cy="${t + 4}" rx="${rx * 0.5}" ry="${w * 0.045}" fill="none" stroke="#fff" stroke-width="3" opacity=".6"/>` + ducks
    + s.form(14, `<path d="M${x - rx},${t} C${x - rx * 0.6},${t + w * 0.155} ${x + rx * 0.6},${t + w * 0.155} ${x + rx},${t} L${x + rx * 0.84},${y - 8} Q${x},${y + 16} ${x - rx * 0.84},${y - 8}Z" fill="${s.lin([[0, "#3f97e0"], [1, "#2468ae"]], 0, 0, 1, 0)}"/>`) + `<path d="M${x - rx},${t} C${x - rx * 0.6},${t + w * 0.155} ${x + rx * 0.6},${t + w * 0.155} ${x + rx},${t}" stroke="#a9dbff" stroke-width="7" fill="none"/><path d="M${x - rx * 0.92},${t + h * 0.45} Q${x},${t + h * 0.45 + w * 0.12} ${x + rx * 0.92},${t + h * 0.45}" stroke="#1f5a98" stroke-width="4" fill="none" opacity=".5"/>`;
}
/* Cati korkulugu, su deposu, anten */
function water(s, x, y, w, h) {
  let b = ""; for (let i = 0; i < 6; i++) b += `<rect x="${f1(x + i * w / 6)}" y="${y - h}" width="${f1(w / 6 - 1.5)}" height="${h}" fill="${mix("#b0744c", "#8a5238", (i % 3) / 3)}"/>`;
  return s.form(5, `<path d="M${x + 10},${y} L${x + 4},${y + 80} h9 L${x + 20},${y}Z M${x + w - 10},${y} L${x + w - 4},${y + 80} h-9 L${x + w - 20},${y}Z" fill="#5a4450"/>`) + s.form(10, b) + s.form(6, `<path d="M${x - 10},${y - h} L${x + w / 2},${y - h - w * 0.45} L${x + w + 10},${y - h}Z" fill="#7a4a58"/>`, `<rect x="${x - 3}" y="${y - h * 0.72}" width="${w + 6}" height="6" fill="#5a4450"/><rect x="${x - 3}" y="${y - h * 0.28}" width="${w + 6}" height="6" fill="#5a4450"/>`);
}
/* Asansor kulubesi; (x,y) sol alt */
function liftHut(s, x, y, w, h, wall) {
  const dx = x + w * 0.2, dw = w * 0.6, dt = y - h * 0.8, P = (a, b) => `${f1(a)},${f1(b)}`;
  return s.form(18, `<rect x="${x}" y="${y - h}" width="${w}" height="${h}" fill="${wall}"/>`) + s.form(7, `<rect x="${x - 16}" y="${y - h - 16}" width="${w + 32}" height="26" rx="4" fill="${lighten(wall, 0.35)}"/>`)
    + s.form(6, `<rect x="${dx - 16}" y="${dt - 16}" width="${dw + 32}" height="${y - dt + 16}" fill="#8a909e"/>`)
    + `<rect x="${dx}" y="${dt}" width="${dw}" height="${y - dt}" fill="${s.lin([[0, "#fff0c0"], [0.6, "#ffdc98"], [1, "#d9a468"]])}"/><path d="M${P(dx, dt)} L${P(dx + dw * 0.14, dt + 26)} V${f1(y - 22)} L${P(dx, y)}Z M${P(dx + dw, dt)} L${P(dx + dw * 0.86, dt + 26)} V${f1(y - 22)} L${P(dx + dw, y)}Z" fill="#c98f5a" opacity=".5"/><path d="M${P(dx, y)} L${P(dx + dw * 0.14, y - 22)} H${f1(dx + dw * 0.86)} L${P(dx + dw, y)}Z" fill="#a8623f"/><ellipse cx="${f1(dx + dw / 2)}" cy="${f1(dt + 12)}" rx="${f1(dw * 0.24)}" ry="8" fill="#fffbe6"/>`
    + s.form(4, `<rect x="${dx - 4}" y="${dt}" width="${dw * 0.12}" height="${y - dt}" fill="#c3c8d2"/><rect x="${dx + dw * 0.88 + 4}" y="${dt}" width="${dw * 0.12}" height="${y - dt}" fill="#c3c8d2"/>`)
    + s.glow(f1(dx + dw / 2), f1(dt + h * 0.3), f1(w * 1.1), "#ffd98a", 0.6);
}
const cityRow = (s, y, h, cols, lit) => { let x = -30, o = ""; while (x < 1220) { const w = s.r(90, 150) | 0, hh = (h * s.r(0.5, 1)) | 0; o += s.building(x, y, w, hh, s.pick(cols), { flat: s.rnd() < 0.6, roof: "#8a5a6a", cols: 3, rows: Math.max(2, Math.round(hh / 50)), lit }); x += w + 3; } return o; };
function parapet(s, y, c) { let g = `<rect x="-20" y="${y - 58}" width="1240" height="62" fill="${c}"/>`, d = ""; for (let i = 0; i < 16; i++) d += `M${i * 82 + 10},${y - 44}v42`; return s.form(8, g) + `<path d="${d}" stroke="${darken(c, 0.35)}" stroke-width="3" opacity=".45"/>` + s.form(5, `<rect x="-20" y="${y - 72}" width="1240" height="20" rx="4" fill="${lighten(c, 0.3)}"/>`); }
const potted = (s, x, y, h, cols) => s.plant(x, y, h, "#4f9a5c", "#d0643c") + s.flowers(f1(y - h * 0.86) * 1, 9, cols, x - h * 0.34, x + h * 0.34, h * 0.4);

module.exports = [
  () => { // asansorde
    const s = new Scene({ light: [0, -1], rim: "#ffe9b4", shade: "#4a1f48", rimA: 0.95, shadeA: 0.5, seed: 18 });
    s.add(`<rect width="1200" height="800" fill="${s.lin([[0, "#d9b98c"], [1, "#a87a5c"]])}"/>`);
    // kabin ici: perspektif
    s.add(`<path d="M0,0 L230,90 L230,610 L0,800Z" fill="${s.lin([[0, "#c9a070"], [1, "#e6c698"]], 0, 0, 1, 0)}"/><path d="M1200,0 L970,90 L970,610 L1200,800Z" fill="${s.lin([[0, "#e6c698"], [1, "#b98a62"]], 0, 0, 1, 0)}"/>`);
    s.add(`<rect x="230" y="90" width="740" height="520" fill="${s.lin([[0, "#fbe6bd"], [0.5, "#f0cf9c"], [1, "#d9ac7a"]])}"/><path d="M0,0 H1200 L970,90 H230Z" fill="#fff1cf"/><path d="M0,800 L230,610 H970 L1200,800Z" fill="${s.lin([[0, "#a8504a"], [1, "#7a3440"]])}"/>`);
    let fl = ""; for (let i = 1; i < 10; i++) fl += `M${230 + i * 74},610 L${i * 120},800`; for (const [y, a] of [[640, 194], [682, 143], [736, 78]]) fl += `M${a},${y}H${1200 - a}`; s.add(`<path d="${fl}" stroke="#5a2436" stroke-width="3" opacity=".45"/>`);
    // arka panolar
    for (const x of [252, 494, 736]) s.add(s.form(5, `<rect x="${x}" y="116" width="212" height="246" rx="6" fill="#e9c08a"/><rect x="${x}" y="412" width="212" height="180" rx="6" fill="#d9a872"/>`), `<rect x="${x + 16}" y="132" width="180" height="214" rx="4" fill="none" stroke="#b98a58" stroke-width="3" opacity=".6"/><rect x="${x + 16}" y="428" width="180" height="148" rx="4" fill="none" stroke="#a8764c" stroke-width="3" opacity=".6"/>`);
    s.add(`<path d="M520,140 L640,140 L560,340 L510,340Z M664,140 L690,140 L612,340 L586,340Z" fill="#fff" opacity=".28"/>`);
    s.add(s.form(5, `<rect x="240" y="378" width="720" height="17" rx="8" fill="#c9ccd4"/><rect x="330" y="372" width="12" height="30" fill="#9aa0ae"/><rect x="600" y="372" width="12" height="30" fill="#9aa0ae"/><rect x="860" y="372" width="12" height="30" fill="#9aa0ae"/>`, `<path d="M20,430 L226,382 L226,396 L20,450Z M1180,430 L974,382 L974,396 L1180,450Z" fill="#b9bdc8"/>`), `<path d="M230,90V610M970,90V610M230,610H970" stroke="#8a5a44" stroke-width="4" opacity=".5"/>`);
    // dugme panosu: sayisiz, isikli
    s.add(s.form(7, `<path d="M1028,190 L1138,158 L1138,560 L1028,520Z" fill="#c3c8d2"/>`));
    for (let i = 0; i < 6; i++) { const y = 240 + i * 48, on = i === 2; s.add(on ? s.glow(1084, y, 76, "#ffb84a", 0.95) : "", s.form(3, `<ellipse cx="1084" cy="${y}" rx="17" ry="19" fill="${on ? "#ffcf5a" : "#f6f3ea"}"/>`), `<ellipse cx="1084" cy="${y}" rx="11" ry="13" fill="none" stroke="${on ? "#d9861c" : "#9aa0ae"}" stroke-width="2.4"/>`); }
    s.add(s.form(3, `<path d="M1072,200 l12,-20 l12,17Z" fill="#e2503f"/>`));
    // tavan lambasi
    s.add(s.glow(600, 44, 640, "#ffe0a0", 0.8), s.form(5, `<ellipse cx="600" cy="46" rx="190" ry="30" fill="#c99a5a"/>`), `<ellipse cx="600" cy="50" rx="164" ry="22" fill="#fffbe8"/>`, s.glow(600, 52, 260, "#fff4cc", 0.9), s.shaft(430, 770, 56, 170, 1030, 790, "#fff0c4", 0.35));
    s.add(`<ellipse cx="610" cy="712" rx="330" ry="60" fill="#ffc98a" opacity=".3" style="mix-blend-mode:screen" ${s.blur(20)}/>`);
    // okul cantasi
    s.add(s.shadow(800, 734, 120, 16, 0.5), s.form(12, `<path d="M716,726 C706,640 706,560 732,522 C752,496 856,496 876,522 C902,560 902,640 892,726 Q804,744 716,726Z" fill="#3f9a5c"/>`, `<path d="M768,506 C768,470 840,470 840,506" stroke="#2f7a4a" stroke-width="13" fill="none"/>`), s.form(7, `<path d="M734,622 Q804,606 874,622 L880,712 Q804,726 728,712Z" fill="#54b070"/><path d="M728,560 Q804,590 880,560 L876,534 Q804,506 732,534Z" fill="#54b070"/>`), s.form(3, `<rect x="792" y="566" width="24" height="26" rx="5" fill="#ffd98a"/>`), `<path d="M746,640 Q804,626 862,640" stroke="#2f7a4a" stroke-width="4" fill="none" stroke-dasharray="9 6"/>`, s.form(3, `<circle cx="850" cy="676" r="15" fill="#ff8f6b"/>`), `<circle cx="845" cy="673" r="2.4" fill="#2a1b22"/><circle cx="855" cy="673" r="2.4" fill="#2a1b22"/><path d="M845,680 q5,5 10,0" stroke="#2a1b22" stroke-width="2" fill="none"/>`);
    // Mina
    const m = { ...MINA, x: 420, y: 762, h: 830, pose: { lL: [-7, -3], lR: [8, 2], lean: 5, L: [16, 60], R: [20, 74] }, mood: "smile", look: [5, 6], tilt: 13 };
    const p = s.person(m); s.add(s.shadow(420, 764, 120, 14), pigtails(s, p, "#4a2a22", "#ffd34a"), p.svg);
    s.add(duckling(s, 636, 752, 190, -1, { look: -14, open: true }));
    s.add(s.dust(34, 260, 110, 130, 240, "#fff4cc"), s.dust(30, 700, 110, 260, 240, "#fff4cc"));
    // on planda aralanan kapi
    s.add(`<g ${s.blur(3)}>${s.form(10, `<rect x="-30" y="-20" width="84" height="860" fill="#7f8696"/><rect x="1150" y="-20" width="84" height="860" fill="#7f8696"/>`)}</g>`);
    return s.svg({ tone: ["#ffb45a", 0.14], vignette: 0.42 });
  },
  () => { // catida sabah
    const s = new Scene({ light: [-0.8, -0.9], rim: "#fff2c0", shade: "#2f2a70", rimA: 0.95, seed: 26 });
    s.add(s.sky([[0, "#4fa8e0"], [0.5, "#a9e0ee"], [0.8, "#fff2d0"]]), s.sun(170, 120, 36, "#fffbe6", "#ffe6a0"));
    s.add(s.cloud(560, 130, 280, "#ffffff", 0.95, "#c0cdec"), s.cloud(900, 210, 190, "#ffffff", 0.85, "#c0cdec"));
    s.add(s.skyline(500, 240, "#a9c4dc", { lit: 0.1, n: 17, litColor: "#e6f2f6" }), s.mist(330, 180, "#fff0d4", 0.7), cityRow(s, 590, 190, ["#e8a07a", "#f0cf9c", "#d9839a", "#9fb8d9", "#e6b85a"], 0));
    s.add(water(s, 505, 420, 96, 104), s.birds(6, 330, 210, 300, 80, "#5a6a9a", 13));
    s.add(parapet(s, 588, "#d98f72"));
    s.add(`<rect y="586" width="1200" height="220" fill="${s.lin([[0, "#d9b08c"], [1, "#b07a68"]])}"/>`);
    let fl = ""; for (let i = -6; i < 20; i++) fl += `M${600 + (i - 6) * 74},586 L${600 + (i - 6) * 190},806`; for (const y of [612, 650, 704, 776]) fl += `M0,${y}H1200`; s.add(`<path d="${fl}" stroke="#8a5560" stroke-width="3" opacity=".35"/>`);
    s.add(s.lightPatch(420, 640, 380, 110, 150, "#fff6cc", 0.4));
    // camasir ipi
    s.add(`<path d="M330,330 Q520,392 800,322" stroke="#7a5a6a" stroke-width="3.4" fill="none"/>`, s.form(5, `<rect x="324" y="316" width="9" height="272" fill="#8a6a72"/><rect x="796" y="308" width="9" height="280" fill="#8a6a72"/>`), s.form(6, `<path d="M372,342 l70,14 q-8,60 0,118 q-36,10 -72,-6 q8,-60 2,-126Z" fill="#fffaf0"/><path d="M640,360 l76,-14 q8,50 -2,104 q-36,12 -72,2 q4,-46 -2,-92Z" fill="#6fc0c9"/>`), s.form(3, `<path d="M470,362 l44,4 l-2,60 h-14 l-5,-34 l-6,33 h-14Z" fill="#ff9f6b"/>`));
    // asansor
    s.add(s.shadow(250, 712, 210, 20, 0.35), liftHut(s, 40, 708, 330, 430, "#c9705c"));
    s.add(`<path d="M106,708 H304 L380,800 H120Z" fill="#ffe2a0" opacity=".4" style="mix-blend-mode:screen" ${s.blur(8)}/>`);
    const m = { ...MINA, x: 205, y: 722, h: 580, pose: { lL: [-6, -3], lR: [8, 2], L: [-30, 40], R: [44, 128] }, mood: "surprise", look: [4, 1], tilt: -3 };
    const p = s.person(m); s.add(pigtails(s, p, "#4a2a22", "#ffd34a"), p.svg);
    s.add(duckling(s, 372, 752, 118, 1, { wing: true, open: true }));
    // saksilar
    s.add(potted(s, 474, 612, 110, ["#ff6f7a", "#ffd04f"]), potted(s, 1140, 624, 140, ["#c78af0", "#fff"]));
    // Bay Kara
    s.add(s.shadow(960, 742, 160, 20, 0.45), s.form(9, `<rect x="878" y="610" width="180" height="128" fill="#c08a55"/>`), `<path d="M878,652h180M878,696h180" stroke="#7a4f36" stroke-width="4" opacity=".6"/>`, s.form(4, `<rect x="878" y="610" width="20" height="128" fill="#d9a468"/><rect x="1038" y="610" width="20" height="128" fill="#d9a468"/><rect x="870" y="600" width="196" height="16" fill="#d9a468"/>`));
    const k = { ...KARA, x: 972, y: 602, h: 600, face: "left", pose: { seat: true, lean: -3, lL: [74, 2], lR: [84, -4], L: [22, 76], R: [26, 88] }, mood: "scared", look: [-4, 0] };
    k.prop = { R: (x, y) => s.form(6, `<path d="M${x - 34},${y - 42} q34,-12 64,0 q12,46 2,84 q-34,12 -68,0 q-12,-44 2,-84Z" fill="#e6c08a"/>`) + `<ellipse cx="${f1(x - 2)}" cy="${f1(y - 41)}" rx="31" ry="9" fill="#8a5a34"/><g fill="#ffdf9a">${[-20, -8, 4, 16].map((a, i) => `<ellipse cx="${f1(x + a)}" cy="${f1(y - 43 + (i % 2) * 4)}" rx="4" ry="2.6"/>`).join("")}</g><path d="M${f1(x - 14)},${f1(y + 6)} q12,-22 24,0 q-12,18 -24,0Z" fill="#6fa05a"/>` };
    k.frontProp = false; s.add(s.person(k).svg);
    // legen
    s.add(tub(s, 668, 768, 330, 108, duckling(s, 594, 684, 100, 1, { swim: true, look: -8 }) + duckling(s, 726, 688, 106, -1, { swim: true, open: true })));
    s.add(`<g fill="#d9f4ff"><circle cx="520" cy="640" r="6"/><circle cx="506" cy="662" r="4"/><circle cx="830" cy="646" r="5"/><circle cx="660" cy="620" r="5"/></g><g fill="#ffdf9a" stroke="#a8703f" stroke-width="1">${Array.from({ length: 16 }, () => `<ellipse cx="${f1(s.r(850, 960))}" cy="${f1(s.r(760, 790))}" rx="5" ry="3"/>`).join("")}</g>`);
    s.add(s.fgLeaves("br", "#2f7a55", 120));
    return s.svg({ tone: ["#ffe28a", 0.12], vignette: 0.34 });
  },
  () => { // altin isikta el sikisma
    const s = new Scene({ light: [0.2, -0.8], rim: "#ffd98a", shade: "#45205c", rimA: 1, shadeA: 0.5, seed: 34 });
    s.add(s.sky([[0, "#7f7fc4"], [0.32, "#f5a08c"], [0.6, "#ffcf7a"], [1, "#fff0b8"]]), s.sun(612, 392, 70, "#fff8dc", "#ffc45a"));
    s.add(s.cloud(180, 160, 320, "#ffd9b8", 0.9, "#c98aa8"), s.cloud(1010, 130, 300, "#ffd9b8", 0.9, "#c98aa8"), s.cloud(820, 250, 180, "#ffe6c4", 0.8, "#e0a0a0"));
    s.add(s.skyline(520, 210, "#d98a8a", { lit: 0.12, n: 18 }), s.mist(360, 180, "#ffdf9c", 0.8), s.skyline(580, 150, "#a85f7c", { lit: 0.22, n: 13 }));
    s.add(water(s, 60, 430, 110, 110), water(s, 1050, 460, 90, 90), s.birds(7, 380, 170, 460, 110, "#8a4a6c", 14));
    s.add(s.glow(612, 420, 560, "#ffd070", 0.55), parapet(s, 612, "#b5686a"));
    s.add(`<rect y="610" width="1200" height="200" fill="${s.lin([[0, "#e6a468"], [1, "#9a5560"]])}"/>`);
    let fl = ""; for (let i = -6; i < 20; i++) fl += `M${600 + (i - 6) * 80},610 L${600 + (i - 6) * 190},806`; for (const y of [634, 672, 726, 790]) fl += `M0,${y}H1200`; s.add(`<path d="${fl}" stroke="#7a3f54" stroke-width="3" opacity=".35"/>`, `<path d="M520,612 H704 L860,806 H360Z" fill="#fff0b0" opacity=".5" style="mix-blend-mode:screen" ${s.blur(16)}/>`);
    // isik zinciri
    let b = "", g = ""; for (let i = 0; i < 12; i++) { const t = i / 11, x = -10 + 1220 * t, y = 60 + 330 * t * (1 - t); b += `<path d="M${f1(x)},${f1(y)} v10" stroke="#5a3450" stroke-width="3"/><circle cx="${f1(x)}" cy="${f1(y + 18)}" r="10" fill="#fff6cc"/>`; g += s.glow(f1(x), f1(y + 18), 60, "#ffd98a", 0.8); }
    s.add(`<path d="M-10,60 Q600,225 1210,60" stroke="#5a3450" stroke-width="4" fill="none"/>`, g, b);
    s.add(potted(s, 90, 650, 170, ["#ff6f7a", "#ffd04f", "#fff"]), potted(s, 1130, 650, 150, ["#ff9fc0", "#fff"]));
    // legen arkada
    s.add(tub(s, 604, 690, 270, 84, duckling(s, 540, 626, 84, 1, { swim: true, look: -10 }) + duckling(s, 662, 628, 88, -1, { swim: true, open: true })));
    // el sikisma
    const HX = 574, HY = 512;
    s.add(s.dust(60, 460, 230, 300, 240, "#fff0b0"));
    const m = { ...MINA, x: 372, y: 776, h: 850, pose: { lL: [-8, -3], lR: [9, 3], lean: 3, L: [-24, 20], R: [0, 0] }, mood: "laugh", tilt: -9 };
    posed(m, { R: [HX, HY] });
    const k = { ...KARA, x: 790, y: 790, h: 640, face: "left", pose: { lL: [-7, -2], lR: [8, 3], lean: 12, L: [-14, 16], R: [0, 0] }, mood: "smile", look: [-3, 4], tilt: 8 };
    posed(k, { R: [HX + 14, HY - 2] });
    s.add(s.shadow(372, 780, 120, 14), s.shadow(796, 792, 140, 16));
    const kp = s.person(k), p = s.person(m);
    s.add(kp.svg, pigtails(s, p, "#4a2a22", "#ffd34a"), p.svg);
    s.add(s.form(5, `<path d="${capsule(HX - 6, HY - 2, 13, HX + 18, HY - 4, 13)}" fill="#eebb93"/><path d="${capsule(HX + 2, HY - 12, 5, HX + 22, HY - 1, 5)}" fill="#d99a6c"/><path d="${capsule(HX + 4, HY + 2, 5, HX + 22, HY + 8, 5)}" fill="#d99a6c"/>`));
    s.add(duckling(s, 584, 778, 150, -1, { look: -10, open: true, wing: true }));

    return s.svg({ tone: ["#ffae4a", 0.18], vignette: 0.42 });
  }
];
