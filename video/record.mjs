import { chromium } from 'playwright';
import { readdir, rename, mkdir, rm, appendFile } from 'node:fs/promises';
import { B, sleep, startServer, setup, caption, glide, click, type, pointer, login } from './lib.mjs';

const only = process.env.SCENES?.split(',');
const server = await startServer();
const browser = await chromium.launch();
const T0 = {}; // per-scene time to first caption (for trimming)
let vst = await login(browser, '');

async function scene(name, storageState, fn) {
  if (only && !only.includes(name)) return;
  console.log('scene', name);
  await rm('out/tmp/rec-' + name, { recursive: true, force: true });
  const { ctx, page } = await setup(browser, { storageState, record: true, name });
  const start = Date.now();
  let out;
  try { out = await fn(page, ctx); } catch (e) { console.error(name, 'FAILED', e.message); await page.screenshot({ path: `out/tmp/fail-${name}.png` }); }
  const elapsed = (Date.now() - start) / 1000;
  await ctx.close();
  const d = 'out/tmp/rec-' + name; const f = (await readdir(d)).find((x) => x.endsWith('.webm'));
  await rename(`${d}/${f}`, `out/tmp/scene-${name}.webm`);
  console.log(' ', name, elapsed.toFixed(1) + 's');
  return out;
}
const tryDo = async (label, f) => { try { await f(); } catch (e) { console.error('  step failed:', label, e.message.split('\n')[0]); } };

// photo to upload
{
  const { ctx, page } = await setup(browser);
  await page.setContent(`<body style="margin:0;width:413px;height:531px;background:#dfe7f5;display:grid;place-items:center"><div style="width:230px;height:300px;border-radius:50% 50% 40% 40%;background:linear-gradient(#5b3a29,#c68a62 40%);position:relative"></div></body>`);
  await page.setViewportSize({ width: 413, height: 531 });
  await page.screenshot({ path: 'out/tmp/photo.jpg', type: 'jpeg' }); await ctx.close();
  await appendFile('out/tmp/photo.jpg', Buffer.alloc(40000)); // trailing padding: the app's check wants >= 25 KB
}

// 1. Arrival
await scene('1-arrive', undefined, async (page) => {
  await page.goto(B + '/signin/'); await sleep(500);
  await caption(page, 'Valentina just landed in Madrid.');
  await type(page, page.locator('input[type=email]'), 'demo@nomad.es', 45);
  await type(page, page.locator('input[type=password]'), 'nomad1234', 45);
  await click(page, page.locator('button:text-is("Sign in")'));
  await page.waitForURL(/home/); await sleep(2500);
  await glide(page, 900, 500, 900); await page.mouse.wheel(0, 300); await sleep(1500);
});

// 2. Plan
await scene('2-plan', vst, async (page) => {
  await page.goto(B + '/tasks/'); await sleep(600);
  await caption(page, 'Every procedure, in order. With the official source.');
  await glide(page, 1100, 450, 800); await sleep(1500);
  await page.mouse.wheel(0, 350); await sleep(1200);
  const l = page.locator('a[href$="/tasks/tie/"]'); await click(page, l);
  await page.waitForURL(/tasks\/tie/); await sleep(1500); await page.mouse.wheel(0, 300); await sleep(1500);
});

// 3. Autopilot
const afterAuto = await scene('3-autopilot', vst, async (page, ctx) => {
  await page.goto(B + '/autopilot/tie/'); await sleep(600);
  await caption(page, 'Nomad prepares it. You just sign.');
  await tryDo('trial', async () => { await click(page, page.getByText('Start the 14-day trial'), 700); await sleep(1500); });
  await sleep(1200);
  await page.mouse.wheel(0, 380); await sleep(900);
  await tryDo('dob', async () => { const d = page.locator('input[type=date]').first(); await click(page, d, 500); await d.fill('1998-03-14'); await sleep(400); });
  await tryDo('pob', async () => { await type(page, page.locator('input[placeholder="City, Country"]'), 'Guadalajara, Mexico', 30); });
  await tryDo('addr', async () => { await type(page, page.locator('input[placeholder^="Street, number"]'), 'Calle Princesa 31, 3B, 28008', 25); });
  await tryDo('photo', async () => {
    await page.evaluate(() => { let best, bl = 1e9; document.querySelectorAll('input[type=file]').forEach((i) => { let a = i.parentElement; while (a && !a.innerText.includes('Passport-size photo')) a = a.parentElement; if (a && a.innerText.length < bl) { bl = a.innerText.length; best = i; } }); best.setAttribute('data-photo', '1'); });
    const inp = page.locator('input[data-photo]');
    await pointer(page, page.getByText('Passport-size photo').first(), 600);
    await inp.setInputFiles('out/tmp/photo.jpg');
    await page.waitForFunction(() => /photo\.jpg[^]{0,60}Verified/.test(document.body.innerText), null, { timeout: 12000 }).catch(() => console.log('photo not verified'));
    await sleep(900);
  });
  await tryDo('pay', async () => { await click(page, page.getByRole('button', { name: 'Pay with Nomad' }), 600); await sleep(1500); });
  await tryDo('slot', async () => { await click(page, page.locator('button:has-text("Fri")').first(), 500); await sleep(600); await click(page, page.locator('button:has-text(":")').first(), 400); });
  await tryDo('sign', async () => {
    await page.evaluate(() => scrollTo(0, 0)); await sleep(400);
    const sig = page.getByPlaceholder('Valentina Ríos');
    await type(page, sig, 'Valentina Ríos', 45);
    await click(page, page.locator('input[type=checkbox]').last(), 350);
    await click(page, page.getByRole('button', { name: 'Approve and sign' }), 500);
    await sleep(2600);
  });
  return await ctx.storageState({ indexedDB: true });
});

// 4. Expert
const est = await login(browser, 'Nomad expert');
await scene('4-expert', est, async (page) => {
  await page.goto(B + '/expert/'); await sleep(600);
  await caption(page, 'Experts check what matters.');
  await glide(page, 1000, 400, 700); await sleep(1000);
  await click(page, page.getByText('Foreigner ID card (TIE)').first());
  await sleep(1800); await page.mouse.wheel(0, 500); await sleep(1000);
  await tryDo('template', async () => { const b = page.locator('button.rounded-full').first(); await click(page, b, 700); await sleep(900); });
  await tryDo('send', async () => { await click(page, page.getByRole('button', { name: /^send/i }).first(), 600); await sleep(1500); });
});

// 5. Company + university
const cst = await login(browser, 'Company');
const ust = await login(browser, 'University');
await scene('5a-company', cst, async (page) => {
  await page.goto(B + '/employer/'); await sleep(600);
  await caption(page, 'Universities and employers, on the same page.');
  await glide(page, 1000, 450, 800); await sleep(1500); await page.mouse.wheel(0, 450); await sleep(1800);
});
await scene('5b-university', ust, async (page) => {
  await page.goto(B + '/universities/'); await sleep(600);
  await caption(page, 'Universities and employers, on the same page.');
  await glide(page, 1000, 450, 800); await sleep(1500); await page.mouse.wheel(0, 450); await sleep(1800);
});

// 6. Resolved
await scene('6-resolved', afterAuto ?? vst, async (page) => {
  await page.goto(B + '/autopilot/tie/'); await sleep(1200);
  await caption(page, 'Done. On to the next one.');
  await glide(page, 1000, 500, 700); await sleep(1500);
  await page.keyboard.press('Shift+F'); await sleep(1500);
  await page.keyboard.press('Shift+F'); await sleep(1500);
});

await browser.close(); server.kill?.();
