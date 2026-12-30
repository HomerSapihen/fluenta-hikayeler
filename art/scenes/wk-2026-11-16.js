// The Yellow Umbrella
const { Scene, mix, lighten, darken, mapPath, f1, rad } = require("../kit.js");

const DEFNE = { skin: "light", build: "slim", hair: { style: "bun", color: "#2b1c22" }, top: { type: "coat", color: "#1f8a8c", inner: "#fbe9d2", accent: "#f0c46a" }, bottom: { color: "#22626c" }, boots: "#6a3a32" };
const MERAL = { age: "old", skin: "light", hair: { style: "bob", color: "#a9a5b3" }, brow: "#827e8c", top: { type: "coat", color: "#b9552f", inner: "#f1dfc6", accent: "#e8c07a" }, scarf: "#3f9458", bottom: { color: "#4d4048" }, boots: "#4a2f33" };
const ORHAN = { age: "old", skin: "tan", hair: { style: "crop", color: "#a7a2a8" }, brow: "#8d888f", beard: { type: "mustache", color: "#a19ca3" }, hat: { type: "flat", color: "#7d5334" }, top: { type: "shirt", color: "#d9c9ad", sleeve: "roll" }, apron: "#5a6f8f", bottom: { color: "#54463f" } };
const DEDE = { age: "old", skin: "tan", hair: { style: "crop", color: "#eeeae4" }, brow: "#d5cfc8", beard: { type: "full", color: "#efebe6" }, hat: { type: "cap", color: "#fbf7ee", accent: "#1f2a4c" }, top: { type: "suit", color: "#26365f", inner: "#f7f3ea", tie: "#141c36", accent: "#f3c95c" }, bottom: { color: "#222d4f" }, shoes: "#1c1828" };
const MEMUR = { skin: "fair", hair: { style: "side", color: "#5a4034" }, top: { type: "suit", color: "#8d929f", inner: "#fafafa", tie: "#6a7fa8" }, bottom: { color: "#747987" }, shoes: "#2f2a35" };
const BOY = { age: "teen", skin: "tan", hair: { style: "messy", color: "#2a1d1e" }, top: { type: "hoodie", color: "#7a5aa8" }, bottom: { color: "#3f4a6a" } };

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
/* Kapali semsiye: sap ucu (x,y), l boy, a derece (0 = uc asagida) */
function umbrella(s, x, y, l, a = 0, fat = 1) {
  const K = l / 100, c = "#ffc928";
  return `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${a}) scale(${f1(K * fat * 100) / 100} ${f1(K * 100) / 100})">`
    + `<g ${s.vol(2.4)}><path d="M0,16 V4 C0,-8 -15,-8 -15,3" stroke="#8a5230" stroke-width="5" fill="none" stroke-linecap="round"/><rect x="-1.5" y="14" width="3" height="86" fill="#5a5364"/></g>`
    + `<g ${s.vol(4)}><path d="M-3,24 C-13,34 -12,60 -2,93 L2,93 C12,60 13,34 3,24Z" fill="${c}"/></g>`
    + `<path d="M-1,26 C-6,44 -5,66 -1,90 M4,26 C8,44 6,64 1.4,90 M-8,34 C-10,46 -8,60 -4,78" stroke="#c98412" stroke-width="1.3" fill="none" opacity=".75"/><path d="M4,30 C6,44 5,58 3,72" stroke="#fff2a8" stroke-width="1.8" fill="none" opacity=".8" stroke-linecap="round"/><path d="M-10.5,46 Q0,52 10.5,46 L10,51 Q0,57 -10,51Z" fill="#e89d14"/></g>`;
}
function ferry(s, x, y, w) {
  const K = w / 200, m = d => mapPath(d, (a, b) => [x + a * K, y + b * K]);
  return s.form(f1(6 * K), `<path d="${m("M-100,-26 L100,-26 C96,-10 88,0 76,0 L-78,0 C-90,-4 -98,-14 -100,-26Z")}" fill="#fbf8f0"/>`, `<path d="${m("M-96,-12 L93,-12 C88,-4 84,0 76,0 L-78,0 C-88,-2 -92,-6 -96,-12Z")}" fill="#2d5b8a"/>`, `<path d="${m("M-74,-50 H66 V-26 H-74Z M-50,-70 H36 V-50 H-50Z")}" fill="#fffdf6"/>`, `<path d="${m("M-22,-98 H4 V-70 H-22Z")}" fill="#f0b43c"/><path d="${m("M-22,-98 H4 V-90 H-22Z")}" fill="#2a2636"/>`)
    + `<path d="${m("M-66,-44 H-54 V-34 H-66Z M-46,-44 H-34 V-34 H-46Z M-26,-44 H-14 V-34 H-26Z M-6,-44 H6 V-34 H-6Z M14,-44 H26 V-34 H14Z M34,-44 H46 V-34 H34Z M-40,-65 H-28 V-56 H-40Z M-10,-65 H2 V-56 H-10Z M14,-65 H26 V-56 H14Z")}" fill="#3f6f93"/>`;
}
const tea = (s, x, y, h = 44) => { const m = d => mapPath(d, (a, b) => [x + a * h / 44, y + b * h / 44]);
  return s.form(2.5, `<path d="${m("M-20,-3 C-14,2 14,2 20,-3 C14,-7 -14,-7 -20,-3Z")}" fill="#fff"/>`) + `<path d="${m("M-9,-5 C-15,-14 -5,-20 -7,-26 C-9,-32 -11,-36 -11,-40 L11,-40 C11,-36 9,-32 7,-26 C5,-20 15,-14 9,-5Z")}" fill="#eaf4f6" opacity=".55"/><path d="${m("M-8.4,-6 C-13,-14 -4,-20 -6,-26 C-7.6,-30 -9,-32 -9.4,-35 L9.4,-35 C9,-32 7.6,-30 6,-26 C4,-20 13,-14 8.4,-6Z")}" fill="#c2491f"/><path d="${m("M-6,-10 C-9,-16 -2,-21 -4,-28")}" stroke="#ffd9a0" stroke-width="${f1(h / 22)}" fill="none" opacity=".9"/>`; };
/* Bekleme salonu bankı */
function bench(s, x, y, w, c = "#a0633a", hi = 0.1) {
  let sl = ""; for (let i = 0; i < 4; i++) sl += `<rect x="${x}" y="${y - 118 + i * 17}" width="${w}" height="13" rx="4" fill="${lighten(c, hi + i * 0.03)}"/>`;
  return s.shadow(x + w / 2, y, w * 0.54, 12) + s.form(5, `<path d="M${x + 14},${y - 122} h12 v122 h-12Z M${x + w - 26},${y - 122} h12 v122 h-12Z" fill="${darken(c, 0.35)}"/>`, sl) + s.form(5, `<path d="M${x - 8},${y - 50} h${w + 16} v15 h-${w + 16}Z" fill="${lighten(c, hi + 0.12)}"/><path d="M${x + 2},${y - 36} h12 v36 h-12Z M${x + w - 14},${y - 36} h12 v36 h-12Z" fill="${darken(c, 0.25)}"/>`);
}
function paintCan(s, x, y, h, c = "#ffd766") {
  const w = h * 0.86; return s.shadow(x, y, w * 0.6, 6) + s.form(5, `<path d="M${f1(x - w / 2)},${f1(y - h)} V${y - 5} Q${x},${y + 6} ${f1(x + w / 2)},${y - 5} V${f1(y - h)}Z" fill="#cfd4dc"/>`) + `<rect x="${f1(x - w / 2)}" y="${f1(y - h * 0.7)}" width="${f1(w)}" height="${f1(h * 0.4)}" fill="${c}"/><ellipse cx="${x}" cy="${f1(y - h)}" rx="${f1(w / 2)}" ry="${f1(h * 0.13)}" fill="#e8ebf0"/><ellipse cx="${x}" cy="${f1(y - h)}" rx="${f1(w * 0.42)}" ry="${f1(h * 0.09)}" fill="${c}"/><path d="M${f1(x + w * 0.2)},${f1(y - h + 3)} q4,14 0,22 q-7,6 -8,-2 q3,-10 0,-20Z" fill="${c}"/><path d="M${f1(x - w / 2)},${f1(y - h + 2)} Q${x},${f1(y - h * 1.75)} ${f1(x + w / 2)},${f1(y - h + 2)}" stroke="#a4aab6" stroke-width="3" fill="none"/>`;
}

module.exports = [
  () => { // kayip esya burosu
    const s = new Scene({ light: [0.5, -1], rim: "#ffd796", shade: "#12204e", rimA: 0.9, shadeA: 0.55, seed: 17 });
    s.add(s.room({ wall: "#3f6470", wall2: "#5a8286", floor: "#3a3546", floorY: 720, planks: false, skirting: false }));
    // yagmurlu liman penceresi
    let dr = ""; for (let i = 0; i < 60; i++) dr += `M${f1(s.r(0, 420))},${f1(s.r(0, 360))}l-4,${f1(s.r(12, 34))}`;
    let be = ""; for (let i = 0; i < 60; i++) be += `<circle cx="${f1(s.r(0, 420))}" cy="${f1(s.r(0, 360))}" r="${f1(s.r(1.4, 4.6))}"/>`;
    const view = `<rect width="420" height="360" fill="${s.lin([[0, "#6f8fae"], [0.6, "#b9cfd6"], [1, "#d6e0da"]])}"/><g ${s.blur(2)}><path d="M0,236 C60,196 120,214 180,200 C260,180 330,214 420,190 V260 H0Z" fill="#7f9db4"/></g><rect y="246" width="420" height="120" fill="${s.lin([[0, "#7fa9b8"], [1, "#3f6f88"]])}"/>${ferry(s, 190, 276, 220)}<path d="M20,300h60M130,312h90M280,300h70M60,336h80M240,340h100" stroke="#dff0f2" stroke-width="3" opacity=".6"/><path d="${dr}" stroke="#eef6fb" stroke-width="2.2" opacity=".5"/><g fill="#f2faff" opacity=".7">${be}</g>`;
    s.add(s.window(690, 90, 420, 360, view, { frame: "#e8d8b8", cols: 3, rows: 2 }));
    // kayip esya raflari
    s.add(`<rect x="40" y="60" width="520" height="560" fill="#1e2f3e"/>`);
    const W = "#8a5a3a";
    const shelfY = [212, 372, 532];
    s.add(`<path d="M296,212 C296,150 360,150 356,212Z" fill="#c9403f" ${s.vol(6)}/><path d="M284,212 h92 q-4,-16 -46,-16 t-46,16Z" fill="#a83238" ${s.vol(4)}/>`);
    s.add(s.form(7, `<rect x="70" y="146" width="140" height="66" rx="8" fill="#b0713f"/><path d="M118,146 v-14 h44 v14" stroke="#7a4a2c" stroke-width="7" fill="none"/>`, `<rect x="94" y="146" width="12" height="66" fill="#e0b26a"/><rect x="174" y="146" width="12" height="66" fill="#e0b26a"/>`));
    s.add(s.form(6, `<path d="M430,212 v-88 h22 v60 q30,2 32,28Z" fill="#3f8a6a"/><path d="M490,212 v-88 h22 v60 q24,2 26,28Z" fill="#3f8a6a"/>`));
    // oyuncak ayi
    s.add(s.form(6, `<circle cx="112" cy="262" r="12" fill="#c98f55"/><circle cx="152" cy="262" r="12" fill="#c98f55"/><ellipse cx="132" cy="340" rx="34" ry="32" fill="#c98f55"/><circle cx="132" cy="284" r="28" fill="#d6a066"/><ellipse cx="104" cy="334" rx="11" ry="18" fill="#c98f55"/><ellipse cx="160" cy="334" rx="11" ry="18" fill="#c98f55"/><circle cx="112" cy="362" r="13" fill="#d6a066"/><circle cx="152" cy="362" r="13" fill="#d6a066"/>`), `<ellipse cx="132" cy="293" rx="11" ry="8" fill="#f3d9ae"/><circle cx="122" cy="281" r="3" fill="#2a1b22"/><circle cx="142" cy="281" r="3" fill="#2a1b22"/><circle cx="132" cy="290" r="3.4" fill="#2a1b22"/>`);
    s.add(s.form(5, `<path d="M420,372 v-70 q34,-20 68,0 v70Z" fill="#c9566a"/><path d="M436,302 q18,-40 36,0" stroke="#8f3a50" stroke-width="7" fill="none"/>`, `<rect x="506" y="318" width="40" height="54" rx="5" fill="#e0b45a"/>`));
    s.add(s.form(5, `<ellipse cx="92" cy="512" rx="32" ry="20" fill="#5f7fb8"/><circle cx="440" cy="502" r="30" fill="#e2703f"/>`), `<path d="M410,502h60M440,472v60M419,481q20,20 0,42M461,481q-20,20 0,42" stroke="#6b2f2a" stroke-width="2.6" fill="none"/>`);
    let sh = `<rect x="28" y="40" width="18" height="600" fill="${W}"/><rect x="552" y="40" width="18" height="600" fill="${W}"/><rect x="28" y="40" width="542" height="16" fill="${W}"/>`; for (const y of shelfY) sh += `<rect x="36" y="${y}" width="526" height="15" fill="${lighten(W, 0.12)}"/>`;
    s.add(s.form(6, sh));
    for (const [x, y] of [[140, 180], [330, 180], [150, 356], [454, 342]]) s.add(`<path d="M${x},${y} l10,16" stroke="#f4e8cf" stroke-width="2"/><g ${s.vol(2)}><path d="M${x + 2},${y + 14} h22 l6,8 l-6,8 h-22Z" fill="#f7ecd2"/></g>`);
    s.add(s.glow(600, 470, 620, "#ffb45c", 0.42));
    // iki kisi
    const d = { ...DEFNE, x: 330, y: 1030, h: 900, pose: { lean: 7, lL: [0, 0], lR: [0, 0], L: [0, 0], R: [0, 0] }, mood: "calm", look: [5, 1], brow: "#2b1c22" };
    posed(d, { R: [520, 574], L: [560, 560] });
    const mr = { ...MERAL, x: 905, y: 1050, h: 950, face: "left", pose: { lean: 4, lL: [0, 0], lR: [0, 0], L: [0, 0], R: [0, 0] }, mood: "smile", look: [-3, 1], tilt: 5 };
    posed(mr, { R: [770, 588], L: [720, 570] });
    const dp = s.person(d), mp = s.person(mr);
    // tezgah
    const counter = s.form(9, `<path d="M-20,556 H1220 V640 H-20Z" fill="${s.lin([[0, "#c98a50"], [0.7, "#e0a666"], [0.74, "#8f5636"], [1, "#a2643c"]])}"/>`) + `<rect y="630" width="1200" height="180" fill="${s.lin([[0, "#5d3530"], [0.2, "#7f4c3a"], [1, "#4a2a30"]])}"/><path d="M60,664h300v120h-300Z M420,664h300v120h-300Z M780,664h340v120h-340Z" fill="none" stroke="#b87a50" stroke-width="4" opacity=".55"/>`;
    s.add(dp.svg, counter);
    // tezgah ustu
    s.add(`<g ${s.vol(3)}><path d="M470,592 L640,592 L620,562 L494,562Z" fill="#fffaf0"/></g><path d="M506,570h100M500,577h112M494,584h120" stroke="#9aa6b8" stroke-width="2.4"/>`, `<ellipse cx="540" cy="616" rx="220" ry="9" fill="#4a2230" opacity=".5" ${s.blur(5)}/>`);
    s.add(s.person({ ...d, shadow: false }).svg.match(/<g [^>]*>(?:(?!<g ).)*<\/g>$/s)[0]);
    s.add(umbrella(s, 780, 600, 430, 90, 0.62), s.shadow(900, 800, 160, 20));
    s.add(s.lamp(1110, 590, 160, "#3f8f86"), mp.svg, s.form(5, `<ellipse cx="120" cy="592" rx="46" ry="9" fill="#d9a94c"/><path d="M84,588 C84,552 156,552 156,588Z" fill="#f0c45e"/><circle cx="120" cy="558" r="7" fill="#d9a94c"/>`));
    s.add(tea(s, 226, 596, 56));
    s.add(s.dust(30, 1130, 420, 60, 160));
    return s.svg({ tone: ["#ffb45a", 0.12], vignette: 0.55 });
  },
  () => { // gun batiminda boyanan salon
    const s = new Scene({ light: [1, -0.5], rim: "#ffc87a", shade: "#3a1a58", rimA: 1, shadeA: 0.52, seed: 29 });
    s.add(s.room({ wall: "#9a93a8", wall2: "#b3a7b0", floor: "#8a5c48", floorY: 560 }));
    // yeni boyanan duvar
    let yl = `<rect x="-10" y="-10" width="500" height="556"/>`;
    [[-20, 540], [-20, 486], [60, 400], [196, 330]].forEach(([a, b], i) => { const x = 482 + i * 48; yl += `<path d="M${x},${a} q12,-8 26,-2 t26,2 V${b} q-12,10 -26,3 t-26,-3Z"/>`; });
    s.add(`<g fill="#ffcb55" ${s.vol(3)}>${yl}</g>`);
    s.add(`<path d="M560,60v60M588,210v66M540,300v54M20,60v420M70,20v500M150,40v440M230,30v500M310,60v440M400,30v480M470,50v380" stroke="#fff0b4" stroke-width="16" opacity=".16"/><path d="M640,90l30,40l-10,50M980,470l-24,30M660,420l22,30l-8,40" stroke="#6f6580" stroke-width="3" fill="none" opacity=".6"/>`);
    const v = (w, h, m) => `<rect width="${w}" height="${h}" fill="${s.lin([[0, "#e2688a"], [0.45, "#ff9f5c"], [0.7, "#ffd98a"]])}"/>` + s.sun(m, h * 0.52, 26) + `<rect y="${h * 0.62}" width="${w}" height="${h}" fill="${s.lin([[0, "#ffb873"], [1, "#a05a86"]])}"/><path d="M${m - 40},${h * 0.7}h80M${m - 26},${h * 0.78}h54M${m - 46},${h * 0.87}h90" stroke="#fff0c0" stroke-width="5" opacity=".8"/>`;
    s.add(s.window(660, 90, 180, 330, v(180, 330, 150) + ferry(s, 60, 214, 90), { frame: "#efe2cc", cols: 2, rows: 3 }), s.window(920, 90, 180, 330, v(180, 330, 60), { frame: "#efe2cc", cols: 2, rows: 3 }));
    s.add(s.shaft(660, 1100, 90, 40, 640, 790, "#ffb868", 0.55), s.lightPatch(300, 610, 330, 120, -140, "#ffc27a", 0.6), s.lightPatch(620, 600, 300, 120, -140, "#ffc27a", 0.5));
    // gazete kagitlari
    s.add(`<g ${s.vol(3)}><path d="M40,640 L330,616 L400,700 L90,736Z" fill="#efe6d6"/><path d="M300,650 L560,634 L600,716 L340,740Z" fill="#e3d8c8"/></g><path d="M100,652l190,-16M112,668l190,-16M124,684l190,-16M136,700l190,-16M360,664l160,-10M370,680l160,-10M380,696l160,-10" stroke="#9a90a0" stroke-width="3" opacity=".5"/>`);
    s.add(bench(s, 640, 610, 230, "#7d5a4c", 0), bench(s, 905, 616, 230, "#7d5a4c", 0));
    // cocuk bankta cay iciyor
    const b = { ...BOY, x: 1106, y: 566, h: 420, face: "left", pose: { lean: -4, seat: true, lL: [80, 6], lR: [86, 0], L: [20, 80], R: [40, 128] }, mood: "smile", look: [-2, 0], prop: { R: (x, y) => s.form(3, `<path d="M${x - 11},${y - 22} h22 l-3,24 h-16Z" fill="#c9404a"/>`) } };
    s.add(s.person(b).svg);
    // merdiven ve Orhan
    s.add(s.shadow(250, 716, 150, 14));
    let ld = `<path d="M176,716 L238,216 L252,216 L192,716Z M356,716 L290,216 L304,216 L374,716Z" fill="#c98f4f"/>`; for (let i = 0; i < 6; i++) { const y = 282 + i * 76, q = (y - 216) / 500; ld += `<rect x="${f1(240 - 62 * q)}" y="${y}" width="${f1(62 + 128 * q)}" height="13" fill="#e0ab66"/>`; }
    s.add(`<path d="M250,216 L130,700 M296,216 L430,696" stroke="#8a5a34" stroke-width="10" opacity=".8"/>`, s.form(5, ld));
    const o = { ...ORHAN, x: 268, y: 512, h: 440, face: "right", pose: { lean: 2, lL: [6, 2], lR: [30, -22], L: [0, 0], R: [0, 0] }, mood: "smile", look: [3, -2] };
    posed(o, { R: [420, 196], L: [326, 330] });
    o.prop = { L: (x, y) => paintCan(s, f1(x) * 1 + 2, f1(y + 62) * 1, 48), R: (x, y) => `<g transform="translate(${f1(x)} ${f1(y)}) rotate(38)">` + s.form(3, `<rect x="-5" y="-34" width="10" height="44" rx="4" fill="#a8653a"/><rect x="-15" y="-50" width="30" height="16" fill="#c9ccd4"/><path d="M-15,-50 h30 l-3,-28 h-24Z" fill="#ffd04a"/>`) + `</g>` };
    s.add(s.person(o).svg);
    // Meral rulo ile
    const m = { ...MERAL, x: 520, y: 706, h: 500, face: "right", pose: { lean: 3, lL: [-8, -4], lR: [10, 2], L: [0, 0], R: [0, 0] }, mood: "smile", look: [2, -3], tilt: -6 };
    posed(m, { R: [612, 350], L: [596, 400] });
    s.add(s.form(3, `<path d="M596,414 L640,268" stroke="#a8653a" stroke-width="9" stroke-linecap="round"/><path d="M640,270 l6,-26 h-20 v-14" stroke="#aeb4c0" stroke-width="5" fill="none"/><rect x="566" y="204" width="110" height="30" rx="13" fill="#ffd04a"/>`), s.person(m).svg);
    s.add(paintCan(s, 100, 742, 70), paintCan(s, 660, 726, 62), s.form(3, `<path d="M172,752 l96,-10 l3,12 l-96,10Z" fill="#a8653a"/><path d="M268,738 l26,-4 l5,20 l-26,4Z" fill="#ffd04a"/>`));
    s.add(s.dust(80, 420, 120, 620, 440, "#ffe0a0"));
    // Defne on planda, arkadan
    s.add(s.person({ ...DEFNE, x: 890, y: 1080, h: 950, view: "back", pose: { L: [-14, -4], R: [16, 4], lL: [0, 0], lR: [0, 0] }, tilt: -7 }).svg);
    s.add(umbrella(s, 1024, 640, 330, 12));
    return s.svg({ tone: ["#ff9a4a", 0.16], vignette: 0.5 });
  },
  () => { // tereyagi sarisi salon
    const s = new Scene({ light: [-0.7, -1], rim: "#fff4cc", shade: "#54306a", rimA: 0.95, shadeA: 0.42, seed: 37 });
    s.add(s.room({ wall: "#ffd873", wall2: "#ffe9a8", floor: "#b9744a", floorY: 570 }), `<rect y="430" width="1200" height="128" fill="#fff6df"/>`, s.form(4, `<rect y="422" width="1200" height="12" fill="#fffdf4"/>`));
    const sea = (w, h) => `<rect width="${w}" height="${h}" fill="${s.lin([[0, "#58b4e6"], [0.6, "#d4f0f2"]])}"/><rect y="${h * 0.6}" width="${w}" height="${h}" fill="${s.lin([[0, "#5fbccb"], [1, "#2f86a8"]])}"/><path d="M10,${h * 0.7}h50M90,${h * 0.76}h60M30,${h * 0.86}h70" stroke="#eaffff" stroke-width="4" opacity=".7"/>`;
    s.add(s.window(80, 80, 210, 290, sea(210, 290) + ferry(s, 110, 190, 130), { frame: "#ffffff", cols: 2, rows: 3 }), s.window(910, 80, 210, 290, sea(210, 290) + s.birds(3, 40, 40, 120, 50, "#ffffff", 13), { frame: "#ffffff", cols: 2, rows: 3 }));
    // gemi resmi ve can simidi
    s.add(s.picture(420, 110, 170, 110, `<rect width="170" height="110" fill="${s.lin([[0, "#ffd9a8"], [1, "#fff0d0"]])}"/><rect y="74" width="170" height="40" fill="#5f9fb0"/>` + ferry(s, 85, 84, 120), "#a8683c"));
    s.add(s.form(6, `<path fill-rule="evenodd" d="M690,170 a56,56 0 1,0 112,0 a56,56 0 1,0 -112,0Z M718,170 a28,28 0 1,1 56,0 a28,28 0 1,1 -56,0Z" fill="#fffaf0"/>`, `<path d="M736,115 h20 v28 h-20Z M736,197 h20 v28 h-20Z M691,160 h28 v20 h-28Z M773,160 h28 v20 h-28Z" fill="#e2503f"/>`));
    s.add(s.shaft(80, 300, 80, 300, 760, 780, "#fff6cc", 0.5), s.lightPatch(330, 640, 330, 110, 120, "#fff3b8", 0.6));
    s.add(bench(s, -60, 640, 250, "#b9703c", 0.16), bench(s, 1010, 640, 250, "#b9703c", 0.16));
    s.add(s.dust(40, 160, 120, 500, 300, "#fff8d0"));
    // komsular
    const N = (o) => s.add(s.person(o).svg);
    N({ ...MERAL, x: 330, y: 640, h: 440, face: "right", pose: { L: [-8, 4], R: [10, 22], lL: [-3, -1], lR: [4, 1] }, mood: "smile", look: [2, 0] });
    N({ ...ORHAN, apron: null, x: 440, y: 634, h: 450, face: "right", pose: { L: [-10, 6], R: [8, 20], lL: [-3, -1], lR: [4, 1] }, mood: "smile", look: [2, 0] });
    N({ x: 760, y: 634, h: 460, skin: "brown", face: "left", hair: { style: "curly", color: "#2b1a1c" }, top: { type: "sweater", color: "#d9573f" }, pose: { L: [-8, 4], R: [10, 22], lL: [-3, -1], lR: [4, 1] }, mood: "smile", look: [-2, 0] });
    N({ ...BOY, x: 860, y: 640, h: 440, face: "left", pose: { L: [-12, 0], R: [16, 30], lL: [-3, -1], lR: [4, 1] }, mood: "smile", look: [-2, 0] });
    // cay masasi
    s.add(s.shadow(600, 694, 330, 18, 0.35), s.shape("M300,574 L900,574 L900,690 Q850,676 800,692 Q750,676 700,692 Q650,676 600,692 Q550,676 500,692 Q450,676 400,692 Q350,676 300,688Z", s.lin([[0, "#ffffff"], [1, "#d9e6f0"]]), 10), `<path d="M300,652 H900" stroke="#3f94a8" stroke-width="7" stroke-dasharray="14 10" opacity=".7"/>`, s.form(4, `<rect x="288" y="562" width="624" height="20" rx="4" fill="#ffffff"/>`));
    for (const x of [340, 400, 770, 826, 880]) s.add(tea(s, x, 564, 44));
    s.add(s.form(5, `<path d="M424,562 h80 l-8,-8 q-32,-34 -64,0Z" fill="#d98f45"/>`));

    // on planda ucu
    s.add(s.shadow(230, 792, 110, 14), s.shadow(610, 794, 110, 14), s.shadow(990, 794, 120, 14));
    const m = { ...MEMUR, x: 235, y: 960, h: 780, face: "right", pose: { lean: -2, lL: [-3, -1], lR: [5, 1], L: [0, 0], R: [0, 0] }, mood: "surprise", look: [4, 1] };
    posed(m, { R: [300, 520], L: [370, 500] });
    m.prop = { R: () => `<g transform="rotate(-10 320 480)">` + s.form(6, `<rect x="262" y="400" width="118" height="156" rx="5" fill="#c93a40"/>`, `<rect x="272" y="392" width="100" height="14" fill="#fffaf0"/>`) + `<rect x="288" y="440" width="66" height="30" rx="3" fill="#fbe6d0"/></g>` };
    N(m);
    const g = { ...DEDE, x: 985, y: 975, h: 800, face: "left", pose: { lean: -3, lL: [-4, -1], lR: [5, 1], L: [0, 0], R: [0, 0] }, mood: "smile", look: [-4, 0] };
    g.pose.L = [-10, 8]; g.pose.R = [-34, 40]; N(g);
    s.add(umbrella(s, 720, 520, 300, 3));
    const d = { ...DEFNE, x: 612, y: 965, h: 800, view: "front", pose: { lL: [-3, -1], lR: [4, 1], L: [-16, 12], R: [0, 0] }, mood: "smile", look: [-3, 0], tilt: -4 };
    posed(d, { R: [716, 532, 1] }); N(d);
    return s.svg({ tone: ["#ffe08a", 0.12], vignette: 0.3 });
  }
];
