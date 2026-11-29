"use client";

import { useCallback, useEffect, useState } from "react";

/** The five private spaces of Nomad. A demo session lives in localStorage; credentials are checked client-side (demo only). */
export type Space = "traveller" | "university" | "company" | "expert" | "mentor";

/** What a mentor or campus ambassador offers. */
export type MentorOffer = "mentor" | "ambassador" | "both";

/** The move a mentor made, asked once in setup. */
export interface MentorProfile {
  fromCountry: string;
  city: string;
  university: string;
  year: string;
  languages: string[];
  offer: MentorOffer;
}

export interface Session {
  space: Space;
  email: string;
  orgName: string;
  userName: string;
  /** Job title or speciality, shown under the name in the partner shells. */
  role?: string;
  /** Number of foreign employees, optional company setup answer. */
  foreignEmployees?: number;
  /** True until the short setup screen (organisation, name, role) has been completed. */
  needsSetup?: boolean;
  /** Mentor space only: the move they made and what they offer. */
  mentor?: MentorProfile;
}

export interface DemoAccount {
  orgName: string;
  userName: string;
  role: string;
}

export interface SpaceInfo {
  id: Space;
  /** Name of the space on the gateway. */
  label: string;
  /** Short name for pickers. */
  short: string;
  /** Who it is for. */
  who: string;
  blurb: string;
  href: string;
  accounts: DemoAccount[];
}

export const SESSION_KEY = "nomad-session";
const EVENT = "nomad-session-change";

export const SPACES: SpaceInfo[] = [
  {
    id: "traveller",
    label: "Traveller",
    short: "Traveller",
    who: "Your move",
    blurb: "Your plan, your documents and your Autopilot for moving abroad.",
    href: "/home",
    accounts: [{ orgName: "Nomad", userName: "Valentina Ríos", role: "Moving to Madrid" }],
  },
  {
    id: "university",
    label: "University",
    short: "University",
    who: "International office",
    blurb: "See which incoming students have activated Nomad and who is about to miss a deadline.",
    href: "/office",
    accounts: [{ orgName: "Universidad Pontificia Comillas – ICAI", userName: "Carmen Ortega", role: "International Office" }],
  },
  {
    id: "company",
    label: "Company",
    short: "Company",
    who: "HR and mobility",
    blurb: "Permits, renewals and deadlines for every foreign employee, with HR signing each file.",
    href: "/employer",
    accounts: [{ orgName: "Lumen Labs Madrid", userName: "Marta Ruiz", role: "HR director" }],
  },
  {
    id: "expert",
    label: "Nomad expert",
    short: "Expert",
    who: "Internal console",
    blurb: "For the lawyers and gestores who validate the work Autopilot prepares.",
    href: "/expert",
    accounts: [
      { orgName: "Nomad Expert Console", userName: "Elena Navarro", role: "Immigration lawyer" },
      { orgName: "Nomad Expert Console", userName: "Andrés Pons", role: "Gestor" },
    ],
  },
  {
    id: "mentor",
    label: "Mentors and ambassadors",
    short: "Mentor",
    who: "Community",
    blurb: "Guide the student who follows your route, bring students in from your campus and see what you earn.",
    href: "/mentor",
    accounts: [{ orgName: "Comillas ICAI", userName: "Camila Herrera", role: "Mentor and campus ambassador" }],
  },
];

/** The demo mentor (Camila Herrera in lib/mentors): Mexico to Madrid, Comillas ICAI. */
export const DEMO_MENTOR: MentorProfile = { fromCountry: "Mexico", city: "Madrid", university: "Universidad Pontificia Comillas – ICAI", year: "2025", languages: ["Spanish", "English"], offer: "both" };

export const spaceInfo = (id: Space) => SPACES.find((s) => s.id === id)!;

export function readSession(): Session | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const s = JSON.parse(raw) as Session;
    if (s && SPACES.some((x) => x.id === s.space) && typeof s.userName === "string" && typeof s.orgName === "string" && typeof s.email === "string") {
      // Demo sessions always use the current demo names, so renamed demo people never linger from an old session.
      if (s.email === "demo@nomad.es" && s.space !== "traveller") {
        const accounts = SPACES.find((x) => x.id === s.space)!.accounts;
        if (!accounts.some((a) => a.userName === s.userName)) {
          const a = accounts[0];
          return { ...s, orgName: a.orgName, userName: a.userName, role: a.role ?? s.role };
        }
      }
      return s;
    }
  } catch {}
  return null;
}

/** Space name aliases accepted in `?space=`. */
export function parseSpace(raw: string | null | undefined): Space {
  const q = (raw ?? "").toLowerCase();
  const alias = q === "employer" || q === "business" ? "company" : q === "office" || q === "universities" ? "university" : q === "experts" ? "expert" : q === "mentors" || q === "ambassador" || q === "ambassadors" || q === "campus" ? "mentor" : q === "travellers" ? "traveller" : q;
  return SPACES.some((x) => x.id === alias) ? (alias as Space) : "traveller";
}

export function writeSession(s: Session | null) {
  try {
    if (s) localStorage.setItem(SESSION_KEY, JSON.stringify(s));
    else localStorage.removeItem(SESSION_KEY);
  } catch {}
  window.dispatchEvent(new Event(EVENT));
}

/** Demo session, kept in sync across components and tabs. `ready` is false until localStorage has been read. */
export function useSession() {
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const sync = () => setSession(readSession());
    sync();
    setReady(true);
    window.addEventListener(EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);
  const signIn = useCallback((s: Session) => writeSession(s), []);
  const signOut = useCallback(() => writeSession(null), []);
  return { session, ready, signIn, signOut };
}

export function updateSession(patch: Partial<Session>) {
  const cur = readSession();
  if (cur) writeSession({ ...cur, ...patch });
}

/* ------------------------------------------------------------------ */
/* Demo authentication.                                                */
/* This is a static site, so credentials are checked in the browser.   */
/* Hashing the password only keeps the plaintext out of the code and   */
/* out of localStorage. It is demo-only and NOT real security.         */
/* ------------------------------------------------------------------ */

export const DEMO_EMAIL = "demo@nomad.es";
export const FRESH_EMAIL = "onboarding@nomad.es";
/** SHA-256 of the shared demo password. */
const DEMO_HASH = "8f36472b6d1939c97fc5e03573674156040dd643273804b3ca8c09bfa11f2753";
export const ACCOUNTS_KEY = "nomad-accounts";

export async function sha256(text: string): Promise<string> {
  if (typeof crypto === "undefined" || !crypto.subtle) throw new Error("no-crypto");
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, "0")).join("");
}

export interface SpaceProfile {
  orgName: string;
  userName: string;
  role?: string;
  foreignEmployees?: number;
  mentor?: MentorProfile;
}

export interface LocalAccount {
  name: string;
  hash: string;
  createdAt: string;
  /** Result of each space's setup, so signing in again goes straight in. */
  profiles: Partial<Record<Space, SpaceProfile>>;
}

function readAccounts(): Record<string, LocalAccount> {
  try {
    const raw = localStorage.getItem(ACCOUNTS_KEY);
    if (raw) return JSON.parse(raw) as Record<string, LocalAccount>;
  } catch {}
  return {};
}

function writeAccounts(a: Record<string, LocalAccount>) {
  try {
    localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(a));
  } catch {}
}

export const normEmail = (e: string) => e.trim().toLowerCase();

export type AuthKind = "demo" | "fresh" | "account";
export interface Auth {
  kind: AuthKind;
  email: string;
  name: string;
}

/** Returns who the credentials belong to, or null when they are wrong. */
export async function authenticate(emailRaw: string, password: string): Promise<Auth | null> {
  const email = normEmail(emailRaw);
  const hash = await sha256(password);
  if (email === DEMO_EMAIL || email === FRESH_EMAIL) {
    if (hash !== DEMO_HASH) return null;
    return email === DEMO_EMAIL ? { kind: "demo", email, name: "Valentina Ríos" } : { kind: "fresh", email, name: "Traveller" };
  }
  const acc = readAccounts()[email];
  if (acc && acc.hash === hash) return { kind: "account", email, name: acc.name };
  return null;
}

export async function createAccount(name: string, emailRaw: string, password: string): Promise<{ ok: true; auth: Auth } | { ok: false; error: string }> {
  const email = normEmail(emailRaw);
  const all = readAccounts();
  if (email === DEMO_EMAIL || email === FRESH_EMAIL || all[email]) return { ok: false, error: "An account with this email already exists. Sign in instead." };
  all[email] = { name: name.trim(), hash: await sha256(password), createdAt: new Date().toISOString(), profiles: {} };
  writeAccounts(all);
  return { ok: true, auth: { kind: "account", email, name: name.trim() } };
}

export function saveSpaceProfile(email: string, space: Space, p: SpaceProfile) {
  const all = readAccounts();
  const acc = all[normEmail(email)];
  if (!acc) return;
  acc.profiles[space] = p;
  writeAccounts(all);
}

/** What the traveller store should do when someone signs in. */
export type StoreMode = "valentina" | "fresh" | "restore";

export interface Entry {
  session: Session;
  /** Where to go right after signing in. */
  dest: string;
  store: StoreMode;
}

/** Decides session, destination and traveller data for an authenticated person entering a space. */
export function enter(auth: Auth, space: Space, isNew = false): Entry {
  const info = spaceInfo(space);
  const base = { space, email: auth.email };
  if (auth.kind === "demo") {
    const a = info.accounts[0];
    return { session: { ...base, orgName: a.orgName, userName: a.userName, role: a.role, ...(space === "mentor" ? { mentor: DEMO_MENTOR } : {}) }, dest: info.href, store: space === "traveller" ? "valentina" : "restore" };
  }
  if (auth.kind === "fresh") {
    if (space === "traveller") return { session: { ...base, orgName: "Nomad", userName: auth.name }, dest: "/onboarding", store: "fresh" };
    return { session: { ...base, orgName: "", userName: "", needsSetup: true }, dest: "/setup", store: "restore" };
  }
  const saved = readAccounts()[auth.email]?.profiles[space];
  if (space === "traveller") {
    let hasPlan = false;
    try {
      hasPlan = !isNew && !!JSON.parse(localStorage.getItem(`nomad-v1:${auth.email}`) ?? "null")?.profile;
    } catch {}
    return { session: { ...base, orgName: "Nomad", userName: auth.name }, dest: hasPlan ? "/home" : "/onboarding", store: hasPlan ? "restore" : "fresh" };
  }
  if (saved && !isNew) return { session: { ...base, ...saved }, dest: info.href, store: "restore" };
  return { session: { ...base, orgName: "", userName: auth.name, needsSetup: true }, dest: "/setup", store: "restore" };
}
