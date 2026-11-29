import ffmpeg from 'ffmpeg-static';
import { spawnSync } from 'node:child_process';
import { readdirSync, existsSync, statSync } from 'node:fs';

const version = process.env.VERSION ?? (() => { const n = readdirSync('out').filter((f) => /^nomad-demo-v\d+\.mp4$/.test(f)).map((f) => +f.match(/\d+/)[0]); return (Math.max(0, ...n) + 1); })();
const X = 0.4;
// [file, target seconds, trim-start seconds]
 const clips = [
  ['card-open', 4.0, 0.35], ['scene-1-arrive', 7.5, 0.5], ['scene-2-plan', 6.5, 0.5], ['scene-3-autopilot', 23.0, 0.5],
  ['scene-4-expert', 6.8, 0.5], ['scene-5a-company', 3.4, 0.5], ['scene-5b-university', 3.4, 0.5], ['scene-6-resolved', 5.5, 0.5], ['card-close', 4.2, 0.35],
].filter(([f]) => existsSync(`out/tmp/${f}.webm`));

function probeDur(f) { const r = spawnSync(ffmpeg, ['-i', f], { encoding: 'utf8' }); const m = r.stderr.match(/Duration: (\d+):(\d+):([\d.]+)/); return +m[1] * 3600 + +m[2] * 60 + +m[3]; }

const args = ['-y']; const filt = []; let total = 0; const offs = [];
clips.forEach(([f, target, ss], i) => {
  const dur = probeDur(`out/tmp/${f}.webm`) - ss; const speed = Math.max(1, Math.min(2, dur / target));
  args.push('-i', `out/tmp/${f}.webm`);
  const have = dur / speed;
  filt.push(`[${i}:v]trim=start=${ss},setpts=(PTS-STARTPTS)/${speed.toFixed(4)},fps=30,scale=1920:1080:flags=lanczos,setsar=1,format=yuv420p,tpad=stop_mode=clone:stop_duration=${Math.max(0, target - have + 0.3).toFixed(2)},trim=duration=${target},setpts=PTS-STARTPTS[v${i}]`);
  console.log(f, 'raw', dur.toFixed(1), 'speed', speed.toFixed(2));
});
let last = 'v0'; total = clips[0][1];
for (let i = 1; i < clips.length; i++) {
  const off = (total - X).toFixed(3); filt.push(`[${last}][v${i}]xfade=transition=fade:duration=${X}:offset=${off}[x${i}]`); last = `x${i}`; total = total - X + clips[i][1];
}
const mi = clips.length; args.push('-i', 'out/tmp/music.wav');
filt.push(`[${mi}:a]atrim=0:${total.toFixed(2)},afade=t=in:d=0.5,afade=t=out:st=${(total - 2.5).toFixed(2)}:d=2.5,loudnorm=I=-14:TP=-1.5:LRA=7[a]`);
const out = `out/nomad-demo-v${version}.mp4`;
args.push('-filter_complex', filt.join(';'), '-map', `[${last}]`, '-map', '[a]', '-c:v', 'libx264', '-crf', '20', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-ar', '44100', '-t', total.toFixed(2), '-movflags', '+faststart', out);
const r = spawnSync(ffmpeg, args, { stdio: ['ignore', 'ignore', 'pipe'], encoding: 'utf8' });
if (r.status) { console.error(r.stderr.slice(-2500)); process.exit(1); }
console.log(out, total.toFixed(1) + 's', (statSync(out).size / 1e6).toFixed(1) + ' MB');
