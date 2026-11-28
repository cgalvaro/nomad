"use client";

import { useCallback, useEffect, useState } from "react";

/** The four private spaces of Nomad. A demo session lives in localStorage; there are no passwords. */
export type Space = "traveller" | "university" | "company" | "expert";

export interface Session {
  space: Space;
  orgName: string;
  userName: string;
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
    who: "Your move",
    blurb: "Your plan, your documents and your Autopilot for moving abroad.",
    href: "/home",
    accounts: [{ orgName: "Nomad", userName: "Valentina Ríos", role: "Moving to Madrid" }],
  },
  {
    id: "university",
    label: "University",
    who: "International office",
    blurb: "See which incoming students have activated Nomad and who is about to miss a deadline.",
    href: "/office",
    accounts: [{ orgName: "Universidad Pontificia Comillas – ICAI", userName: "Carmen Ortega", role: "International Office" }],
  },
  {
    id: "company",
    label: "Company",
    who: "HR and mobility",
    blurb: "Permits, renewals and deadlines for every foreign employee, with HR signing each file.",
    href: "/employer",
    accounts: [{ orgName: "Lumen Labs Madrid", userName: "Marta Ruiz", role: "HR director" }],
  },
  {
    id: "expert",
    label: "Nomad expert",
    who: "Internal console",
    blurb: "For the lawyers and gestores who validate the work Autopilot prepares.",
    href: "/expert",
    accounts: [
      { orgName: "Nomad Expert Console", userName: "Lucía Fernández", role: "Immigration lawyer" },
      { orgName: "Nomad Expert Console", userName: "Andrés Pons", role: "Gestor" },
    ],
  },
];

export const spaceInfo = (id: Space) => SPACES.find((s) => s.id === id)!;

export function readSession(): Session | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const s = JSON.parse(raw) as Session;
    if (s && SPACES.some((x) => x.id === s.space) && typeof s.userName === "string" && typeof s.orgName === "string") return s;
  } catch {}
  return null;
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
