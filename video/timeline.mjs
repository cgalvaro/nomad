// Single source of truth for the cut. Cards/beats have fixed lengths; scenes use their real recorded length (no speed changes).
import { readFileSync, existsSync } from 'node:fs';
export const X = 0.25; // crossfade between clips
export const clips = [
  ['open', 'card', 2.0], ['meet', 'beat', 1.5], ['s2', 'scene'], ['paper', 'beat', 1.6], ['s3a', 'scene'],
  ['expert', 'beat', 1.6], ['s4', 'scene'], ['sign', 'beat', 1.5], ['s3b', 'scene'], ['close', 'card', 3.4],
];
export const beatText = { meet: 'Meet Valentina.', paper: 'The agent does the paperwork.', expert: 'Approved by an expert.', sign: 'You just sign.' };
export function resolved() {
  return clips.map(([id, kind, d]) => {
    if (kind !== 'scene') return [id, kind, d];
    const f = `out/tmp/scene-${id}.json`; const dur = existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')).dur : 6;
    return [id, kind, Math.round((dur - 0.15) * 100) / 100];
  });
}
export function starts() {
  let t = 0; const out = {};
  resolved().forEach(([id, , d], i) => { out[id] = i === 0 ? 0 : t - X; t = (i === 0 ? 0 : t - X) + d; });
  return { starts: out, total: t };
}
