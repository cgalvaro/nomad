import { spawn, spawnSync } from 'node:child_process';
import { writeFile, mkdir, rm } from 'node:fs/promises';
import ffmpegPath from 'ffmpeg-static';
export const B = process.env.BASE ?? 'http://localhost:3107'; // npm run dev (main); static export: http://localhost:4100/proyecto
export const PACE = +(process.env.PACE ?? 1);
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms * PACE));

export async function startServer() {
  try { if ((await fetch(B + '/')).ok) return { kill() {} }; } catch {}
  if (!B.includes('4100')) throw new Error('start the app first: npm run dev -- -p 3107');
  const p = spawn(process.execPath, ['../scripts/serve-pages.mjs'], { stdio: 'ignore' });
  for (let i = 0; i < 40; i++) { try { if ((await fetch(B + '/')).ok) return p; } catch {} await sleep(250); }
  throw new Error('server not up');
}

export const overlay = `(() => {
  if (window.__nomadOverlay) return; window.__nomadOverlay = true;
  const css = document.createElement('style');
  css.textContent = \`
  #__cur{position:fixed;left:0;top:0;z-index:2147483647;pointer-events:none;width:26px;height:26px;filter:drop-shadow(0 2px 3px rgba(0,0,0,.35))}
  .__rip{position:fixed;z-index:2147483646;pointer-events:none;width:12px;height:12px;margin:-6px 0 0 -6px;border-radius:50%;background:rgba(106,92,255,.35);border:2px solid rgba(106,92,255,.85);animation:__rip .6s ease-out forwards}
  @keyframes __rip{to{transform:scale(4.2);opacity:0}}
  .__co{position:fixed;z-index:2147483645;pointer-events:none;display:flex;align-items:center;gap:8px;white-space:nowrap;padding:9px 18px 9px 14px;border-radius:999px;background:linear-gradient(135deg,#2330E8,#6A5CFF);color:#fff;font:700 19px/1 var(--font-inter-tight),'Inter Tight','Inter',system-ui,sans-serif;letter-spacing:-.01em;box-shadow:0 10px 28px rgba(35,48,232,.45);opacity:0;transform:scale(.7);transition:opacity .3s,transform .45s cubic-bezier(.2,1.3,.4,1)}
  .__co.on{opacity:1;transform:scale(1)} .__co b{width:9px;height:9px;border-radius:50%;background:#3DD68C;box-shadow:0 0 0 4px rgba(61,214,140,.3)}
  .__co i{position:absolute;width:12px;height:12px;background:#4a45f0;transform:rotate(45deg)}
  .__co.right i{left:-5px;top:50%;margin-top:-6px}.__co.left i{right:-5px;top:50%;margin-top:-6px}.__co.bottom i{top:-5px;left:50%;margin-left:-6px}.__co.top i{bottom:-5px;left:50%;margin-left:-6px}\`;
  const cur = document.createElement('div'); cur.id='__cur';
  cur.innerHTML='<svg width="26" height="26" viewBox="0 0 24 24"><path d="M5 2.5v17l4.6-4.1 3 6.6 2.6-1.2-3-6.5h6.3z" fill="#111" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/></svg>';
  const pos=(x,y)=>{cur.style.transform='translate('+(x-5)+'px,'+(y-2)+'px)';try{sessionStorage.setItem('__m',JSON.stringify({x,y}))}catch{}};
  const mount=()=>{document.head.appendChild(css);document.body.append(cur);
    let s=null;try{s=JSON.parse(sessionStorage.getItem('__m'))}catch{}
    if(s)pos(s.x,s.y); else pos(-60,-60);};
  addEventListener('mousemove',e=>pos(e.clientX,e.clientY),true);
  addEventListener('mousedown',e=>{if(!document.body)return;const r=document.createElement('div');r.className='__rip';r.style.left=e.clientX+'px';r.style.top=e.clientY+'px';document.body.append(r);setTimeout(()=>r.remove(),700)},true);
  window.__callout=(id,text,x,y,dir,bd)=>{bd=bd||{x0:0,x1:innerWidth,y0:0,y1:innerHeight};const el=document.createElement('div');el.className='__co '+dir;el.id=id;el.innerHTML='<i></i><b></b><span></span>';el.lastChild.textContent=text;document.body.append(el);
    const r={width:el.offsetWidth,height:el.offsetHeight};let L=x-r.width/2,T=y-r.height/2;
    if(dir==='right')L=x+18;if(dir==='left')L=x-18-r.width;if(dir==='bottom')T=y+18;if(dir==='top')T=y-18-r.height;
    L=Math.max(bd.x0+14,Math.min(bd.x1-r.width-14,L));T=Math.max(bd.y0+14,Math.min(bd.y1-r.height-14,T));
    el.style.left=L+'px';el.style.top=T+'px';requestAnimationFrame(()=>requestAnimationFrame(()=>el.classList.add('on')));};
  window.__clearCallouts=()=>document.querySelectorAll('.__co').forEach(e=>{e.classList.remove('on');setTimeout(()=>e.remove(),400)});
  window.__uncallout=(id)=>{const el=document.getElementById(id);if(!el)return;el.classList.remove('on');setTimeout(()=>el.remove(),500)};
  if(document.body)mount();else addEventListener('DOMContentLoaded',mount);
})();`;

export async function setup(browser, { storageState, record, name } = {}) {
  const ctx = await browser.newContext({
    viewport: { width: 1280, height: 720 }, deviceScaleFactor: 2, reducedMotion: 'no-preference', storageState,
    ...(record ? { recordVideo: { dir: 'out/tmp/rec-' + name, size: { width: 2560, height: 1440 } } } : {}),
  });
  await ctx.addInitScript(overlay);
  const page = await ctx.newPage(); page.setDefaultTimeout(6000);
  let mx = 640, my = 360; page.__t0 = Date.now(); page.__cams = [{ t: 0, cx: 640, cy: 360, z: 1 }];
  page.__pos = () => [mx, my];
  const orig = page.mouse.move.bind(page.mouse);
  page.mouse.move = async (x, y, o) => { mx = x; my = y; return orig(x, y, o); };
  return { ctx, page };
}

export const now = (page) => (Date.now() - page.__t0) / 1000;
export const mark = (page) => { page.__mark = now(page); };
/** Camera keyframe: ease to centre of target (Locator or {cx,cy}) at zoom z. Rendered later by ffmpeg zoompan. */
export async function cam(page, target, z = 1.5, dur = 1.0) {
  let cx = 640, cy = 360;
  if (z !== 1 && target) { if (target.boundingBox) { const b = await target.first().boundingBox({ timeout: 2500 }).catch(() => null); if (!b) return; cx = b.x + b.width / 2; cy = b.y + b.height / 2; } else { cx = target.cx; cy = target.cy; } }
  const w = 1280 / z, h = 720 / z; cx = Math.min(Math.max(cx, w / 2), 1280 - w / 2); cy = Math.min(Math.max(cy, h / 2), 720 - h / 2);
  const last = page.__cams.at(-1); const t = Math.max(now(page), last.t);
  page.__cams.push({ t, cx: last.cx, cy: last.cy, z: last.z }, { t: t + dur, cx, cy, z });
}
let coN = 0;
/** Pill callout next to an element. dir = side of the element the pill sits on. Auto-hides after hold seconds. */
export async function callout(page, loc, text, dir = 'right', hold = 2.2, at = 0.5) {
  const b = loc.boundingBox ? await loc.first().boundingBox({ timeout: 2500 }).catch(() => null) : loc; if (!b) return;
  const x = dir === 'right' ? b.x + b.width : dir === 'left' ? b.x : b.x + b.width * at;
  const y = dir === 'bottom' ? b.y + b.height : dir === 'top' ? b.y : b.y + b.height / 2;
  const id = '__co' + (coN++);
  (async () => { // non-blocking: wait for the camera to land, then show the pill
    const lc = page.__cams.at(-1); const wait = lc.t - now(page); if (wait > 0) await new Promise((r) => setTimeout(r, wait * 1000 + 80));
    const c = page.__cams.at(-1), w = 1280 / c.z, h = 720 / c.z, bd = { x0: c.cx - w / 2, x1: c.cx + w / 2, y0: c.cy - h / 2, y1: c.cy + h / 2 };
    await page.evaluate(([id, text, x, y, dir, bd]) => window.__callout(id, text, x, y, dir, bd), [id, text, x, y, dir, bd]).catch(() => {});
    setTimeout(() => page.evaluate((id) => window.__uncallout(id), id).catch(() => {}), hold * 1000);
  })();
}
export async function scrollTo(page, loc, block = 'center') { await page.evaluate(() => window.__clearCallouts && window.__clearCallouts()); await loc.first().evaluate((e, b) => e.scrollIntoView({ block: b, behavior: 'smooth' }), block); await sleep(900); }

export async function glide(page, x, y, ms = 650) {
  const [sx, sy] = page.__pos(); const n = Math.max(8, Math.round(ms / 16));
  for (let i = 1; i <= n; i++) {
    const t = i / n, e = t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
    await page.mouse.move(sx + (x - sx) * e, sy + (y - sy) * e); await sleep(ms / n);
  }
}
export async function pointer(page, loc, ms = 650) {
  loc = loc.first(); await loc.scrollIntoViewIfNeeded(); await sleep(150);
  const b = await loc.boundingBox(); if (!b) throw new Error('no box');
  await glide(page, b.x + b.width / 2 + (Math.random() * 8 - 4), b.y + b.height / 2, ms); return b;
}
export async function click(page, loc, ms = 650) { await pointer(page, loc, ms); await sleep(120); await page.mouse.down(); await sleep(60); await page.mouse.up(); await sleep(250); }
export async function type(page, loc, text, delay = 55) { await click(page, loc, 500); await loc.first().pressSequentially(text, { delay: delay * PACE }); }

export async function login(browser, space, email = 'demo@nomad.es') {
  const { ctx, page } = await setup(browser);
  await page.goto(B + '/signin/'); await sleep(800);
  if (space) await page.evaluate((s) => [...document.querySelectorAll('button')].find((b) => b.textContent.trim() === s).click(), space);
  await page.fill('input[type=email]', email); await page.fill('input[type=password]', 'nomad1234');
  await page.keyboard.press('Enter'); await page.waitForURL((u) => !u.pathname.includes('signin'), { timeout: 10000 });
  await sleep(800); const st = await ctx.storageState({ indexedDB: true }); await ctx.close(); return st;
}

/** Screen recording through CDP screencast so frames are captured at device-pixel resolution (2560x1440 for a 1280x720 viewport). */
export async function startRec(page, name) {
  const dir = `out/tmp/fr-${name}`; await rm(dir, { recursive: true, force: true }); await mkdir(dir, { recursive: true });
  const cdp = await page.context().newCDPSession(page); const ts = [], writes = [];
  cdp.on('Page.screencastFrame', ({ data, metadata, sessionId }) => {
    const i = ts.length; ts.push(metadata.timestamp);
    writes.push(writeFile(`${dir}/${String(i).padStart(6, '0')}.jpg`, Buffer.from(data, 'base64')));
    cdp.send('Page.screencastFrameAck', { sessionId }).catch(() => {});
  });
  await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 90, maxWidth: 2560, maxHeight: 1440, everyNthFrame: 1 });
  page.__rec = { cdp, ts, writes, dir };
}
/** Stops recording, encodes frames (with their real timestamps) to a 30 fps mp4 and returns the offset to add to page-clock times. */
export async function stopRec(page, name) {
  const r = page.__rec; const end = Date.now() / 1000;
  await r.cdp.send('Page.stopScreencast'); await sleep(50); await Promise.all(r.writes);
  const lines = r.ts.map((t, i) => `file '${String(i).padStart(6, '0')}.jpg'\nduration ${Math.max(0.001, ((r.ts[i + 1] ?? end) - t)).toFixed(4)}`);
  lines.push(`file '${String(r.ts.length - 1).padStart(6, '0')}.jpg'`);
  await writeFile(`${r.dir}/list.txt`, lines.join('\n'));
  const o = spawnSync(ffmpegPath, ['-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', `${r.dir}/list.txt`, '-vf', 'fps=30,format=yuv420p', '-c:v', 'libx264', '-crf', '13', '-preset', 'veryfast', `out/tmp/scene-${name}.mp4`], { encoding: 'utf8' });
  if (o.status) console.error(o.stderr);
  const shift = page.__t0 / 1000 - r.ts[0]; await rm(r.dir, { recursive: true, force: true }); return shift;
}
