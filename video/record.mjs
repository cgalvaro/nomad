import { chromium } from 'playwright';
import { readdir, rename, rm, appendFile, writeFile } from 'node:fs/promises';
import { B, sleep, startRec, stopRec, startServer, setup, glide, click, type, pointer, login, cam, callout, mark, now, scrollTo } from './lib.mjs';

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
  const t0 = (page.__mark ?? 0.5) + shift;
  await writeFile(`out/tmp/scene-${name}.json`, JSON.stringify({ t0, cams: page.__cams.map((c) => ({ ...c, t: c.t + shift })) }));
  console.log(' ', name, 'raw', elapsed.toFixed(1), 'usable', (elapsed - (page.__mark ?? 0.5)).toFixed(1));
  return out;
}
const tryDo = async (label, f) => { try { await f(); } catch (e) { console.error('  step failed:', label, e.message.split('\n')[0]); } };
const main = (page) => page.locator('main');

// photo for the upload (the app's check wants >= 25 KB)
{
  const { ctx, page } = await setup(browser);
  await page.setViewportSize({ width: 413, height: 531 });
  await page.setContent(`<body style="margin:0;width:413px;height:531px;background:#dfe7f5;display:grid;place-items:center"><div style="width:230px;height:300px;border-radius:50% 50% 40% 40%;background:linear-gradient(#5b3a29,#c68a62 40%)"></div></body>`);
  await page.screenshot({ path: 'out/tmp/photo.jpg', type: 'jpeg' }); await ctx.close();
  await appendFile('out/tmp/photo.jpg', Buffer.alloc(40000));
}

// ---- S1: she lands. Quick sign-in, then home.
await scene('s1', undefined, async (page) => {
  await page.goto(B + '/signin/'); await sleep(500); mark(page);
  const email = page.locator('input[type=email]');
  await cam(page, email, 1.35, 0.8);
  await type(page, email, 'demo@nomad.es', 22);
  await type(page, page.locator('input[type=password]'), 'nomad1234', 22);
  await click(page, page.locator('button:text-is("Sign in")'), 350);
  await page.waitForURL(/home/); await sleep(700);
  await cam(page, page.locator('main h1').first(), 1.3, 1.1);
  await glide(page, 760, 330, 900); await sleep(1700);
});

// ---- S2: plan, official source and date
await scene('s2', vst, async (page) => {
  await page.goto(B + '/tasks/'); await sleep(500); mark(page);
  await cam(page, { cx: 620, cy: 200 }, 1.25, 1.0);
  await callout(page, { x: 940, y: 60, width: 300, height: 120 }, 'Her route, in order', 'bottom', 1.8, 0.2);
  await glide(page, 700, 400, 700); await sleep(700);
  const link = page.locator('a[href$="/tasks/tie/"]').first();
  await scrollTo(page, link); await cam(page, link, 1.4, 0.8);
  await callout(page, link, 'Her next step', 'right', 1.6);
  await sleep(400); await click(page, link, 650);
  await page.waitForURL(/tasks\/tie/); await sleep(600);
  await cam(page, page.getByText('Within one month').first(), 1.5, 0.9);
  await callout(page, page.getByText('Within one month').first(), 'Official deadline', 'top', 1.6);
  await sleep(1700);
  const src = page.getByText('Official source').first();
  await scrollTo(page, src); await cam(page, src, 1.45, 0.9);
  await callout(page, src, 'Official source, verified', 'right', 1.8);
  await sleep(1200);
});

// ---- S3a: Autopilot does the paperwork
const afterA = await scene('s3a', vst, async (page, ctx) => {
  await page.goto(B + '/autopilot/tie/'); await sleep(500); mark(page);
  await tryDo('trial', async () => { await click(page, page.getByText('Start the 14-day trial'), 650); await sleep(700); });
  const did = page.getByText('Reads your profile').first();
  await cam(page, did, 1.5, 1.0);
  await callout(page, did, 'Nomad reads the official page', 'right', 2.0);
  await sleep(2200);
  const name = main(page).getByText('Valentina Ríos').first();
  await tryDo('sheet', async () => { await scrollTo(page, name); await cam(page, name, 1.45, 0.9); await callout(page, name, 'Filled from her profile', 'right', 2.0); await sleep(1500); });
  await tryDo('dob', async () => { const d = page.locator('input[type=date]').first(); await scrollTo(page, d); await cam(page, d, 1.5, 0.7); await click(page, d, 450); await d.fill('1998-03-14'); await sleep(250); });
  await tryDo('pob', async () => { await type(page, page.locator('input[placeholder="City, Country"]'), 'Guadalajara, Mexico', 18); });
  await tryDo('addr', async () => { await type(page, page.locator('input[placeholder^="Street, number"]'), 'Calle Princesa 31, 3B, 28008', 12); });
  await tryDo('photo', async () => {
    await page.evaluate(() => { let best, bl = 1e9; document.querySelectorAll('input[type=file]').forEach((i) => { let a = i.parentElement; while (a && !a.innerText.includes('Passport-size photo')) a = a.parentElement; if (a && a.innerText.length < bl) { bl = a.innerText.length; best = i; } }); best.setAttribute('data-photo', '1'); });
    const title = page.getByText('Passport-size photo').last();
    await scrollTo(page, title); await cam(page, title, 1.5, 0.8); await pointer(page, title, 500);
    await page.locator('input[data-photo]').setInputFiles('out/tmp/photo.jpg');
    await page.waitForFunction(() => /photo\.jpg[^]{0,60}Verified/.test(document.body.innerText), null, { timeout: 12000 }).catch(() => console.log('photo not verified'));
    await callout(page, page.getByText('photo.jpg').first(), 'Checked in seconds', 'right', 2.0);
    await sleep(1300);
  });
  await tryDo('pay', async () => { const b = page.getByRole('button', { name: 'Pay with Nomad' }); await scrollTo(page, b); await cam(page, b, 1.5, 0.8); await callout(page, b, 'Fee paid in one tap', 'right', 1.8); await click(page, b, 600); await sleep(1000); });
  await tryDo('slot', async () => { const f = page.locator('button:has-text("Fri")').first(); await scrollTo(page, f, 'center'); await cam(page, f, 1.4, 0.8); await click(page, f, 500); await sleep(300); await click(page, page.locator('button:has-text(":")').first(), 350); await callout(page, f, 'Appointment booked', 'top', 1.8); await sleep(900); });
  return await ctx.storageState({ indexedDB: true });
});

// ---- S3b: she signs
const afterB = await scene('s3b', afterA ?? vst, async (page, ctx) => {
  await page.goto(B + '/autopilot/tie/'); await sleep(900); mark(page);
  await page.evaluate(() => scrollTo(0, 0));
  const sig = page.getByPlaceholder('Valentina Ríos');
  await cam(page, sig, 1.5, 0.9); await callout(page, sig, 'One signature', 'bottom', 2.0, 0.5);
  await type(page, sig, 'Valentina Ríos', 70);
  await click(page, page.getByText(/Nomad submits this for you\. You can cancel/).last(), 350);
  await page.waitForFunction(() => [...document.querySelectorAll('button')].some((b) => /Approve and sign/.test(b.innerText) && !b.disabled), null, { timeout: 8000 }).catch(() => console.log('approve still disabled'));
  await click(page, page.getByRole('button', { name: 'Approve and sign' }), 500);
  await sleep(900);
  const done = page.getByText('Submitted.').first();
  await cam(page, done, 1.4, 1.0); await callout(page, done, 'Signed. Nomad submits it.', 'bottom', 2.2, 0.3);
  await sleep(2200);
  return await ctx.storageState({ indexedDB: true });
});

// ---- S4: expert signs off
const est = await login(browser, 'Nomad expert');
await scene('s4', est, async (page) => {
  await page.goto(B + '/expert/'); await sleep(500); mark(page);
  await cam(page, { cx: 640, cy: 330 }, 1.2, 0.9);
  const row = page.getByText('Foreigner ID card (TIE)').first();
  await click(page, row, 700); await page.waitForLoadState(); await sleep(900);
  await tryDo('form', async () => { await cam(page, page.getByText('The form').first(), 1.3, 0.9); await callout(page, page.getByText('The form').first(), 'Prepared by the agent', 'right', 1.5); await sleep(1100); });
  const chip = page.getByRole('button', { name: /All good, waiting/ });
  await tryDo('template', async () => { await scrollTo(page, chip); await cam(page, chip, 1.35, 0.8); await callout(page, chip, 'One-tap reply', 'top', 1.6, 0.3); await click(page, chip, 650); await sleep(500); });
  await tryDo('send', async () => { const s = page.getByRole('button', { name: /^send/i }).first(); await click(page, s, 500); await sleep(400); await callout(page, s, 'Sent to the traveller', 'top', 2.0); await sleep(1300); });
  await tryDo('approve', async () => { const a = page.getByRole('button', { name: /^Approve/ }).first(); await scrollTo(page, a); await cam(page, a, 1.4, 0.8); await click(page, a, 500); await sleep(500); const h = page.getByText('Approved', { exact: true }).first(); await cam(page, h, 1.4, 0.8); await callout(page, h, 'Signed off by a human', 'right', 1.8); await sleep(1400); });
  await sleep(600);
});

// ---- S6: resolved
await scene('s6', afterB ?? vst, async (page) => {
  await page.goto(B + '/autopilot/tie/'); await sleep(900); mark(page); console.log('S6 STATE:', (await page.locator('main').innerText()).slice(0, 160));
  await cam(page, { cx: 700, cy: 220 }, 1.15, 0.9);
  await sleep(600);
  await page.keyboard.press('Shift+F'); await sleep(1000);
  await page.keyboard.press('Shift+F'); await sleep(500);
  await callout(page, page.getByText('Resolved.').first(), 'Resolved', 'right', 2.2);
  await sleep(2600);
});

// ---- Montage: the other spaces
const cst = await login(browser, 'Company'), ust = await login(browser, 'University'), mst = await login(browser, 'Mentor');
for (const [id, st, path, tag, tx, ty] of [['m1', cst, '/employer/', 'Employers: permits and renewals', 380, 120], ['m2', ust, '/universities/', 'Universities: admitted students, landed', 330, 330], ['m3', mst, '/mentor/earnings/', 'Mentors: paid for what they know', 400, 140]]) {
  await scene(id, st, async (page) => {
    await page.goto(B + path); await sleep(600); mark(page);
    await cam(page, { cx: 700, cy: 330 }, 1.18, 2.2);
    await callout(page, { x: tx, y: ty, width: 0, height: 0 }, tag, 'bottom', 1.5);
    await glide(page, 800, 380, 900); await sleep(1100);
  });
}
await browser.close(); server.kill?.();
