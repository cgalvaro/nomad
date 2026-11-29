// Dev helper: sign in to each space and screenshot its pages (out/tmp/explore/*.png) to plan shots.
import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';
import { B, setup, sleep } from './lib.mjs';
await mkdir('out/tmp/explore', { recursive: true });
const b = await chromium.launch();
export async function signIn(browser, space = 'traveller') {
  const { ctx, page } = await setup(browser);
  await page.goto(`${B}/signin?space=${space}`); await page.waitForSelector('input[type=email]', { timeout: 60000 }); await sleep(500);
  await page.fill('input[type=email]', 'demo@nomad.es'); await page.fill('input[type=password]', 'nomad1234');
  await page.keyboard.press('Enter'); await page.waitForURL((u) => !u.pathname.includes('signin'), { timeout: 60000 });
  await sleep(1500); console.log(space, '->', page.url()); return { ctx, page };
}
const sets = {
  traveller: ['/home', '/profile', '/tasks', '/tasks/tie', '/autopilot', '/autopilot/tie', '/chat/assistant', '/documents', '/deadlines', '/city', '/mentors', '/plans'],
  university: ['/office', '/office/students', '/office/insights'],
  company: ['/employer', '/employer/people', '/employer/renewals'],
  expert: ['/expert', '/expert/messages'],
  mentor: ['/mentor', '/mentor/earnings', '/mentor/mentees'],
};
const only = process.env.ONLY?.split(',');
for (const [space, paths] of Object.entries(sets)) {
  if (only && !only.includes(space)) continue;
  const { ctx, page } = await signIn(b, space);
  for (const p of paths) {
    try { await page.goto(B + p, { timeout: 90000 }); await sleep(2500); await page.screenshot({ path: `out/tmp/explore/${space}${p.replaceAll('/', '_')}.png` }); console.log(' ok', p); }
    catch (e) { console.log(' FAIL', p, e.message.split('\n')[0]); }
  }
  await ctx.close();
}
await b.close();
