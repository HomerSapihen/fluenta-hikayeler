// Turns scenes into WebP pictures.
//   node art/render.js wk-2026-11-04 [...]              3 pictures per story -> img/<id>-<n>.webp
//   node art/render.js --sheet out.png wk-2026-11-04    contact sheet for checking by eye (writes nothing else)
//   node art/render.js --one out.png wk-2026-11-04 2    one picture, large
// Scene source: art/scenes/<id>.js exporting [scene1, scene2, scene3], each a function returning SVG text.
// Needs puppeteer-core (npm install --no-save puppeteer-core) and any Chrome or Chromium.
"use strict";
const fs = require("fs");
const os = require("os");
const path = require("path");
let puppeteer;
try { puppeteer = require("puppeteer-core"); } catch (e) { console.error("Run: npm install --no-save puppeteer-core"); process.exit(1); }

const SCENES = path.join(__dirname, "scenes");
const OUT = path.join(__dirname, "..", "img");
/* Finds a browser: CHROME_PATH, the usual places, then Playwright's downloads. */
function findChrome() {
  const list = [process.env.CHROME_PATH, "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe", "/usr/bin/google-chrome", "/usr/bin/chromium", "/usr/bin/chromium-browser"];
  for (const dir of [process.env.PLAYWRIGHT_BROWSERS_PATH, "/opt/pw-browsers", path.join(os.homedir(), ".cache", "ms-playwright")]) {
    if (!dir || !fs.existsSync(dir)) continue;
    for (const d of fs.readdirSync(dir).sort().reverse()) list.push(...["chrome-linux/chrome", "chrome-linux64/chrome", "chrome-linux/headless_shell", "chrome-headless-shell-linux64/chrome-headless-shell"].map(x => path.join(dir, d, x)));
    list.push(path.join(dir, "chromium"));
  }
  const hit = list.find(x => x && fs.existsSync(x) && fs.statSync(x).isFile());
  if (!hit) { console.error("No Chrome or Chromium found; set CHROME_PATH"); process.exit(1); }
  return hit;
}
const CHROME = findChrome();
const W = 1080, H = 720, QUALITY = 86, PARALLEL = 2;

/* Firca ve kagit dokusu bir kez uretilir, gecici klasorde saklanir. */
const TEX = {
  BRUSH: '<filter id="f" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".011 .03" numOctaves="4" seed="18"/><feColorMatrix type="saturate" values="0"/><feComponentTransfer><feFuncR type="linear" slope="1.7" intercept="-.35"/><feFuncG type="linear" slope="1.7" intercept="-.35"/><feFuncB type="linear" slope="1.7" intercept="-.35"/><feFuncA type="linear" slope="0" intercept="1"/></feComponentTransfer></filter><g transform="rotate(-24 600 400)"><rect x="-200" y="-300" width="1600" height="1400" filter="url(#f)"/></g>',
  GRAIN: '<filter id="f" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="10"/><feColorMatrix type="saturate" values="0"/><feComponentTransfer><feFuncA type="linear" slope="0" intercept="1"/></feComponentTransfer></filter><rect width="1200" height="800" filter="url(#f)"/>'
};
const texData = {};
async function textures(browser) {
  for (const k of Object.keys(TEX)) {
    const f = path.join(os.tmpdir(), "fluenta-doku-" + k + "-1.jpg");
    if (!fs.existsSync(f)) {
      const page = await browser.newPage();
      await page.setViewport({ width: 1200, height: 800 });
      await page.setContent(`<body style="margin:0"><svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800" style="display:block">${TEX[k]}</svg></body>`);
      fs.writeFileSync(f, await page.screenshot({ type: "jpeg", quality: 92 }));
      await page.close();
    }
    texData[k] = "data:image/jpeg;base64," + fs.readFileSync(f).toString("base64");
  }
}

async function draw(browser, svg, w, h, opts) {
  svg = svg.replace("{{BRUSH}}", texData.BRUSH).replace("{{GRAIN}}", texData.GRAIN);
  const page = await browser.newPage();
  try {
    await page.setViewport({ width: w, height: h });
    await page.setContent(`<body style="margin:0;background:#000">${svg.replace(/ width="1200" height="800">/, ` width="${w}" height="${h}" style="display:block">`)}</body>`, { waitUntil: "load" });
    return await page.screenshot(opts);
  } finally { await page.close(); }
}

async function pool(list, n, fn) {
  const out = new Array(list.length);
  let i = 0;
  await Promise.all(Array.from({ length: Math.min(n, list.length) }, async () => { while (i < list.length) { const k = i++; out[k] = await fn(list[k], k); } }));
  return out;
}

(async () => {
  const args = process.argv.slice(2);
  const load = id => require(path.join(SCENES, id + ".js"));
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, args: process.platform === "win32" ? ["--enable-gpu", "--ignore-gpu-blocklist", "--enable-gpu-rasterization", "--use-angle=d3d11"] : ["--no-sandbox"] });
  try {
    await textures(browser);
    if (args[0] === "--one") {
      fs.writeFileSync(args[1], await draw(browser, load(args[2])[+args[3] - 1](), 1200, 800, { type: "png" }));
      return;
    }
    if (args[0] === "--sheet") {
      const cells = args.slice(2).flatMap(id => load(id).map(fn => fn()));
      const cw = cells.length <= 3 ? 700 : 480, ch = Math.round(cw * 2 / 3), cols = cells.length <= 3 ? 2 : 3;
      const shots = await pool(cells, PARALLEL, svg => draw(browser, svg, cw, ch, { type: "jpeg", quality: 90, encoding: "base64" }));
      const page = await browser.newPage();
      await page.setViewport({ width: cw * cols, height: Math.ceil(cells.length / cols) * ch });
      await page.setContent('<body style="margin:0;font-size:0;background:#111">' + shots.map(b => `<img style="width:${cw}px;height:${ch}px" src="data:image/jpeg;base64,${b}">`).join("") + "</body>", { waitUntil: "load" });
      await page.screenshot({ path: args[1] });
      return;
    }
    fs.mkdirSync(OUT, { recursive: true });
    const ids = args;
    const jobs = ids.flatMap(id => load(id).map((fn, i) => ({ file: `${id}-${i + 1}.webp`, fn })));
    let bytes = 0;
    await pool(jobs, PARALLEL, async j => {
      const buf = await draw(browser, j.fn(), W, H, { type: "webp", quality: QUALITY });
      fs.writeFileSync(path.join(OUT, j.file), buf);
      bytes += buf.length;
    });
    console.log(jobs.length + " pictures, " + Math.round(bytes / 1024) + " KB");
  } finally {
    // Windows'ta normal kapanis takilabiliyor; surec agacini kapat ki geride tarayici kalmasin
    await Promise.race([browser.close().catch(() => {}), new Promise(r => setTimeout(r, 1500))]);
    const pid = browser.process() && browser.process().pid;
    if (pid && process.platform === "win32") try { require("child_process").execFileSync("taskkill", ["/PID", String(pid), "/T", "/F"], { stdio: "ignore" }); } catch (e) { /* zaten kapanmis */ }
  }
})().then(() => process.exit(0), e => { console.error(e); process.exit(1); });
