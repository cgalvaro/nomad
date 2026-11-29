// Single source of truth for the cut: [id, kind, target seconds]. Music cues are derived from it.
export const X = 0.2; // crossfade between clips
export const clips = [
  ['open', 'card', 2.4], ['meet', 'beat', 0.9], ['s1', 'scene', 5.0], ['order', 'beat', 1.0], ['s2', 'scene', 6.0],
  ['paper', 'beat', 1.1], ['s3a', 'scene', 17.0], ['sign', 'beat', 0.9], ['s3b', 'scene', 5.2], ['expert', 'beat', 0.9],
  ['s4', 'scene', 8.0], ['done', 'beat', 0.8], ['s6', 'scene', 3.5], ['everyone', 'beat', 1.0],
  ['m1', 'scene', 1.8], ['m2', 'scene', 1.8], ['m3', 'scene', 1.8], ['close', 'card', 3.8],
];
export const beatText = { meet: 'Meet Valentina.', order: 'Official source. Official date.', paper: 'The agent does the paperwork.', sign: 'You just sign.', expert: 'Experts sign off.', done: 'Done.', everyone: 'For everyone who moves.' };
export function starts() {
  let t = 0; const out = {};
  clips.forEach(([id, , d], i) => { out[id] = i === 0 ? 0 : t - X; t = (i === 0 ? 0 : t - X) + d; });
  return { starts: out, total: t };
}
