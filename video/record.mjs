import { chromium } from 'playwright';
import { rm, appendFile, writeFile } from 'node:fs/promises';
import { B, sleep, startServer, setup, startRec, stopRec, glide, click, type, pointer, login, cam, callout, mark, now, scrollTo } from './lib.mjs';

const only = process.env.SCENES?.split(',');
const server = await startServer();
const browser = await chromium.launch();
const vst = await login(browser, '');

async function scene(name, storageState, fn) {
  if (only && !only.includes(name)) return;
  console.log('scene', name);
  const { ctx, page } = await setup(browser, { storageState });
  await startRec(page, name);
  let out;
  try { out = await fn(page, ctx); } catch (e) { console.error(name, 'FAILED', e.message.split('\n')[0]); await page.screenshot({ path: `out/tmp/fail-${name}.png` }); }
  const elapsed = now(page);
  await sleep(300);
  const shift = await stopRec(page, name);
  await ctx.close();
  const m = page.__mark ?? 0.5;
  await writeFile(`out/tmp/scene-${name}.json`, JSON.stringify({ t0: m + shift, dur: elapsed - m, cams: page.__cams.map((c) => ({ ...c, t: c.t + shift })) }));
  console.log(' ', name, 'usable', (elapsed - m).toFixed(1));
  return out;
}
const tryDo = async (label, f) => { const t = Date.now(); try { await f(); console.log('   ', label, ((Date.now() - t) / 1000).toFixed(1) + 's'); } catch (e) { console.error('  step failed:', label, e.message.split('\n')[0]); } };
const main = (page) => page.locator('main');
const text = (page, t, o) => page.getByText(t, o).first();

// Unrecorded: the expert approves her case. The demo keeps everything in this browser's localStorage, so we apply exactly what the
// expert console does (store.expertApprove + one message) directly to her saved state.
async function expertReviews(state) {
  const { ctx, page } = await setup(browser, { storageState: state });
  await page.goto(B + '/home/'); await sleep(1500);
  const ok = await page.evaluate(() => {
    const now = new Date().toISOString(); let done = false, email = '';
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i); let o; try { o = JSON.parse(localStorage.getItem(k)); } catch { continue; }
      if (o && typeof o === 'object' && o.runs && o.runs.tie) {
        const run = o.runs.tie; const ex = { name: 'Marta Iglesias', role: 'Gestora administrativa' };
        run.expert = { ...(run.expert || ex), decision: 'approved', decidedAt: now }; run.needsExpert = true; run.stage = 'ready_for_review';
        run.timeline = [...run.timeline, { ts: now, actor: 'expert', text: 'Checked and approved. Ready for your signature.' }];
        localStorage.setItem(k, JSON.stringify(o)); done = true; email = (k.match(/[^:]*@[^:]*/) || [''])[0];
      }
    }
    const mk = 'nomad-expert-messages'; const all = JSON.parse(localStorage.getItem(mk) || '{}');
    const sess = Object.keys(localStorage).map((k) => localStorage.getItem(k)).find((v) => v && v.includes('demo@nomad.es') && v.startsWith('{'));
    const owner = 'demo@nomad.es'; const key = owner + '::tie';
    all[key] = { key, caseId: 'tie', ownerEmail: owner, example: false, title: 'Residence card for students (TIE)', form: 'EX-17', applicant: 'Valentina Ríos', expertName: 'Marta Iglesias', expertRole: 'Gestora administrativa', updated: now,
      messages: [{ id: 'm1', from: 'expert', authorName: 'Marta Iglesias', text: 'All good, waiting for your signature.', ts: now, read: { expert: true, traveller: false } }] };
    localStorage.setItem(mk, JSON.stringify(all)); return done;
  });
  if (!ok) console.log('expertReviews: no run found');
  await page.reload(); await sleep(1200);
  const st = await ctx.storageState({ indexedDB: true }); await ctx.close(); return st;
}

// Valentina is on First Class (autopilot + expert): the run is sent to an expert once everything is filled in.
async function seedFirstClass(state) {
  const { ctx, page } = await setup(browser, { storageState: state });
  await page.goto(B + '/home/'); await sleep(1500);
  await page.evaluate(() => { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); try { const o = JSON.parse(localStorage.getItem(k)); if (o && typeof o === 'object' && 'plan' in o && 'docs' in o) { o.plan = 'first-class'; o.planPayer = 'self'; localStorage.setItem(k, JSON.stringify(o)); } } catch {} } });
  await page.reload(); await sleep(1200);
  const st = await ctx.storageState({ indexedDB: true }); await ctx.close(); return st;
}
const fst = await seedFirstClass(vst);

// photo for the upload (the app's check wants >= 25 KB)
{
  const { ctx, page } = await setup(browser);
  await page.setViewportSize({ width: 413, height: 531 });
  await page.setContent(`<body style="margin:0;width:413px;height:531px;background:#dfe7f5;display:grid;place-items:center"><div style="width:230px;height:300px;border-radius:50% 50% 40% 40%;background:linear-gradient(#5b3a29,#c68a62 40%)"></div></body>`);
  await page.screenshot({ path: 'out/tmp/photo.jpg', type: 'jpeg' }); await ctx.close();
  await appendFile('out/tmp/photo.jpg', Buffer.alloc(40000));
}

// ---- S1: Valentina is signed in on Home, just landed
await scene('s1', fst, async (page) => {
  await page.goto(B + '/home/'); await sleep(800); mark(page);
  await cam(page, { cx: 640, cy: 330 }, 1.15, 1.3);
  await glide(page, 700, 300, 700); await sleep(500);
  const next = text(page, 'Residence card for students (TIE)');
  await callout(page, next, 'Her next step: the residence card', 'top', 2.0, 0.3);
  await glide(page, 600, 450, 700); await sleep(1900);
});

// ---- S2: her plan, the TIE, official source and date
await scene('s2', fst, async (page) => {
  await page.goto(B + '/tasks/'); await sleep(800); mark(page);
  await cam(page, { cx: 620, cy: 230 }, 1.2, 1.2);
  await callout(page, { x: 940, y: 60, width: 300, height: 120 }, 'Every step, in order', 'bottom', 2.4, 0.2);
  await glide(page, 700, 420, 800); await sleep(1800);
  await page.goto(B + '/tasks/tie/'); await sleep(700);
  const dl = text(page, 'Within one month');
  await cam(page, dl, 1.4, 1.1); await callout(page, dl, 'Official deadline', 'top', 2.2);
  await sleep(2000);
  const src = text(page, 'Official source');
  await scrollTo(page, src); await cam(page, src, 1.4, 1.1);
  await callout(page, src, 'Official source, verified', 'right', 2.0);
  await sleep(2200);
});

// ---- S3a: Autopilot does the paperwork
const afterA = await scene('s3a', fst, async (page, ctx) => {
  await page.goto(B + '/autopilot/tie/'); await sleep(800); mark(page);
  await tryDo('start', async () => { const b = page.getByRole('button', { name: /Let Nomad handle it|Start the 14-day trial/ }).first(); await click(page, b, 700); await sleep(300); });
  const did = text(page, 'Reads your profile');
  await cam(page, did, 1.35, 1.2);
  await callout(page, did, 'Nomad reads the official page', 'right', 2.2);
  await sleep(2300);
  const name = main(page).getByText('Valentina Ríos').first();
  await tryDo('sheet', async () => { await scrollTo(page, name); await cam(page, name, 1.4, 1.0); await callout(page, name, 'Filled from her profile', 'right', 2.0); await sleep(1700); });
  await tryDo('fields', async () => {
    const d = page.locator('input[type=date]').first(); await d.fill('1998-03-14');
    await page.locator('input[placeholder="City, Country"]').fill('Guadalajara, Mexico'); await page.locator('input[placeholder^="Street, number"]').fill('Calle Princesa 31, 3B, 28008'); await sleep(500);
  });
  await tryDo('photo', async () => {
    await page.evaluate(() => { let best, bl = 1e9; document.querySelectorAll('input[type=file]').forEach((i) => { let a = i.parentElement; while (a && !a.innerText.includes('Passport-size photo')) a = a.parentElement; if (a && a.innerText.length < bl) { bl = a.innerText.length; best = i; } }); best.setAttribute('data-photo', '1'); });
    const title = page.getByText('Passport-size photo').last();
    await scrollTo(page, title); await cam(page, title, 1.45, 1.0); await sleep(300);
    await page.locator('input[data-photo]').setInputFiles('out/tmp/photo.jpg');
    await page.waitForFunction(() => /photo\.jpg[^]{0,60}Verified/.test(document.body.innerText), null, { timeout: 12000 }).catch(() => console.log('photo not verified'));
    await callout(page, page.getByText('photo.jpg').first(), 'Checked in seconds', 'right', 2.0);
    await sleep(1800);
  });
  await tryDo('fee+slot', async () => {
    const b = page.getByRole('button', { name: 'Pay with Nomad' }); await scrollTo(page, b); await cam(page, b, 1.35, 1.0);
    await sleep(900); await callout(page, b, 'Fee paid in one tap', 'right', 2.0); await click(page, b, 500); await sleep(1500);
    const f = page.locator('button:has-text("Fri")').first(); await scrollTo(page, f); await cam(page, f, 1.3, 1.0);
    await click(page, f, 500); await click(page, page.locator('button:has-text(":")').first(), 400);
    await callout(page, f, 'Appointment booked', 'top', 2.0); await sleep(1900);
  });
  await tryDo('expert', async () => {
    await page.evaluate(() => scrollTo({ top: 0, behavior: 'smooth' })); await sleep(900);
    const w = text(page, 'With an expert', { exact: true }); await cam(page, w, 1.4, 1.1); await callout(page, w, 'Sent to a human expert', 'left', 2.0); await sleep(2000);
  });
  return await ctx.storageState({ indexedDB: true });
});

// ---- (unrecorded) the expert approves; she signs back in
const approved = afterA ? await expertReviews(afterA) : null;

// ---- S4: back on her run: checked and approved by an expert
const afterC = await scene('s4', approved ?? fst, async (page, ctx) => {
  await page.goto(B + '/autopilot/tie/'); await sleep(1000); mark(page);
  await page.evaluate(() => scrollTo(0, 0));
  const ok = text(page, /Checked by Marta/);
  await cam(page, ok, 1.35, 1.2);
  await callout(page, ok, 'Checked and approved by an expert', 'left', 3.0);
  await sleep(4400);
  return await ctx.storageState({ indexedDB: true });
});

// ---- S3b: she signs, it is submitted, then resolved
await scene('s3b', afterC ?? approved ?? fst, async (page) => {
  await page.goto(B + '/autopilot/tie/'); await sleep(1000); mark(page);
  await page.evaluate(() => scrollTo(0, 0));
  const sig = page.getByPlaceholder('Valentina Ríos');
  await cam(page, sig, 1.45, 1.2); await callout(page, sig, 'Just her signature', 'bottom', 2.4, 0.5);
  await type(page, sig, 'Valentina Ríos', 45); await sleep(300);
  await click(page, page.getByText(/Nomad submits this for you\. You can cancel/).last(), 700);
  await page.waitForFunction(() => [...document.querySelectorAll('button')].some((b) => /Approve and sign/.test(b.innerText) && !b.disabled), null, { timeout: 8000 }).catch(() => console.log('approve still disabled'));
  await sleep(600);
  await click(page, page.getByRole('button', { name: 'Approve and sign' }), 900);
  await sleep(1000);
  const done = text(page, 'Submitted.');
  await cam(page, done, 1.4, 1.3); await callout(page, done, 'Signed. Nomad submits it.', 'bottom', 2.2, 0.3);
  await sleep(2100);
  await page.keyboard.press('Shift+F'); await sleep(800); await page.keyboard.press('Shift+F'); await sleep(700);
  await cam(page, { cx: 700, cy: 230 }, 1.15, 1.3);
  await callout(page, text(page, 'Resolved.'), 'Resolved', 'right', 2.2); await sleep(2300);
});

await browser.close(); server.kill?.();
