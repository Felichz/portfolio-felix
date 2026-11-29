/**
 * Link-preview images (1200x630 PNG): the home page's Intro for public/og.png, captured from the built
 * site (dist/), and a card per case study for public/og/<id>.png: the product's name and line beside its
 * main screenshot (the dark edition, as the light site shows it).
 *
 *   npm run build && node scripts/og/og.mjs
 *   node scripts/og/og.mjs --products <dir>   the same cards for each product's own site, as <dir>/<id>.png
 */
import { createServer } from 'node:http';
import { existsSync, mkdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, extname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import puppeteer from 'puppeteer-core';
import { chromePath } from '../perf/chrome.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '../..');
const dist = join(root, 'dist');
if (!existsSync(join(dist, 'index.html'))) throw new Error('dist/ not found: run `npm run build` first.');
const out = join(root, 'public');
mkdirSync(join(out, 'og'), { recursive: true });

const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.avif': 'image/avif', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.mp4': 'video/mp4', '.wasm': 'application/wasm' };
const server = createServer((req, res) => {
  let file = join(dist, decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html');
  if (!file.startsWith(dist) || !existsSync(file)) return res.writeHead(404).end();
  res.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream' }).end(readFileSync(file));
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const origin = `http://127.0.0.1:${server.address().port}`;

// Kept in step with src/data/projects.ts: name, short line, light accent, main shot.
const CARDS = [
  ['katarch', 'KatArch', 'An architecture course, narrated over animated diagrams', '#C2410C', 'katarch-main'],
  ['knowgraph', 'KnowGraph', 'Interview prep as a map of 142 concepts', '#12161D', 'knowgraph-main'],
  ['playsync', 'PlaySync', 'Synced YouTube watch parties, no accounts', '#C2562A', 'playsync-main'],
  ['lifeui', 'LifeUI', 'A personal assistant and coach, on your machine', '#5854D6', 'lifeui-main'],
  ['bondiuy', 'BondiUY', 'Bus trips across Montevideo, step by step', '#C7361F', 'bondiuy-main', true],
  ['lolimpact', 'LoLImpact', 'League win probability, minute by minute', '#C81E1E', 'lol-main'],
  ['portfolio', 'This portfolio', 'A portfolio that runs its products live', '#0D7A5F', 'portfolio-main'],
];
const file = (p) => pathToFileURL(join(root, p)).href;
const font = `@font-face{font-family:Archivo;src:url('${file('node_modules/@fontsource-variable/archivo/files/archivo-latin-wght-normal.woff2')}') format('woff2');font-weight:100 900}`;
const products = process.argv[2] === '--products' ? resolve(process.argv[3] ?? 'og-products') : null;
const LIVE = { katarch: 'katarch.medanolabs.com', knowgraph: 'knowgraph.medanolabs.com', playsync: 'playsync.medanolabs.com', lifeui: 'lifeui.medanolabs.com', bondiuy: 'bondiuy.medanolabs.com', lolimpact: 'lolimpact.medanolabs.com', portfolio: 'felix.medanolabs.com' };
const card = ([id, name, short, accent, shot, phone]) => `<!doctype html><meta charset="utf-8"><style>${font}
*{margin:0;box-sizing:border-box}
body{width:1200px;height:630px;overflow:hidden;position:relative;background:#f2f1ed;font-family:Archivo,sans-serif;color:#141413;
  background-image:radial-gradient(600px 420px at 0 0, ${accent}22, transparent 70%), radial-gradient(#00000014 1px, transparent 1px);background-size:auto,22px 22px}
.text{position:absolute;left:72px;top:0;bottom:0;width:${phone ? 560 : 470}px;display:flex;flex-direction:column;justify-content:center;gap:22px}
.kick{font-size:17px;font-weight:600;letter-spacing:.08em;text-transform:uppercase;color:#6b6a66}
h1{font-size:${name.length > 10 ? 70 : 92}px;font-weight:800;letter-spacing:-.025em;line-height:.95}
p{font-size:29px;line-height:1.3;color:#3c3b38}
.url{font-size:19px;font-weight:600;color:${accent};margin-top:10px}
.win{position:absolute;left:600px;top:96px;width:760px;border-radius:14px;overflow:hidden;background:#1b1b1d;box-shadow:0 30px 80px #0000003a,0 0 0 1px #00000022}
.bar{height:34px;display:flex;gap:8px;align-items:center;padding-left:16px}.bar i{width:11px;height:11px;border-radius:50%;background:#4a4a4e}
.win img{display:block;width:100%}
.phone{position:absolute;left:760px;top:56px;width:300px;border-radius:44px;padding:10px;background:#141414;box-shadow:0 30px 80px #0000003a}
.phone img{display:block;width:100%;border-radius:34px}
</style><div class="text"><div class="kick">${products ? 'By Felix Andersson' : 'Felix Andersson · Case study'}</div><h1>${name}</h1><p>${short}</p><div class="url">${products ? LIVE[id] : `felix.medanolabs.com/work/${id}`}</div></div>
${phone ? `<div class="phone"><img src="${file(`src/assets/shots/${shot}-dark.webp`)}"></div>` : `<div class="win"><div class="bar"><i></i><i></i><i></i></div><img src="${file(`src/assets/shots/${shot}-dark.webp`)}"></div>`}`;

const browser = await puppeteer.launch({ executablePath: chromePath(), headless: true, args: ['--window-position=-2400,0', '--hide-scrollbars'] });
try {
  const page = await browser.newPage();
  await page.emulateMediaFeatures([{ name: 'prefers-color-scheme', value: 'light' }]);
  await page.evaluateOnNewDocument(() => { try { localStorage.setItem('fa-theme', 'light'); } catch {} });
  await page.setViewport({ width: 1200, height: 630, deviceScaleFactor: 1 });
  if (products) mkdirSync(products, { recursive: true });
  else {
    await page.goto(origin + '/', { waitUntil: 'networkidle0' });
    await new Promise((r) => setTimeout(r, 2500));
    await page.screenshot({ path: join(out, 'og.png'), type: 'png' });
    console.log('wrote og.png');
  }
  const tmp = join(root, 'node_modules', '.og-card.html');
  for (const c of CARDS) {
    writeFileSync(tmp, card(c));
    await page.goto(file('node_modules/.og-card.html'), { waitUntil: 'networkidle0' });
    await page.evaluate(() => document.fonts.ready);
    const dest = products ? join(products, `${c[0]}.png`) : join(out, 'og', `${c[0]}.png`);
    await page.screenshot({ path: dest, type: 'png' });
    console.log('wrote', dest);
  }
  rmSync(tmp);
} finally {
  await browser.close();
  server.close();
}
