// feed.json dosyasini RULES.md kurallarina gore denetler.
// Kullanim: node scripts/validate.js
const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..");
const IMG_HOST = "https://raw.githubusercontent.com/HomerSapihen/fluenta-hikayeler/";
const LIMITS = { A1: [500, 750], A2: [700, 950], B1: [1000, 1350], B2: [1300, 1650], C1: [1500, 1950] };
const SEQUENCE = ["B1", "A2", "B2", "B1", "A2", "C1", "B2", "A1"];
const CATEGORIES = ["Macera", "Gizem", "Bilim Kurgu", "Aile", "Dostluk", "Tarih", "Yolculuk", "Aşk", "Komedi", "Doğa", "Gerilim", "İş Hayatı", "Fantastik"];
const BANNED = [/little did/i, /shiver ran down/i, /in that moment/i];

const words = s => s.split(/\s+/).filter(Boolean).length;

function validate(s, index, seenTitles) {
  const errs = [];
  for (const k of ["id", "publishedAt", "title", "trTitle", "level", "category", "trSummary", "body"]) {
    if (typeof s[k] !== "string" || !s[k].trim()) errs.push("missing field: " + k);
  }
  if (errs.length) return errs;

  if (!/^wk-\d{4}-\d{2}-\d{2}$/.test(s.id)) errs.push("bad id");
  if (!Date.parse(s.publishedAt)) errs.push("bad publishedAt");
  if (!LIMITS[s.level]) errs.push("bad level: " + s.level);
  if (s.level !== SEQUENCE[index % SEQUENCE.length]) errs.push("level should be " + SEQUENCE[index % SEQUENCE.length]);
  if (!CATEGORIES.includes(s.category)) errs.push("bad category: " + s.category);

  const key = s.title.trim().toLowerCase();
  if (seenTitles.has(key)) errs.push("title already used: " + s.title);
  seenTitles.add(key);

  const all = JSON.stringify(s);
  if (/[—–]/.test(all)) errs.push("banned dash");
  if (/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u.test(all)) errs.push("emoji");
  if (/[’‘]/.test(s.body)) errs.push("curly apostrophe in body");
  if (/"/.test(s.body)) errs.push("straight double quote in body");
  for (const b of BANNED) if (b.test(s.body)) errs.push("banned phrase: " + b);

  const n = words(s.body);
  if (LIMITS[s.level]) {
    const [lo, hi] = LIMITS[s.level];
    if (n < lo || n > hi) errs.push("word count " + n + " (" + lo + "-" + hi + ")");
  }

  const paras = s.body.split("\n\n");
  if (paras.length < 12) errs.push("paragraphs " + paras.length);
  paras.forEach((p, i) => {
    if (words(p) > 110) errs.push("paragraph " + i + " has " + words(p) + " words");
    if (!p.trim()) errs.push("empty paragraph " + i);
  });

  const lower = s.body.toLowerCase();
  const g = s.glossary || {};
  const keys = Object.keys(g);
  if (keys.length < 20 || keys.length > 35) errs.push("glossary size " + keys.length);
  keys.forEach(k => {
    if (!/^[a-z']+$/.test(k)) errs.push("glossary key: " + k);
    if (!lower.includes(k)) errs.push("glossary word not in text: " + k);
    if (typeof g[k] !== "string" || !g[k].trim()) errs.push("empty glossary value: " + k);
  });

  const plan = s.imagePrompts || [];
  if (plan.length !== 3) errs.push("imagePrompts count " + plan.length);
  let prev = -1;
  plan.forEach((im, i) => {
    if (!Number.isInteger(im.after) || im.after < 0 || im.after >= paras.length) errs.push("imagePrompt position " + im.after);
    if (im.after <= prev) errs.push("imagePrompt order " + i);
    prev = im.after;
    if (!im.alt || !im.prompt) errs.push("imagePrompt fields " + i);
    if (im.prompt && (words(im.prompt) < 15 || words(im.prompt) > 70)) errs.push("imagePrompt length " + words(im.prompt));
  });
  if (plan.length === 3) {
    if (plan[0].after > 2) errs.push("first image too late: " + plan[0].after);
    if (plan[2].after > paras.length - 2) errs.push("last image too close to the end: " + plan[2].after);
  }

  if (!Array.isArray(s.images) || s.images.length !== 3) errs.push("images must have 3 entries");
  (s.images || []).forEach((im, i) => {
    if (!Number.isInteger(im.after) || im.after < 0 || im.after >= paras.length) errs.push("image position " + i);
    if (plan[i] && im.after !== plan[i].after) errs.push("image " + i + " position differs from imagePrompts");
    if (!im.alt) errs.push("image alt " + i);
    const want = IMG_HOST + "main/img/" + s.id + "-" + (i + 1) + ".svg";
    if (im.src !== want) { errs.push("image src should be " + want); return; }
    const file = path.join(ROOT, "img", s.id + "-" + (i + 1) + ".svg");
    if (!fs.existsSync(file)) { errs.push("missing file " + path.basename(file)); return; }
    checkSvg(fs.readFileSync(file, "utf8")).forEach(e => errs.push(path.basename(file) + ": " + e));
  });
  return errs;
}

const BANNED_TAGS = ["text", "tspan", "image", "script", "style", "foreignObject", "filter", "use", "a", "iframe", "animate"];

function checkSvg(svg) {
  const errs = [];
  if (!/^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg" viewBox="0 0 900 600">/.test(svg.trim())) errs.push("bad root tag");
  if (!svg.trim().endsWith("</svg>")) errs.push("missing closing tag");
  const kb = Buffer.byteLength(svg) / 1024;
  if (kb < 2 || kb > 12) errs.push("size " + kb.toFixed(1) + " KB");
  for (const t of BANNED_TAGS) if (new RegExp("<" + t + "[\\s>/]", "i").test(svg)) errs.push("banned tag: " + t);
  if (/\bon[a-z]+\s*=|javascript:|https?:\/\/(?!www\.w3\.org)/i.test(svg)) errs.push("external link or event handler");
  const stack = [];
  for (const m of svg.matchAll(/<(\/?)([a-zA-Z]+)[^>]*?(\/?)>/g)) {
    if (m[3]) continue;
    if (m[1]) {
      if (stack.pop() !== m[2]) { errs.push("unbalanced tag: " + m[2]); break; }
    } else stack.push(m[2]);
  }
  if (stack.length && !errs.some(e => e.startsWith("unbalanced"))) errs.push("unclosed tag: " + stack[stack.length - 1]);
  const ids = new Set([...svg.matchAll(/\bid="([^"]+)"/g)].map(m => m[1]));
  for (const m of svg.matchAll(/url\(#([^)]+)\)/g)) if (!ids.has(m[1])) errs.push("undefined id: " + m[1]);
  const shapes = (svg.match(/<(rect|circle|ellipse|path|polygon|polyline|line)\b/g) || []).length;
  if (shapes < 18) errs.push("too few shapes: " + shapes);
  if (!/Gradient/.test(svg)) errs.push("no gradient");
  return errs;
}

const feed = JSON.parse(fs.readFileSync(path.join(ROOT, "feed.json"), "utf8"));
if (!Array.isArray(feed.stories)) { console.log("feed.json has no stories array"); process.exit(1); }

// Ilk 50 satir uygulamayla gelen hikayelerdir; sonrakiler feed.json icindeki hikayelerin kendi satirlari.
const BUNDLED = 50;
const seen = new Set(fs.readFileSync(path.join(ROOT, "titles.txt"), "utf8")
  .split("\n").slice(0, BUNDLED).map(l => l.split(" :: ")[0].trim().toLowerCase()).filter(Boolean));

let bad = 0;
const ids = new Set();
feed.stories.forEach((s, i) => {
  const errs = validate(s, i, seen);
  if (ids.has(s.id)) errs.push("duplicate id");
  ids.add(s.id);
  if (errs.length) { bad++; console.log((s.id || "story " + i) + ": " + errs.join("; ")); }
});
console.log(feed.stories.length + " stories, " + bad + " with errors");
process.exit(bad ? 1 : 0);
