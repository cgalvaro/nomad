// v9 cut: 90 s, five chapters. An overview map of how Nomad works comes first and returns before every chapter
// (zooming into the part that comes next), so the whole flow stays readable. Built from durations; the music cues are
// checked below. Times are video seconds. (v8, 60 s: v8/timeline-v8.mjs)
export const FPS = 30;
export const TOTAL = 90;
export const MUSIC_OFFSET = 4.38; // Tunetank track: drop at 4.4 s, break 19.8-21.8 s, dip 54.7-55.7 s

export const CHAPTERS = [
  { n: 1, short: 'ROUTE', name: 'Your route', sub: 'Every procedure, in order.' },
  { n: 2, short: 'AUTOPILOT', name: 'Autopilot', sub: 'Nomad prepares the paperwork.' },
  { n: 3, short: 'SIGN', name: 'Checked and signed', sub: 'An expert checks. You sign.' },
  { n: 4, short: 'HELP', name: 'Help along the way', sub: 'Ask, find your way, meet people.' },
  { n: 5, short: 'PARTNERS', name: 'Everyone around the move', sub: 'Universities, employers, experts, mentors.' },
];

const T = []; let t = 0;
const add = (dur, seg) => { T.push({ ...seg, t0: +t.toFixed(3), t1: +(t + dur).toFixed(3) }); t += dur; };
const cap = (n, title, sub, extra = {}) => ({ cap: { n, title, sub, ...extra } });

add(4.4, { kind: 'airport' });
add(2.0, { kind: 'app', scene: 'pass', from: 0.2, ch: 0, ...cap('', 'Meet Valentina.', 'Student from Mexico. Day 1 in Madrid.') });
add(7.0, { kind: 'overview' });
// 1 route
add(1.4, { kind: 'chapter', ch: 1 });
add(2.5, { kind: 'app', scene: 'plan', from: 0.6, ch: 1, ...cap('01', 'Every procedure, in order.', 'Built for her passport and her reason to move.') });
add(2.5, { kind: 'app', scene: 'plan', from: 4.6, ch: 1, ...cap('01', 'Deadlines and fees, from the official rules.', 'Each step links to its official page.') });
export const BREAK = t; // music break
add(2.0, { kind: 'snaps', ch: 1 });
// 2 autopilot
add(1.4, { kind: 'chapter', ch: 2 });
add(2.2, { kind: 'app', scene: 'auto', from: 5.7, rect: 'full', ch: 2, ...cap('02', 'Autopilot prepares it.', '', { chips: 1 }) });
add(2.2, { kind: 'app', scene: 'auto', from: 8.4, rect: 'full', ch: 2, ...cap('02', 'Autopilot prepares it.', '', { chips: 2 }) });
add(2.2, { kind: 'app', scene: 'auto', from: 15.2, rect: 'full', ch: 2, ...cap('02', 'Autopilot prepares it.', '', { chips: 3 }) });
add(2.2, { kind: 'app', scene: 'auto', from: 20.2, rect: 'full', ch: 2, ...cap('02', 'Autopilot prepares it.', '', { chips: 4 }) });
add(3.4, { kind: 'app', scene: 'wallet', from: 4.0, ch: 2, ...cap('03', 'One document wallet.', 'Every upload checked: legible, valid, complete.') });
// 3 checked and signed
add(1.4, { kind: 'chapter', ch: 3 });
add(2.6, { kind: 'app', scene: 'sign', from: 0.1, ch: 3, ...cap('04', 'An expert checks it.', 'First Class: a gestora reviews before you sign.') });
add(3.2, { kind: 'app', scene: 'sign', from: 3.4, ch: 3, ...cap('04', 'You just sign.', 'Nothing is submitted without your signature.') });
add(4.0, { kind: 'app', scene: 'sign', from: 12.0, stamp: 3.1, ch: 3, ...cap('04', 'Submitted. Then resolved.', 'Status updates as the authority moves.') });
// 4 help along the way
add(1.4, { kind: 'chapter', ch: 4 });
add(3.6, { kind: 'app', scene: 'assist', from: 1.4, ch: 4, ...cap('05', 'Ask anything.', 'Every answer cites the official page.') });
add(3.1, { kind: 'app', scene: 'voice', from: 1.0, voice: true, ch: 4, ...cap('06', 'Or just say it.', 'A voice agent that shows you around.') });
export const DIP = t; // music dip
add(1.2, { kind: 'snap', which: 'park', ch: 4 });
add(3.0, { kind: 'app', scene: 'dates', from: 0.3, ch: 4, ...cap('07', 'Never miss a date.', 'Legal deadlines, from the day you land.') });
add(3.3, { kind: 'app', scene: 'city', from: 1.0, ch: 4, ...cap('08', 'Madrid, as a local sees it.', 'Offices, campus, neighbourhoods, scams to avoid.') });
add(3.4, { kind: 'app', scene: 'mentors', from: 0.4, ch: 4, ...cap('09', 'Mentors with your passport.', 'They made your exact move last year.') });
// 5 partners
add(1.4, { kind: 'chapter', ch: 5 });
add(4.4, { kind: 'app', scene: 'plans', from: 0.6, tiers: true, rect: 'right', ch: 5, ...cap('10', 'Three plans.', 'You, your university or your employer pays.') });
for (const f of [0.6, 3.2, 6.0, 8.6, 11.0]) add(0.4, { kind: 'app', scene: 'landing', from: f, whip: 0.1, cam: { cx: 640, cy: 360, z: 1 }, ch: 5, ...cap('', 'One Nomad, five audiences.', 'Travellers, companies, universities, experts, mentors.') });
add(1.2, { kind: 'mosaic', ch: 5, ...cap('', 'Everyone on the same page.') });
add(2.7, { kind: 'app', scene: 'uni', from: 0.4, fromTile: 0, ch: 5, ...cap('11', 'Universities', 'see which students are stuck, before the TIE window closes.') });
add(2.7, { kind: 'app', scene: 'company', from: 0.5, ch: 5, ...cap('12', 'Employers', 'track every permit and renewal. HR signs.') });
add(2.7, { kind: 'app', scene: 'expert', from: 2.1, ch: 5, ...cap('13', 'Experts', 'review and approve each file before signature.') });
add(2.7, { kind: 'app', scene: 'mentor', from: 0.4, ch: 5, ...cap('14', 'Mentors', 'guide the next students, and earn for it.') });
add(2.0, { kind: 'recap' });
add(TOTAL - t, { kind: 'logo' });

export const segments = T;
export const NFEAT = 14;
export const tiles = ['uni', 'company', 'expert', 'mentor'];
export const autopilotChips = ['EX-17 filled', 'Photo verified', 'Fee 790-012 paid', 'Appointment booked'];

// music cues land where the cut expects them (drop 8.78 s, break 24.2 s, dip 59.1 s into the track)
const near = (a, b) => Math.abs(a - b) < 0.05;
if (!near(BREAK, 24.2 - MUSIC_OFFSET) || !near(DIP, 59.1 - MUSIC_OFFSET + 0.0) || T.at(-1).t1 - T.at(-1).t0 < 2) {
  console.warn(`timeline: break ${BREAK.toFixed(2)} (want ${(24.2 - MUSIC_OFFSET).toFixed(2)}), dip ${DIP.toFixed(2)} (want ${(59.1 - MUSIC_OFFSET).toFixed(2)}), logo ${(T.at(-1).t1 - T.at(-1).t0).toFixed(2)} s`);
}
