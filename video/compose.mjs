import ffmpeg from 'ffmpeg-static';
import { spawnSync } from 'node:child_process';
import { readdirSync, readFileSync, writeFileSync, existsSync, statSync } from 'node:fs';
import { clips, X, starts } from './timeline.mjs';

const version = process.env.VERSION ?? (Math.max(0, ...readdirSync('out').filter((f) => /^nomad-demo-v\d+\.mp4$/.test(f)).map((f) => +f.match(/\d+/)[0])) + 1);
const run = (args, opts = {}) => spawnSync(ffmpeg, args, { encoding: 'utf8', ...opts });
const probeDur = (f) => { const m = run(['-i', f]).stderr.match(/Duration: (\d+):(\d+):([\d.]+)/); return +m[1] * 3600 + +m[2] * 60 + +m[3]; };

// 1. music, synced to the cut
const { starts: st, total } = starts();
writeFileSync('out/tmp/cues.json', JSON.stringify({ names: Object.keys(st), starts: Object.values(st), total }));
if (!process.env.SKIP_MUSIC || !existsSync('out/tmp/music.wav')) { const r = spawnSync('python', ['music.py'], { stdio: 'inherit' }); if (r.status) process.exit(1); }

// 2. camera expression: smoothstep between keyframes, evaluated per output frame
const interp = (cams, key, T) => {
  let e = `${cams[0][key].toFixed(4)}`;
  for (let i = 1; i < cams.length; i++) {
    const dv = cams[i][key] - cams[i - 1][key], dt = cams[i].t - cams[i - 1].t; if (Math.abs(dv) < 1e-6) continue;
    if (dt < 0.02) { e += `+(${dv.toFixed(4)})*gte(${T},${cams[i].t.toFixed(3)})`; continue; }
    const u = `clip((${T}-${cams[i - 1].t.toFixed(3)})/${dt.toFixed(3)},0,1)`;
    e += `+(${dv.toFixed(4)})*${u}*${u}*(3-2*${u})`;
  }
  return e;
};

const args = ['-y']; const filt = [];
clips.forEach(([id, kind, target], i) => {
  const base = kind === 'scene' ? `scene-${id}` : `card-${id}`;
  const f = `out/tmp/${base}.${kind === 'scene' ? 'mp4' : 'webm'}`; const side = JSON.parse(readFileSync(`out/tmp/${base}.json`, 'utf8'));
  const usable = probeDur(f) - side.t0;
  const speed = kind === 'scene' ? Math.max(0.85, Math.min(1.7, usable / target)) : 1;
  args.push('-i', f);
  let chain = `[${i}:v]trim=start=${side.t0.toFixed(3)},setpts=PTS-STARTPTS,fps=30`;
  if (kind === 'scene') {
    const T = `(on/30+${side.t0.toFixed(3)})`;
    const cams = side.cams;
    chain += `,scale=3840:2160:flags=bicubic,zoompan=z='${interp(cams, 'z', T)}':x='max(0,min(iw-iw/zoom,(${interp(cams, 'cx', T)})*3-iw/zoom/2))':y='max(0,min(ih-ih/zoom,(${interp(cams, 'cy', T)})*3-ih/zoom/2))':d=1:s=1920x1080:fps=30`;
  } else chain += ',scale=1920:1080:flags=lanczos';
  chain += `,setpts=(PTS-STARTPTS)/${speed.toFixed(4)},fps=30,setsar=1,format=yuv420p,tpad=stop_mode=clone:stop_duration=${Math.max(0, target - usable / speed + 0.3).toFixed(2)},trim=duration=${target},setpts=PTS-STARTPTS[v${i}]`;
  filt.push(chain);
  console.log(id.padEnd(9), 'usable', usable.toFixed(1), 'target', target, 'speed', speed.toFixed(2));
});
let last = 'v0', t = clips[0][2];
for (let i = 1; i < clips.length; i++) { filt.push(`[${last}][v${i}]xfade=transition=fade:duration=${X}:offset=${(t - X).toFixed(3)}[x${i}]`); last = `x${i}`; t = t - X + clips[i][2]; }
const mi = clips.length; args.push('-i', 'out/tmp/music.wav');
filt.push(`[${mi}:a]atrim=0:${t.toFixed(2)},afade=t=in:d=0.4,afade=t=out:st=${(t - 2.2).toFixed(2)}:d=2.2,loudnorm=I=-14:TP=-1.5:LRA=9[a]`);
const out = `out/nomad-demo-v${version}.mp4`;
writeFileSync('out/tmp/filter.txt', filt.join(';\n'));
args.push('-filter_complex_script', 'out/tmp/filter.txt', '-map', `[${last}]`, '-map', '[a]', '-c:v', 'libx264', '-crf', '20', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-ar', '44100', '-t', t.toFixed(2), '-movflags', '+faststart', out);
const r = run(args, { maxBuffer: 1 << 28 });
if (r.status) { console.error(r.stderr.slice(-3000)); process.exit(1); }
console.log(out, t.toFixed(1) + 's', (statSync(out).size / 1e6).toFixed(1) + ' MB');
