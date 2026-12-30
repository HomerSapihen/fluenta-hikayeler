// The Crooked Bridge
const { Scene, mix, lighten, darken, mapPath, capsule, f1, rad } = require("../kit.js");

const HULYA = { skin: "light", build: "slim", hair: { style: "bun", color: "#4a2a24" }, top: { type: "jacket", color: "#178a8f", inner: "#f6ead6", accent: "#ffd98a" }, bottom: { color: "#5a4a5c" }, boots: "#c0603a", belt: "#6a4630" };
const FERHAT = { age: "old", skin: "tan", hair: { style: "short", color: "#b5b1b6" }, brow: "#8f8a90", beard: { type: "mustache", color: "#c4c0c4" }, top: { type: "vest", color: "#8a4f38", sleeve: "roll", sleeveColor: "#efe4cc" }, bottom: { color: "#5a5262" }, boots: "#4a352f" };
const DEFNE = { age: "child", skin: "light", hair: { style: "braid", color: "#5f3524" }, top: { type: "sweater", color: "#ffcb3a" }, bottom: { color: "#4a6a9a" }, shoes: "#c9483c" };
const COAT = { type: "coat", color: "#ffcc2e", inner: "#fff0b4", accent: "#e09a1c" };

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
const PL = ["#a8623c", "#5f9a94", "#d9a548", "#8f8a94", "#b5503f", "#7d9a5a", "#c98a58"];
/* Sarkmis tahta kopru: a -> b, sag: sarkma, d: tabla derinligi */
function bridge(s, x0, y0, x1, y1, sag, d, n, { rail = true, chalk = false, wet = 0, post = 92 } = {}) {
  const at = t => [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + sag * 4 * t * (1 - t) + Math.sin(t * 9) * sag * 0.05];
  let pl = "", ed = "", rs = "", nb = "", cl = "", ps = "", pb = "";
  for (let i = 0; i < n; i++) {
    const [a, b] = at(i / n), [c, e] = at((i + 0.93) / n), j = s.r(-5, 5), q = s.r(-4, 7), col = PL[Math.floor(s.rnd() * PL.length)], sh = d * 0.22;
    pl += `<path d="M${f1(a + sh)},${f1(b - d / 2 + j)} L${f1(c + sh)},${f1(e - d / 2 + j)} L${f1(c - sh)},${f1(e + d / 2 + q)} L${f1(a - sh)},${f1(b + d / 2 + q)}Z" fill="${wet ? mix(col, "#2f3f6a", wet) : col}"/>`;
    ed += `<path d="M${f1(a - sh)},${f1(b + d / 2 + q)} L${f1(c - sh)},${f1(e + d / 2 + q)} v${f1(d * 0.2)} L${f1(a - sh)},${f1(b + d * 0.7 + q)}Z" fill="${darken(wet ? mix(col, "#2f3f6a", wet) : col, 0.42)}"/>`;
    nb += `<circle cx="${f1((a + c) / 2 + sh * 0.7)}" cy="${f1((b + e) / 2 - d * 0.34 + j)}" r="2"/><circle cx="${f1((a + c) / 2 - sh * 0.7)}" cy="${f1((b + e) / 2 + d * 0.34 + q)}" r="2.2"/>`;
  }
  let bm = `M${f1(at(0)[0])},${f1(at(0)[1] + d * 0.7)}`, bm2 = ""; for (let i = 1; i <= 24; i++) { const [a, b] = at(i / 24); bm += ` L${f1(a)},${f1(b + d * 0.7)}`; } for (let i = 24; i >= 0; i--) { const [a, b] = at(i / 24); bm2 += ` L${f1(a)},${f1(b + d * 0.98)}`; }
  for (let i = 0; i <= 24; i++) { const [a, b] = at(i / 24); cl += `${i ? "L" : "M"}${f1(a)},${f1(b + 2)} `; }
  const rope = (sg, k) => { let o = ""; const m = 7; for (let i = 0; i <= m; i++) { const [a, b] = at(i / m), px = a + sg * d * 0.22, py = b - sg * d / 2, ln = Math.sin(i * 2.7) * 7; const tip = [px + ln, py - post]; if (sg > 0) pb += `<path d="M${f1(px - 5)},${f1(py)} L${f1(tip[0] - 4)},${f1(tip[1])} h9 L${f1(px + 5)},${f1(py)}Z" fill="${darken(PL[i % 7], 0.25)}"/>`; else ps += `<path d="M${f1(px - 6)},${f1(py + 6)} L${f1(tip[0] - 5)},${f1(tip[1])} h11 L${f1(px + 6)},${f1(py + 6)}Z" fill="${PL[(i * 3) % 7]}"/>`; if (i) { const [pa, qa] = at((i - 1) / m), ox = pa + sg * d * 0.22 + Math.sin((i - 1) * 2.7) * 7, oy = qa - sg * d / 2 - post; for (const v of [0.92, 0.5]) { const yy = post * (1 - v); o += `M${f1(ox)},${f1(oy + yy)} Q${f1((ox + tip[0]) / 2)},${f1((oy + tip[1]) / 2 + yy + 16)} ${f1(tip[0])},${f1(tip[1] + yy)}`; } } } return `<path d="${o}" stroke="${k}" stroke-width="4.6" fill="none"/>`; };
  const back = rail ? s.form(3, rope(1, "#b99a68")) + s.form(3, pb) : "", front = rail ? s.form(3, rope(-1, "#e0c08a")) + s.form(4, ps) : "";
  return { at, back, front, deck: s.form(8, `<path d="${bm + bm2}Z" fill="#6a4636"/>`) + ed + s.form(4, pl) + `<g fill="#2f2234" opacity=".6">${nb}</g>` + (chalk ? `<path d="${cl}" stroke="#fffdf0" stroke-width="7" fill="none" opacity=".9" stroke-linecap="round" stroke-dasharray="60 5"/>` : "") };
}
function pier(s, x, y, w, h, base = "#9a96a0") {
  const id = s.id("pr"); s.def(`<clipPath id="${id}"><path d="M${x - w / 2},${y} L${x + w / 2},${y} L${x + w * 0.62},${y + h} L${x - w * 0.62},${y + h}Z"/></clipPath>`); let g = "";
  for (let yy = y; yy < y + h;) { const rh = s.r(24, 34); for (let xx = x - w * 0.7 - s.r(0, 30); xx < x + w * 0.7;) { const rw = s.r(34, 64); g += `<rect x="${f1(xx + 1.5)}" y="${f1(yy + 1.5)}" width="${f1(rw - 3)}" height="${f1(rh - 3)}" rx="8" fill="${mix(lighten(base, s.r(0, 0.3)), "#4a4468", s.r(0, 0.3))}"/>`; xx += rw; } yy += rh; }
  return `<g clip-path="url(#${id})"><rect x="${x - w}" y="${y}" width="${w * 2}" height="${h}" fill="${darken(base, 0.45)}"/><g ${s.vol(5)}>${g}</g></g>`;
}
function rocks(s, list, c, moss = null) {
  return s.form(11, list.map(([x, y, w]) => { const h = w * s.r(0.5, 0.72); return `<path d="M${f1(x - w / 2)},${y} C${f1(x - w * 0.52)},${f1(y - h * 0.6)} ${f1(x - w * 0.3)},${f1(y - h)} ${f1(x)},${f1(y - h)} C${f1(x + w * 0.3)},${f1(y - h)} ${f1(x + w * 0.54)},${f1(y - h * 0.5)} ${f1(x + w / 2)},${y}Z" fill="${mix(c, lighten(c, 0.35), s.rnd() * 0.7)}"/>`; }).join("")) + (moss ? list.map(([x, y, w]) => s.rnd() < 0.5 ? `<ellipse cx="${f1(x - w * 0.08)}" cy="${f1(y - w * 0.52)}" rx="${f1(w * 0.2)}" ry="${f1(w * 0.06)}" fill="${moss}" opacity=".8"/>` : "").join("") : "");
}
const rush = (s, x0, x1, y0, y1, n, col, a, w = 4) => { let d = ""; for (let i = 0; i < n; i++) { const t = s.rnd(), y = y0 + (y1 - y0) * t, x = s.r(x0, x1), l = 30 + 120 * t; d += `M${f1(x)},${f1(y)} q${f1(l * 0.3)},${f1(-7 - 8 * t)} ${f1(l * 0.55)},0 t${f1(l * 0.5)},${f1(4 * t)}`; } return `<path d="${d}" stroke="${col}" stroke-width="${w}" fill="none" stroke-linecap="round" opacity="${a}"/>`; };
const tea = (s, x, y, h = 30) => { const m = d => mapPath(d, (a, b) => [x + a * h / 44, y + b * h / 44]); return s.form(2, `<path d="${m("M-18,-3 C-12,2 12,2 18,-3 C12,-7 -12,-7 -18,-3Z")}" fill="#fff"/>`) + `<path d="${m("M-9,-5 C-15,-14 -5,-20 -7,-26 C-9,-32 -11,-36 -11,-40 L11,-40 C11,-36 9,-32 7,-26 C5,-20 15,-14 9,-5Z")}" fill="#c2491f"/><path d="${m("M-6,-10 C-9,-16 -2,-21 -4,-30")}" stroke="#ffd9a0" stroke-width="1.6" fill="none"/>`; };

module.exports = [
  () => { // vadi, sabah
    const s = new Scene({ light: [-0.9, -0.9], rim: "#fff0b8", shade: "#26285c", rimA: 0.95, seed: 41 });
    s.add(s.sky([[0, "#5fa9d4"], [0.5, "#c0e2e0"], [1, "#fff0cc"]]), s.glow(140, 60, 520, "#fff0b8", 0.8));
    s.add(`<g ${s.blur(3)}>`, s.cloud(980, 150, 380, "#b9c0d6", 0.9, "#7a7fa8"), s.cloud(1140, 90, 300, "#9fa6c6", 0.9, "#6a6f9c"), `</g>`, s.cloud(420, 110, 210, "#ffffff", 0.9, "#c4d2ec"));
    s.add(s.mountains(400, 250, "#6f93b8", { n: 7, snow: 0.24, base: 430, fade: "#d6e6d8" }), s.mist(300, 150, "#f0f4dc", 0.7));
    // vadi yamaclari
    s.add(s.shape("M-40,250 C120,270 260,340 420,430 C480,464 520,470 560,480 L560,820 L-40,820Z", s.lin([[0, "#8fbf72"], [1, "#4f8f5c"]]), 24), s.shape("M1240,220 C1100,250 940,340 800,430 C740,464 700,472 640,480 L640,820 L1240,820Z", s.lin([[0, "#7fb06c"], [1, "#3f7f5a"]]), 24));
    for (const [x, y, h] of [[60, 330, 120], [130, 356, 100], [210, 384, 88], [300, 410, 70], [1160, 316, 130], [1080, 350, 108], [1000, 384, 90], [920, 414, 72]]) s.add(s.pine(x, y, h, "#3f7f62"));
    s.add(s.building(1050, 470, 90, 70, "#f3dfc0", { roof: "#c65a44", cols: 2, rows: 1, lit: 0 }));
    // nehir
    s.add(`<path d="M560,474 L640,474 C680,520 620,560 760,640 C860,700 960,740 1010,820 L240,820 C300,740 420,700 470,640 C540,560 540,520 560,474Z" fill="${s.lin([[0, "#a9dccb"], [0.4, "#4fb09c"], [1, "#1f7f80"]])}"/>`, rush(s, 380, 780, 600, 800, 44, "#eafff4", 0.65), rush(s, 540, 640, 490, 590, 14, "#eafff4", 0.6, 2.4));
    s.add(rocks(s, [[430, 660, 80], [380, 706, 100], [800, 668, 90], [870, 712, 110], [540, 590, 40], [690, 600, 44], [620, 720, 70]], "#8f93a0", "#7fae5a"), `<path d="M582,720q40,10 80,0M356,706q-30,6 -6,14M820,714q50,10 100,0" stroke="#fff" stroke-width="5" opacity=".8" fill="none" stroke-linecap="round"/>`);
    // kopru
    const B = bridge(s, 296, 502, 950, 474, 62, 44, 34, { post: 74 });
    s.add(pier(s, 452, 566, 62, 104), pier(s, 790, 556, 62, 100), B.back, B.deck, B.front);
    // yakin kiyilar
    s.add(s.shape("M-40,520 C100,500 230,496 312,512 C330,560 300,640 250,700 C220,740 200,780 190,820 L-40,820Z", s.lin([[0, "#a9cc68"], [1, "#568f4c"]]), 14), s.shape("M1240,470 C1120,462 1000,462 936,482 C920,540 960,620 1030,680 C1080,730 1110,770 1120,820 L1240,820Z", s.lin([[0, "#9cc464"], [1, "#4a8650"]]), 14));
    // cay tezgahi
    s.add(s.shadow(110, 640, 150, 16));
    s.add(s.form(6, `<path d="M14,640 V336 h12 V640Z M206,640 V336 h12 V640Z" fill="#8a5a3c"/>`));
    s.def(`<clipPath id="frh"><rect x="-20" y="300" width="400" height="240"/></clipPath>`);
    s.add(`<g clip-path="url(#frh)">` + s.person({ ...FERHAT, x: 112, y: 776, h: 400, pose: { L: [30, 96], R: [44, 124], lL: [-3, -1], lR: [4, 1] }, mood: "smile", look: [3, 0], prop: { R: (x, y) => tea(s, x + 4, y - 6, 34) } }).svg + `</g>`);
    s.add(s.form(7, `<rect x="0" y="548" width="232" height="98" fill="#b5764a"/>`, `<rect x="-10" y="534" width="252" height="18" rx="4" fill="#e0a868"/>`), `<path d="M50,552v94M106,552v94M162,552v94" stroke="#7a4a34" stroke-width="3" opacity=".6"/>`);
    let aw = ""; for (let i = 0; i < 7; i++) aw += `<path d="M${10 + i * 30},326 h30 L${14 + i * 38},396 q-19,20 -38,0Z" fill="${i % 2 ? "#fff3da" : "#d9503f"}"/>`; s.add(s.form(7, `<g transform="translate(-10 -44)">${aw}</g>`));
    s.add(s.form(5, `<path d="M36,534 v-26 q0,-10 10,-10 h22 q10,0 10,10 v26Z" fill="#d9a24a"/><path d="M42,498 v-18 q15,-14 30,0 v18Z" fill="#f0c66a"/><path d="M78,512 l18,-10 l3,6 l-20,16Z" fill="#d9a24a"/>`), `<path d="M56,470 q-9,-14 0,-26 t0,-26" stroke="#fff" stroke-width="6" fill="none" opacity=".5" stroke-linecap="round" ${s.blur(2.4)}/>`, tea(s, 180, 536, 30), tea(s, 212, 536, 30));
    // Hulya cekicle ilk direge vuruyor
    const h = { ...HULYA, x: 356, y: 640, h: 400, face: "left", pose: { lL: [-8, -3], lR: [10, 3], lean: 6, L: [30, 60], R: [0, 0] }, mood: "think", look: [-3, 1] };
    h.x = 392; h.y = 556 + 6; posed(h, { R: [330, 420] });
    h.prop = { R: (x, y) => `<g transform="translate(${f1(x)} ${f1(y)}) rotate(-62)">` + s.form(3, `<rect x="-5" y="-54" width="10" height="66" rx="4" fill="#c98a4c"/><path d="M-24,-70 h40 q8,8 8,20 h-48Z" fill="#8f94a4"/>`) + `</g>` };
    s.add(s.person(h).svg);
    // Defne kayada
    s.add(rocks(s, [[1010, 812, 330]], "#8a8c9c", "#7fae5a"), rocks(s, [[860, 822, 150], [1180, 822, 190]], "#777b90"));
    s.add(s.person({ ...DEFNE, x: 1010, y: 628, h: 620, face: "left", pose: { seat: true, lean: 4, lL: [70, 6], lR: [84, -6], L: [30, 74], R: [26, 80] }, mood: "calm", look: [-4, -1] }).svg);
    s.add(s.form(6, `<rect x="906" y="544" width="86" height="66" rx="12" fill="#c9503f"/><path d="M906,566 q43,18 86,0 v-10 q0,-12 -12,-12 h-62 q-12,0 -12,12Z" fill="#a83f3a"/>`), `<rect x="942" y="570" width="14" height="14" rx="3" fill="#ffd98a"/>`);
    s.add(s.form(5, `<path d="M262,664 h54 v-50 h-54Z" fill="#cfd3dc"/>`, `<rect x="262" y="626" width="54" height="24" fill="#d63f36"/>`), `<ellipse cx="289" cy="614" rx="27" ry="7" fill="#d63f36"/><path d="M262,616 Q289,570 316,616" stroke="#9aa0ae" stroke-width="3" fill="none"/>`);
    s.add(s.grass(690, 50, "#6fa84e", 30, 0, 230), s.grass(800, 60, "#4a7f46", 50, 0, 260), s.grass(810, 40, "#4a7f46", 50, 1080, 1200), s.flowers(660, 16, ["#ff8f7b", "#fff", "#ffd45e"], 0, 220, 90), s.fgLeaves("tr", "#2f6a48", 150));
    return s.svg({ tone: ["#ffe59a", 0.12], vignette: 0.38 });
  },
  () => { // koprunun altinda
    const s = new Scene({ light: [0.25, -1], rim: "#ffdf9a", shade: "#0d1238", rimA: 0.9, shadeA: 0.6, seed: 52 });
    s.add(s.sky([[0, "#2a3a70"], [0.3, "#6f6a9c"], [0.46, "#f0a07a"], [0.56, "#ffcf94"], [1, "#4a6a80"]]));
    s.add(s.mountains(430, 130, "#4f5a8c", { n: 9, base: 450, fade: "#c98f8a" }), s.hill(430, 20, "#3f6a68", "#28485c", 4), s.pine(470, 440, 70, "#244c54"), s.pine(505, 444, 56, "#244c54"), s.pine(720, 442, 74, "#244c54"));
    s.add(s.water(452, "#c98a7a", "#123a4c"), `<rect y="452" width="1200" height="350" fill="${s.lin([[0, "#2f5f70", 0.1], [1, "#0f3346", 0.75]])}"/>`);
    // yan ayaklar
    const V = [610, 420];
    s.add(pier(s, 150, 100, 380, 560, "#8a879a"), pier(s, 1080, 100, 330, 560, "#8a879a"));
    s.add(`<path d="M340,90 L420,250 L420,520 L370,660 L330,660Z" fill="#141638" opacity=".5" ${s.blur(6)}/><path d="M912,90 L830,250 L830,520 L880,660 L920,660Z" fill="#141638" opacity=".5" ${s.blur(6)}/>`);
    // tablanin alti
    const Q = (x, t) => [V[0] + (x - V[0]) * t, V[1] + (-140 - V[1]) * t]; // t: 1 yakin, 0 ufuk
    const far = 0.34, near = 1.02; let pk = "", gp = "";
    const m = 17; for (let i = 0; i < m; i++) { const a = near * Math.pow(far / near, i / m), b = near * Math.pow(far / near, (i + 0.94) / m), [x0, y0] = Q(-60, a), [x1] = Q(1280, a), [x2, y2] = Q(-60, b), [x3] = Q(1280, b); pk += `<path d="M${f1(x0)},${f1(y0)} L${f1(x1)},${f1(y0)} L${f1(x3)},${f1(y2)} L${f1(x2)},${f1(y2)}Z" fill="${mix(PL[Math.floor(s.rnd() * 7)], "#2a2044", 0.5)}"/>`; }
    { const [a, b] = Q(-60, near), [c] = Q(1280, near), [d, e] = Q(1280, far), [g] = Q(-60, far); gp = `<path d="M${a},${b} L${c},${b} L${d},${e} L${g},${e}Z" fill="#0f0c28"/>`; }
    s.add(gp, s.form(5, pk));
    const beam = (x, w, h, col, sh) => { const p = [Q(x - w, near), Q(x + w, near), Q(x + w, far), Q(x - w, far)], lo = ([a, b], t) => [a, b + h * t]; const P = l => l.map((q, i) => (i ? "L" : "M") + f1(q[0]) + "," + f1(q[1])).join(" ") + "Z";
      const n0 = lo(p[0], near), n1 = lo(p[1], near), f2 = lo(p[2], far), f3 = lo(p[3], far); return `<path d="${P(x < V[0] ? [p[1], p[2], f2, n1] : [p[0], p[3], f3, n0])}" fill="${sh}"/><path d="${P([n0, n1, f2, f3])}" fill="${col}"/>`; };
    s.add(s.form(6, beam(-20, 46, 90, "#6f4a3c", "#3f2a34")), s.form(6, beam(1240, 46, 90, "#6f4a3c", "#3f2a34")), s.form(6, beam(330, 34, 80, "#7a5242", "#46303a")), s.form(6, beam(890, 34, 80, "#7a5242", "#46303a")));
    const G = [150, 480, 740, 1060];
    for (const x of G) { s.add(s.form(5, beam(x, 24, 66, "#aeb6c4", "#5f677c"))); const st = []; for (let i = 0; i < 7; i++) { const t = near * Math.pow(far / near, (i + 0.5) / 7), [a, b] = Q(x, t); st.push(`<rect x="${f1(a - 40 * t)}" y="${f1(b + 64 * t)}" width="${f1(80 * t)}" height="${f1(15 * t)}" fill="#7f889c"/><circle cx="${f1(a - 30 * t)}" cy="${f1(b + 72 * t)}" r="${f1(6 * t)}" fill="#e0e4ec"/><circle cx="${f1(a + 30 * t)}" cy="${f1(b + 72 * t)}" r="${f1(6 * t)}" fill="#e0e4ec"/>`); } s.add(s.form(3, st.join(""))); const [a, b] = Q(x - 14, near), [c, d] = Q(x - 14, far); s.add(`<path d="M${f1(a)},${f1(b + 66)} L${f1(c)},${f1(d + 24)}" stroke="#f3f7ff" stroke-width="5" opacity=".6"/>`); }
    // Hulya
    const HX = 500, WL = 668;
    const h = { ...HULYA, x: HX, y: 800, h: 580, pose: { lL: [-9, -3], lR: [11, 3], lean: -5, L: [-34, 30], R: [0, 0] }, mood: "surprise", look: [3, -5], tilt: -16 };
    posed(h, { R: [664, 322, -1] });
    const hp = s.person({ ...h, shadow: false });
    const [tx, ty] = [hp.hand.R[0], hp.hand.R[1]];
    // isik
    s.add(`<path d="M${f1(tx + 10)},${f1(ty - 40)} L${f1(tx + 34)},${f1(ty - 30)} L1010,-20 L520,-20Z" fill="${s.lin([[0, "#ffe9ae", 0.75], [1, "#fff2c8", 0.6]])}" style="mix-blend-mode:screen" ${s.blur(16)}/>`, `<ellipse cx="744" cy="66" rx="270" ry="104" fill="#ffd98a" opacity=".7" style="mix-blend-mode:soft-light" ${s.blur(18)}/>`, s.glow(744, 60, 330, "#ffe2a0", 0.7));
    s.add(hp.svg);
    s.add(`<g transform="translate(${f1(tx)} ${f1(ty)}) rotate(28)">` + s.form(4, `<rect x="-9" y="-30" width="18" height="50" rx="5" fill="#d9503f"/><path d="M-9,-28 L-15,-50 H15 L9,-28Z" fill="#e8b23c"/>`) + `<ellipse cx="0" cy="-50" rx="15" ry="5" fill="#fffbe0"/></g>`, s.glow(f1(tx + 24), f1(ty - 46), 110, "#fff6d0", 0.95));
    s.add(s.form(4, `<path d="${capsule(tx - 7, ty + 4, 10, tx + 9, ty - 2, 9)}" fill="#eebb93"/>`));
    // su on planda dizlere kadar
    s.add(`<path d="M-10,${WL} Q300,${WL - 10} 600,${WL} T1210,${WL} V810 H-10Z" fill="${s.lin([[0, "#3f8088", 0.82], [0.4, "#1f5468", 0.93], [1, "#0c2c44", 0.98]])}"/>`, `<g fill="none" stroke="#dff6f2" stroke-linecap="round"><ellipse cx="${HX + 4}" cy="${WL + 8}" rx="86" ry="14" stroke-width="5" opacity=".8"/><ellipse cx="${HX + 4}" cy="${WL + 12}" rx="140" ry="24" stroke-width="3" opacity=".45"/></g>`, rush(s, -40, 1180, WL + 10, 796, 46, "#9fd6d8", 0.5));
    s.add(`<g style="mix-blend-mode:screen" opacity=".6">${[0, 1, 2, 3, 4, 5].map(i => `<ellipse cx="${f1(760 + s.r(-40, 40))}" cy="${WL + 18 + i * 20}" rx="${f1(s.r(40, 110))}" ry="4" fill="#ffdf9a"/>`).join("")}</g>`);
    s.add(rocks(s, [[70, 730, 220], [1130, 740, 240]], "#4f5478"), rocks(s, [[210, 760, 120], [990, 764, 110]], "#5a6084"), rush(s, 0, 260, 736, 770, 6, "#eafcff", 0.7), rush(s, 930, 1160, 744, 776, 6, "#eafcff", 0.7));
    s.add(s.dust(40, 620, 90, 330, 260, "#fff0c4"));
    return s.svg({ tone: ["#ffb060", 0.08], vignette: 0.6 });
  },
  () => { // firtinada gecis
    const s = new Scene({ light: [0.9, -0.7], rim: "#ffc987", shade: "#12123c", rimA: 0.95, shadeA: 0.55, seed: 63 });
    s.add(s.sky([[0, "#20264f"], [0.4, "#4a4f82"], [0.62, "#a8708a"], [0.78, "#e8a07a"], [1, "#5a4a5c"]]));
    s.add(`<g ${s.blur(8)}>`, s.cloud(150, 170, 480, "#5a5c8c", 0.95, "#2f3160"), s.cloud(620, 130, 520, "#4f5284", 0.95, "#2a2c5a"), s.cloud(1080, 170, 460, "#5f5a88", 0.95, "#34305e"), `</g>`);
    s.add(s.mountains(450, 210, "#4a4a7c", { n: 7, base: 480, fade: "#8a6a8c" }), s.mist(340, 150, "#c99aa0", 0.4), s.hill(470, 40, "#3f5668", "#26364f", 3));
    for (const [x, h] of [[40, 150], [110, 120], [180, 96], [700, 80], [760, 96], [820, 74]]) s.add(s.pine(x, 480, h, "#24405a"));
    // karsi kiyi ve ev
    s.add(s.shape("M880,520 C960,470 1080,440 1240,430 L1240,820 L1010,820 C940,720 890,620 880,520Z", s.lin([[0, "#4f6a58"], [1, "#26384a"]]), 20));
    s.add(s.glow(1090, 370, 380, "#ffb45a", 0.75));
    s.add(s.building(1010, 452, 170, 124, "#d9a47c", { roof: "#7a3a4a", cols: 2, rows: 1, lit: 1, litColor: "#ffe08a" }), s.form(4, `<path d="M1081,452 v-50 q14,-14 28,0 v50Z" fill="#7a3f34"/>`), `<circle cx="1102" cy="428" r="3" fill="#ffd98a"/>`);
    s.add(s.form(5, `<rect x="1040" y="236" width="26" height="54" fill="#8a5a5c"/>`), `<path d="M1053,230 C1036,200 1076,186 1056,154 C1046,130 1074,118 1064,94" stroke="#e8d0d0" stroke-width="18" fill="none" opacity=".3" stroke-linecap="round" ${s.blur(8)}/>`);
    s.add(`<path d="M1090,452 L1130,452 L1040,620 L930,560Z" fill="#ffc86e" opacity=".35" style="mix-blend-mode:screen" ${s.blur(10)}/>`);
    // kabaran nehir
    s.add(`<path d="M-20,560 C200,540 700,540 940,560 C1000,660 1040,740 1060,820 L-20,820Z" fill="${s.lin([[0, "#a87a5c"], [0.4, "#8a5a44"], [1, "#4a3040"]])}"/>`);
    s.add(rush(s, -60, 960, 575, 800, 90, "#e8c49a", 0.55, 5), rush(s, -60, 960, 590, 800, 60, "#4a2c34", 0.4, 6), rush(s, -40, 940, 620, 800, 24, "#fff0dc", 0.6, 6));
    const fo = (x, y, w) => `<g fill="#fbe9d4" opacity=".85" ${s.blur(3)}>${Array.from({ length: 11 }, () => `<circle cx="${f1(x + s.r(-0.5, 0.5) * w)}" cy="${f1(y + s.r(-14, 8))}" r="${f1(s.r(6, 15))}"/>`).join("")}</g>`;
    // kopru
    const B = bridge(s, -60, 516, 986, 506, 66, 52, 44, { post: 100, chalk: true, wet: 0.22 });
    s.add(pier(s, 210, 590, 84, 130, "#7a7890"), pier(s, 700, 590, 84, 130, "#7a7890"), fo(200, 720, 170), fo(700, 722, 180), rush(s, 90, 300, 716, 750, 6, "#fff4e4", 0.8, 6), rush(s, 600, 800, 716, 750, 6, "#fff4e4", 0.8, 6));
    s.add(B.back, B.deck);
    const kid = (c, sk, m) => ({ age: "child", skin: sk, hair: { style: "short", color: c }, hat: { type: "hood", color: "#ffcc2e" }, top: COAT, bottom: { color: "#4a5578" }, boots: "#d9483c", mood: m });
    const walk = [{ L: [26, 60], R: [-14, 8], lL: [-18, -30], lR: [20, 6], lean: 3 }, { L: [-10, 10], R: [30, 70], lL: [18, 6], lR: [-16, -28], lean: 3 }];
    const P = [
      [0.9, 330, { skin: "light", hair: { style: "side", color: "#6a4530" }, beard: { type: "stubble", color: "#6a4530" }, top: { type: "coat", color: "#4f6fb0", inner: "#e9e2d4" }, bottom: { color: "#3a3654" }, boots: "#2f2838", mood: "calm" }],
      [0.785, 330, kid("#3a221e", "light", "worried")], [0.685, 350, kid("#6b3f26", "tan", "calm")], [0.585, 330, kid("#2a1c1c", "brown", "scared")],
      [0.465, 330, { ...HULYA, mood: "calm" }],
      [0.36, 345, kid("#8a5a34", "light", "worried")], [0.262, 315, kid("#2a1c1c", "tan", "smile")], [0.14, 325, { ...FERHAT, mood: "calm" }]
    ];
    P.slice().reverse().forEach(([t, h, o], i) => { const [x, y] = B.at(t); s.add(s.person({ ...o, x, y: y + 8, h, pose: { ...walk[i % 2] }, look: [2, 1] }).svg); });
    s.add(B.front);
    // yagmur ve on plan
    s.add(s.rain(190, 0.42, -16, "#e6e4ff"));
    s.add(`<g ${s.blur(5)}>`, rocks(s, [[60, 830, 300], [300, 850, 220], [1130, 836, 320]], "#2a2a4c"), `</g>`);
    s.add(`<path d="M-20,-20 C80,60 60,200 -20,280Z" fill="#141a3c" opacity=".0"/>`, s.fgLeaves("tl", "#1a2444", 170));
    return s.svg({ tone: ["#ff9f7a", 0.12], vignette: 0.55 });
  }
];
