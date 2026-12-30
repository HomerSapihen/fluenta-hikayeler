// Insan figuru: eklemli iskelet, dort bakis yonu, sac, kiyafet ve yuz ifadesi.
// Tum noktalar once yerel olcude hesaplanir, sonra sahneye tasinir; boylece isik yonu ayna goruntusunde bozulmaz.
"use strict";
const { mapPath, lighten, darken, mix, capsule, f1, rad } = require("./kit.js");

const SKIN = { fair: "#f6cfae", light: "#eebb93", tan: "#d99a6c", brown: "#a9683f", deep: "#7a4630" };

/* Aci: 0 asagi, + yuzun baktigi yon. Kol/bacak: [ust parca, alt parca] mutlak aci.
   Onden bakista L soldaki, R sagdaki uzuv; yandan ve ucte bir bakista L uzaktaki, R yakindaki. */
const POSES = {
  stand: { L: [-9, -4], R: [9, 4], lL: [-3, -1], lR: [4, 1] },
  relax: { L: [-14, 6], R: [12, 26], lL: [-5, -2], lR: [6, 2] },
  walk: { lean: 3, L: [26, 44], R: [-24, -6], lL: [-20, -34], lR: [22, 6] },
  run: { lean: 12, L: [48, 112], R: [-46, 28], lL: [-30, -84], lR: [50, 6] },
  sit: { L: [24, 62], R: [22, 66], lL: [82, 4], lR: [86, 0], seat: true },
  sitBack: { lean: -10, L: [14, 52], R: [10, 56], lL: [82, 8], lR: [84, 2], seat: true },
  sitFloor: { lean: 5, L: [30, 74], R: [28, 70], lL: [104, -52], lR: [98, -66], seat: true },
  kneel: { lean: 8, L: [34, 70], R: [30, 66], lL: [10, -84], lR: [88, 2] },
  crouch: { lean: 24, L: [40, 60], R: [36, 64], lL: [96, -30], lR: [104, -22] },
  point: { L: [-8, 0], R: [84, 88], lL: [-4, -1], lR: [5, 1] },
  reach: { lean: 6, L: [58, 80], R: [72, 88], lL: [-6, -3], lR: [8, 2] },
  hold: { L: [16, 84], R: [14, 86], lL: [-4, -1], lR: [5, 1] },
  carry: { lean: -4, L: [22, 78], R: [18, 82], lL: [-8, -14], lR: [10, 2] },
  cheer: { L: [-150, -168], R: [150, 168], lL: [-7, -3], lR: [8, 3] },
  wave: { L: [-10, -4], R: [122, 168], lL: [-3, -1], lR: [4, 1] },
  think: { L: [20, 86], R: [52, 220], lL: [-4, -1], lR: [5, 1] },
  bend: { lean: 48, L: [18, 26], R: [22, 34], lL: [-4, -4], lR: [6, 2] },
  hips: { L: [-42, 34], R: [42, -34], lL: [-6, -2], lR: [7, 2] },
  hug: { lean: 4, L: [66, 96], R: [60, 100], lL: [-5, -2], lR: [6, 2] },
  lookUp: { lean: -4, L: [-10, -2], R: [10, 4], lL: [-4, -1], lR: [5, 1], head: -16 }
};

const AGE = {
  child: { k: 0.66, head: 1.36, leg: 0.88, eye: 1.28 },
  teen: { k: 0.88, head: 1.12, leg: 0.98, eye: 1.12 },
  adult: { k: 1, head: 1, leg: 1, eye: 1 },
  old: { k: 0.95, head: 1.03, leg: 0.95, eye: 0.9 }
};
const BUILD = { slim: [32, 20, 19], avg: [37, 25, 24], broad: [45, 32, 29], round: [40, 39, 37] };

/* Sac: arka (bastan once) ve on (bastan sonra) katman. Bas merkezi 0,0; yari genislik ~31, yari yukseklik ~39 */
function hairPaths(style, view, seedR) {
  const side = view === "side", back = view === "back";
  const curls = (pts, r) => pts.map(([x, y]) => ({ c: [x, y, r * (0.82 + seedR() * 0.36)] }));
  const arc = (n, a0, a1, rx, ry, cy = -6) => Array.from({ length: n }, (_, i) => { const a = rad(a0 + (a1 - a0) * i / (n - 1)); return [Math.cos(a) * rx, cy + Math.sin(a) * ry]; });
  const capF = "M-33,0 C-38,-34 -26,-50 0,-51 C26,-50 38,-34 33,0 C31,-10 29,-18 23,-25 C8,-17 -10,-17 -23,-26 C-29,-18 -31,-10 -33,0Z";
  const capS = "M-30,14 C-40,-10 -36,-50 0,-51 C22,-51 32,-38 30,-20 C22,-30 12,-30 4,-24 C6,-12 2,-4 -4,-2 C-6,8 -10,16 -16,20 C-22,22 -27,20 -30,14Z";
  const capB = "M-33,10 C-40,-30 -28,-51 0,-51 C28,-51 40,-30 33,10 C26,28 -26,28 -33,10Z";
  const cap = back ? capB : side ? capS : capF;
  switch (style) {
    case "bald": return { back: [], front: [] };
    case "ring": return { back: [], front: back ? ["M-33,8 C-37,-10 -34,-18 -32,-20 C-20,-8 20,-8 32,-20 C34,-18 37,-10 33,8 C24,24 -24,24 -33,8Z"] : side ? ["M-29,14 C-36,-2 -33,-18 -28,-20 C-20,-12 -10,-12 -6,-6 C-6,8 -12,18 -18,20Z"] : ["M-33,10 C-38,-6 -36,-18 -31,-21 C-28,-10 -29,0 -29,10Z", "M33,10 C38,-6 36,-18 31,-21 C28,-10 29,0 29,10Z"] };
    case "crop": return { back: [], front: [back ? capB : side ? "M-29,10 C-36,-12 -34,-46 0,-47 C20,-47 30,-36 29,-20 C20,-28 10,-28 3,-24 C3,-12 0,-6 -5,-4 C-7,6 -12,14 -17,16Z" : "M-31,-6 C-34,-36 -22,-47 0,-47 C22,-47 34,-36 31,-6 C29,-18 25,-26 17,-29 C6,-27 -6,-27 -17,-29 C-25,-26 -29,-18 -31,-6Z"] };
    case "side": return { back: [], front: [back ? capB : side ? capS : "M-33,2 C-40,-30 -30,-53 0,-54 C30,-54 38,-32 33,-1 C30,-12 28,-20 24,-26 C10,-22 -8,-24 -16,-36 C-20,-24 -30,-18 -33,2Z"] };
    case "messy": return { back: [], front: [cap, ...(side ? ["M-6,-50 C2,-62 12,-58 14,-48Z", "M10,-49 C22,-58 28,-50 26,-40Z", "M-24,-44 C-30,-56 -18,-60 -12,-50Z"] : ["M-14,-49 C-12,-63 2,-62 2,-50Z", "M0,-50 C8,-64 20,-58 16,-46Z", "M-26,-40 C-36,-52 -22,-58 -14,-48Z", "M16,-46 C30,-56 34,-44 27,-36Z"])] };
    case "curly": return { back: curls(arc(9, 170, 370, 32, 38), 13), front: [cap, ...curls(back ? [...arc(9, 160, 380, 28, 36), ...arc(6, 180, 360, 15, 18), [0, 2], [-16, 10], [16, 10]] : side ? arc(8, 150, 300, 30, 38) : arc(8, 186, 354, 30, 38), 12)] };
    case "afro": return { back: curls(arc(13, 140, 400, 42, 46, -10), 17), front: [cap, ...curls(back ? [...arc(10, 150, 390, 34, 38, -10), ...arc(7, 180, 360, 18, 20, -10), [0, -6], [-18, 8], [18, 8]] : side ? arc(8, 150, 286, 34, 40, -8) : arc(9, 188, 352, 35, 40, -10), 15)] };
    case "bob": return { back: ["M-36,-8 C-42,-54 42,-54 36,-8 C40,14 40,30 34,42 C22,46 -22,46 -34,42 C-40,30 -40,14 -36,-8Z"], front: back ? ["M-36,-8 C-42,-54 42,-54 36,-8 C40,14 40,30 34,42 C20,48 -20,48 -34,42 C-40,30 -40,14 -36,-8Z"] : side ? ["M-34,38 C-44,0 -40,-52 0,-52 C24,-52 34,-36 30,-20 C22,-28 14,-28 8,-22 C10,0 8,20 6,40 C-6,46 -24,44 -34,38Z"] : ["M-36,20 C-42,-30 -28,-53 0,-53 C28,-53 42,-30 36,20 C32,12 30,-6 26,-20 C12,-12 -12,-12 -26,-20 C-30,-6 -32,12 -36,20Z"] };
    case "long": return { back: ["M-36,-8 C-44,-56 44,-56 36,-8 C42,24 48,62 40,96 C22,106 -22,106 -40,96 C-48,62 -42,24 -36,-8Z"], front: back ? ["M-36,-8 C-44,-56 44,-56 36,-8 C42,24 48,62 40,98 C22,108 -22,108 -40,98 C-48,62 -42,24 -36,-8Z"] : side ? ["M-32,96 C-52,40 -44,-53 0,-53 C24,-53 34,-36 30,-20 C22,-28 14,-28 7,-22 C10,14 6,60 2,92 C-10,100 -24,100 -32,96Z"] : ["M-36,34 C-43,-30 -30,-54 0,-54 C30,-54 43,-30 36,34 C31,10 31,-8 25,-24 C16,-26 6,-32 0,-38 C-6,-30 -16,-26 -25,-23 C-31,-8 -31,10 -36,34Z"] };
    case "wavy": return { back: ["M-37,-8 C-46,-56 46,-56 37,-8 C50,10 36,28 48,48 C38,72 20,62 0,70 C-20,62 -38,72 -48,48 C-36,28 -50,10 -37,-8Z"], front: back ? ["M-37,-8 C-46,-56 46,-56 37,-8 C50,10 36,28 48,48 C38,74 20,64 0,72 C-20,64 -38,74 -48,48 C-36,28 -50,10 -37,-8Z"] : side ? ["M-34,66 C-54,40 -34,20 -42,-4 C-44,-40 -26,-54 0,-54 C24,-54 34,-36 30,-20 C22,-28 14,-28 7,-22 C14,-2 -2,14 8,34 C0,54 -20,72 -34,66Z"] : ["M-37,20 C-44,-32 -30,-55 0,-55 C30,-55 44,-32 37,20 C28,8 33,-8 26,-22 C14,-22 2,-28 -8,-40 C-12,-28 -20,-24 -27,-20 C-33,-6 -28,8 -37,20Z"] };
    case "pony": return { back: [side ? "M-26,-34 C-60,-46 -72,-4 -58,44 C-46,34 -42,0 -26,-14Z" : back ? "" : "M20,-40 C52,-50 60,-6 46,40 C38,24 34,0 22,-18Z"].filter(Boolean), front: [cap, ...(back ? ["M-10,-22 C-20,10 -16,50 0,76 C16,50 20,10 10,-22Z"] : [])] };
    case "braid": return { back: side ? [{ c: [-30, 4, 10] }, { c: [-34, 20, 10] }, { c: [-36, 36, 9.5] }, { c: [-37, 51, 9] }, { c: [-37, 65, 7] }] : back ? [] : [{ c: [32, 26, 9] }, { c: [35, 41, 9] }, { c: [36, 55, 8] }, { c: [36, 68, 6.5] }], front: [cap, ...(back ? [{ c: [0, 24, 12] }, { c: [0, 41, 11] }, { c: [0, 57, 10] }, { c: [0, 72, 8] }] : [])] };
    case "bun": return { back: [{ c: side ? [-30, -34, 17] : [0, -58, 17] }], front: [cap, ...(back ? [{ c: [0, -44, 17] }] : [])] };
    case "headscarf": return { back: ["M-37,-6 C-44,-56 44,-56 37,-6 C42,22 46,44 40,60 C20,72 -20,72 -40,60 C-46,44 -42,22 -37,-6Z"], front: back ? ["M-37,-6 C-44,-56 44,-56 37,-6 C42,22 46,44 40,62 C20,74 -20,74 -40,62 C-46,44 -42,22 -37,-6Z"] : side ? ["M-34,58 C-48,20 -44,-52 0,-52 C24,-52 34,-38 29,-20 C20,-28 14,-24 12,-14 C10,6 12,26 20,38 C14,54 -16,66 -34,58Z"] : ["M-37,30 C-44,-30 -30,-54 0,-54 C30,-54 44,-30 37,30 C32,50 14,58 0,58 C-14,58 -32,50 -37,30 C-32,42 -14,48 0,48 C16,48 28,36 28,2 C28,-20 18,-31 0,-31 C-18,-31 -28,-20 -28,2 C-28,14 -30,24 -37,30Z"] };
    default: return { back: [], front: [cap] };
  }
}

function hatParts(h, view) {
  const c = h.color || "#8a3b2e", c2 = h.accent || darken(c, 0.3);
  const side = view === "side" || view === "34";
  switch (h.type) {
    case "cap": return [["M-34,-18 C-36,-52 36,-52 34,-18 C20,-24 -20,-24 -34,-18Z", c], view === "back" ? ["", c] : side ? ["M10,-24 C34,-28 56,-20 58,-12 C44,-12 24,-14 8,-16Z", c2] : ["M-26,-22 C-12,-32 12,-32 26,-22 C20,-10 -20,-10 -26,-22Z", c2]];
    case "beanie": return [["M-35,-12 C-38,-58 38,-58 35,-12Z", c], ["M-37,-22 C-20,-28 20,-28 37,-22 L37,-8 C20,-15 -20,-15 -37,-8Z", lighten(c, 0.2)], { c: [0, -53, 9], f: lighten(c, 0.35) }];
    case "straw": case "brim": return [["M-64,-16 C-40,-32 40,-32 64,-16 C40,-2 -40,-2 -64,-16Z", c], ["M-32,-20 C-32,-60 32,-60 32,-20 C16,-26 -16,-26 -32,-20Z", lighten(c, 0.1)], ["M-33,-22 C-16,-30 16,-30 33,-22 L32,-31 C16,-38 -16,-38 -32,-31Z", c2]];
    case "flat": return [["M-36,-18 C-42,-46 -6,-54 18,-48 C40,-44 48,-26 42,-18 C20,-26 -16,-26 -36,-18Z", c], ["M8,-24 C26,-28 44,-24 48,-16 C34,-13 20,-14 8,-17Z", c2]];
    case "chef": return [["M-30,-22 C-60,-40 -44,-78 -18,-70 C-8,-90 20,-88 24,-70 C50,-74 56,-38 30,-22Z", "#fbf8f0"], ["M-31,-14 L-31,-32 L31,-32 L31,-14 C16,-20 -16,-20 -31,-14Z", "#ece5d8"]];
    case "fez": return [["M-24,-22 L-20,-58 L20,-58 L24,-22 C10,-28 -10,-28 -24,-22Z", c]];
    case "turban": return [["M-38,-14 C-46,-54 -20,-68 0,-66 C24,-68 46,-52 38,-14 C18,-26 -18,-26 -38,-14Z", c], ["M-37,-20 C-10,-50 16,-56 36,-46 C38,-38 38,-34 38,-30 C14,-42 -14,-30 -36,-10Z", lighten(c, 0.22)]];
    case "top": return [["M-46,-22 C-20,-34 20,-34 46,-22 C20,-10 -20,-10 -46,-22Z", c], ["M-28,-24 L-31,-86 L31,-86 L28,-24 C12,-30 -12,-30 -28,-24Z", c], ["M-28,-28 L-29,-42 C-10,-48 10,-48 29,-42 L28,-28 C12,-34 -12,-34 -28,-28Z", c2]];
    case "crown": return [["M-30,-26 L-36,-62 L-17,-44 L0,-68 L17,-44 L36,-62 L30,-26 C14,-32 -14,-32 -30,-26Z", c]];
    case "helmet": return [["M-37,-6 C-42,-60 42,-60 37,-6 C24,-16 -24,-16 -37,-6Z", c], { c: [0, -34, 7], f: "#fff4c8" }];
    case "hood": return [["M-42,34 C-54,-30 -34,-66 0,-66 C34,-66 54,-30 42,34 C38,8 34,-8 30,-22 C14,-44 -14,-44 -30,-22 C-34,-8 -38,8 -42,34Z", c]];
    default: return [];
  }
}

function person(s, o) {
  const age = AGE[o.age || "adult"], [SW, HW, WW] = BUILD[o.build || "avg"];
  const k = (o.h || 400) / 412 * age.k, f = o.face === "left" || o.flip ? -1 : 1;
  const view = o.view || "34", side = view === "side", back = view === "back", tq = view === "34";
  const pose = Object.assign({}, POSES.stand, typeof o.pose === "string" ? POSES[o.pose] || {} : o.pose || {}, o.adjust || {});
  const skin = SKIN[o.skin] || o.skin || SKIN.light;
  const top = Object.assign({ type: "shirt", color: "#3f7f8f" }, o.top), bot = Object.assign({ type: "trousers", color: "#34405f" }, o.bottom);
  const hair = Object.assign({ style: "short", color: "#33211c" }, o.hair);
  const shoe = o.shoes || "#3a2a2c";

  /* Ileri kinematik: kalca (0,0) */
  const LEG = [88 * age.leg, 86 * age.leg], ARM = [64, 58], lean = rad(pose.lean || 0);
  const rot = (x, y) => [x * Math.cos(lean) - y * Math.sin(lean), x * Math.sin(lean) + y * Math.cos(lean)];
  const wide = side ? 0.42 : tq ? 0.78 : 1, sw = SW * (side ? 0.62 : tq ? 0.88 : 1), hw = HW * (side ? 0.86 : 1), ww = WW * (side ? 0.86 : 1);
  const seg = (p, a, l) => [p[0] + Math.sin(rad(a)) * l, p[1] + Math.cos(rad(a)) * l];
  const leg = (sx, a) => { const h0 = [sx, 2], kn = seg(h0, a[0], LEG[0]), an = seg(kn, a[1], LEG[1]); return [h0, kn, an]; };
  const arm = (sx, a) => { const s0 = rot(sx, -114), el = seg(s0, a[0], ARM[0]), wr = seg(el, a[1], ARM[1]); return [s0, el, wr]; };
  const lL = leg(-hw * 0.5 * wide, pose.lL), lR = leg(hw * 0.5 * wide, pose.lR);
  const armSpread = side ? 3 : sw - 7;
  const aL = arm(side ? 3 : -armSpread * (tq ? 0.92 : 1), pose.L), aR = arm(side ? -2 : armSpread * (tq ? 0.82 : 1), pose.R);

  /* Yerlestirme: varsayilan ayak y'de; seat/anchor hip ise kalca (oturak) y'de */
  const low = Math.max(lL[2][1], lR[2][1], lL[1][1], lR[1][1]) + 13;
  const oy = o.anchor === "hip" || (pose.seat && o.anchor !== "feet") ? -20 : -low;
  const M = (x, y) => [o.x + f * x * k, o.y + (y + oy) * k];
  const T = (x, y) => M(...rot(x, y));                                  // govdeyle birlikte egilen nokta
  const pathT = d => mapPath(d, T);
  const cap = (p, r1, q, r2) => { const a = M(...p), b = M(...q); return capsule(a[0], a[1], r1 * k, b[0], b[1], r2 * k); };
  const P = (d, fill, x = "") => `<path d="${d}" fill="${fill}" ${x}/>`;
  const v = (n, rk) => s.vol(Math.max(2, f1(n * k)), 1, rk);

  /* ---- Bacaklar ---- */
  const drawLeg = ([h0, kn, an], far) => {
    const c = far ? darken(bot.color, 0.22) : bot.color, bare = bot.type === "shorts" || bot.type === "skirt" || top.type === "dress";
    const dir = Math.sin(rad(8)) + (pose.seat ? 0 : 0), toe = [an[0] + (back ? 4 : side || tq ? 20 : 7) + dir, an[1] + 9];
    const heel = [an[0] - 5, an[1] + 8];
    let g = "";
    if (bare) {
      const sk = far ? darken(skin, 0.18) : skin, th = o.tights ? (far ? darken(o.tights, 0.18) : o.tights) : sk;
      g += P(cap(kn, 10.5, an, 7), th) + P(cap(h0, 15, kn, 11), th);
      if (bot.type === "shorts") g += P(cap(h0, 17, [h0[0] + (kn[0] - h0[0]) * 0.72, h0[1] + (kn[1] - h0[1]) * 0.72], 16), c);
    } else {
      const w = bot.wide ? 4 : 0;
      g += P(cap(kn, 12.5 + w, an, 9.5 + w * 1.4), c) + P(cap(h0, 17, kn, 13 + w), c);
    }
    const boot = o.boots ? P(cap([an[0] + (kn[0] - an[0]) * 0.42, an[1] + (kn[1] - an[1]) * 0.42], 12.5, an, 11), far ? darken(o.boots, 0.2) : o.boots) : "";
    const sc = o.boots || shoe;
    return `<g ${v(9)}>${g}${boot}${P(cap(heel, 8, toe, 6.2), far ? darken(sc, 0.2) : sc)}</g>`;
  };

  /* ---- Kollar ---- */
  const sleeve = top.sleeve || (top.type === "vest" ? "short" : "long");
  const armC = top.sleeveColor || top.color, thick = top.type === "coat" || top.type === "puffer" ? 3 : 0;
  const drawArm = ([s0, el, wr], far) => {
    const c = far ? darken(armC, 0.2) : armC, sk = far ? darken(skin, 0.14) : skin, w = thick + (o.build === "broad" ? 2.5 : 0);
    const a = Math.atan2(wr[1] - el[1], wr[0] - el[0]), hx = wr[0] + Math.cos(a) * 8, hy = wr[1] + Math.sin(a) * 8;
    const th = a - 0.9, hand = P(cap(wr, 5.6, [hx, hy], 7.4), o.gloves || sk) + P(cap(wr, 3, [wr[0] + Math.cos(th) * 11, wr[1] + Math.sin(th) * 11], 2.8), o.gloves || sk);
    let g = hand;
    if (sleeve === "short") g += P(cap(el, 8, wr, 6), sk) + P(cap(s0, 11, el, 8.4), sk) + P(cap(s0, 14 + w, [s0[0] + (el[0] - s0[0]) * 0.6, s0[1] + (el[1] - s0[1]) * 0.6], 12.5 + w), c);
    else if (sleeve === "roll") g += P(cap(el, 8, wr, 6.2), sk) + P(cap(s0, 13 + w, el, 11 + w), c);
    else g += P(cap(el, 10.4 + w, wr, 8.4 + w), c) + P(cap(s0, 13.2 + w, el, 10.8 + w), c);
    return `<g ${v(8, 0.5)}>${g}</g>`;
  };

  /* ---- Govde ---- */
  const c = top.color, a2 = top.accent || lighten(c, 0.55);
  const bodyD = drop => { const fl = top.type === "dress" ? 26 : top.type === "coat" ? 11 : top.type === "robe" ? 22 : 0;
    return `M${-sw},-119 C${-sw + 3},-131 -15,-135 -11,-138 L11,-138 C15,-135 ${sw - 3},-131 ${sw},-119 C${sw + 1},-92 ${ww + 3},-66 ${ww + 1},-46 C${hw + 1},-24 ${hw + 2},-6 ${hw + 2 + fl},${drop} C${hw * 0.5},${drop + 6} ${-hw * 0.5},${drop + 6} ${-hw - 2 - fl},${drop} C${-hw - 2},-6 ${-hw - 1},-24 ${-ww - 1},-46 C${-ww - 3},-66 ${-sw - 1},-92 ${-sw},-119Z`; };
  const drop = { shirt: 8, tee: 8, sweater: 10, hoodie: 12, vest: 8, jacket: 16, puffer: 16, suit: 24, coat: 74, robe: 128, dress: 96, apron: 8 }[top.type] || 8;
  const dropU = pose.seat ? Math.min(drop, 14) : drop;
  let torso = P(pathT(bodyD(dropU)), c), deco = "";
  const fx = tq ? 7 : side ? 12 : 0;                                     // on orta cizgi
  const line = (d, col, w, op = 1) => `<path d="${pathT(d)}" stroke="${col}" stroke-width="${f1(w * k)}" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity="${op}"/>`;
  if (!back) {
    if (top.type === "suit" || top.type === "jacket" || top.type === "coat" || top.type === "robe") {
      deco += P(pathT(`M${fx - 13},-138 L${fx + 13},-138 L${fx + 2},-${top.type === "jacket" ? 40 : 82}Z`), top.inner || "#f5efe3");
      if (top.tie) deco += P(pathT(`M${fx - 4},-134 L${fx + 4},-134 L${fx + 2.4},-126 L${fx + 5},-92 L${fx + 1},-84 L${fx - 3},-92 L${fx - 1.4},-126Z`), top.tie);
      deco += P(pathT(`M${fx - 13},-139 L${fx - 24},-124 L${fx - 12},-108 L${fx + 1},-82 L${fx - 6},-112Z M${fx + 13},-139 L${fx + 22},-124 L${fx + 13},-108 L${fx + 2},-82 L${fx + 7},-112Z`), darken(c, 0.2));
      deco += line(`M${fx + 1.5},-82 L${fx + 1.5},${dropU + 2}`, darken(c, 0.4), 2, 0.7);
      deco += [-66, -46, -26].map(y => { const q = T(fx + 7, y); return `<circle cx="${f1(q[0])}" cy="${f1(q[1])}" r="${f1(2.2 * k)}" fill="${a2}"/>`; }).join("");
    } else if (top.type === "hoodie") {
      deco += P(pathT(`M${fx - 21},-136 C${fx - 24},-116 ${fx - 8},-108 ${fx},-108 C${fx + 8},-108 ${fx + 24},-116 ${fx + 21},-136 C${fx + 10},-124 ${fx - 10},-124 ${fx - 21},-136Z`), darken(c, 0.16)) + line(`M${fx - 6},-112 L${fx - 7},-92 M${fx + 6},-112 L${fx + 7},-92`, a2, 2.4) + line(`M${fx - 20},-16 L${fx - 14},-40 L${fx + 14},-40 L${fx + 20},-16`, darken(c, 0.35), 2, 0.7);
    } else if (top.type === "puffer") {
      deco += [-104, -82, -60, -38, -16].map(y => line(`M${-sw + 2},${y} C-14,${y + 7} 14,${y + 7} ${sw - 2},${y}`, darken(c, 0.38), 2.4, 0.6)).join("") + line(`M${fx},-134 L${fx},${dropU}`, darken(c, 0.5), 2.4);
    } else if (top.type === "sweater") {
      deco += P(pathT(`M${fx - 15},-139 L${fx + 15},-139 C${fx + 14},-128 ${fx - 14},-128 ${fx - 15},-139Z`), darken(c, 0.14)) + (top.stripe ? [-96, -78, -60].map(y => line(`M${-sw + 4},${y} C-14,${y + 6} 14,${y + 6} ${sw - 4},${y}`, top.stripe, 6, 0.9)).join("") : "");
    } else {
      deco += P(pathT(`M${fx - 12},-139 L${fx},-122 L${fx + 12},-139 L${fx + 17},-130 L${fx + 7},-114 L${fx},-122 L${fx - 7},-114 L${fx - 17},-130Z`), top.collar || lighten(c, 0.3));
      if (top.stripe) deco += [-98, -80, -62, -44].map(y => line(`M${-sw + 5},${y} C-14,${y + 5} 14,${y + 5} ${sw - 5},${y}`, top.stripe, 5, 0.85)).join("");
      if (top.dots) for (let i = 0; i < 12; i++) { const q = T(-sw * 0.7 + (i % 4) * sw * 0.47, -104 + Math.floor(i / 4) * 34 + (i % 2) * 10); deco += `<circle cx="${f1(q[0])}" cy="${f1(q[1])}" r="${f1(4.4 * k)}" fill="${top.dots}"/>`; }
    }
  } else if (top.type === "puffer") deco += [-104, -82, -60, -38, -16].map(y => line(`M${-sw + 2},${y} C-14,${y + 7} 14,${y + 7} ${sw - 2},${y}`, darken(c, 0.38), 2.4, 0.6)).join("");
  else deco += line(`M0,-120 L0,${dropU - 4}`, darken(c, 0.3), 1.6, 0.35);
  if (o.apron && !back) deco += P(pathT(`M${fx - 17},-112 L${fx + 17},-112 L${fx + hw + 1},-52 L${fx + hw + 4},${pose.seat ? 14 : 56} C${fx + 10},${pose.seat ? 18 : 62} ${fx - 10},${pose.seat ? 18 : 62} ${fx - hw - 6},${pose.seat ? 14 : 56} L${fx - hw - 4},-52Z`), o.apron) + line(`M${fx - 17},-112 L${fx - 12},-136 M${fx + 17},-112 L${fx + 12},-136`, o.apron, 4);
  if (o.backpack && back) deco += P(pathT("M-24,-122 C-30,-128 30,-128 24,-122 L28,-34 C20,-26 -20,-26 -28,-34Z"), o.backpack) + P(pathT("M-18,-72 L18,-72 L18,-40 L-18,-40Z"), darken(o.backpack, 0.2));
  else if (o.backpack) deco += line(`M${-sw + 12},-132 C${-sw + 9},-110 ${-sw + 11},-90 ${-sw + 6},-74 M${sw - 10},-132 C${sw - 7},-110 ${sw - 9},-90 ${sw - 5},-74`, o.backpack, 7);
  const skirt = bot.type === "skirt" && top.type !== "dress" ? P(mapPath(pose.seat ? `M${-hw - 2},-16 L${hw + 6},-16 C70,-14 88,0 92,20 C60,30 10,24 ${-hw - 4},16Z` : `M${-hw},-12 L${hw},-12 C${hw + 12},30 ${hw + 20},60 ${hw + 22},82 C10,92 -10,92 ${-hw - 22},82 C${-hw - 20},60 ${-hw - 12},30 ${-hw},-12Z`, M), bot.color) : "";
  const belt = o.belt ? line(`M${-ww - 1},-20 C-10,-15 10,-15 ${ww + 1},-20`, o.belt, 6) : "";

  /* ---- Bas ---- */
  const hs = age.head, tilt = rad((pose.head || 0) + (o.tilt || 0)) + lean * (Math.abs(pose.lean || 0) > 30 ? 0.35 : 0.6);
  const nb = rot(side ? 4 : tq ? 2 : 0, -136), hc = [nb[0] + Math.sin(tilt) * 32 * hs + (side ? 3 : 0), nb[1] - Math.cos(tilt) * 34 * hs];
  const H = (x, y) => { const X = x * hs, Y = y * hs; return M(hc[0] + X * Math.cos(tilt) - Y * Math.sin(tilt), hc[1] + X * Math.sin(tilt) + Y * Math.cos(tilt)); };
  const hp = d => mapPath(d, H);
  const part = (p, fill) => p.c ? (() => { const q = H(p.c[0], p.c[1]); return `<circle cx="${f1(q[0])}" cy="${f1(q[1])}" r="${f1(p.c[2] * hs * k)}" fill="${p.f || fill}"/>`; })() : P(hp(p), fill);
  const hl = hairPaths(hair.style, side ? "side" : back ? "back" : "front", s.rnd);
  const hairBack = hl.back.length ? `<g ${v(9)}>${hl.back.map(p => part(p, darken(hair.color, 0.2))).join("")}</g>` : "";
  let hairFront = hl.front.length ? `<g ${v(7)}>${hl.front.map(p => part(p, hair.color)).join("")}</g>` : "";
  const st = (d, col, w, op = 1) => `<path d="${hp(d)}" stroke="${col}" stroke-width="${f1(w * hs * k)}" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity="${op}"/>`;
  if (hl.front.length && !["ring", "curly", "afro", "headscarf"].includes(hair.style)) hairFront += st(side ? "M-20,-38 C-6,-46 10,-44 20,-34 M-28,-18 C-26,-30 -18,-38 -8,-42" : back ? "M-16,-42 C-24,-24 -24,-6 -20,10 M14,-44 C22,-26 22,-8 18,10" : "M-22,-34 C-12,-44 2,-46 14,-42 M-27,-20 C-26,-28 -22,-33 -17,-37", lighten(hair.color, 0.5), 2, 0.4);
  if (hair.style === "headscarf" && !back && hair.accent) hairFront += st(side ? "M-30,-30 C-10,-46 16,-46 26,-26" : "M-30,-22 C-20,-44 20,-44 30,-22", hair.accent, 3, 0.8);

  const neck = `<g ${v(5)}>${P(capsule(...M(...rot(side ? 0 : tq ? 1 : 0, -128)), 11.5 * k, ...M(hc[0] * 0.8 + nb[0] * 0.2, hc[1] * 0.45 + nb[1] * 0.55), 10.5 * k), darken(skin, 0.13))}</g>`;
  let head, faceS = "";
  if (back) head = P(hp("M-30,-8 C-30,-42 30,-42 30,-8 C30,16 18,34 0,34 C-18,34 -30,16 -30,-8Z"), skin) + P(hp("M-30,-2 C-38,-8 -38,12 -29,11Z M30,-2 C38,-8 38,12 29,11Z"), darken(skin, 0.06));
  else if (side) head = P(hp("M-28,-8 C-30,-44 22,-45 27,-14 C28,-8 27,-4 30,0 C34,6 37,9 35,12 C33,14 30,14 30,16 C32,19 29,21 29,23 C31,29 26,37 14,37 C4,38 -4,33 -8,23 C-20,20 -27,8 -28,-8Z"), skin) + P(hp("M-6,-4 C-15,-9 -17,9 -8,12 C-3,10 -2,0 -6,-4Z"), darken(skin, 0.08));
  else head = P(hp(tq ? "M-29,-10 C-30,-43 30,-43 31,-10 C32,2 30,14 25,23 C19,33 12,38 5,38 C-9,37 -27,20 -29,-10Z" : "M-30,-10 C-30,-43 30,-43 30,-10 C30,14 19,38 0,38 C-19,38 -30,14 -30,-10Z"), skin) + P(hp(tq ? "M-28,-3 C-37,-9 -37,13 -26,12Z" : "M-29,-3 C-37,-9 -37,13 -27,12Z M29,-3 C37,-9 37,13 27,12Z"), darken(skin, 0.07));
  if (!back) {
    const m = o.mood || "calm", dx = tq ? 6 : 0, e = age.eye, ink = "#2a1b22", sd = darken(skin, 0.38), brow = o.brow || (hair.style === "headscarf" || hair.style === "bald" ? "#4a3a36" : darken(hair.color, 0.1));
    const eyes = side ? [[19, -1]] : [[-11 + dx, 0], [12 + dx * 0.85, 0]];
    const eye = ([x, y]) => {
      if (m === "asleep" || m === "peace") return st(`M${x - 5},${y} Q${x},${y + 4} ${x + 5},${y}`, ink, 2.2);
      if (m === "laugh") return st(`M${x - 5},${y + 2} Q${x},${y - 5} ${x + 5},${y + 2}`, ink, 2.4);
      const wd = m === "surprise" || m === "scared" ? 1.28 : m === "down" ? 0.8 : 1, q = H(x + (side ? 1 : 0), y), look = o.look || [0, 0];
      const rx = (side ? 2.7 : 3.5) * e * hs * k, ry = 4.5 * e * wd * hs * k;
      return `<ellipse cx="${f1(q[0] + look[0] * k)}" cy="${f1(q[1] + look[1] * k)}" rx="${f1(rx)}" ry="${f1(ry)}" fill="${ink}"/><circle cx="${f1(q[0] + look[0] * k - rx * 0.3)}" cy="${f1(q[1] + look[1] * k - ry * 0.38)}" r="${f1(rx * 0.4)}" fill="#fff"/>` + st(`M${x - 5.4},${y - 3.6 * wd} Q${x},${y - 7.4 * wd} ${x + 5.6},${y - 3.4 * wd}`, ink, 1.7);
    };
    faceS += eyes.map(eye).join("");
    const b = { calm: [0, 1.8], smile: [-1, 2.2], laugh: [-3, 2], sad: [-1, 4], worried: [-2, 4], angry: [2, -5], surprise: [-6, 2.4], scared: [-5, 4], think: [-1, 1], down: [0, 2], asleep: [0, 0], peace: [-1, 0] }[m] || [0, 0];
    faceS += eyes.map(([x], i) => { const sgn = side ? 1 : i ? -1 : 1, y = -12 + b[0]; return st(`M${x - 6},${y + (sgn > 0 ? b[1] * 0.5 : -b[1] * 0.5)} Q${x},${y - 3.2} ${x + 6.4},${y + (sgn > 0 ? -b[1] * 0.5 : b[1] * 0.5)}`, brow, 2.6); }).join("");
    if (!side) faceS += st(`M${1.5 + dx * 1.2},4 Q${5.5 + dx * 1.3},11 ${0.5 + dx * 1.2},12`, sd, 1.9, 0.75);
    const bl = (x, y) => { const q = H(x, y); return `<ellipse cx="${f1(q[0])}" cy="${f1(q[1])}" rx="${f1(6.6 * hs * k)}" ry="${f1(4.6 * hs * k)}" fill="#e8593f" opacity=".26" ${s.blur(Math.max(1, f1(2.2 * k)))}/>`; };
    faceS += side ? bl(15, 12) : bl(-17 + dx, 12) + bl(17 + dx * 0.7, 12);
    const mx = side ? 25 : dx * 1.1, my = 22, w = side ? 6 : 8;
    const mouths = {
      calm: st(`M${mx - w * 0.7},${my} Q${mx},${my + 2.4} ${mx + w * 0.7},${my - 0.4}`, sd, 2.2), think: st(`M${mx - w * 0.5},${my + 1} Q${mx},${my - 1} ${mx + w * 0.6},${my}`, sd, 2.2), down: st(`M${mx - w * 0.6},${my + 0.5} Q${mx},${my} ${mx + w * 0.6},${my + 0.5}`, sd, 2.2),
      smile: st(`M${mx - w},${my - 1.6} Q${mx},${my + 6.5} ${mx + w * 0.95},${my - 2}`, sd, 2.4), peace: st(`M${mx - w * 0.8},${my - 1} Q${mx},${my + 5} ${mx + w * 0.8},${my - 1.4}`, sd, 2.3), asleep: st(`M${mx - w * 0.5},${my} Q${mx},${my + 2} ${mx + w * 0.5},${my}`, sd, 2.1),
      laugh: P(hp(`M${mx - w},${my - 3} Q${mx},${my - 0.6} ${mx + w},${my - 3} Q${mx + w * 0.7},${my + 9} ${mx},${my + 9} Q${mx - w * 0.7},${my + 9} ${mx - w},${my - 3}Z`), "#7c2430") + P(hp(`M${mx - w * 0.8},${my - 2.2} Q${mx},${my - 0.2} ${mx + w * 0.8},${my - 2.2} L${mx + w * 0.62},${my + 1} Q${mx},${my + 2} ${mx - w * 0.62},${my + 1}Z`), "#fff8ee"),
      surprise: P(hp(`M${mx},${my - 4} C${mx + 6},${my - 4} ${mx + 6},${my + 8} ${mx},${my + 8} C${mx - 6},${my + 8} ${mx - 6},${my - 4} ${mx},${my - 4}Z`), "#7c2430"), scared: P(hp(`M${mx - w * 0.7},${my + 4} Q${mx},${my - 5} ${mx + w * 0.7},${my + 4} Q${mx},${my + 7} ${mx - w * 0.7},${my + 4}Z`), "#7c2430"),
      sad: st(`M${mx - w * 0.75},${my + 3} Q${mx},${my - 3} ${mx + w * 0.75},${my + 3}`, sd, 2.3), worried: st(`M${mx - w * 0.7},${my + 2} Q${mx - 1},${my - 2} ${mx + w * 0.7},${my + 1}`, sd, 2.3), angry: st(`M${mx - w * 0.7},${my + 2.4} Q${mx},${my - 1.4} ${mx + w * 0.7},${my + 2.4}`, sd, 2.5)
    };
    const mouth = mouths[m] || mouths.calm;
    let beard = "";
    if (o.beard) {
      const bc = o.beard.color || hair.color, t = o.beard.type || "full";
      if (t === "full" || t === "long") beard += P(hp(side ? (t === "long" ? "M-7,6 C-6,14 2,15 14,14 C22,12 30,14 31,18 C36,40 26,66 12,70 C0,62 -8,36 -7,6Z" : "M-7,6 C-6,14 2,15 14,14 C22,12 30,14 31,18 C34,34 24,45 12,44 C0,42 -8,28 -7,6Z") : (t === "long" ? "M-29,2 C-24,12 -16,14 -8,14 C2,11 12,11 20,14 C26,13 29,8 31,0 C34,30 24,64 6,74 C-12,66 -30,34 -29,2Z" : "M-29,2 C-24,12 -16,14 -8,14 C2,11 12,11 20,14 C26,13 29,8 31,0 C32,26 20,46 4,46 C-14,46 -28,26 -29,2Z")), bc);
      if (t === "stubble") beard += P(hp(side ? "M-6,10 C2,16 20,12 30,17 C32,30 24,38 13,38 C2,38 -6,26 -6,10Z" : "M-28,6 C-18,16 -8,15 4,14 C16,14 24,14 30,6 C28,26 18,38 4,38 C-10,38 -24,24 -28,6Z"), bc, 'opacity=".32"');
      if (t !== "stubble") beard += P(hp(side ? "M14,16 C20,10 28,11 32,16 C28,20 20,20 14,16Z" : `M${mx - 12},19 C${mx - 8},12 ${mx - 2},13 ${mx},15 C${mx + 2},13 ${mx + 8},12 ${mx + 12},19 C${mx + 6},20 ${mx + 2},18.5 ${mx},18 C${mx - 2},18.5 ${mx - 6},20 ${mx - 12},19Z`), t === "mustache" ? bc : darken(bc, 0.12));
      if (t === "full" || t === "long") beard = `<g ${v(6)}>${beard}</g>`;
    }
    faceS += beard + (o.beard && ["full", "long"].includes(o.beard.type || "full") ? mouth.replace(new RegExp(sd, "g"), "#8a4238") : mouth);
    if (o.age === "old") faceS += st(side ? "M12,9 Q14,13 12,17 M24,5 Q27,6 28,5" : `M${-19 + dx},8 Q${-16 + dx},11 ${-13 + dx},10 M${20 + dx * 0.7},8 Q${17 + dx * 0.7},11 ${14 + dx * 0.7},10 M${mx - 13},15 Q${mx - 15},20 ${mx - 12},25 M${mx + 13},15 Q${mx + 15},20 ${mx + 12},25`, sd, 1.4, 0.55);
    if (o.glasses) {
      const gc = o.glasses === true ? "#2c2430" : o.glasses;
      faceS += eyes.map(([x, y]) => { const q = H(x, y); return `<ellipse cx="${f1(q[0])}" cy="${f1(q[1])}" rx="${f1((side ? 6.5 : 9) * hs * k)}" ry="${f1(8.4 * hs * k)}" fill="#fff" fill-opacity=".16" stroke="${gc}" stroke-width="${f1(2 * hs * k)}"/>`; }).join("") + st(side ? "M13,-2 L-6,-3" : `M${-2 + dx},-1 L${3 + dx * 0.85},-1`, gc, 2);
    }
  }
  const headG = `<g ${v(9)}>${head}</g>${faceS}`;
  const hat = o.hat ? `<g ${v(7)}>${hatParts(o.hat, view).map(p => Array.isArray(p) ? (p[0] ? P(hp(p[0]), p[1]) : "") : part(p, p.f)).join("")}</g>` : "";
  const scarf = o.scarf ? `<g ${v(5)}>${P(pathT(`M${fx - 21},-141 C${fx - 10},-128 ${fx + 10},-128 ${fx + 20},-141 C${fx + 26},-128 ${fx + 18},-116 ${fx},-114 C${fx - 18},-116 ${fx - 27},-128 ${fx - 21},-141Z`), o.scarf)}${back ? "" : P(pathT(`M${fx - 14},-122 L${fx + 1},-117 L${fx - 2},-66 L${fx - 17},-68Z`), darken(o.scarf, 0.14))}</g>` : "";

  /* ---- Birlestirme ---- */
  const hands = { L: M(...seg(aL[2], pose.L[1], 9)), R: M(...seg(aR[2], pose.R[1], 9)) };
  const pr = w => { const g = o.prop && o.prop[w]; return g ? g(hands[w][0], hands[w][1], k, f) : ""; };
  const torsoG = `<g ${v(13)}>${skirt && !pose.seat ? "" : ""}${torso}${deco}${belt}</g>`;
  const skirtG = skirt ? `<g ${v(12)}>${skirt}</g>` : "";
  const legs = top.type === "robe" && !pose.seat ? "" : null;
  const lfar = drawLeg(lL, side || tq), lnear = drawLeg(lR, false), afar = drawArm(aL, side || tq), anear = drawArm(aR, false);
  const feet = M((lL[2][0] + lR[2][0]) / 2 + 4, low - 2);
  const sh = o.shadow === false || pose.seat ? "" : s.shadow(feet[0], feet[1], (44 + Math.abs(lL[2][0] - lR[2][0]) * 0.5) * k, 9 * k, 0.45);
  const order = side || tq
    ? [sh, pr("L"), afar, lfar, lnear, skirtG, hairBack, torsoG, neck, scarf, headG, hairFront, hat, o.frontProp ? "" : pr("R"), anear, o.frontProp ? pr("R") : ""]
    : back ? [sh, pr("L"), pr("R"), afar, anear, lfar, lnear, skirtG, torsoG, neck, headG, scarf, hairFront, hat]
      : [sh, lfar, lnear, skirtG, hairBack, torsoG, neck, scarf, headG, hairFront, hat, afar, anear, pr("L"), pr("R")];
  void legs;
  return { svg: order.join(""), hand: hands, head: H(0, 0), hip: M(0, 0), k, face: f };
}

module.exports = { person, POSES, SKIN };
