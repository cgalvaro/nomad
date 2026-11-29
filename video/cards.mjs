import { chromium } from 'playwright';
import { rename, readdir, writeFile } from 'node:fs/promises';

const LOGO = `<svg width="120" height="120" viewBox="0 0 100 100" fill="none"><defs><linearGradient id="g" x1="0" y1="0" x2="100" y2="100" gradientUnits="userSpaceOnUse"><stop stop-color="#2330E8"/><stop offset="1" stop-color="#6A5CFF"/></linearGradient></defs><rect width="100" height="100" rx="28" fill="url(#g)"/><path d="M31 74V47a19 19 0 0 1 38 0v9" stroke="#fff" stroke-width="12" stroke-linecap="round" fill="none"/><circle cx="69" cy="74.5" r="7.4" fill="#3DD68C"/></svg>`;
const page = (lines, extra) => `<!doctype html><meta charset=utf-8><link href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@600;700&display=swap" rel=stylesheet>
<style>html,body{margin:0;height:100%;overflow:hidden}body{background:linear-gradient(180deg,#0f1250 0%,#2a2a9a 45%,#6a5cff 80%,#e58fb0 120%);font-family:'Inter Tight',system-ui,sans-serif;color:#fff;display:flex;flex-direction:column;justify-content:center;padding:0 140px;position:relative}
.glow{position:absolute;left:50%;bottom:-420px;width:1500px;height:900px;margin-left:-750px;background:radial-gradient(closest-side,rgba(255,170,120,.55),transparent);animation:rise 4.5s ease-out both}
.brand{display:flex;align-items:center;gap:22px;margin-bottom:56px;animation:in .9s .1s cubic-bezier(.2,.8,.2,1) both;position:relative}.brand b{font-size:84px;letter-spacing:-.045em;text-transform:lowercase}
h1{font-size:132px;line-height:1.02;letter-spacing:-.035em;margin:0;font-weight:700;position:relative}h1 span{display:inline-block}
.url{margin-top:44px;font-size:48px;font-weight:600;color:#cfd2ff;position:relative;animation:in .9s 1.4s cubic-bezier(.2,.8,.2,1) both}
@keyframes in{from{opacity:0;transform:translateY(40px)}to{opacity:1;transform:none}}@keyframes rise{from{transform:translateY(300px);opacity:0}to{transform:none;opacity:1}}</style>
<div class=glow></div><div class=brand>${LOGO}<b>nomad</b></div><h1>${lines.map((l, i) => '<div>' + l.split(' ').map((w, j) => `<span style="animation:in .9s ${(0.5 + i * 0.35 + j * 0.08).toFixed(2)}s cubic-bezier(.2,.8,.2,1) both">${w}&nbsp;</span>`).join('') + '</div>').join('')}</h1>${extra}`;

const cards = {
  open: page(['Moving abroad', 'shouldn’t be', 'this painful.'], ''),
  close: page(['Take a seat.', 'We handle the rest.'], '<div class=url>glendambo25.github.io/proyecto</div>'),
};
const b = await chromium.launch();
for (const [name, html] of Object.entries(cards)) {
  await writeFile(`cards/${name}.html`, html);
  const ctx = await b.newContext({ viewport: { width: 1920, height: 1080 }, recordVideo: { dir: 'out/tmp/rec-card-' + name, size: { width: 1920, height: 1080 } } });
  const p = await ctx.newPage(); await p.goto('file:///' + process.cwd().replace(/\\/g, '/') + `/cards/${name}.html`);
  await p.waitForTimeout(name === 'open' ? 4600 : 4800); await ctx.close();
  const d = 'out/tmp/rec-card-' + name; const f = (await readdir(d)).find((x) => x.endsWith('.webm'));
  await rename(`${d}/${f}`, `out/tmp/card-${name}.webm`);
}
await b.close();
