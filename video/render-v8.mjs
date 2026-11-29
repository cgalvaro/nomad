// v8 compositor: steps v8/stage.html frame by frame (deterministic, 30 fps, exactly 60 s), pipes the frames to ffmpeg
// and lays the Tunetank track under it, offset so its drop and breaks land on the cuts (see v8/timeline.mjs).
//   node render-v8.mjs                 full render -> out/nomad-demo-v8.mp4
//   PREVIEW=3.5,9,20 node render-v8.mjs  only those instants -> out/tmp/pv-<t>.png
//   SKIP_FRAMES=1                     reuse extracted scene frames
import { chromium } from 'playwright';
import ffmpeg from 'ffmpeg-static';
import { spawn, spawnSync } from 'node:child_process';
import { readFileSync, existsSync, readdirSync, mkdirSync, rmSync, statSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
const TL = await import(process.env.TIMELINE ? `./v8/${process.env.TIMELINE}` : './v8/timeline.mjs');
const { segments, tiles, autopilotChips, FPS, TOTAL, MUSIC_OFFSET } = TL;
const NAME = process.env.OUT ?? (TL.CHAPTERS ? 'nomad-demo-v9' : 'nomad-demo-v8');

const used = [...new Set(segments.filter((s) => s.scene).map((s) => s.scene).concat(tiles))];
const scenes = {};
for (const id of used) {
  const meta = JSON.parse(readFileSync(`out/tmp/scene-${id}.json`, 'utf8'));
  const dir = `out/tmp/fr8/${id}`;
  if (!process.env.SKIP_FRAMES || !existsSync(dir)) {
    rmSync(dir, { recursive: true, force: true }); mkdirSync(dir, { recursive: true });
    const r = spawnSync(ffmpeg, ['-v', 'error', '-i', `out/tmp/scene-${id}.mp4`, '-q:v', '3', '-start_number', '0', `${dir}/%05d.jpg`]);
    if (r.status) { console.error(String(r.stderr)); process.exit(1); }
  }
  scenes[id] = { t0: meta.t0, cams: meta.cams, n: readdirSync(dir).length };
  console.log(id.padEnd(8), 'frames', scenes[id].n, 't0', meta.t0.toFixed(2), 'usable', meta.dur.toFixed(1));
}
// warn when a segment runs past its recording (it would freeze on the last frame)
for (const s of segments.filter((s) => s.scene)) { const end = scenes[s.scene].t0 + s.from + (s.t1 - s.t0); if (end * FPS > scenes[s.scene].n) console.warn(`! ${s.scene} from ${s.from}: needs ${end.toFixed(1)}s, has ${(scenes[s.scene].n / FPS).toFixed(1)}s`); }

const b = await chromium.launch();
const page = await b.newPage({ viewport: { width: 1920, height: 1080 } });
page.on('pageerror', (e) => console.error('PAGE', e.message));
await page.addInitScript((cfg) => { window.CFG = cfg; }, { segments, scenes, tiles, chips: autopilotChips, chapters: TL.CHAPTERS, nfeat: TL.NFEAT });
await page.goto(pathToFileURL(process.cwd() + '/v8/stage.html').href);
await page.waitForFunction(() => window.__ready);
const cdp = await page.context().newCDPSession(page);
const shot = async () => Buffer.from((await cdp.send('Page.captureScreenshot', { format: 'jpeg', quality: 93 })).data, 'base64');

if (process.env.PREVIEW) {
  for (const t of process.env.PREVIEW.split(',').map(Number)) { await page.evaluate((t) => window.render(t), t); await page.screenshot({ path: `out/tmp/pv-${t}.png` }); }
  await b.close(); process.exit(0);
}

const silent = `out/tmp/${NAME}-silent.mp4`;
const enc = spawn(ffmpeg, ['-y', '-v', 'error', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', String(FPS), '-i', '-', '-c:v', 'libx264', '-crf', '17', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-r', String(FPS), silent], { stdio: ['pipe', 'inherit', 'inherit'] });
const N = Math.round(TOTAL * FPS); const t0 = Date.now();
for (let f = 0; f < N; f++) {
  await page.evaluate((t) => window.render(t), f / FPS);
  const buf = await shot();
  if (!enc.stdin.write(buf)) await new Promise((r) => enc.stdin.once('drain', r));
  if (f % 150 === 0) console.log(`frame ${f}/${N}  ${((Date.now() - t0) / 1000).toFixed(0)}s`);
}
enc.stdin.end(); await new Promise((r) => enc.on('close', r)); await b.close();

const out = `out/${NAME}.mp4`;
const r = spawnSync(ffmpeg, ['-y', '-v', 'error', '-i', silent, '-ss', String(MUSIC_OFFSET), '-i', 'music/tunetank-epic-electronic-beat.mp3',
  '-filter_complex', `[1:a]atrim=0:${TOTAL},asetpts=PTS-STARTPTS,afade=t=in:d=0.3,afade=t=out:st=${TOTAL - 2.2}:d=2.2,loudnorm=I=-15:TP=-1.5:LRA=11[a]`,
  '-map', '0:v', '-map', '[a]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-ar', '44100', '-t', String(TOTAL), '-movflags', '+faststart', out]);
if (r.status) { console.error(String(r.stderr)); process.exit(1); }
console.log(out, (statSync(out).size / 1e6).toFixed(1) + ' MB', ((Date.now() - t0) / 1000).toFixed(0) + 's');
