import ffmpeg from 'ffmpeg-static'; import { spawnSync } from 'node:child_process';
const v = process.argv[2]; const [a, b] = (process.argv[3] ?? '0-30').split('-').map(Number);
spawnSync(ffmpeg, ['-y', '-v', 'error', '-ss', String(a), '-t', String(b - a), '-i', `out/nomad-demo-v${v}.mp4`, '-vf', 'fps=1,scale=480:-1,tile=6x5', '-frames:v', '1', `out/tmp/sheet-v${v}-${a}.png`]);
