"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { DEMO_EMAIL, normEmail, useSession, type MentorOffer, type MentorProfile, type Session } from "@/lib/session";
import { getMentor } from "@/lib/mentors";

/* ------------------------------------------------------------------ */
/* Rates. The pitch does not define mentor pay: every number the       */
/* space shows comes from this one object, and the UI labels it once.  */
/* ------------------------------------------------------------------ */

export const RATES = {
  /** Per active First Class mentee, per month. */
  perMenteeMonth: 6,
  /** Per completed session. */
  perSession: 10,
  /** Sessions per mentee per month that are paid. */
  maxPaidSessionsPerMenteeMonth: 2,
  /** Per referred student who activates. */
  perActivation: 5,
  /** Extra when a referral subscribes to a paid plan. */
  perSubscription: 15,
  /** Payout day of the month, for the previous month. */
  payoutDay: 5,
} as const;

/** Example price of First Class, as in the pitch. */
export const FIRST_CLASS = { studies: 24.99, work: 39.99 } as const;
/** How many active mentees one mentor takes at once. */
export const MAX_MENTEES = 6;

/* ------------------------------ dates ------------------------------ */

const pad = (n: number) => String(n).padStart(2, "0");
export const isoDate = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const parseIso = (s: string) => {
  const [y, m, d] = s.slice(0, 10).split("-").map(Number);
  return new Date(y, m - 1, d);
};
export const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
export const monthStart = (d: Date, offset = 0) => new Date(d.getFullYear(), d.getMonth() + offset, 1);
export const monthKey = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}`;
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
export const monthName = (d: Date) => MONTHS[d.getMonth()];
export const monthLabel = (d: Date) => `${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
export const shortMonth = (d: Date) => MONTHS[d.getMonth()].slice(0, 3);
/** "28 November" */
export const dayMonth = (s: string | Date) => {
  const d = typeof s === "string" ? parseIso(s) : s;
  return `${d.getDate()} ${MONTHS[d.getMonth()]}`;
};
/** "Saturday, 28 November" */
export const longDay = (s: string | Date) => {
  const d = typeof s === "string" ? parseIso(s) : s;
  return `${DAYS[d.getDay()]}, ${d.getDate()} ${MONTHS[d.getMonth()]}`;
};
/** "today", "tomorrow", "in 6 days", "3 days ago" */
export function relDay(s: string, now: Date): string {
  const a = parseIso(s).getTime();
  const b = parseIso(isoDate(now)).getTime();
  const n = Math.round((a - b) / 86400000);
  if (n === 0) return "today";
  if (n === 1) return "tomorrow";
  if (n === -1) return "yesterday";
  return n > 0 ? `in ${n} days` : `${-n} days ago`;
}
export const eur = (n: number) => `€${n.toLocaleString("en-GB", { maximumFractionDigits: 0 })}`;

/* ------------------------------ types ------------------------------ */

export type Plan = "studies" | "work";

export interface Mentee {
  id: string;
  name: string;
  face: number;
  passport: string;
  city: string;
  university: string;
  purpose: "study" | "work";
  plan: Plan;
  /** ISO date First Class started. */
  since: string;
  /** ISO date First Class ended, if it did. */
  until?: string;
  done: number;
  total: number;
  stage: string;
  deadline?: { label: string; date: string };
  /** Procedures this mentee still has ahead, ids as in lib/mentors. */
  ahead: string[];
}

export interface MatchRequest {
  id: string;
  name: string;
  face: number;
  passport: string;
  city: string;
  university: string;
  purpose: "study" | "work";
  arrival: string;
  message: string;
  asks: string[];
  received: string;
  reasons: string[];
}

export interface SessionRec {
  id: string;
  menteeId: string;
  date: string;
  minutes: number;
  topic: string;
  notes?: string;
  status: "scheduled" | "completed";
}

export type ReferralStatus = "invited" | "signed_up" | "activated" | "subscribed";

export interface Referral {
  id: string;
  name: string;
  face: number;
  via: "link" | "campus" | "email";
  invited: string;
  signedUp?: string;
  activated?: string;
  subscribed?: string;
}

export interface Msg {
  from: "me" | "them";
  text: string;
  ts: string;
}

/** What the person changed. Seeded demo data lives in code and is never written. */
export interface MentorState {
  decisions: Record<string, { decision: "accepted" | "declined"; at: string }>;
  loggedSessions: SessionRec[];
  doneSessions: string[];
  referrals: Referral[];
  notes: Record<string, { text: string; at: string }[]>;
  messages: Record<string, Msg[]>;
  profile: { bio?: string; open?: boolean; procedures?: string[] };
}

const EMPTY: MentorState = { decisions: {}, loggedSessions: [], doneSessions: [], referrals: [], notes: {}, messages: {}, profile: {} };

/* ------------------------------ seeds ------------------------------ */

const TOPICS = ["TIE appointment prep", "Flat deposit and contract", "Bank account options", "Padrón paperwork", "Student visa questions", "First month in Madrid", "What HR asks for in the work switch"];

interface MenteeSeed extends Omit<Mentee, "since" | "until" | "deadline"> {
  sinceMonths: number;
  sinceDay: number;
  untilMonths?: number;
  deadline?: { label: string; inDays: number };
}

const MENTEE_SEEDS: MenteeSeed[] = [
  { id: "ximena-torres", name: "Ximena Torres", face: 1, passport: "Mexico", city: "Madrid", university: "Universidad Complutense", purpose: "study", plan: "studies", sinceMonths: 5, sinceDay: 3, done: 7, total: 9, stage: "TIE fingerprints", deadline: { label: "TIE fingerprint appointment", inDays: 6 }, ahead: ["tie"] },
  { id: "diego-salazar", name: "Diego Salazar", face: 9, passport: "Mexico", city: "Madrid", university: "Universidad Carlos III de Madrid", purpose: "study", plan: "studies", sinceMonths: 4, sinceDay: 12, done: 5, total: 9, stage: "Padrón registration", deadline: { label: "Padrón appointment at the district office", inDays: 3 }, ahead: ["empadronamiento", "tie"] },
  { id: "paola-nunez", name: "Paola Núñez", face: 3, passport: "Mexico", city: "Madrid", university: "Universidad Politécnica de Madrid", purpose: "work", plan: "work", sinceMonths: 3, sinceDay: 7, done: 5, total: 8, stage: "Study-to-work switch", deadline: { label: "Work permit filing window closes", inDays: 21 }, ahead: ["study-to-work", "social-security"] },
  { id: "mateo-fuentes", name: "Mateo Fuentes", face: 11, passport: "Mexico", city: "Madrid", university: "Universidad Pontificia Comillas – ICAI", purpose: "study", plan: "studies", sinceMonths: 2, sinceDay: 20, done: 3, total: 9, stage: "Bank account", deadline: { label: "Bank appointment", inDays: 10 }, ahead: ["bank", "empadronamiento", "tie"] },
  { id: "renata-cabrera", name: "Renata Cabrera", face: 6, passport: "Mexico", city: "Madrid", university: "Universidad Pontificia Comillas – ICAI", purpose: "study", plan: "studies", sinceMonths: 1, sinceDay: 14, done: 2, total: 9, stage: "Finding a flat", deadline: { label: "Flat viewing to confirm", inDays: 2 }, ahead: ["accommodation", "empadronamiento", "tie"] },
  { id: "julian-ortega", name: "Julián Ortega", face: 2, passport: "Mexico", city: "Madrid", university: "IE University", purpose: "study", plan: "studies", sinceMonths: 5, sinceDay: 9, untilMonths: 2, done: 9, total: 9, stage: "All steps done", ahead: [] },
];

function menteesSeed(now: Date): Mentee[] {
  return MENTEE_SEEDS.map(({ sinceMonths, sinceDay, untilMonths, deadline, ...m }) => ({
    ...m,
    since: isoDate(new Date(now.getFullYear(), now.getMonth() - sinceMonths, sinceDay)),
    until: untilMonths !== undefined ? isoDate(new Date(now.getFullYear(), now.getMonth() - untilMonths, 18)) : undefined,
    deadline: deadline ? { label: deadline.label, date: isoDate(addDays(now, deadline.inDays)) } : undefined,
  }));
}

function sessionsSeed(now: Date, mentees: Mentee[]): SessionRec[] {
  const out: SessionRec[] = [];
  const today = isoDate(now);
  const COUNT = [1, 2, 2, 1, 3, 2];
  mentees.forEach((m, i) => {
    const s = parseIso(m.since);
    const end = m.until ? parseIso(m.until) : now;
    for (let d = new Date(s.getFullYear(), s.getMonth(), 1); d <= end; d = new Date(d.getFullYear(), d.getMonth() + 1, 1)) {
      const k = (d.getFullYear() * 12 + d.getMonth() + i) % COUNT.length;
      const n = COUNT[k];
      for (let j = 0; j < n; j++) {
        const day = Math.min(27, 4 + j * 8 + i * 2 + (d.getMonth() % 3));
        const date = isoDate(new Date(d.getFullYear(), d.getMonth(), day));
        if (date < m.since || (m.until && date > m.until) || date >= today) continue;
        out.push({ id: `seed-${m.id}-${date}`, menteeId: m.id, date, minutes: 30 + ((i + j) % 3) * 15, topic: TOPICS[(i + j + d.getMonth()) % TOPICS.length], status: "completed" });
      }
    }
  });
  // Upcoming calls with the active mentees.
  mentees
    .filter((m) => !m.until)
    .slice(0, 4)
    .forEach((m, i) => {
      out.push({ id: `up-${m.id}`, menteeId: m.id, date: isoDate(addDays(now, 1 + i * 3)), minutes: 30, topic: m.deadline ? `Before: ${m.deadline.label.toLowerCase()}` : TOPICS[i], status: "scheduled" });
    });
  return out;
}

const REFERRAL_SEEDS: { name: string; face: number; via: Referral["via"]; invited: number; signedUp?: number; activated?: number; subscribed?: number }[] = [
  { name: "Andrea Barragán", face: 12, via: "campus", invited: 150, signedUp: 148, activated: 141, subscribed: 128 },
  { name: "Andrés Mejía", face: 17, via: "link", invited: 118, signedUp: 117, activated: 110, subscribed: 96 },
  { name: "Fernanda Lozano", face: 13, via: "link", invited: 92, signedUp: 90, activated: 84 },
  { name: "Joaquín Ríos", face: 8, via: "campus", invited: 61, signedUp: 60, activated: 52 },
  { name: "Valeria Peña", face: 18, via: "link", invited: 33, signedUp: 31, activated: 20 },
  { name: "Emiliano Cruz", face: 14, via: "campus", invited: 14, signedUp: 12 },
  { name: "Sofía Aguilar", face: 4, via: "link", invited: 9, signedUp: 6 },
  { name: "Tomás Herrera", face: 20, via: "email", invited: 5 },
  { name: "Isabella Gómez", face: 10, via: "email", invited: 2 },
];

function referralsSeed(now: Date): Referral[] {
  const at = (n?: number) => (n === undefined ? undefined : isoDate(addDays(now, -n)));
  return REFERRAL_SEEDS.map((r, i) => ({ id: `ref-${i}`, name: r.name, face: r.face, via: r.via, invited: at(r.invited)!, signedUp: at(r.signedUp), activated: at(r.activated), subscribed: at(r.subscribed) }));
}

interface RequestSeed {
  id: string;
  name: string;
  face: number;
  uniKey: string;
  university: string;
  purpose: "study" | "work";
  arrival: string;
  message: string;
  asks: string[];
  daysAgo: number;
}

const REQUEST_SEEDS: RequestSeed[] = [
  { id: "req-lorena", name: "Lorena Vidal", face: 19, uniKey: "comillas", university: "Universidad Pontificia Comillas – ICAI", purpose: "study", arrival: "Arrives in three weeks", message: "Hi! I start at ICAI in January and the TIE appointment worries me most. Could we talk this week?", asks: ["student-visa", "tie"], daysAgo: 1 },
  { id: "req-bruno", name: "Bruno Castañeda", face: 21, uniKey: "carlos iii", university: "Universidad Carlos III de Madrid", purpose: "study", arrival: "Arrives in five weeks", message: "I am looking for a flat from abroad and I keep seeing offers that want a deposit first. How did you do it?", asks: ["accommodation", "empadronamiento"], daysAgo: 2 },
  { id: "req-ines", name: "Inés Montoya", face: 15, uniKey: "politécnica", university: "Universidad Politécnica de Madrid", purpose: "work", arrival: "Already in Madrid", message: "I have a job offer and my student stay ends in spring. What did HR ask you for?", asks: ["study-to-work", "social-security"], daysAgo: 3 },
];

function requestsSeed(now: Date, p: MentorProfile, nationality: string): MatchRequest[] {
  void nationality;
  const uni = p.university.toLowerCase();
  return REQUEST_SEEDS.map((r) => ({
    id: r.id,
    name: r.name,
    face: r.face,
    passport: p.fromCountry || "Mexico",
    city: p.city || "Madrid",
    university: r.university,
    purpose: r.purpose,
    arrival: r.arrival,
    message: r.message,
    asks: r.asks,
    received: isoDate(addDays(now, -r.daysAgo)),
    reasons: ["Same passport", "Same city", ...(uni.includes(r.uniKey) ? ["Same university"] : []), ...(r.purpose === "work" ? ["Moving from study to work"] : [])],
  }));
}

const MSG_SEEDS: Record<string, [from: "me" | "them", text: string, daysAgo: number][]> = {
  "ximena-torres": [
    ["them", "I booked the cita for the fingerprints, thank you! Do I bring the EX-17 printed or on my phone?", 2],
    ["me", "Printed, and the Modelo 790 receipt with it. Print two copies, they keep one.", 2],
  ],
  "diego-salazar": [["them", "The district office has no slots until next week. Is it worth trying another district?", 1]],
  "paola-nunez": [["them", "HR asked for my signed contract and the company tax number. Is that all?", 4]],
  "mateo-fuentes": [["me", "How did the call with the bank go?", 3]],
  "renata-cabrera": [["them", "Two of the flats asked for the deposit before a viewing. Sending you the links.", 0]],
};

/* --------------------------- model building ------------------------- */

export interface Model {
  isDemo: boolean;
  mentor: MentorProfile;
  offers: { mentoring: boolean; ambassador: boolean };
  now: Date;
  mentees: Mentee[];
  activeMentees: Mentee[];
  requests: MatchRequest[];
  pendingRequests: MatchRequest[];
  sessions: SessionRec[];
  upcoming: SessionRec[];
  referrals: Referral[];
  earnings: Earnings;
}

export interface Line {
  id: "mentees" | "sessions" | "activations" | "subscriptions";
  label: string;
  qty: number;
  rate: number;
  amount: number;
  note?: string;
}

export interface MonthStatement {
  key: string;
  label: string;
  start: string;
  lines: Line[];
  total: number;
  bySource: { mentees: number; sessions: number; referrals: number };
  status: "paid" | "pending";
  /** True while the month is not over. */
  open: boolean;
  payoutDate: string;
  reference: string;
  /** Sessions over the monthly limit that were not paid. */
  unpaidSessions: number;
}

export interface Earnings {
  months: MonthStatement[];
  current: MonthStatement;
  paidTotal: number;
  pendingTotal: number;
  nextPayout?: { date: string; amount: number; label: string };
  paidMonths: MonthStatement[];
}

const inMonth = (iso: string | undefined, start: Date) => !!iso && iso >= isoDate(start) && iso < isoDate(monthStart(start, 1));

export function statementFor(start: Date, now: Date, mentees: Mentee[], sessions: SessionRec[], referrals: Referral[]): MonthStatement {
  const end = monthStart(start, 1);
  const startIso = isoDate(start);
  const endIso = isoDate(end);
  const active = mentees.filter((m) => m.since < endIso && (!m.until || m.until >= startIso));
  const done = sessions.filter((s) => s.status === "completed" && inMonth(s.date, start)).sort((a, b) => a.date.localeCompare(b.date));
  const perMentee: Record<string, number> = {};
  let paidSessions = 0;
  let unpaid = 0;
  for (const s of done) {
    perMentee[s.menteeId] = (perMentee[s.menteeId] ?? 0) + 1;
    if (perMentee[s.menteeId] <= RATES.maxPaidSessionsPerMenteeMonth) paidSessions++;
    else unpaid++;
  }
  const act = referrals.filter((r) => inMonth(r.activated, start)).length;
  const sub = referrals.filter((r) => inMonth(r.subscribed, start)).length;
  const all: Line[] = [
    { id: "mentees", label: "Active First Class mentees", qty: active.length, rate: RATES.perMenteeMonth, amount: active.length * RATES.perMenteeMonth },
    { id: "sessions", label: "Completed sessions", qty: paidSessions, rate: RATES.perSession, amount: paidSessions * RATES.perSession, note: unpaid ? `${unpaid} more over the limit of ${RATES.maxPaidSessionsPerMenteeMonth} per mentee, not paid` : undefined },
    { id: "activations", label: "Referred students who activated", qty: act, rate: RATES.perActivation, amount: act * RATES.perActivation },
    { id: "subscriptions", label: "Referrals who subscribed to a paid plan", qty: sub, rate: RATES.perSubscription, amount: sub * RATES.perSubscription },
  ];
  const lines = all.filter((l) => l.qty > 0);
  const payout = new Date(start.getFullYear(), start.getMonth() + 1, RATES.payoutDay);
  const payoutDate = isoDate(payout);
  const total = lines.reduce((a, l) => a + l.amount, 0);
  return {
    key: monthKey(start),
    label: monthLabel(start),
    start: startIso,
    lines,
    total,
    bySource: { mentees: all[0].amount, sessions: all[1].amount, referrals: all[2].amount + all[3].amount },
    status: payoutDate <= isoDate(now) ? "paid" : "pending",
    open: endIso > isoDate(now),
    payoutDate,
    reference: `NMD-${start.getFullYear()}${pad(start.getMonth() + 1)}-${String(Math.abs(hash(monthKey(start))) % 9000 + 1000)}`,
    unpaidSessions: unpaid,
  };
}

export function earningsFor(now: Date, mentees: Mentee[], sessions: SessionRec[], referrals: Referral[], monthsBack = 6): Earnings {
  const months: MonthStatement[] = [];
  for (let i = monthsBack - 1; i >= 0; i--) months.push(statementFor(monthStart(now, -i), now, mentees, sessions, referrals));
  const current = months[months.length - 1];
  const paidMonths = months.filter((m) => m.status === "paid" && m.total > 0);
  const pending = months.filter((m) => m.status === "pending" && m.total > 0);
  const next = pending[0];
  return {
    months,
    current,
    paidMonths,
    paidTotal: paidMonths.reduce((a, m) => a + m.total, 0),
    pendingTotal: pending.reduce((a, m) => a + m.total, 0),
    nextPayout: next ? { date: next.payoutDate, amount: next.total, label: next.label } : undefined,
  };
}

function hash(s: string): number {
  let h = 0;
  for (const c of s) h = (h * 31 + c.charCodeAt(0)) | 0;
  return h;
}

/** Stable face index (0..21) from a name. */
export const faceFor = (name: string) => Math.abs(hash(name)) % 22;
/** The face of the signed-in mentor: Camila has her own, everyone else is picked from the name. */
export const avatarFor = (name: string) => (name === "Camila Herrera" ? 1 : faceFor(name));

export function offersOf(o: MentorOffer) {
  return { mentoring: o === "mentor" || o === "both", ambassador: o === "ambassador" || o === "both" };
}

/** Ids of completed sessions that are over the monthly limit for their mentee, so they are not paid. */
export function overLimit(sessions: SessionRec[]): Set<string> {
  const count: Record<string, number> = {};
  const out = new Set<string>();
  for (const s of [...sessions].filter((x) => x.status === "completed").sort((a, b) => a.date.localeCompare(b.date))) {
    const k = s.menteeId + s.date.slice(0, 7);
    count[k] = (count[k] ?? 0) + 1;
    if (count[k] > RATES.maxPaidSessionsPerMenteeMonth) out.add(s.id);
  }
  return out;
}

export const TOPIC_IDEAS = TOPICS;

export function referralStatus(r: Referral): ReferralStatus {
  return r.subscribed ? "subscribed" : r.activated ? "activated" : r.signedUp ? "signed_up" : "invited";
}
export const REFERRAL_LABEL: Record<ReferralStatus, string> = { invited: "Invited", signed_up: "Signed up", activated: "Activated", subscribed: "Subscribed" };
export const REFERRAL_TONE: Record<ReferralStatus, "idle" | "accent" | "ok"> = { invited: "idle", signed_up: "accent", activated: "ok", subscribed: "ok" };
export const referralEarned = (r: Referral) => (r.activated ? RATES.perActivation : 0) + (r.subscribed ? RATES.perSubscription : 0);

export const PROC_LABEL: Record<string, string> = {
  "student-visa": "Student visa",
  "criminal-record": "Criminal record and legalisation",
  accommodation: "Finding a flat",
  empadronamiento: "Padrón registration",
  tie: "TIE",
  bank: "Bank account",
  "health-insurance": "Health insurance",
  "study-to-work": "Study-to-work switch",
  "social-security": "Social Security number",
};

export function buildModel(session: Session, state: MentorState, now: Date): Model {
  const email = normEmail(session.email);
  const isDemo = email === DEMO_EMAIL;
  const mentor: MentorProfile = session.mentor ?? { fromCountry: "", city: "", university: session.orgName, year: "", languages: [], offer: "both" };
  const offers = offersOf(mentor.offer);

  const seedMentees = isDemo ? menteesSeed(now) : [];
  const allRequests = offers.mentoring ? requestsSeed(now, mentor, "") : [];
  const accepted = allRequests.filter((r) => state.decisions[r.id]?.decision === "accepted");
  const fromRequests: Mentee[] = accepted.map((r) => ({
    id: r.id,
    name: r.name,
    face: r.face,
    passport: r.passport,
    city: r.city,
    university: r.university,
    purpose: r.purpose,
    plan: r.purpose === "work" ? "work" : "studies",
    since: state.decisions[r.id].at.slice(0, 10),
    done: 0,
    total: r.purpose === "work" ? 8 : 9,
    stage: r.purpose === "work" ? "Study-to-work switch" : "Student visa",
    deadline: { label: "First call with you", date: isoDate(addDays(parseIso(state.decisions[r.id].at), 3)) },
    ahead: r.asks,
  }));
  const mentees = offers.mentoring ? [...seedMentees, ...fromRequests] : [];
  const sessions = [...(isDemo && offers.mentoring ? sessionsSeed(now, seedMentees) : []), ...state.loggedSessions]
    .map((s) => (s.status === "scheduled" && state.doneSessions.includes(s.id) ? { ...s, status: "completed" as const } : s))
    .sort((a, b) => a.date.localeCompare(b.date));
  const referrals = offers.ambassador ? [...(isDemo ? referralsSeed(now) : []), ...state.referrals] : [];
  const today = isoDate(now);
  return {
    isDemo,
    mentor,
    offers,
    now,
    mentees,
    activeMentees: mentees.filter((m) => !m.until),
    requests: allRequests,
    pendingRequests: allRequests.filter((r) => !state.decisions[r.id]),
    sessions,
    upcoming: sessions.filter((s) => s.status === "scheduled" && s.date >= today),
    referrals,
    earnings: earningsFor(now, mentees, sessions, referrals),
  };
}

/** The mentor entry from lib/mentors for the demo account, to show the real procedures. */
export function demoMentorEntry(isDemo: boolean) {
  return isDemo ? getMentor("camila-herrera") : undefined;
}

/** Seed conversation for a mentee, plus whatever was sent since. */
export function messagesFor(menteeId: string, state: MentorState, now: Date, isDemo: boolean): Msg[] {
  const seeds = isDemo ? (MSG_SEEDS[menteeId] ?? []) : [];
  const base: Msg[] = seeds.map(([from, text, d]) => ({ from, text, ts: addDays(now, -d).toISOString() }));
  return [...base, ...(state.messages[menteeId] ?? [])];
}

/* ------------------------------ storage ----------------------------- */

const keyFor = (email: string) => `nomad-mentor:${normEmail(email)}`;
const EVT = "nomad-mentor-change";

function read(email: string): MentorState {
  try {
    const raw = localStorage.getItem(keyFor(email));
    if (raw) return { ...EMPTY, ...(JSON.parse(raw) as Partial<MentorState>) };
  } catch {}
  return EMPTY;
}

/** Mentor-space state of the signed-in account, saved per email in localStorage. `model` is null until the session and storage are read. */
export function useMentorSpace() {
  const { session, ready } = useSession();
  const email = session?.space === "mentor" ? session.email : null;
  const [state, setState] = useState<MentorState>(EMPTY);
  const [loaded, setLoaded] = useState(false);
  const [now, setNow] = useState<Date>(() => new Date());

  useEffect(() => {
    if (!email) {
      setLoaded(false);
      return;
    }
    const sync = () => {
      setState(read(email));
      setNow(new Date());
    };
    sync();
    setLoaded(true);
    window.addEventListener(EVT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(EVT, sync);
      window.removeEventListener("storage", sync);
    };
  }, [email]);

  const update = useCallback(
    (fn: (s: MentorState) => MentorState) => {
      if (!email) return;
      const next = fn(read(email));
      try {
        localStorage.setItem(keyFor(email), JSON.stringify(next));
      } catch {}
      window.dispatchEvent(new Event(EVT));
    },
    [email],
  );

  const model = useMemo(() => (session && email && loaded ? buildModel(session, state, now) : null), [session, email, loaded, state, now]);
  return { session, ready, model, state, update, now };
}

/* ---------------------------- referral link ------------------------- */

export function referralCode(name: string): string {
  const first = name.normalize("NFD").replace(/[̀-ͯ]/g, "").split(" ")[0].toLowerCase().replace(/[^a-z]/g, "") || "nomad";
  return `${first}${String(Math.abs(hash(name)) % 90 + 10)}`;
}

/** A square of dark and light cells with the three corner markers of a QR code. A drawing, not a scannable code. */
export function codeMatrix(seed: string, size = 25): boolean[][] {
  let x = Math.abs(hash(seed)) || 7;
  const rnd = () => {
    x ^= x << 13;
    x ^= x >>> 17;
    x ^= x << 5;
    return (x >>> 0) / 4294967296;
  };
  const m = Array.from({ length: size }, () => Array.from({ length: size }, () => rnd() > 0.52));
  const finder = (r: number, c: number) => {
    for (let i = -1; i <= 7; i++)
      for (let j = -1; j <= 7; j++) {
        const rr = r + i;
        const cc = c + j;
        if (rr < 0 || cc < 0 || rr >= size || cc >= size) continue;
        const edge = i === -1 || j === -1 || i === 7 || j === 7;
        const ring = i === 0 || j === 0 || i === 6 || j === 6;
        const core = i >= 2 && i <= 4 && j >= 2 && j <= 4;
        m[rr][cc] = !edge && (ring || core);
      }
  };
  finder(0, 0);
  finder(0, size - 7);
  finder(size - 7, 0);
  return m;
}
