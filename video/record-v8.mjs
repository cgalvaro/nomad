// v8: one short recording per feature, against the running app (npm run dev -- -p 3107, demo@nomad.es).
// Output per scene: out/tmp/scene-<id>.mp4 (2560x1440, 30 fps) + scene-<id>.json { t0, dur, cams }.
// SCENES=a,b node record-v8.mjs re-records only those.
import { chromium } from 'playwright';
import { writeFile, appendFile } from 'node:fs/promises';
import { B, sleep, startServer, setup, startRec, stopRec, glide, click, type, pointer, cam, mark, now, scrollTo } from './lib.mjs';

const only = process.env.SCENES?.split(',');
await startServer();
const browser = await chromium.launch();

async function signIn(space = 'traveller', storageState) {
  const { ctx, page } = await setup(browser, { storageState });
  await page.goto(`${B}/signin?space=${space}`); await page.waitForSelector('input[type=email]', { timeout: 60000 }); await sleep(400);
  await page.fill('input[type=email]', 'demo@nomad.es'); await page.fill('input[type=password]', 'nomad1234');
  await page.keyboard.press('Enter'); await page.waitForURL((u) => !u.pathname.includes('signin'), { timeout: 60000 }); await sleep(1200);
  const st = await ctx.storageState({ indexedDB: true }); await ctx.close(); return st;
}
async function scene(name, storageState, fn) {
  if (only && !only.includes(name)) return null;
  console.log('scene', name);
  const { ctx, page } = await setup(browser, { storageState });
  // warm the route first (dev server compiles on first hit), off camera
  await startRec(page, name);
  let out;
  try { out = await fn(page, ctx); } catch (e) { console.error(name, 'FAILED', e.message.split('\n')[0]); await page.screenshot({ path: `out/tmp/fail-${name}.png` }); }
  const elapsed = now(page); await sleep(300);
  const shift = await stopRec(page, name); await ctx.close();
  const m = page.__mark ?? 0.5;
  await writeFile(`out/tmp/scene-${name}.json`, JSON.stringify({ t0: m + shift, dur: elapsed - m, cams: page.__cams.map((c) => ({ ...c, t: c.t + shift })) }));
  console.log(' ', name, 'usable', (elapsed - m).toFixed(1));
  return out;
}
const tryDo = async (label, f) => { try { await f(); } catch (e) { console.error('  step failed:', label, e.message.split('\n')[0]); } };
const text = (page, t, o) => page.getByText(t, o).first();
const go = async (page, path, wait = 900) => { await page.goto(B + path, { timeout: 90000 }); await sleep(wait); };

// warm every route once so first paint during recording is instant
{
  const st = await signIn();
  const { ctx, page } = await setup(browser, { storageState: st });
  for (const p of ['/home', '/profile', '/tasks', '/tasks/tie', '/autopilot/tie', '/chat/assistant', '/documents', '/deadlines', '/city', '/mentors', '/plans', '/office', '/employer', '/expert', '/mentor/earnings']) await page.goto(B + p, { timeout: 120000 }).catch(() => {});
  await ctx.close();
}
const vst = await signIn('traveller');

// Valentina on First Class (Autopilot + expert)
async function seedPlan(state, plan) {
  const { ctx, page } = await setup(browser, { storageState: state });
  await go(page, '/home', 1200);
  await page.evaluate((plan) => { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); try { const o = JSON.parse(localStorage.getItem(k)); if (o && typeof o === 'object' && 'plan' in o && 'docs' in o) { o.plan = plan; o.planPayer = 'self'; localStorage.setItem(k, JSON.stringify(o)); } } catch {} } }, plan);
  await page.reload(); await sleep(1000);
  const st = await ctx.storageState({ indexedDB: true }); await ctx.close(); return st;
}
const fst = await seedPlan(vst, 'first-class');

// images for uploads (the app's check wants >= 25 KB for photos)
async function img(path, html, w, h) {
  const { ctx, page } = await setup(browser); await page.setViewportSize({ width: w, height: h });
  await page.setContent(`<body style="margin:0;width:${w}px;height:${h}px">${html}</body>`);
  await page.screenshot({ path, type: 'jpeg' }); await ctx.close(); await appendFile(path, Buffer.alloc(40000));
}
await img('out/tmp/photo.jpg', `<div style="width:413px;height:531px;background:#dfe7f5;display:grid;place-items:center"><div style="width:230px;height:300px;border-radius:50% 50% 40% 40%;background:linear-gradient(#5b3a29,#c68a62 40%)"></div></div>`, 413, 531);
await img('out/tmp/enrolment-letter.jpg', `<div style="width:620px;height:860px;background:#fff;font:16px Georgia;padding:60px;box-sizing:border-box;color:#223"><div style="font:bold 22px Arial;color:#2330E8">Admission letter</div><div style="margin-top:30px;line-height:2">${'<div style="height:10px;background:#e4e7f0;margin:14px 0;width:' + [90, 80, 95, 60, 85, 70, 92, 50].join('%"></div><div style="height:10px;background:#e4e7f0;margin:14px 0;width:') + '%"></div>'}</div></div>`, 620, 860);

// ---- pass: her move pass on the profile (holographic sheen follows the pointer)
await scene('pass', fst, async (page) => {
  await go(page, '/profile'); mark(page);
  const pass = text(page, 'Nomad move pass');
  await cam(page, pass, 1.6, 0.01);
  const b = await pass.boundingBox();
  await page.mouse.move(b.x + 40, b.y + 60); await sleep(200);
  await glide(page, b.x + 200, b.y + 150, 900); await glide(page, b.x + 120, b.y + 90, 900); await sleep(600);
});

// ---- plan: route, then the TIE step with official source and date
await scene('plan', fst, async (page) => {
  await go(page, '/tasks'); mark(page);
  await cam(page, { cx: 560, cy: 300 }, 1.25, 0.01);
  await sleep(800); await page.mouse.wheel(0, 220); await sleep(2600);
  await go(page, '/tasks/tie', 600);
  const dl = text(page, 'Within one month');
  await cam(page, dl, 1.6, 0.01); await sleep(1600);
  const src = text(page, 'Official source');
  await scrollTo(page, src); await cam(page, src, 1.6, 0.8); await sleep(1800);
});

// ---- auto: Autopilot prepares the TIE file
const afterA = await scene('auto', fst, async (page, ctx) => {
  await go(page, '/autopilot/tie'); mark(page);
  await cam(page, { cx: 640, cy: 300 }, 1.2, 0.01);
  await tryDo('start', async () => { const b = page.getByRole('button', { name: /Let Nomad handle it|Start the 14-day trial/ }).first(); await click(page, b, 600); await sleep(300); });
  await sleep(1800);
  const name = page.locator('main').getByText('Valentina Ríos').first();
  await tryDo('sheet', async () => { await scrollTo(page, name); await cam(page, name, 1.6, 0.6); await sleep(1600); });
  await tryDo('fields', async () => {
    await page.locator('input[type=date]').first().fill('1998-03-14');
    await page.locator('input[placeholder="City, Country"]').fill('Guadalajara, Mexico'); await page.locator('input[placeholder^="Street, number"]').fill('Calle Princesa 31, 3B, 28008'); await sleep(300);
  });
  await tryDo('photo', async () => {
    await page.evaluate(() => { let best, bl = 1e9; document.querySelectorAll('input[type=file]').forEach((i) => { let a = i.parentElement; while (a && !a.innerText.includes('Passport-size photo')) a = a.parentElement; if (a && a.innerText.length < bl) { bl = a.innerText.length; best = i; } }); best.setAttribute('data-photo', '1'); });
    const title = page.getByText('Passport-size photo').last();
    await scrollTo(page, title); await cam(page, title, 1.6, 0.5); await sleep(300);
    await page.locator('input[data-photo]').setInputFiles('out/tmp/photo.jpg');
    await page.waitForFunction(() => /photo\.jpg[^]{0,60}Verified/.test(document.body.innerText), null, { timeout: 12000 }).catch(() => console.log('photo not verified'));
    await sleep(1600);
  });
  await tryDo('fee', async () => {
    const b = page.getByRole('button', { name: 'Pay with Nomad' }); await scrollTo(page, b); await cam(page, b, 1.6, 0.5);
    await sleep(500); await click(page, b, 450); await sleep(1500);
  });
  await tryDo('slot', async () => {
    const f = page.locator('button:has-text("Fri")').first(); await scrollTo(page, f); await cam(page, f, 1.5, 0.5);
    await click(page, f, 450); await click(page, page.locator('button:has-text(":")').first(), 400); await sleep(1500);
  });
  return await ctx.storageState({ indexedDB: true });
});

// (unrecorded) the expert approves her case: same change the expert console makes, applied to her saved state
async function expertReviews(state) {
  const { ctx, page } = await setup(browser, { storageState: state });
  await go(page, '/home', 1200);
  await page.evaluate(() => {
    const now = new Date().toISOString();
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i); let o; try { o = JSON.parse(localStorage.getItem(k)); } catch { continue; }
      if (o && typeof o === 'object' && o.runs && o.runs.tie) {
        const run = o.runs.tie; run.expert = { ...(run.expert || { name: 'Marta Iglesias', role: 'Gestora administrativa' }), decision: 'approved', decidedAt: now }; run.needsExpert = true; run.stage = 'ready_for_review';
        run.timeline = [...run.timeline, { ts: now, actor: 'expert', text: 'Checked and approved. Ready for your signature.' }];
        localStorage.setItem(k, JSON.stringify(o));
      }
    }
  });
  await page.reload(); await sleep(1000);
  const st = await ctx.storageState({ indexedDB: true }); await ctx.close(); return st;
}
const approved = afterA ? await expertReviews(afterA) : null;

// ---- sign: expert approved, she signs, submitted, resolved
await scene('sign', approved ?? fst, async (page) => {
  await go(page, '/autopilot/tie', 1000); mark(page);
  await page.evaluate(() => scrollTo(0, 0));
  const ok = text(page, /Checked by/);
  await cam(page, ok, 1.5, 0.01); await sleep(1500);
  const sig = page.getByPlaceholder('Valentina Ríos');
  await cam(page, sig, 1.7, 0.6); await type(page, sig, 'Valentina Ríos', 45); await sleep(200);
  await click(page, page.getByText(/Nomad submits this for you\. You can cancel/).last(), 500);
  await page.waitForFunction(() => [...document.querySelectorAll('button')].some((b) => /Approve and sign/.test(b.innerText) && !b.disabled), null, { timeout: 8000 }).catch(() => console.log('approve still disabled'));
  await sleep(300);
  await click(page, page.getByRole('button', { name: 'Approve and sign' }), 600);
  await sleep(900);
  await cam(page, text(page, 'Submitted.'), 1.5, 0.6); await sleep(1500);
  await page.keyboard.press('Shift+F'); await sleep(700); await page.keyboard.press('Shift+F'); await sleep(500);
  await cam(page, text(page, 'Resolved.'), 1.4, 0.6); await sleep(2200);
});

// ---- assist: assistant answers with its official source
await scene('assist', fst, async (page) => {
  await go(page, '/chat/assistant'); mark(page);
  await cam(page, { cx: 700, cy: 300 }, 1.3, 0.01);
  await click(page, text(page, 'How do I get my TIE?'), 600);
  await sleep(2600);
  const s = text(page, /last verified/);
  await scrollTo(page, s); await cam(page, s, 1.6, 0.7); await sleep(2000);
});

// ---- voice: the mic in the assistant (the voice itself needs a server key; the composition shows the waveform graphic)
await scene('voice', fst, async (page) => {
  await go(page, '/chat/assistant'); mark(page);
  const mic = page.getByRole('button', { name: 'Talk by voice' });
  await cam(page, mic, 2.2, 0.01); await sleep(400);
  await pointer(page, mic, 700); await sleep(300); await page.mouse.down(); await sleep(60); await page.mouse.up(); await sleep(1500);
});

// ---- wallet: upload, checked and verified
await scene('wallet', fst, async (page) => {
  await go(page, '/documents'); mark(page);
  await cam(page, { cx: 700, cy: 260 }, 1.2, 0.01); await sleep(900);
  await tryDo('upload', async () => {
    const zone = text(page, 'Drop a photo or PDF here');
    await scrollTo(page, zone); await cam(page, zone, 1.5, 0.6); await pointer(page, zone, 600);
    await page.locator('input[type=file]').first().setInputFiles('out/tmp/enrolment-letter.jpg');
    await page.waitForFunction(() => /Verified/.test(document.querySelector('main')?.innerText || ''), null, { timeout: 12000 }).catch(() => {});
    await sleep(5000);
  });
});

// ---- dates
await scene('dates', fst, async (page) => {
  await go(page, '/deadlines'); mark(page);
  await cam(page, { cx: 640, cy: 330 }, 1.15, 0.01); await sleep(500);
  await sleep(600); await page.mouse.wheel(0, 380); await sleep(3200);
});

// ---- city
await scene('city', fst, async (page) => {
  await go(page, '/city', 600);
  await page.waitForSelector('.leaflet-tile-loaded', { timeout: 20000 }).catch(() => {}); await sleep(1500); mark(page);
  await cam(page, { cx: 560, cy: 420 }, 1.3, 0.01);
  await click(page, page.getByRole('button', { name: 'Housing' }).or(page.getByRole('tab', { name: 'Housing' })).first(), 600); await sleep(1300);
  await click(page, page.getByRole('button', { name: 'Transport' }).or(page.getByRole('tab', { name: 'Transport' })).first(), 500); await sleep(1300);
});

// ---- mentors
await scene('mentors', fst, async (page) => {
  await go(page, '/mentors'); mark(page);
  await cam(page, { cx: 700, cy: 260 }, 1.2, 0.01); await sleep(700);
  const c = text(page, 'Camila Herrera');
  await scrollTo(page, c); await cam(page, c, 1.5, 0.7); await pointer(page, c, 700); await sleep(1600);
});

// ---- plans: Compass, Autopilot, First Class
await scene('plans', vst, async (page) => {
  await go(page, '/plans'); mark(page);
  await page.mouse.wheel(0, 260); await sleep(900);
  await cam(page, { cx: 700, cy: 420 }, 1.1, 0.01);
  await click(page, text(page, 'With work procedures'), 600); await sleep(1400);
  await click(page, text(page, 'Studies', { exact: true }), 500); await sleep(1200);
});

// ---- landing: one public site, a page per audience (signed out)
await scene('landing', undefined, async (page) => {
  await go(page, '/', 1500); mark(page);
  await cam(page, { cx: 640, cy: 300 }, 1.15, 0.01); await sleep(500);
  for (const l of ['For companies', 'For universities', 'For experts', 'For mentors']) {
    await tryDo(l, async () => { await click(page, page.getByRole('link', { name: l }).first(), 350); await page.waitForLoadState('networkidle').catch(() => {}); await sleep(1300); });
  }
  await sleep(1500);
});

// ---- B2B spaces
const uni = await signIn('university'), co = await signIn('company'), ex = await signIn('expert'), me = await signIn('mentor');
await scene('uni', uni, async (page) => { await go(page, '/office', 200); mark(page); await cam(page, { cx: 700, cy: 330 }, 1.15, 0.01); await sleep(1200); await page.mouse.wheel(0, 300); await sleep(2000); });
await scene('company', co, async (page) => { await go(page, '/employer', 200); mark(page); await cam(page, { cx: 700, cy: 300 }, 1.15, 0.01); await sleep(1200); await page.mouse.wheel(0, 200); await sleep(2000); });
await scene('expert', ex, async (page) => {
  await go(page, '/expert', 200); mark(page); await cam(page, { cx: 640, cy: 330 }, 1.15, 0.01); await sleep(1000);
  await tryDo('case', async () => { await click(page, text(page, 'Kenji Watanabe'), 600); await sleep(2200); });
});
await scene('mentor', me, async (page) => { await go(page, '/mentor/earnings', 200); mark(page); await cam(page, { cx: 640, cy: 330 }, 1.15, 0.01); await sleep(1000); await page.mouse.wheel(0, 300); await sleep(2200); });

await browser.close();
