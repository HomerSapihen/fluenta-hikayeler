// Fluenta cizim kiti: isikli, dokulu sahneler icin ortak yapi taslari.
// Tuval 1200x800. Sahne SVG olarak kurulur, render.js bunu WebP'ye cevirir;
// bu yuzden filtre, bulaniklik ve karisim modlari serbestce kullanilabilir.
"use strict";

/* ---------- Yardimcilar ---------- */

function mulberry(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const f1 = n => Math.round(n * 10) / 10;
const rad = d => d * Math.PI / 180;

/* Mutlak komutlu (M L C Q Z) bir yolun her noktasini fn'den gecirir. */
function mapPath(d, fn) {
  let out = "", pend = null;
  for (const t of d.match(/[MLCQZ]|-?\d*\.?\d+(?:e-?\d+)?/g) || []) {
    if (/[MLCQZ]/.test(t)) { out += t; pend = null; continue; }
    if (pend === null) { pend = +t; continue; }
    const [x, y] = fn(pend, +t);
    out += " " + f1(x) + "," + f1(y);
    pend = null;
  }
  return out;
}

/* Renk karistirma: mix("#aabbcc", "#112233", .3) */
function mix(a, b, t) {
  const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const A = p(a), B = p(b);
  return "#" + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, "0")).join("");
}
const lighten = (c, t) => mix(c, "#fff6e4", t);
const darken = (c, t) => mix(c, "#160f2e", t);

/* Iki yaricapli kapsul: kol ve bacaklar icin */
function capsule(x1, y1, r1, x2, y2, r2) {
  const a = Math.atan2(y2 - y1, x2 - x1), n = a + Math.PI / 2;
  const c = Math.cos(n), s = Math.sin(n), k = 1.33;
  const dx = Math.cos(a), dy = Math.sin(a);
  const p = [
    [x1 + c * r1, y1 + s * r1], [x2 + c * r2, y2 + s * r2],
    [x2 + c * r2 + dx * r2 * k, y2 + s * r2 + dy * r2 * k], [x2 - c * r2 + dx * r2 * k, y2 - s * r2 + dy * r2 * k], [x2 - c * r2, y2 - s * r2],
    [x1 - c * r1, y1 - s * r1],
    [x1 - c * r1 - dx * r1 * k, y1 - s * r1 - dy * r1 * k], [x1 + c * r1 - dx * r1 * k, y1 + s * r1 - dy * r1 * k]
  ].map(q => q.map(f1).join(","));
  return `M${p[0]} L${p[1]} C${p[2]} ${p[3]} ${p[4]} L${p[5]} C${p[6]} ${p[7]} ${p[0]}Z`;
}

/* ---------- Sahne ---------- */

class Scene {
  /* light: [x,y] isigin geldigi yon (sol ust = [-1,-.8]); rim: kenar isigi rengi; shade: golge rengi */
  constructor({ light = [-1, -0.8], rim = "#ffe3b3", shade = "#1c1444", rimA = 0.8, shadeA = 0.5, seed = 7 } = {}) {
    this.defs = []; this.body = []; this.n = 0; this.vols = {};
    this.rnd = mulberry(seed); this.seed = seed;
    this.setLight({ light, rim, shade, rimA, shadeA });
  }

  setLight(o) { this.L = Object.assign({}, this.L, o); return this; }
  r(a, b) { return a + (b - a) * this.rnd(); }
  pick(list) { return list[Math.floor(this.rnd() * list.length)]; }
  id(p) { return p + (++this.n); }
  def(s) { this.defs.push(s); }
  add(...s) { this.body.push(...s); return this; }

  /* Dogrusal gecis; stops: [[oran, renk, opaklik?], ...]; yon kesirli kutu koordinati */
  lin(stops, x1 = 0, y1 = 0, x2 = 0, y2 = 1) {
    const id = this.id("l");
    this.def(`<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${this._stops(stops)}</linearGradient>`);
    return `url(#${id})`;
  }
  rad(stops, cx = 0.5, cy = 0.5, r = 0.5) {
    const id = this.id("r");
    this.def(`<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}">${this._stops(stops)}</radialGradient>`);
    return `url(#${id})`;
  }
  _stops(st) {
    return st.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a === undefined ? "" : ` stop-opacity="${a}"`}/>`).join("");
  }
  blur(sd) {
    const id = "b" + String(sd).replace(".", "_");
    if (!this.vols[id]) {
      this.vols[id] = 1;
      this.def(`<filter id="${id}" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="${sd}"/></filter>`);
    }
    return `filter="url(#${id})"`;
  }

  /* Hacim filtresi: isik tarafina kenar isigi, karsi tarafa yumusak golge.
     size: golgenin kalinligi (px). Kucuk esya 4-8, insan govdesi 10-16, bina 20-40. */
  vol(size = 10, k = 1, rk = 1) {
    const { light: [x, y], rim, shade, rimA, shadeA } = this.L;
    const key = ["v", size, k, rk, x, y, rim, shade, rimA, shadeA].join("|");
    if (!this.vols[key]) {
      const id = this.id("v"), len = Math.hypot(x, y) || 1, lx = x / len, ly = y / len;
      const o = size, r = Math.max(1, size * 0.17);
      this.vols[key] = id;
      this.def(`<filter id="${id}" x="-25%" y="-25%" width="150%" height="150%" color-interpolation-filters="sRGB">
<feOffset in="SourceAlpha" dx="${f1(lx * o)}" dy="${f1(ly * o)}"/><feGaussianBlur stdDeviation="${f1(o * 0.55)}" result="s1"/>
<feComposite in="SourceAlpha" in2="s1" operator="out" result="s2"/><feFlood flood-color="${shade}" flood-opacity="${f1(shadeA * k * 100) / 100}"/><feComposite in2="s2" operator="in" result="sh"/>
<feOffset in="SourceAlpha" dx="${f1(-lx * r)}" dy="${f1(-ly * r)}"/><feGaussianBlur stdDeviation="${f1(r * 0.45)}" result="r1"/>
<feComposite in="SourceAlpha" in2="r1" operator="out" result="r2"/><feFlood flood-color="${rim}" flood-opacity="${f1(rimA * rk * 100) / 100}"/><feComposite in2="r2" operator="in" result="ri"/>
<feBlend in="sh" in2="SourceGraphic" mode="multiply" result="m"/><feMerge><feMergeNode in="m"/><feMergeNode in="ri"/></feMerge></filter>`);
    }
    return `filter="url(#${this.vols[key]})"`;
  }

  /* Hacimli tek sekil */
  shape(d, fill, size = 10, extra = "") { return `<path d="${d}" fill="${fill}" ${size ? this.vol(size) : ""} ${extra}/>`; }
  /* Hacimli grup */
  form(size, ...parts) { return `<g ${this.vol(size)}>${parts.join("")}</g>`; }
  /* Yere dusen yumusak golge */
  shadow(x, y, rx, ry = rx * 0.16, a = 0.4) {
    return `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(rx)}" ry="${f1(ry)}" fill="${this.L.shade}" opacity="${a}" ${this.blur(Math.max(3, f1(ry * 0.5)))}/>`;
  }
  /* Isik halesi (screen karisimi) */
  glow(x, y, r, color = "#ffd591", a = 0.8) {
    const g = this.rad([[0, color, a], [0.35, color, a * 0.42], [1, color, 0]]);
    return `<circle cx="${x}" cy="${y}" r="${r}" fill="${g}" style="mix-blend-mode:screen"/>`;
  }
  /* Isik huzmesi: ust kenari (x1,y1)-(x2,y1), alt kenari (x3,y2)-(x4,y2) */
  shaft(x1, x2, y1, x3, x4, y2, color = "#ffe6b8", a = 0.5) {
    const g = this.lin([[0, color, a], [1, color, 0]]);
    return `<path d="M${x1},${y1} L${x2},${y1} L${x4},${y2} L${x3},${y2}Z" fill="${g}" style="mix-blend-mode:screen" ${this.blur(9)}/>`;
  }

  /* ---------- Gokyuzu ve hava ---------- */

  sky(stops, h = 800) { return `<rect width="1200" height="${h}" fill="${this.lin(stops)}"/>`; }
  sun(x, y, r = 46, color = "#fff3d0", halo = "#ffc27a") {
    return this.glow(x, y, r * 7, halo, 0.75) + this.glow(x, y, r * 2.6, color, 0.9) + `<circle cx="${x}" cy="${y}" r="${r}" fill="${color}"/>`;
  }
  moon(x, y, r = 40) {
    return this.glow(x, y, r * 6, "#bcd2ff", 0.45) + this.form(r * 0.6, `<circle cx="${x}" cy="${y}" r="${r}" fill="#f4f0de"/>`,
      `<g fill="#d9d5c2" opacity=".6"><circle cx="${x - r * 0.3}" cy="${y - r * 0.2}" r="${r * 0.18}"/><circle cx="${x + r * 0.25}" cy="${y + r * 0.3}" r="${r * 0.24}"/><circle cx="${x + r * 0.3}" cy="${y - r * 0.4}" r="${r * 0.1}"/></g>`);
  }
  stars(n = 90, h = 420, color = "#ffffff") {
    let s = "";
    for (let i = 0; i < n; i++) s += `<circle cx="${f1(this.r(0, 1200))}" cy="${f1(this.r(0, h))}" r="${f1(this.r(0.6, 2.4))}" opacity="${f1(this.r(3, 10)) / 10}"/>`;
    return `<g fill="${color}">${s}</g>`;
  }
  /* Kabarik bulut */
  cloud(x, y, w = 220, color = "#ffffff", a = 0.95, under = "#b9b4d8") {
    const g = this.lin([[0, color], [0.55, color], [1, under]]);
    let c = "";
    const n = 7;
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1), r = w * (0.09 + 0.12 * Math.sin(Math.PI * t) + this.r(0, 0.03));
      c += `<circle cx="${f1(x + (t - 0.5) * w * 0.82)}" cy="${f1(y - r * 0.55)}" r="${f1(r)}"/>`;
    }
    const id = this.id("c");
    this.def(`<clipPath id="${id}"><rect x="${x - w}" y="${y - w}" width="${w * 2}" height="${w * 1.02}"/></clipPath>`);
    return `<g fill="${g}" opacity="${a}" clip-path="url(#${id})" ${this.blur(1.2)}>${c}<rect x="${x - w * 0.46}" y="${y - w * 0.09}" width="${w * 0.92}" height="${w * 0.11}" rx="${w * 0.05}"/></g>`;
  }
  rain(n = 170, a = 0.45, slant = -10, color = "#dcebff") {
    let s = "";
    for (let i = 0; i < n; i++) {
      const x = this.r(-20, 1240), y = this.r(-40, 800), l = this.r(16, 48);
      s += `M${f1(x)},${f1(y)}l${f1(slant * l / 40)},${f1(l)}`;
    }
    return `<path d="${s}" stroke="${color}" stroke-width="1.7" stroke-linecap="round" opacity="${a}" fill="none"/>`;
  }
  snow(n = 150, a = 0.9) {
    let s = "", b = "";
    for (let i = 0; i < n; i++) s += `<circle cx="${f1(this.r(0, 1200))}" cy="${f1(this.r(0, 800))}" r="${f1(this.r(1.2, 4))}"/>`;
    for (let i = 0; i < n / 9; i++) b += `<circle cx="${f1(this.r(0, 1200))}" cy="${f1(this.r(0, 800))}" r="${f1(this.r(7, 15))}"/>`;
    return `<g fill="#fff" opacity="${a}">${s}</g><g fill="#fff" opacity="${a * 0.45}" ${this.blur(5)}>${b}</g>`;
  }
  /* Isikli toz ya da kivilcim */
  dust(n, x, y, w, h, color = "#ffe9bd") {
    let s = "";
    for (let i = 0; i < n; i++) s += `<circle cx="${f1(x + this.r(0, w))}" cy="${f1(y + this.r(0, h))}" r="${f1(this.r(0.6, 2))}" opacity="${f1(this.r(2, 8)) / 10}"/>`;
    return `<g fill="${color}" style="mix-blend-mode:screen">${s}</g>`;
  }
  /* Odak disi isik daireleri */
  bokeh(n, x, y, w, h, colors = ["#ffd28a", "#ff9f7a", "#9fd4ff"], a = 0.5) {
    let s = "";
    for (let i = 0; i < n; i++) s += `<circle cx="${f1(x + this.r(0, w))}" cy="${f1(y + this.r(0, h))}" r="${f1(this.r(10, 34))}" fill="${this.pick(colors)}" opacity="${f1(this.r(2, 6)) / 10}"/>`;
    return `<g style="mix-blend-mode:screen" opacity="${a * 2}" ${this.blur(2)}>${s}</g>`;
  }
  /* Uzakligi yumusatan sis bandi */
  mist(y, h, color = "#ffffff", a = 0.5) {
    return `<rect x="-40" y="${y}" width="1280" height="${h}" fill="${this.lin([[0, color, 0], [0.5, color, a], [1, color, 0]])}"/>`;
  }

  /* ---------- Arazi ---------- */

  /* Yumusak tepe cizgisi; y: ortalama yukseklik, amp: dalga, n: tepe sayisi */
  ridgePath(y, amp, n = 4, rough = 0) {
    const pts = [], m = n * 2;
    for (let i = 0; i <= m; i++) pts.push([-40 + 1280 * i / m, y + (i % 2 ? -1 : 1) * amp * this.r(0.35, 1) + this.r(-rough, rough)]);
    let d = `M${f1(pts[0][0])},${f1(pts[0][1])}`;
    for (let i = 1; i < pts.length; i++) {
      const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], h = (x1 - x0) / 2;
      d += ` C${f1(x0 + h)},${f1(y0)} ${f1(x1 - h)},${f1(y1)} ${f1(x1)},${f1(y1)}`;
    }
    return d + " L1240,840 L-40,840Z";
  }
  hill(y, amp, top, bottom, n = 3, size = 26) {
    return this.shape(this.ridgePath(y, amp, n), this.lin([[0, top], [1, bottom]]), size);
  }
  /* Isikli ve golgeli yuzleri olan sivri dag sirasi */
  mountains(y, h, color, { snow = 0, n = 6, base = 840, fade = null } = {}) {
    const left = this.L.light[0] <= 0;
    let s = "";
    const step = 1360 / n;
    for (let i = 0; i < n; i++) {
      const cx = -60 + step * (i + 0.5) + this.r(-0.2, 0.2) * step, hh = h * this.r(0.62, 1), w = step * this.r(0.85, 1.25), top = y - hh;
      const j = this.r(-0.12, 0.12) * w;
      const lit = lighten(color, 0.2), dark = darken(color, 0.22);
      const face = (sgn, c) => `<path d="M${f1(cx)},${f1(top)} L${f1(cx + sgn * w * 0.3)},${f1(top + hh * 0.36)} L${f1(cx + sgn * w * 0.44)},${f1(top + hh * 0.46)} L${f1(cx + sgn * w)},${base} L${f1(cx + j)},${base} L${f1(cx - j * 0.6)},${f1(top + hh * 0.5)} L${f1(cx + j * 0.4)},${f1(top + hh * 0.24)}Z" fill="${c}"/>`;
      s += face(-1, left ? lit : dark) + face(1, left ? dark : lit);
      if (snow) {
        const q = hh * snow, z = w * snow;
        s += `<path d="M${f1(cx)},${f1(top)} L${f1(cx - z * 0.62)},${f1(top + q)} L${f1(cx - z * 0.34)},${f1(top + q * 0.78)} L${f1(cx - z * 0.16)},${f1(top + q * 1.14)} L${f1(cx)},${f1(top + q * 0.8)} L${f1(cx + z * 0.2)},${f1(top + q * 1.2)} L${f1(cx + z * 0.36)},${f1(top + q * 0.8)} L${f1(cx + z * 0.62)},${f1(top + q)}Z" fill="#fdfaf3"/>`
          + `<path d="M${f1(cx)},${f1(top)} L${f1(cx)},${f1(top + q * 0.8)} L${f1(cx + (left ? 1 : -1) * z * 0.2)},${f1(top + q * 1.2)} L${f1(cx + (left ? 1 : -1) * z * 0.36)},${f1(top + q * 0.8)} L${f1(cx + (left ? 1 : -1) * z * 0.62)},${f1(top + q)}Z" fill="#a9b6db" opacity=".75"/>`;
      }
    }
    if (fade) s += `<rect x="-40" y="${y - h}" width="1280" height="${h + 160}" fill="${this.lin([[0, fade, 0], [1, fade, 0.85]])}"/>`;
    return s;
  }
  /* Yaprak kumeli agac; (x,y) govdenin dibi */
  tree(x, y, h = 260, leaf = "#3f8f5c", trunk = "#5b3b2c") {
    const w = h * 0.36;
    let blobs = "", hi = "";
    const [lx, ly] = this.L.light;
    for (let i = 0; i < 15; i++) {
      const a = this.r(0, Math.PI * 2), q = Math.sqrt(this.rnd());
      const cx = x + Math.cos(a) * q * w * 0.78, cy = y - h * 0.68 + Math.sin(a) * q * h * 0.23, r = w * this.r(0.26, 0.4);
      blobs += `<circle cx="${f1(cx)}" cy="${f1(cy)}" r="${f1(r)}" fill="${mix(leaf, darken(leaf, 0.35), this.rnd() * 0.6)}"/>`;
      hi += `<circle cx="${f1(cx + lx * r * 0.28)}" cy="${f1(cy + ly * r * 0.3)}" r="${f1(r * 0.62)}" fill="${mix(leaf, this.L.rim, 0.3)}" opacity=".5"/>`;
    }
    let lf = "";
    for (let i = 0; i < 46; i++) {
      const a = this.r(0, Math.PI * 2), q = Math.sqrt(this.rnd());
      lf += `<ellipse cx="${f1(x + Math.cos(a) * q * w * 1.02)}" cy="${f1(y - h * 0.68 + Math.sin(a) * q * h * 0.31)}" rx="${f1(h * 0.016)}" ry="${f1(h * 0.009)}" fill="${mix(leaf, this.L.rim, this.r(0.08, 0.45))}" opacity=".8" transform="rotate(${f1(this.r(-60, 60))} ${f1(x + Math.cos(a) * q * w * 1.02)} ${f1(y - h * 0.68 + Math.sin(a) * q * h * 0.31)})"/>`;
    }
    const t = h * 0.045;
    const tr = `M${f1(x - t * 1.7)},${y} C${f1(x - t)},${f1(y - h * 0.15)} ${f1(x - t)},${f1(y - h * 0.3)} ${f1(x - t * 2.4)},${f1(y - h * 0.55)} L${f1(x - t * 1.2)},${f1(y - h * 0.56)} L${f1(x)},${f1(y - h * 0.4)} L${f1(x + t * 1.6)},${f1(y - h * 0.58)} L${f1(x + t * 2.6)},${f1(y - h * 0.55)} C${f1(x + t)},${f1(y - h * 0.3)} ${f1(x + t)},${f1(y - h * 0.14)} ${f1(x + t * 1.8)},${y}Z`;
    return this.shadow(x, y, w * 0.9, w * 0.14, 0.32) + this.shape(tr, trunk, h * 0.03) + this.form(h * 0.12, blobs) + `<g ${this.blur(f1(h * 0.018))}>${hi}</g>` + lf;
  }
  pine(x, y, h = 220, color = "#2f6b58", snow = false) {
    let s = "";
    for (let i = 0; i < 5; i++) {
      const t = i / 5, yy = y - h * (0.1 + t * 0.62), w = h * 0.27 * (1 - t * 0.74), hh = h * 0.32;
      const d = `M${f1(x)},${f1(yy - hh)} C${f1(x + w * 0.4)},${f1(yy - hh * 0.4)} ${f1(x + w * 0.8)},${f1(yy - hh * 0.1)} ${f1(x + w)},${f1(yy)} Q${f1(x + w * 0.5)},${f1(yy + h * 0.035)} ${f1(x)},${f1(yy + h * 0.012)} Q${f1(x - w * 0.5)},${f1(yy + h * 0.035)} ${f1(x - w)},${f1(yy)} C${f1(x - w * 0.8)},${f1(yy - hh * 0.1)} ${f1(x - w * 0.4)},${f1(yy - hh * 0.4)} ${f1(x)},${f1(yy - hh)}Z`;
      s += this.shape(d, snow ? mix(color, "#eef4ff", 0.35 + t * 0.3) : mix(color, lighten(color, 0.25), t * 0.6), h * 0.05);
    }
    return this.shadow(x, y, h * 0.24, h * 0.03, 0.3) + `<rect x="${f1(x - h * 0.022)}" y="${f1(y - h * 0.13)}" width="${f1(h * 0.044)}" height="${f1(h * 0.14)}" fill="#4a3026"/>` + s;
  }
  /* On plandaki ot tutamlari */
  grass(y, n = 80, color = "#4f9a57", h = 26, x0 = 0, x1 = 1200) {
    let a = "", b = "";
    for (let i = 0; i < n; i++) {
      const x = this.r(x0, x1), hh = h * this.r(0.5, 1.3), k = this.r(-0.5, 0.5) * hh, yy = y + this.r(-6, 10);
      const p = `M${f1(x - 2.4)},${f1(yy)} Q${f1(x + k * 0.3)},${f1(yy - hh * 0.6)} ${f1(x + k)},${f1(yy - hh)} Q${f1(x + k * 0.5 + 3)},${f1(yy - hh * 0.5)} ${f1(x + 2.6)},${f1(yy)}Z`;
      if (i % 2) a += p; else b += p;
    }
    return `<path d="${a}" fill="${darken(color, 0.12)}"/><path d="${b}" fill="${lighten(color, 0.22)}"/>`;
  }
  flowers(y, n = 26, colors = ["#ff8f6b", "#ffd45e", "#f7f0ff"], x0 = 0, x1 = 1200, spread = 60) {
    let s = "";
    for (let i = 0; i < n; i++) {
      const x = this.r(x0, x1), yy = y + this.r(0, spread), r = 2.4 + 3.4 * (yy - y) / spread, c = this.pick(colors);
      s += `<g fill="${c}">${[0, 72, 144, 216, 288].map(a => `<circle cx="${f1(x + Math.cos(rad(a)) * r)}" cy="${f1(yy + Math.sin(rad(a)) * r * 0.8)}" r="${f1(r * 0.72)}"/>`).join("")}</g><circle cx="${f1(x)}" cy="${f1(yy)}" r="${f1(r * 0.55)}" fill="#fff0b0"/>`;
    }
    return s;
  }
  /* Su yuzeyi; glint: isik yansimasi [x, genislik, renk] */
  water(y, top, bottom, glint = null, h = 800) {
    let s = `<rect x="-10" y="${y}" width="1220" height="${h - y + 10}" fill="${this.lin([[0, top], [1, bottom]])}"/>`, w = "", d = "";
    for (let i = 0; i < 70; i++) {
      const t = Math.pow(this.rnd(), 1.6), yy = y + 6 + t * (h - y - 6), l = 14 + t * 110, x = this.r(-40, 1200);
      const p = `M${f1(x)},${f1(yy)}q${f1(l / 4)},${f1(-2 - t * 4)} ${f1(l / 2)},0t${f1(l / 2)},0`;
      if (i % 3) w += p; else d += p;
    }
    s += `<path d="${w}" stroke="${lighten(top, 0.55)}" stroke-width="2" fill="none" opacity=".45" stroke-linecap="round"/><path d="${d}" stroke="${darken(bottom, 0.3)}" stroke-width="3" fill="none" opacity=".35" stroke-linecap="round"/>`;
    if (glint) {
      const [gx, gw, gc] = glint;
      let g = "";
      for (let i = 0; i < 46; i++) {
        const t = i / 46, yy = y + 4 + t * (h - y), l = gw * (0.25 + t) * this.r(0.35, 1);
        g += `<rect x="${f1(gx - l / 2 + this.r(-0.2, 0.2) * gw)}" y="${f1(yy)}" width="${f1(l)}" height="${f1(1.6 + t * 4)}" rx="2" opacity="${f1(this.r(3, 9)) / 10}"/>`;
      }
      s += `<g fill="${gc}" style="mix-blend-mode:screen">${g}</g>`;
    }
    return s;
  }

  /* On planda odak disi dal: derinlik verir. corner: "tl" "tr" "bl" "br" */
  fgLeaves(corner = "tl", color = "#1f3a35", size = 260) {
    const X = corner[1] === "l" ? 0 : 1200, Y = corner[0] === "t" ? 0 : 800, sx = corner[1] === "l" ? 1 : -1, sy = corner[0] === "t" ? 1 : -1;
    let s = "";
    for (let i = 0; i < 13; i++) {
      const a = rad(this.r(4, 86)), l = size * this.r(0.5, 1.15), w = size * this.r(0.09, 0.15), ox = X + sx * this.r(-30, 60), oy = Y + sy * this.r(-30, 50);
      const ex = ox + sx * Math.cos(a) * l, ey = oy + sy * Math.sin(a) * l, nx = -Math.sin(a) * w * sx, ny = Math.cos(a) * w * sy, mx = (ox + ex) / 2, my = (oy + ey) / 2;
      s += `<path d="M${f1(ox)},${f1(oy)} Q${f1(mx + nx)},${f1(my + ny)} ${f1(ex)},${f1(ey)} Q${f1(mx - nx)},${f1(my - ny)} ${f1(ox)},${f1(oy)}Z" fill="${mix(color, lighten(color, 0.25), this.rnd())}"/>`;
    }
    return `<g ${this.blur(6)} opacity=".92">${s}</g>`;
  }
  /* Uzak kalabalik silueti: bas ve omuzlar */
  crowd(y, n = 26, color = "#3a2c52", h = 90, x0 = -20, x1 = 1220) {
    let s = "";
    for (let i = 0; i < n; i++) {
      const x = x0 + (x1 - x0) * (i + this.r(0.2, 0.8)) / n, k = h * this.r(0.82, 1.15) / 90, yy = y + this.r(-6, 10), c = mix(color, lighten(color, 0.3), this.rnd() * 0.7);
      s += `<path d="M${f1(x - 32 * k)},${f1(yy + 60 * k)} C${f1(x - 34 * k)},${f1(yy - 34 * k)} ${f1(x - 14 * k)},${f1(yy - 40 * k)} ${f1(x)},${f1(yy - 40 * k)} C${f1(x + 14 * k)},${f1(yy - 40 * k)} ${f1(x + 34 * k)},${f1(yy - 34 * k)} ${f1(x + 32 * k)},${f1(yy + 60 * k)}Z M${f1(x - 15 * k)},${f1(yy - 58 * k)} C${f1(x - 15 * k)},${f1(yy - 84 * k)} ${f1(x + 15 * k)},${f1(yy - 84 * k)} ${f1(x + 15 * k)},${f1(yy - 58 * k)} C${f1(x + 15 * k)},${f1(yy - 34 * k)} ${f1(x - 15 * k)},${f1(yy - 34 * k)} ${f1(x - 15 * k)},${f1(yy - 58 * k)}Z" fill="${c}"/>`;
    }
    return `<g ${this.vol(6)}>${s}</g>`;
  }

  /* ---------- Ic mekan ---------- */

  /* Duvar + zemin. floorY: birlesme cizgisi */
  room({ wall = "#c98d63", wall2 = null, floor = "#7c4a34", floorY = 560, planks = true, skirting = true, panel = null } = {}) {
    let s = `<rect width="1200" height="${floorY}" fill="${this.lin([[0, darken(wall, 0.16)], [0.55, wall], [1, wall2 || lighten(wall, 0.12)]])}"/>`;
    if (panel) s += `<rect y="${floorY - 170}" width="1200" height="170" fill="${panel}"/><rect y="${floorY - 176}" width="1200" height="9" fill="${lighten(panel, 0.25)}"/>`
      + Array.from({ length: 13 }, (_, i) => `<rect x="${i * 96 - 14}" y="${floorY - 150}" width="72" height="118" fill="none" stroke="${darken(panel, 0.22)}" stroke-width="3" opacity=".6"/>`).join("");
    s += `<rect y="${floorY}" width="1200" height="${800 - floorY}" fill="${this.lin([[0, darken(floor, 0.18)], [0.35, floor], [1, darken(floor, 0.25)]])}"/>`;
    if (planks) {
      let p = "";
      for (let i = -12; i <= 24; i++) p += `M${600 + (i - 6) * 60},${floorY} L${600 + (i - 6) * 178},800`;
      let q = "";
      for (let i = 0; i < 26; i++) { const t = this.rnd(), yy = floorY + t * (800 - floorY), k = this.r(-6, 6), w = 60 + 118 * t; q += `M${f1(600 + Math.round(k) * w)},${f1(yy)}h${f1(w)}`; }
      s += `<path d="${p}" stroke="${darken(floor, 0.45)}" stroke-width="2" opacity=".5"/><path d="${q}" stroke="${darken(floor, 0.45)}" stroke-width="2" opacity=".4"/>`;
    }
    if (skirting) s += `<rect y="${floorY - 14}" width="1200" height="14" fill="${darken(wall, 0.32)}"/><rect y="${floorY - 15}" width="1200" height="3" fill="${lighten(wall, 0.3)}" opacity=".6"/>`;
    return s + `<rect y="${floorY}" width="1200" height="42" fill="${this.lin([[0, "#0c0720", 0.38], [1, "#0c0720", 0]])}"/>`;
  }
  /* Pencere; view: camin arkasindaki cizim (0,0 - w,h yerel koordinat) */
  window(x, y, w, h, view = "", { frame = "#f3e6d2", cols = 2, rows = 2, curtain = null } = {}) {
    const id = this.id("w");
    this.def(`<clipPath id="${id}"><rect width="${w}" height="${h}"/></clipPath>`);
    let bars = "";
    for (let i = 1; i < cols; i++) bars += `<rect x="${w * i / cols - 4}" y="0" width="8" height="${h}"/>`;
    for (let i = 1; i < rows; i++) bars += `<rect x="0" y="${h * i / rows - 4}" width="${w}" height="8"/>`;
    let s = `<g transform="translate(${x} ${y})"><g clip-path="url(#${id})">${view || `<rect width="${w}" height="${h}" fill="${this.lin([[0, "#8fc7e8"], [1, "#fde6bf"]])}"/>`}<path d="M${w * 0.1},0 L${w * 0.34},0 L${w * 0.06},${h} L${-w * 0.18},${h}Z M${w * 0.42},0 L${w * 0.5},0 L${w * 0.22},${h} L${w * 0.14},${h}Z" fill="#fff" opacity=".13"/></g>`
      + `<g ${this.vol(5)} fill="${frame}">${bars}<path fill-rule="evenodd" d="M-14,-14H${w + 14}V${h + 14}H-14Z M0,0V${h}H${w}V0Z"/></g>`
      + `<g ${this.vol(6)}><rect x="-26" y="${h + 12}" width="${w + 52}" height="16" rx="3" fill="${lighten(frame, 0.2)}"/></g></g>`;
    if (curtain) {
      const cur = sgn => {
        const bx = sgn < 0 ? x - 34 : x + w + 34, k = -sgn * w * 0.3;
        let folds = "";
        for (let i = 1; i < 4; i++) folds += `M${f1(bx + k * i / 4)},${y - 24} Q${f1(bx + k * i / 7)},${y + h * 0.55} ${f1(bx + k * i / 5)},${y + h + 46}`;
        return this.shape(`M${bx},${y - 26} L${f1(bx + k)},${y - 26} C${f1(bx + k * 0.9)},${y + h * 0.4} ${f1(bx + k * 0.25)},${y + h * 0.5} ${f1(bx + k * 0.55)},${y + h + 50} L${bx},${y + h + 50}Z`, curtain, 14)
          + `<path d="${folds}" stroke="${darken(curtain, 0.35)}" stroke-width="4" opacity=".4" fill="none" ${this.blur(1.2)}/>`;
      };
      s += cur(-1) + cur(1) + this.form(4, `<rect x="${x - 56}" y="${y - 36}" width="${w + 112}" height="10" rx="5" fill="#5d3f2e"/>`, `<circle cx="${x - 56}" cy="${y - 31}" r="9" fill="#c99a4e"/><circle cx="${x + w + 56}" cy="${y - 31}" r="9" fill="#c99a4e"/>`);
    }
    return s;
  }
  /* Pencereden yere vuran isik lekesi */
  lightPatch(x, y, w, h, skew = 90, color = "#ffe2a8", a = 0.42) {
    let s = "";
    for (const [i, j] of [[0, 0], [1, 0], [0, 1], [1, 1]]) {
      const px = x + i * (w / 2 + 8) + j * skew / 2, py = y + j * (h / 2 + 5);
      s += `M${f1(px)},${f1(py)} l${f1(w / 2)},0 l${f1(skew / 2)},${f1(h / 2)} l${f1(-w / 2)},0Z`;
    }
    return `<path d="${s}" fill="${color}" opacity="${a}" style="mix-blend-mode:soft-light"/><path d="${s}" fill="${color}" opacity="${a * 0.55}" style="mix-blend-mode:screen" ${this.blur(5)}/>`;
  }
  /* Kitaplik; x,y sol ust */
  shelf(x, y, w, h, rows = 3, wood = "#6e4530") {
    let s = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${darken(wood, 0.42)}"/>`;
    const cols = ["#b3462f", "#d98b3a", "#2f6f6a", "#35507f", "#7b4b78", "#c9b27a", "#4d7a4a", "#e0c9a0", "#8b2f3f"];
    const rh = h / rows;
    for (let r = 0; r < rows; r++) {
      let bx = x + 12;
      const by = y + (r + 1) * rh - 8;
      while (bx < x + w - 24) {
        if (this.rnd() < 0.09) { bx += this.r(14, 40); continue; }
        const bw = this.r(9, 23), bh = rh * this.r(0.5, 0.8), c = this.pick(cols);
        if (bx + bw > x + w - 10) break;
        const tilt = this.rnd() < 0.08 ? 9 : 0;
        s += `<g transform="rotate(${tilt} ${f1(bx)} ${f1(by)})"><rect x="${f1(bx)}" y="${f1(by - bh)}" width="${f1(bw)}" height="${f1(bh)}" rx="1.5" fill="${this.lin([[0, lighten(c, 0.2)], [0.35, c], [1, darken(c, 0.35)]], 0, 0, 1, 0)}"/><rect x="${f1(bx)}" y="${f1(by - bh * 0.82)}" width="${f1(bw)}" height="3" fill="#f0d9a0" opacity=".6"/><rect x="${f1(bx)}" y="${f1(by - bh * 0.2)}" width="${f1(bw)}" height="3" fill="#f0d9a0" opacity=".45"/></g>`;
        bx += bw + 1.5 + (tilt ? 12 : 0);
      }
      s += `<rect x="${x}" y="${f1(y + r * rh)}" width="${w}" height="20" fill="#0a0518" opacity=".35"/>`;
    }
    let planks = `<rect x="${x - 10}" y="${y - 12}" width="${w + 20}" height="14" fill="${wood}"/><rect x="${x - 10}" y="${y}" width="12" height="${h}" fill="${wood}"/><rect x="${x + w - 2}" y="${y}" width="12" height="${h}" fill="${wood}"/>`;
    for (let r = 1; r <= rows; r++) planks += `<rect x="${x}" y="${f1(y + r * rh - 9)}" width="${w}" height="11" fill="${lighten(wood, 0.08)}"/>`;
    return s + this.form(4, planks);
  }
  /* Masa: (x,y) tablanin sol ust kosesi */
  table(x, y, w, h = 190, wood = "#8a5638", cloth = null) {
    let s = this.shadow(x + w / 2, y + h, w * 0.56, 22, 0.45);
    s += this.form(6, `<path d="M${x + 24},${y + 20} l22,0 l-8,${h - 20} l-14,0Z M${x + w - 46},${y + 20} l22,0 l0,${h - 20} l-14,0Z" fill="${darken(wood, 0.25)}"/>`);
    s += `<rect x="${x + 20}" y="${y + 20}" width="${w - 40}" height="26" fill="${darken(wood, 0.4)}"/>`;
    s += this.form(7, `<rect x="${x}" y="${y}" width="${w}" height="24" rx="6" fill="${this.lin([[0, lighten(wood, 0.28)], [0.3, wood], [1, darken(wood, 0.25)]])}"/>`);
    if (cloth) s += this.shape(`M${x + w * 0.2},${y - 2} L${x + w * 0.8},${y - 2} L${x + w * 0.77},${y + 64} Q${x + w * 0.65},${y + 52} ${x + w * 0.5},${y + 66} Q${x + w * 0.35},${y + 54} ${x + w * 0.23},${y + 64}Z`, cloth, 8);
    return s;
  }
  chair(x, y, h = 210, wood = "#7a4a30", face = 1) {
    const w = h * 0.42, q = v => f1(x + v * face);
    return this.shadow(x, y, w * 0.8, 12, 0.35) + this.form(5,
      `<path d="M${q(-w / 2)},${y - h} L${q(-w / 2 + 11)},${y - h} L${q(-w / 2 + 13)},${y} L${q(-w / 2 + 2)},${y}Z M${q(w / 2 - 10)},${f1(y - h * 0.46)} L${q(w / 2)},${f1(y - h * 0.46)} L${q(w / 2)},${y} L${q(w / 2 - 9)},${y}Z" fill="${wood}"/>`,
      `<path d="M${q(-w / 2 - 2)},${f1(y - h * 0.5)} L${q(w / 2 + 6)},${f1(y - h * 0.5)} L${q(w / 2 + 6)},${f1(y - h * 0.44)} L${q(-w / 2 - 2)},${f1(y - h * 0.44)}Z" fill="${lighten(wood, 0.15)}"/>`);
  }
  /* Masa lambasi: (x,y) taban; isigi kendisi verir */
  lamp(x, y, h = 130, shade = "#e98a4d", on = true) {
    const sy = y - h;
    let s = this.form(4, `<ellipse cx="${x}" cy="${y - 5}" rx="${h * 0.2}" ry="8" fill="#caa05a"/><rect x="${x - 4}" y="${sy + h * 0.28}" width="8" height="${h * 0.7}" fill="#caa05a"/>`)
      + this.shape(`M${x - h * 0.17},${sy} L${x + h * 0.17},${sy} L${x + h * 0.32},${sy + h * 0.36} L${x - h * 0.32},${sy + h * 0.36}Z`, on ? this.lin([[0, lighten(shade, 0.25)], [1, lighten(shade, 0.7)]]) : shade, 6);
    return on ? this.glow(x, sy + h * 0.3, h * 3.2, "#ffc877", 0.7) + s + this.glow(x, sy + h * 0.36, h * 0.9, "#fff0c4", 0.8) : s;
  }
  pendant(x, y, len, color = "#3f6b63", on = true) {
    const b = y + len;
    return (on ? this.glow(x, b + 40, 360, "#ffc877", 0.55) + this.shaft(x - 42, x + 42, b + 26, x - 230, x + 230, b + 440, "#ffdf9f", 0.35) : "")
      + `<rect x="${x - 1.5}" y="${y}" width="3" height="${len}" fill="#2b2030"/>` + this.shape(`M${x - 12},${b - 14} L${x + 12},${b - 14} C${x + 20},${b} ${x + 52},${b + 6} ${x + 58},${b + 30} L${x - 58},${b + 30} C${x - 52},${b + 6} ${x - 20},${b} ${x - 12},${b - 14}Z`, color, 7)
      + (on ? `<ellipse cx="${x}" cy="${b + 31}" rx="44" ry="8" fill="#fff3cf"/>` + this.glow(x, b + 34, 100, "#fff0c4", 0.9) : "");
  }
  /* Cerceveli tablo; art: ic cizim (0,0 - w,h) */
  picture(x, y, w, h, art, frame = "#b98a4a") {
    const id = this.id("p");
    this.def(`<clipPath id="${id}"><rect width="${w}" height="${h}"/></clipPath>`);
    return `<g transform="translate(${x} ${y})"><rect x="-6" y="0" width="${w + 22}" height="${h + 18}" fill="#0d0820" opacity=".35" ${this.blur(6)}/><g clip-path="url(#${id})">${art}</g><path ${this.vol(5)} fill="${frame}" fill-rule="evenodd" d="M-13,-13H${w + 13}V${h + 13}H-13Z M0,0V${h}H${w}V0Z"/></g>`;
  }
  rug(x, y, rx, ry, color = "#a8443a", accent = "#f0c987") {
    return `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${color}"/><ellipse cx="${x}" cy="${y}" rx="${rx * 0.9}" ry="${ry * 0.86}" fill="none" stroke="${accent}" stroke-width="5" opacity=".75"/><ellipse cx="${x}" cy="${y}" rx="${rx * 0.6}" ry="${ry * 0.56}" fill="none" stroke="${accent}" stroke-width="3" stroke-dasharray="14 9" opacity=".7"/>`;
  }
  /* Saksi bitkisi */
  plant(x, y, h = 150, leaf = "#3e8a62", pot = "#c5673f") {
    let s = "";
    for (let i = 0; i < 9; i++) {
      const a = rad(-90 + (i - 4) * 19 + this.r(-6, 6)), l = h * this.r(0.55, 0.85), bx = x, by = y - h * 0.26;
      const ex = bx + Math.cos(a) * l, ey = by + Math.sin(a) * l, n = a + Math.PI / 2, w = h * 0.085;
      const mx = bx + Math.cos(a) * l * 0.55, my = by + Math.sin(a) * l * 0.55 - 6;
      s += this.shape(`M${f1(bx)},${f1(by)} Q${f1(mx + Math.cos(n) * w)},${f1(my + Math.sin(n) * w)} ${f1(ex)},${f1(ey)} Q${f1(mx - Math.cos(n) * w)},${f1(my - Math.sin(n) * w)} ${f1(bx)},${f1(by)}Z`, mix(leaf, lighten(leaf, 0.4), this.rnd() * 0.6), 5);
    }
    return this.shadow(x, y, h * 0.24, 9, 0.35) + s + this.shape(`M${f1(x - h * 0.18)},${f1(y - h * 0.3)} L${f1(x + h * 0.18)},${f1(y - h * 0.3)} L${f1(x + h * 0.13)},${y} L${f1(x - h * 0.13)},${y}Z`, pot, 8) + this.form(3, `<rect x="${f1(x - h * 0.2)}" y="${f1(y - h * 0.33)}" width="${f1(h * 0.4)}" height="${f1(h * 0.07)}" rx="3" fill="${lighten(pot, 0.15)}"/>`);
  }
  cup(x, y, w = 34, color = "#f6efe2", steam = true) {
    const h = w * 0.86;
    return (steam ? `<path d="M${x - 5},${y - h - 6} q-9,-15 0,-28 t0,-28 M${x + 7},${y - h - 4} q9,-14 1,-26 t2,-24" stroke="#fff" stroke-width="4" fill="none" opacity=".4" stroke-linecap="round" ${this.blur(2.4)}/>` : "")
      + `<path d="M${x + w * 0.44},${y - h * 0.8} q${w * 0.42},0 ${w * 0.34},${h * 0.32} q-4,${h * 0.22} -${w * 0.44},${h * 0.16}" stroke="${color}" stroke-width="5" fill="none"/>`
      + this.shape(`M${x - w / 2},${y - h} L${x + w / 2},${y - h} C${x + w / 2},${y - h * 0.3} ${x + w * 0.36},${y} ${x + w * 0.24},${y} L${x - w * 0.24},${y} C${x - w * 0.36},${y} ${x - w / 2},${y - h * 0.3} ${x - w / 2},${y - h}Z`, color, 6)
      + `<ellipse cx="${x}" cy="${y - h}" rx="${w / 2}" ry="${w * 0.1}" fill="#6b3d26"/>`;
  }
  book(x, y, w = 90, color = "#a8443a", open = false) {
    if (!open) return this.form(3, `<rect x="${x}" y="${y - 17}" width="${w}" height="17" rx="3" fill="${color}"/>`, `<rect x="${x + 6}" y="${y - 13}" width="${w - 6}" height="9" fill="#f5ead2"/>`);
    return this.form(4, `<path d="M${x},${y} q${w * 0.25},-${w * 0.14} ${w * 0.5},0 q${w * 0.25},-${w * 0.14} ${w * 0.5},0 l${w * 0.06},${w * 0.2} q-${w * 0.28},-${w * 0.13} -${w * 0.56},${w * 0.02} q-${w * 0.28},-${w * 0.15} -${w * 0.56},-${w * 0.02}Z" fill="#fbf3df"/>`)
      + `<path d="M${x + w * 0.5},${y} v${w * 0.2}" stroke="#b9a37c" stroke-width="2"/><path d="M${x + w * 0.1},${y + w * 0.04} q${w * 0.15},-${w * 0.06} ${w * 0.32},0 M${x + w * 0.09},${y + w * 0.1} q${w * 0.15},-${w * 0.06} ${w * 0.32},0 M${x + w * 0.58},${y + w * 0.04} q${w * 0.15},-${w * 0.06} ${w * 0.32},0 M${x + w * 0.59},${y + w * 0.1} q${w * 0.15},-${w * 0.06} ${w * 0.32},0" stroke="#8d7a5c" stroke-width="1.6" fill="none" opacity=".7"/>`;
  }

  /* ---------- Bina ---------- */

  /* Pencereli bina; lit: yanan pencere orani */
  building(x, y, w, h, color = "#c9805a", { roof = "#8e3f33", cols = 3, rows = 3, lit = 0.4, flat = false, door = null, glass = "#38527a", litColor = "#ffd584" } = {}) {
    const ty = y - h;
    let s = `<rect x="${x}" y="${ty}" width="${w}" height="${h}" fill="${this.lin([[0, lighten(color, 0.12)], [1, darken(color, 0.2)]])}" ${this.vol(Math.min(30, w * 0.12))}/>`;
    const cw = w / cols, rh = h * (door ? 0.74 : 0.94) / rows;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const ww = cw * 0.46, wh = rh * 0.6, wx = x + c * cw + (cw - ww) / 2, wy = ty + r * rh + rh * 0.24, on = this.rnd() < lit;
      s += `<rect x="${f1(wx - 4)}" y="${f1(wy - 4)}" width="${f1(ww + 8)}" height="${f1(wh + 8)}" fill="${lighten(color, 0.45)}"/><rect x="${f1(wx)}" y="${f1(wy)}" width="${f1(ww)}" height="${f1(wh)}" fill="${on ? litColor : this.lin([[0, lighten(glass, 0.3)], [1, glass]])}"/><path d="M${f1(wx + ww / 2)},${f1(wy)}v${f1(wh)}M${f1(wx)},${f1(wy + wh * 0.42)}h${f1(ww)}" stroke="${lighten(color, 0.45)}" stroke-width="3"/><rect x="${f1(wx - 7)}" y="${f1(wy + wh + 4)}" width="${f1(ww + 14)}" height="5" fill="${lighten(color, 0.3)}"/>`;
      if (on) s += this.glow(f1(wx + ww / 2), f1(wy + wh / 2), f1(ww * 1.7), litColor, 0.45);
    }
    if (door) s += this.form(4, `<path d="M${x + w / 2 - 24},${y} L${x + w / 2 - 24},${y - h * 0.17} Q${x + w / 2},${y - h * 0.25} ${x + w / 2 + 24},${y - h * 0.17} L${x + w / 2 + 24},${y}Z" fill="${door}"/>`) + `<circle cx="${x + w / 2 + 15}" cy="${y - h * 0.08}" r="3.4" fill="#ffd584"/>`;
    s += flat ? this.form(5, `<rect x="${x - 8}" y="${ty - 13}" width="${w + 16}" height="16" fill="${roof}"/>`)
      : this.shape(`M${x - 16},${ty + 3} L${x + w * 0.2},${ty - Math.min(90, w * 0.34)} L${x + w * 0.8},${ty - Math.min(90, w * 0.34)} L${x + w + 16},${ty + 3}Z`, roof, 10);
    return s;
  }
  /* Uzak sehir silueti */
  skyline(y, h, color, { lit = 0.25, n = 16, litColor = "#ffd88f" } = {}) {
    let s = "", w = "", x = -20;
    while (x < 1220) {
      const bw = 1240 / n * this.r(0.6, 1.4), bh = h * this.r(0.35, 1);
      s += `<rect x="${f1(x)}" y="${f1(y - bh)}" width="${f1(bw + 1)}" height="${f1(bh + 6)}"/>`;
      if (this.rnd() < 0.3) s += `<rect x="${f1(x + bw * 0.4)}" y="${f1(y - bh - 20)}" width="${f1(bw * 0.12)}" height="22"/>`;
      for (let yy = y - bh + 12; yy < y - 12; yy += 17) for (let xx = x + 8; xx < x + bw - 10; xx += 14) if (this.rnd() < lit) w += `<rect x="${f1(xx)}" y="${f1(yy)}" width="6" height="8"/>`;
      x += bw;
    }
    return `<g fill="${color}">${s}</g><g fill="${litColor}" opacity=".85">${w}</g>`;
  }
  streetlamp(x, y, h = 330, on = true, color = "#26222f") {
    return (on ? this.glow(x + h * 0.16, y - h + 26, h * 0.9, "#ffc673", 0.65) + this.shaft(x + h * 0.1, x + h * 0.22, y - h + 34, x - h * 0.18, x + h * 0.5, y, "#ffd996", 0.3) : "")
      + this.form(4, `<path d="M${x - 7},${y} L${x - 4},${y - h} L${x + 4},${y - h} L${x + 7},${y}Z M${x - 14},${y} h28 v-14 h-28Z" fill="${color}"/>`, `<path d="M${x},${y - h + 4} q${h * 0.02},-22 ${h * 0.16},-10" stroke="${color}" stroke-width="7" fill="none"/>`, `<path d="M${f1(x + h * 0.09)},${y - h + 14} h${f1(h * 0.14)} l-${f1(h * 0.03)},-18 h-${f1(h * 0.08)}Z" fill="${color}"/>`)
      + (on ? `<ellipse cx="${f1(x + h * 0.16)}" cy="${y - h + 17}" rx="${f1(h * 0.055)}" ry="7" fill="#fff4d2"/>` : "");
  }

  /* ---------- Hayvanlar ---------- */

  cat(x, y, h = 70, color = "#7f7c8c", face = 1, { sit = true, belly = null } = {}) {
    const m = d => mapPath(d, (px, py) => [x + px * face * h / 100, y + py * h / 100]);
    const body = sit ? "M-26,0 C-40,-34 -22,-62 0,-66 C18,-62 26,-34 22,0Z" : "M-46,-26 C-48,-50 -20,-56 10,-54 C34,-54 42,-44 40,-26 L36,0 L27,0 L24,-22 L-26,-22 L-32,0 L-42,0Z";
    const hx = sit ? 6 : 42, hy = sit ? -76 : -60;
    const hd = mapPath("M-20,2 C-22,-14 -19,-26 -17,-34 L-8,-20 C-3,-22 3,-22 8,-20 L17,-34 C19,-26 22,-14 20,2 C16,15 -16,15 -20,2Z", (a, b) => [a + hx, b + hy]);
    return this.shadow(x, y, h * 0.42, h * 0.07, 0.35) + this.form(h * 0.11,
      `<path d="${m(sit ? "M-22,-6 C-52,-2 -58,-28 -44,-38 C-46,-24 -40,-16 -20,-18Z" : "M-44,-44 C-66,-52 -62,-82 -48,-86 C-56,-70 -52,-58 -36,-52Z")}" fill="${darken(color, 0.12)}"/>`,
      `<path d="${m(body)}" fill="${color}"/>`, belly ? `<path d="${m("M-6,-50 C6,-56 16,-44 14,-20 C8,-10 -6,-14 -8,-28Z")}" fill="${belly}"/>` : "", `<path d="${m(hd)}" fill="${color}"/>`)
      + (() => { const q = (a, b) => [x + (hx + a) * face * h / 100, y + (hy + b) * h / 100], e1 = q(-4, -5), e2 = q(11, -5), n = q(5, 2);
        return `<ellipse cx="${f1(e1[0])}" cy="${f1(e1[1])}" rx="${f1(h * 0.028)}" ry="${f1(h * 0.038)}" fill="#201828"/><ellipse cx="${f1(e2[0])}" cy="${f1(e2[1])}" rx="${f1(h * 0.028)}" ry="${f1(h * 0.038)}" fill="#201828"/><circle cx="${f1(n[0])}" cy="${f1(n[1])}" r="${f1(h * 0.018)}" fill="#d98a8a"/>`; })();
  }
  dog(x, y, h = 100, color = "#8a5533", face = 1, { sit = false, light = null } = {}) {
    const m = d => mapPath(d, (px, py) => [x + px * face * h / 100, y + py * h / 100]);
    const L2 = light || lighten(color, 0.45);
    const body = sit ? "M-30,0 C-46,-28 -26,-54 -2,-66 L22,-60 C28,-40 24,-20 24,0 L12,0 L8,-26 L0,0Z" : "M-52,-38 C-54,-62 -30,-66 0,-64 L24,-72 L34,-56 C36,-40 32,-32 28,-28 L30,0 L20,0 L15,-28 L-30,-28 L-32,0 L-43,0 L-46,-26Z";
    const hx = sit ? 16 : 34, hy = sit ? -80 : -80, H = d => m(mapPath(d, (a, b) => [a + hx, b + hy]));
    const q = (a, b) => [x + (hx + a) * face * h / 100, y + (hy + b) * h / 100];
    const e = q(5, -5), n = q(33, 3);
    return this.shadow(x, y, h * 0.55, h * 0.07, 0.35) + this.form(h * 0.1,
      `<path d="${m(sit ? "M-26,-8 C-48,-4 -58,-14 -60,-26 C-50,-20 -40,-22 -30,-26Z" : "M-50,-54 C-68,-60 -76,-78 -70,-88 C-66,-74 -58,-66 -44,-62Z")}" fill="${color}"/>`, `<path d="${m(body)}" fill="${color}"/>`,
      `<path d="${m(sit ? "M6,-56 C18,-52 22,-34 18,-14 C10,-20 4,-36 6,-56Z" : "M20,-62 C32,-56 32,-42 24,-32 C16,-38 14,-52 20,-62Z")}" fill="${L2}"/>`,
      `<path d="${H("M-18,4 C-22,-16 -8,-26 6,-24 C16,-22 18,-12 24,-6 C34,-4 37,0 35,8 C32,16 18,16 8,14 C-2,18 -14,16 -18,4Z")}" fill="${color}"/>`, `<path d="${H("M12,-4 C22,-6 36,-4 35,8 C32,16 20,16 12,12Z")}" fill="${L2}"/>`,
      `<path d="${H("M-14,-18 C-26,-18 -28,2 -20,14 C-10,12 -8,-4 -6,-14Z")}" fill="${darken(color, 0.32)}"/>`)
      + `<circle cx="${f1(e[0])}" cy="${f1(e[1])}" r="${f1(h * 0.024)}" fill="#1d1420"/><ellipse cx="${f1(n[0])}" cy="${f1(n[1])}" rx="${f1(h * 0.036)}" ry="${f1(h * 0.028)}" fill="#1d1420"/>`;
  }
  birds(n, x, y, w, h, color = "#2c2740", size = 13) {
    let s = "";
    for (let i = 0; i < n; i++) { const bx = x + this.r(0, w), by = y + this.r(0, h), z = size * this.r(0.6, 1.2); s += `M${f1(bx - z)},${f1(by - z * 0.35)} Q${f1(bx - z * 0.4)},${f1(by - z * 0.6)} ${f1(bx)},${f1(by)} Q${f1(bx + z * 0.4)},${f1(by - z * 0.6)} ${f1(bx + z)},${f1(by - z * 0.3)}`; }
    return `<path d="${s}" stroke="${color}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
  }

  /* ---------- Insan ---------- */

  person(o) { return require("./person.js").person(this, o); }

  /* ---------- Cikti ---------- */

  /* {{BRUSH}} ve {{GRAIN}} yerine render.js hazir doku resmi koyar. tone: tum resme hafif renk tonu [renk, opaklik]; vignette: kenar kararmasi 0-1 */
  svg({ tone = null, vignette = 0.42, grain = 1, brush = 1 } = {}) {
    const vg = this.rad([[0, "#0b0620", 0], [0.62, "#0b0620", 0], [1, "#0b0620", vignette]], 0.5, 0.48, 0.78);
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 800" width="1200" height="800"><defs>${this.defs.join("\n")}</defs>
<rect width="1200" height="800" fill="#1a1430"/><g>${this.body.join("\n")}</g>
${tone ? `<rect width="1200" height="800" fill="${tone[0]}" opacity="${tone[1]}" style="mix-blend-mode:soft-light"/>` : ""}
${brush ? `<image href="{{BRUSH}}" width="1200" height="800" opacity="${0.15 * brush}" style="mix-blend-mode:soft-light"/>` : ""}
${grain ? `<image href="{{GRAIN}}" width="1200" height="800" opacity="${0.17 * grain}" style="mix-blend-mode:soft-light"/>` : ""}
<rect width="1200" height="800" fill="${vg}" style="mix-blend-mode:multiply"/></svg>`;
  }
}

module.exports = { Scene, mapPath, mix, lighten, darken, capsule, mulberry, f1, rad };
