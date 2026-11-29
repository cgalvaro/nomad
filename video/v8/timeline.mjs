// v8 cut: 60.0 s exactly. Times are video seconds. Built on the music: the Tunetank track starts at MUSIC_OFFSET,
// so its drop lands at 3.38 s, its break sits on the snapshots (18.8-20.8 s) and its last dip leads into the logo (53.7-54.7 s).
export const FPS = 30;
export const TOTAL = 60;
export const MUSIC_OFFSET = 5.4;

// kind: airport | app | snaps | snap | mosaic | close
// app: scene = recording id, from = seconds into the usable part of that recording, cap = caption, rect = card | full
export const segments = [
  { kind: 'airport', t0: 0, t1: 3.38 },
  { kind: 'app', t0: 3.38, t1: 5.05, scene: 'pass', from: 0.2, cap: { n: '', title: 'Meet Valentina.', sub: 'Student from Mexico. Day 1 in Madrid.' } },
  { kind: 'app', t0: 5.05, t1: 6.6, scene: 'plan', from: 0.1, cap: { n: '01', title: 'Every procedure, in order.', sub: 'Official source and date on each step.' } },
  { kind: 'app', t0: 6.6, t1: 8.4, scene: 'plan', from: 3.0, cap: { n: '01', title: 'Every procedure, in order.', sub: 'Official source and date on each step.' } },
  { kind: 'app', t0: 8.4, t1: 10.07, scene: 'auto', from: 5.7, rect: 'full', cap: { n: '02', title: 'Autopilot prepares it.', chips: 1 } },
  { kind: 'app', t0: 10.07, t1: 11.74, scene: 'auto', from: 8.2, rect: 'full', cap: { n: '02', title: 'Autopilot prepares it.', chips: 2 } },
  { kind: 'app', t0: 11.74, t1: 13.41, scene: 'auto', from: 15.6, rect: 'full', cap: { n: '02', title: 'Autopilot prepares it.', chips: 3 } },
  { kind: 'app', t0: 13.41, t1: 15.08, scene: 'auto', from: 20.3, rect: 'full', cap: { n: '02', title: 'Autopilot prepares it.', chips: 4 } },
  { kind: 'app', t0: 15.08, t1: 16.6, scene: 'sign', from: 0.1, cap: { n: '02', title: 'An expert checks it.', sub: 'First Class: a gestora reviews before you sign.' } },
  { kind: 'app', t0: 16.6, t1: 18.8, scene: 'sign', from: 3.2, cap: { n: '02', title: 'You just sign.', sub: 'Nothing is submitted without your signature.' } },
  { kind: 'snaps', t0: 18.8, t1: 20.8 },
  { kind: 'app', t0: 20.8, t1: 23.3, scene: 'assist', from: 1.0, cap: { n: '03', title: 'Ask anything.', sub: 'Every answer cites the official page.' } },
  { kind: 'app', t0: 23.3, t1: 25.3, scene: 'voice', from: 2.0, voice: true, cap: { n: '04', title: 'Or just say it.', sub: 'Voice agent that shows you around.' } },
  { kind: 'app', t0: 25.3, t1: 27.8, scene: 'wallet', from: 4.8, cap: { n: '05', title: 'One document wallet.', sub: 'Every upload checked: legible, valid, complete.' } },
  { kind: 'app', t0: 27.8, t1: 30.0, scene: 'dates', from: 0.2, cap: { n: '06', title: 'Never miss a date.', sub: 'Legal deadlines, from the day you land.' } },
  { kind: 'snap', t0: 30.0, t1: 31.0, which: 'park' },
  { kind: 'app', t0: 31.0, t1: 33.4, scene: 'city', from: 1.0, cap: { n: '07', title: 'Madrid, as a local sees it.', sub: 'Offices, campus, neighbourhoods, scams to avoid.' } },
  { kind: 'app', t0: 33.4, t1: 36.2, scene: 'mentors', from: 0.4, cap: { n: '08', title: 'Mentors with your passport.', sub: 'They made your exact move last year.' } },
  { kind: 'app', t0: 36.2, t1: 39.4, scene: 'plans', from: 0.6, tiers: true, rect: 'right', cap: { n: '09', title: 'Three plans.', sub: 'You, your university or your employer pays.' } },
  { kind: 'app', t0: 39.40, t1: 39.72, scene: 'landing', from: 0.6, whip: 0.1, cam: { cx: 640, cy: 360, z: 1 }, cap: { n: '', title: 'One Nomad, five audiences.', sub: 'Travellers, companies, universities, experts, mentors.' } },
  { kind: 'app', t0: 39.72, t1: 40.04, scene: 'landing', from: 3.6, whip: 0.1, cam: { cx: 640, cy: 360, z: 1 }, cap: { n: '', title: 'One Nomad, five audiences.', sub: 'Travellers, companies, universities, experts, mentors.' } },
  { kind: 'app', t0: 40.04, t1: 40.36, scene: 'landing', from: 5.6, whip: 0.1, cam: { cx: 640, cy: 360, z: 1 }, cap: { n: '', title: 'One Nomad, five audiences.', sub: 'Travellers, companies, universities, experts, mentors.' } },
  { kind: 'app', t0: 40.36, t1: 40.68, scene: 'landing', from: 8.6, whip: 0.1, cam: { cx: 640, cy: 360, z: 1 }, cap: { n: '', title: 'One Nomad, five audiences.', sub: 'Travellers, companies, universities, experts, mentors.' } },
  { kind: 'app', t0: 40.68, t1: 41.00, scene: 'landing', from: 11.35, whip: 0.1, cam: { cx: 640, cy: 360, z: 1 }, cap: { n: '', title: 'One Nomad, five audiences.', sub: 'Travellers, companies, universities, experts, mentors.' } },
  { kind: 'mosaic', t0: 41.0, t1: 41.8, cap: { n: '', title: 'Everyone on the same page.' } },
  { kind: 'app', t0: 41.8, t1: 44.0, scene: 'uni', from: 0.4, fromTile: 0, cap: { n: '10', title: 'Universities', sub: 'see which students are stuck, before the TIE window closes.' } },
  { kind: 'app', t0: 44.0, t1: 46.2, scene: 'company', from: 0.5, cap: { n: '11', title: 'Employers', sub: 'track every permit and renewal. HR signs.' } },
  { kind: 'app', t0: 46.2, t1: 48.4, scene: 'expert', from: 3.0, cap: { n: '12', title: 'Experts', sub: 'review and approve each file before signature.' } },
  { kind: 'app', t0: 48.4, t1: 50.6, scene: 'mentor', from: 0.4, cap: { n: '13', title: 'Mentors', sub: 'guide the next students, and earn for it.' } },
  { kind: 'app', t0: 50.6, t1: 53.7, scene: 'sign', from: 11.6, stamp: true, cap: { n: '', title: 'Resolved.', sub: 'On to the next one.' } },
  { kind: 'close', t0: 53.7, t1: 60 },
];
export const tiles = ['uni', 'company', 'expert', 'mentor'];
export const autopilotChips = ['EX-17 filled', 'Photo verified', 'Fee 790-012 paid', 'Appointment booked'];
