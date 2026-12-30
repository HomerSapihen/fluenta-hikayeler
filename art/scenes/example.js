// Who Took the Bread?
const { Scene, lighten, darken, f1 } = require("../kit.js");

const HASAN = { build: "broad", skin: "tan", hair: { style: "crop", color: "#231a1c" }, beard: { type: "mustache", color: "#1d1517" }, top: { type: "shirt", color: "#cfd9dc", sleeve: "roll" }, apron: "#f7efe0", bottom: { color: "#5a4a48" } };
const YUSUF = { age: "child", build: "slim", skin: "tan", hair: { style: "messy", color: "#2a1c1a" }, top: { type: "jacket", color: "#4f7d4c", inner: "#d8c8a8" }, bottom: { color: "#4a4660" } };

function loaf(s, x, y, w = 74, c = "#d98f45") {
  const h = w * 0.42;
  return s.shape(`M${f1(x - w / 2)},${y} C${f1(x - w * 0.62)},${f1(y - h * 1.1)} ${f1(x + w * 0.62)},${f1(y - h * 1.1)} ${f1(x + w / 2)},${y}Z`, s.lin([[0, lighten(c, 0.35)], [0.5, c], [1, darken(c, 0.35)]]), 5)
    + `<path d="M${f1(x - w * 0.2)},${f1(y - h * 0.62)} l${f1(w * 0.09)},${f1(h * 0.36)} M${f1(x)},${f1(y - h * 0.7)} l${f1(w * 0.09)},${f1(h * 0.4)} M${f1(x + w * 0.19)},${f1(y - h * 0.62)} l${f1(w * 0.07)},${f1(h * 0.34)}" stroke="#fbe3b4" stroke-width="4" stroke-linecap="round" opacity=".85"/>`;
}
function rack(s, x, y, w, rows, gap, fill = 1) {
  let r = `<rect x="${x - 6}" y="${y - 78}" width="${w + 12}" height="${rows * gap + 20}" fill="#2c1620" opacity=".55"/>`;
  for (let i = 0; i < rows; i++) {
    const yy = y + i * gap;
    for (let bx = x + 46; bx < x + w - 24; bx += 82) if (s.rnd() < fill) r += loaf(s, bx + s.r(-4, 4), yy, s.r(70, 84), s.pick(["#d98f45", "#c97a35", "#e2a257"]));
    r += s.form(4, `<rect x="${x - 10}" y="${yy}" width="${w + 20}" height="13" rx="3" fill="#8a5536"/>`);
  }
  return r + s.form(5, `<rect x="${x - 20}" y="${y - 96}" width="14" height="${rows * gap + 40}" fill="#7a4a30"/><rect x="${x + w + 6}" y="${y - 96}" width="14" height="${rows * gap + 40}" fill="#7a4a30"/>`);
}

module.exports = [
  () => { // sabah, ekmekleri sayan firinci
    const s = new Scene({ light: [1, -0.6], rim: "#ffdf9e", shade: "#35123c", rimA: 0.95, seed: 61 });
    s.add(s.room({ wall: "#c97d4f", wall2: "#e0a06a", floor: "#6f4136", floorY: 590, panel: "#7f4632" }));
    const street = `<rect width="230" height="300" fill="${s.lin([[0, "#ffcf8f"], [1, "#fff0cf"]])}"/>` + s.sun(150, 96, 24) + `<g transform="translate(0 60) scale(.42)">${s.building(20, 560, 170, 400, "#d98f6a", { rows: 3, cols: 2, lit: 0 })}${s.building(210, 560, 190, 330, "#e0b070", { rows: 2, cols: 2, lit: 0 })}${s.building(420, 560, 160, 430, "#c57a62", { rows: 3, cols: 2, lit: 0 })}</g>`;
    s.add(s.window(890, 130, 230, 300, street, { frame: "#f0dcc0", cols: 2, rows: 3 }));
    s.add(rack(s, 70, 190, 420, 3, 118, 0.82));
    s.add(s.shaft(880, 1120, 130, 120, 620, 800, "#ffd98f", 0.55));
    s.add(s.lightPatch(520, 660, 330, 110, -120));
    s.add(s.person({ ...HASAN, x: 660, y: 748, h: 560, view: "34", face: "left", pose: "think", mood: "think", look: [-3, -2] }).svg);
    s.add(s.shadow(270, 742, 330, 20, 0.5));
    s.add(s.form(10, `<rect x="-20" y="604" width="500" height="200" fill="${s.lin([[0, "#96593a"], [1, "#55302a"]])}"/>`, `<rect x="-20" y="584" width="520" height="26" rx="5" fill="#b87545"/>`));
    s.add(s.shape("M50,584 C40,520 180,520 176,584Z", "#d9c19a", 8), loaf(s, 90, 552, 78), loaf(s, 140, 548, 74, "#c97a35"), s.book(300, 584, 96, "#35506a"), s.cup(440, 584, 36));
    s.add(s.dust(60, 720, 140, 380, 420));
    return s.svg({ tone: ["#ff9f4a", 0.16] });
  },
  () => { // gece, isik acilinca
    const s = new Scene({ light: [0.3, -1], rim: "#ffd68a", shade: "#160a38", rimA: 0.95, shadeA: 0.62, seed: 62 });
    s.add(s.room({ wall: "#5f4568", wall2: "#7a5668", floor: "#4a3040", floorY: 590, panel: "#4c3352" }));
    s.add(s.window(80, 130, 190, 260, `<rect width="190" height="260" fill="${s.lin([[0, "#0f1d4a"], [1, "#30508a"]])}"/>` + s.moon(130, 70, 22) + `<g fill="#fff"><circle cx="40" cy="50" r="2"/><circle cx="70" cy="110" r="1.6"/><circle cx="26" cy="150" r="1.8"/><circle cx="96" cy="30" r="1.5"/></g>`, { frame: "#8a7390" }));
    s.add(rack(s, 420, 200, 330, 3, 118, 0.6));
    s.add(s.pendant(700, 0, 96, "#a8443a"));
    s.add(s.person({ ...YUSUF, x: 330, y: 744, h: 600, view: "34", pose: { L: [-34, 38], R: [46, 128], lL: [-9, -4], lR: [10, 4], lean: -7 }, mood: "scared" }).svg);
    s.add(s.shadow(452, 752, 60, 9), loaf(s, 452, 752, 104, "#e09a4c"));
    s.add(s.person({ ...HASAN, x: 960, y: 760, h: 610, view: "34", face: "left", pose: { L: [30, 60], R: [150, 172], lL: [-6, -2], lR: [8, 2] }, mood: "surprise", prop: { R: (x, y) => `<path d="M${x},${y - 210} V${y + 6}" stroke="#d9c7a0" stroke-width="3"/>` } }).svg);
    s.add(s.glow(700, 330, 620, "#ffb765", 0.35), s.dust(50, 380, 130, 640, 420));
    return s.svg({ tone: ["#ff8a5a", 0.1], vignette: 0.72 });
  },
  () => { // kopru altinda yavrular
    const s = new Scene({ light: [1, -0.5], rim: "#ffd3a0", shade: "#2a1650", rimA: 0.95, seed: 63 });
    s.add(s.sky([[0, "#6f86c9"], [0.35, "#f3a98a"], [0.62, "#ffdba0"], [1, "#ffe9c0"]]), s.sun(900, 330, 42));
    s.add(s.cloud(300, 190, 280, "#ffe0cf", 0.8, "#c58fae"), s.cloud(1050, 150, 230, "#ffe0cf", 0.7, "#c58fae"));
    s.add(s.skyline(430, 110, "#a77a9f", { lit: 0.06, n: 18 }), s.mist(360, 120, "#ffe2b8", 0.6));
    s.add(s.water(430, "#f0b38f", "#4f5f92", [900, 170, "#fff0c0"], 640));
    s.add(s.shape("M-40,-20 L1240,-20 L1240,190 C1130,200 1080,330 1070,560 L1010,560 C1000,300 820,170 600,170 C380,170 200,300 190,560 L120,560 C110,330 70,200 -40,190Z", s.lin([[0, "#7d6a86"], [1, "#4f4163"]]), 34));
    let st = "";
    for (let i = 0; i < 44; i++) { const a = Math.PI + Math.PI * i / 43, x = 600 + Math.cos(a) * 440, y = 575 + Math.sin(a) * 430; st += `M${f1(x)},${f1(y)} L${f1(600 + Math.cos(a) * 486)},${f1(575 + Math.sin(a) * 474)}`; }
    s.add(`<path d="${st}" stroke="#2f2347" stroke-width="3" opacity=".5"/><path d="M0,60H1200M0,120H1200M140,60v60M420,60v60M760,60v60M1040,60v60M280,0v60M600,0v60M900,0v60" stroke="#2f2347" stroke-width="3" opacity=".35"/>`);
    s.add(s.hill(610, 14, "#7d8a5a", "#3c4a48", 2), s.grass(630, 120, "#6f8f56", 26));
    s.add(s.person({ ...YUSUF, x: 330, y: 726, h: 560, view: "side", pose: { ...{ lean: 14, lL: [96, -58], lR: [88, -70], seat: true }, L: [40, 66], R: [46, 72] }, mood: "smile" }).svg);
    s.add(s.shadow(610, 742, 190, 18, 0.5));
    s.add(s.shape("M450,640 L770,640 L750,744 L470,744Z", s.lin([[0, "#8a5f3c"], [1, "#5f3f30"]]), 8));
    s.add(s.shape("M500,650 C490,560 560,528 620,540 C700,540 742,590 730,656Z", "#7a4a2c", 14), s.dog(560, 668, 120, "#7a4a2c", 1));
    for (const [x, y, c] of [[560, 676, "#c98f55"], [606, 684, "#8a5a38"], [650, 676, "#e0b078"], [694, 684, "#9a6a45"], [728, 674, "#c98f55"]])
      s.add(s.form(5, `<ellipse cx="${x}" cy="${y}" rx="26" ry="18" fill="${c}"/><circle cx="${x - 17}" cy="${y - 11}" r="13" fill="${lighten(c, 0.15)}"/><path d="M${x - 27},${y - 18} q-8,8 -2,16 q7,-3 7,-13Z" fill="${darken(c, 0.35)}"/>`), `<path d="M${x - 24},${y - 10} q3,3 6,0" stroke="#2a1b22" stroke-width="2" fill="none"/><circle cx="${x - 29}" cy="${y - 6}" r="2.6" fill="#2a1b22"/>`);
    s.add(s.shape("M446,676 L774,676 L752,752 L468,752Z", s.lin([[0, "#c48f5c"], [1, "#8a5c3e"]]), 9), `<path d="M446,676 L774,676" stroke="#f0c890" stroke-width="4"/><path d="M600,676 V752" stroke="#7a4f36" stroke-width="3" opacity=".6"/>`);
    s.add(s.person({ ...HASAN, x: 930, y: 730, h: 600, view: "side", face: "left", pose: { lean: 12, L: [48, 74], R: [58, 84], lL: [92, -60], lR: [84, -72], seat: true }, mood: "smile", prop: { R: (x, y) => loaf(s, x - 26, y + 10, 66) } }).svg);
    s.add(s.grass(790, 70, "#4f7050", 44), s.dust(60, 380, 260, 520, 360), s.mist(560, 120, "#ffd9a8", 0.3));
    return s.svg({ tone: ["#ffb070", 0.14] });
  }
];
