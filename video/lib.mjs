import { spawn } from 'node:child_process';
export const B = 'http://localhost:4100/proyecto';
export const PACE = +(process.env.PACE ?? 0.7);
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms * PACE));

export async function startServer() {
  try { if ((await fetch(B + '/')).ok) return { kill() {} }; } catch {}
  const p = spawn(process.execPath, ['../scripts/serve-pages.mjs'], { stdio: 'ignore' });
  for (let i = 0; i < 40; i++) { try { if ((await fetch(B + '/')).ok) return p; } catch {} await sleep(250); }
  throw new Error('server not up');
}

export const overlay = `(() => {
  if (window.__nomadOverlay) return; window.__nomadOverlay = true;
  const css = document.createElement('style');
  css.textContent = \`
  #__cur{position:fixed;left:0;top:0;z-index:2147483647;pointer-events:none;width:30px;height:30px;filter:drop-shadow(0 2px 3px rgba(0,0,0,.35))}
  .__rip{position:fixed;z-index:2147483646;pointer-events:none;width:14px;height:14px;margin:-7px 0 0 -7px;border-radius:50%;background:rgba(106,92,255,.35);border:2px solid rgba(106,92,255,.8);animation:__rip .6s ease-out forwards}
  @keyframes __rip{to{transform:scale(4.2);opacity:0}}
  #__scrim{position:fixed;left:0;right:0;bottom:0;height:300px;z-index:2147483640;pointer-events:none;background:linear-gradient(to top,rgba(10,12,50,.8),rgba(10,12,50,.4) 55%,transparent);opacity:0;transition:opacity .5s}
  #__cap{position:fixed;left:72px;bottom:64px;max-width:1400px;z-index:2147483641;pointer-events:none;font:700 64px/1.08 'Inter Tight','Inter',system-ui,sans-serif;letter-spacing:-.025em;color:#fff;text-shadow:0 2px 18px rgba(0,0,0,.35);opacity:0;transform:translateY(24px);transition:opacity .5s ease,transform .6s cubic-bezier(.2,.8,.2,1)}
  #__cap.on{opacity:1;transform:none} #__scrim.on{opacity:1}\`;
  const cur = document.createElement('div'); cur.id='__cur';
  cur.innerHTML='<svg width="30" height="30" viewBox="0 0 24 24"><path d="M5 2.5v17l4.6-4.1 3 6.6 2.6-1.2-3-6.5h6.3z" fill="#111" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/></svg>';
  const scrim=document.createElement('div');scrim.id='__scrim';
  const cap=document.createElement('div');cap.id='__cap';
  const pos=(x,y)=>{cur.style.transform='translate('+(x-5)+'px,'+(y-2)+'px)';try{sessionStorage.setItem('__m',JSON.stringify({x,y}))}catch{}};
  const mount=()=>{document.head.appendChild(css);document.body.append(scrim,cap,cur);
    let s=null;try{s=JSON.parse(sessionStorage.getItem('__m'))}catch{}
    if(s)pos(s.x,s.y); else pos(-60,-60);
    let c=null;try{c=sessionStorage.getItem('__c')}catch{} if(c)window.__caption(c,true);};
  addEventListener('mousemove',e=>pos(e.clientX,e.clientY),true);
  addEventListener('mousedown',e=>{if(!document.body)return;const r=document.createElement('div');r.className='__rip';r.style.left=e.clientX+'px';r.style.top=e.clientY+'px';document.body.append(r);setTimeout(()=>r.remove(),700)},true);
  let t;window.__caption=(text,instant)=>{try{sessionStorage.setItem('__c',text||'')}catch{}
    clearTimeout(t);const off=()=>{cap.classList.remove('on');scrim.classList.remove('on')};
    const on=()=>{cap.textContent=text;cap.classList.add('on');scrim.classList.add('on')};
    if(!text){off();return}
    if(cap.classList.contains('on')&&!instant&&cap.textContent!==text){off();t=setTimeout(on,420)}else on();};
  if(document.body)mount();else addEventListener('DOMContentLoaded',mount);
})();`;

export async function setup(browser, { storageState, record, name } = {}) {
  const ctx = await browser.newContext({
    viewport: { width: 1920, height: 1080 }, reducedMotion: 'no-preference', storageState,
    ...(record ? { recordVideo: { dir: 'out/tmp/rec-' + name, size: { width: 1920, height: 1080 } } } : {}),
  });
  await ctx.addInitScript(overlay);
  const page = await ctx.newPage(); page.setDefaultTimeout(6000);
  let mx = 960, my = 540;
  page.__pos = () => [mx, my];
  const orig = page.mouse.move.bind(page.mouse);
  page.mouse.move = async (x, y, o) => { mx = x; my = y; return orig(x, y, o); };
  return { ctx, page };
}

export const caption = (page, t) => page.evaluate((t) => window.__caption && window.__caption(t), t).catch(() => {});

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
