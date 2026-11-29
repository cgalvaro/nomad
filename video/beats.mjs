// Kinetic-typography cards: opening, between-scene beats, closing. Recorded with Playwright from cards/*.html.
import { chromium } from 'playwright';
import { rename, readdir, writeFile, mkdir, rm } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { clips, beatText } from './timeline.mjs';

const LOGO = (s = 110) => `<svg width="${s}" height="${s}" viewBox="0 0 100 100" fill="none"><defs><linearGradient id="g" x1="0" y1="0" x2="100" y2="100" gradientUnits="userSpaceOnUse"><stop stop-color="#2330E8"/><stop offset="1" stop-color="#6A5CFF"/></linearGradient></defs><rect width="100" height="100" rx="28" fill="url(#g)"/><path d="M31 74V47a19 19 0 0 1 38 0v9" stroke="#fff" stroke-width="12" stroke-linecap="round" fill="none"/><circle cx="69" cy="74.5" r="7.4" fill="#3DD68C"/></svg>`;
const E = 'cubic-bezier(.2,.9,.25,1)';
const head = (bg) => `<!doctype html><meta charset=utf-8><style>@font-face{font-family:"Inter Tight";font-weight:100 900;src:url(inter-tight.ttf) format("truetype")}</style>
<style>html,body{margin:0;height:100%;overflow:hidden}body{background:${bg};font-family:'Inter Tight',system-ui,sans-serif;color:#fff;position:relative}
.glow{position:absolute;left:50%;bottom:-520px;width:1800px;height:1000px;margin-left:-900px;background:radial-gradient(closest-side,rgba(255,150,120,.5),transparent)}
.stage{position:absolute;inset:0;display:flex;flex-direction:column;justify-content:center;padding:0 150px}
.w{display:inline-block;opacity:0;margin-right:.26em}
.go .w{animation:wi .75s var(--d) ${E} forwards,wo .28s var(--o) ease-in forwards}
@keyframes wi{from{opacity:0;transform:translateY(90px) scale(.86);filter:blur(16px)}to{opacity:1;transform:none;filter:blur(0)}}
@keyframes wo{to{opacity:0;transform:translateY(-40px) scale(1.04);filter:blur(10px)}}
.bar{position:absolute;left:150px;bottom:150px;width:0;height:10px;border-radius:5px;background:#3DD68C}
.go .bar{animation:bar .8s .5s ${E} forwards}@keyframes bar{to{width:220px}}
</style>`;
const BG = ['linear-gradient(160deg,#0f1250 0%,#2330E8 70%,#6A5CFF 120%)', 'linear-gradient(200deg,#13155E 0%,#4a3fd9 60%,#e58fb0 130%)', 'linear-gradient(150deg,#0b0d3d 0%,#2a2a9a 55%,#6A5CFF 115%)'];

function beatHtml(text, i, dur) {
  const words = text.split(' ');
  const spans = words.map((w, j) => `<span class=w style="--d:${(j * 0.09).toFixed(2)}s;--o:${(dur - 0.28).toFixed(2)}s">${w}</span>`).join('');
  return head(BG[i % 3]) + `<div class=glow></div><div class=stage><h1 style="font-size:${text.length > 22 ? 150 : 190}px;line-height:1.02;letter-spacing:-.04em;margin:0;font-weight:800;max-width:1650px">${spans}</h1></div><div class=bar></div>`;
}
function openHtml(dur) {
  const pills = [['Visa', 130, 90, -6, 120], ['TIE', 820, 210, 5, 150], ['Padrón', 1180, 520, -4, 140], ['Bank', 330, 640, 4, 130], ['Insurance', 760, 780, -3, 120]];
  const p = pills.map(([t, x, y, r, s], i) => `<div class=pill style="left:${x}px;top:${y}px;font-size:${s}px;--r:${r}deg;--d:${(0.1 + i * 0.22).toFixed(2)}s">${t}</div>`).join('');
  return head(BG[0]) + `<style>.pill{position:absolute;background:#fff;color:#13155E;font-weight:800;letter-spacing:-.03em;padding:.1em .45em;border-radius:.4em;opacity:0;box-shadow:0 20px 50px rgba(0,0,0,.35)}
.go .pill{animation:pin .35s var(--d) cubic-bezier(.2,1.6,.4,1) forwards,pout .3s 1.15s ease-in forwards}@keyframes pin{from{opacity:0;transform:scale(.4) rotate(0)}to{opacity:1;transform:scale(1) rotate(var(--r))}}@keyframes pout{to{opacity:0;transform:scale(1.25) rotate(var(--r));filter:blur(14px)}}
.tag{position:absolute;opacity:0}.go .tag{animation:wi .8s 1.45s ${E} forwards}.brand{display:flex;align-items:center;gap:22px;margin-bottom:44px}.brand b{font-size:84px;letter-spacing:-.045em}</style>
<div class=glow></div>${p}<div class=stage><div class="tag"><div class=brand>${LOGO()}<b>nomad</b></div><h1 style="font-size:150px;line-height:1.03;letter-spacing:-.04em;margin:0;font-weight:800">Moving abroad<br>shouldn’t be<br>this painful.</h1></div></div>`;
}
function closeHtml(dur) {
  return head(BG[1]) + `<style>.in{opacity:0}.go .in{animation:wi .9s var(--d) ${E} forwards}.brand{display:flex;align-items:center;gap:26px;margin-bottom:60px}.brand b{font-size:110px;letter-spacing:-.045em}</style>
<div class=glow style="animation:none"></div><div class=stage><div class="brand in" style="--d:.1s">${LOGO(150)}<b>nomad</b></div>
<h1 style="font-size:150px;line-height:1.03;letter-spacing:-.04em;margin:0;font-weight:800"><span class="in" style="display:block;--d:.5s">Take a seat.</span><span class="in" style="display:block;--d:.7s">We handle the rest.</span></h1></div>`;
}

import { existsSync } from 'node:fs';
await mkdir('cards', { recursive: true });
if (!existsSync('cards/inter-tight.ttf')) { // cache the font locally so cards never wait on the network
  const css = await (await fetch('https://fonts.googleapis.com/css2?family=Inter+Tight:wght@800&display=swap', { headers: { 'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/120 Safari/537.36' } })).text();
  const url = css.match(/url\((https[^)]+)\)/)[1]; await writeFile('cards/inter-tight.ttf', Buffer.from(await (await fetch(url)).arrayBuffer()));
}
const b = await chromium.launch();
await mkdir('cards', { recursive: true });
let i = 0;
for (const [id, kind, dur] of clips) {
  if (kind === 'scene') continue; i++;
  const html = id === 'open' ? openHtml(dur) : id === 'close' ? closeHtml(dur) : beatHtml(beatText[id], i, dur);
  await writeFile(`cards/${id}.html`, html);
  const dir = 'out/tmp/rec-card-' + id; await rm(dir, { recursive: true, force: true });
  const ctx = await b.newContext({ viewport: { width: 1920, height: 1080 }, recordVideo: { dir, size: { width: 1920, height: 1080 } } });
  const t0 = Date.now(); const p = await ctx.newPage();
  await p.goto(pathToFileURL(process.cwd() + '/cards/' + id + '.html').href);
  await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(150);
  const start = (Date.now() - t0) / 1000; await p.evaluate(() => document.body.classList.add('go'));
  await p.waitForTimeout((dur + 0.4) * 1000); await ctx.close();
  const f = (await readdir(dir)).find((x) => x.endsWith('.webm'));
  await rename(`${dir}/${f}`, `out/tmp/card-${id}.webm`); await writeFile(`out/tmp/card-${id}.json`, JSON.stringify({ t0: start }));
}
await b.close();
