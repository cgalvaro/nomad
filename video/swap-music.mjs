// Replace the soundtrack of a finished video without re-rendering it.
// Usage: node swap-music.mjs <track.mp3|wav> [startSeconds=0] [video=out/nomad-demo-v6.mp4]
// Output: <video>-<track name>.mp4 next to the input. The video stream is copied as is.
// Volume: LUFS env var (default -14; -20 sits well as background music).
import ffmpeg from 'ffmpeg-static';
import { spawnSync } from 'node:child_process';
import { basename, extname } from 'node:path';
import { existsSync, statSync } from 'node:fs';

const [track, startArg = '0', video = 'out/nomad-demo-v6.mp4'] = process.argv.slice(2);
if (!track || !existsSync(track)) { console.error('Usage: node swap-music.mjs <track.mp3|wav> [startSeconds] [video.mp4]'); process.exit(1); }
if (!existsSync(video)) { console.error(`Video not found: ${video}`); process.exit(1); }

const run = (args) => spawnSync(ffmpeg, args, { encoding: 'utf8', maxBuffer: 1 << 26 });
const m = run(['-i', video]).stderr.match(/Duration: (\d+):(\d+):([\d.]+)/);
const dur = +m[1] * 3600 + +m[2] * 60 + +m[3];
const start = Number(startArg) || 0;
const name = basename(track, extname(track)).replace(/[^\w-]+/g, '_').slice(0, 40);
const out = video.replace(/\.mp4$/, `-${name}.mp4`);

const r = run([
  '-y', '-i', video, '-ss', String(start), '-stream_loop', '-1', '-i', track,
  '-filter_complex', `[1:a]atrim=0:${dur.toFixed(2)},asetpts=PTS-STARTPTS,afade=t=in:d=0.5,afade=t=out:st=${(dur - 2.5).toFixed(2)}:d=2.5,loudnorm=I=${process.env.LUFS ?? -14}:TP=-1.5:LRA=11[a]`,
  '-map', '0:v', '-map', '[a]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-ar', '44100', '-t', dur.toFixed(2), '-movflags', '+faststart', out,
]);
if (r.status) { console.error(r.stderr.slice(-2000)); process.exit(1); }
console.log(`${out}  ${dur.toFixed(1)} s  ${(statSync(out).size / 1e6).toFixed(1)} MB`);
