"use client";

import { useEffect, useMemo, useState } from "react";
import { buildChecklist, destinations } from "@/lib/content";
import type { StatusTone } from "@/components/ui";

export const INTAKE = "Current intake";
export const CODE = "COMILLAS-27";
export const TIE_WINDOW_DAYS = 30;

/** Arrival-phase procedures for a non-EU student in Madrid, in order. */
export const PROCS: { id: string; title: string }[] = [
  { id: "student-visa", title: "Student visa" },
  { id: "health-insurance", title: "Health insurance" },
  { id: "accommodation", title: "Accommodation" },
  { id: "empadronamiento", title: "Empadronamiento" },
  { id: "tie", title: "TIE (foreigner ID card)" },
  { id: "bank", title: "Bank account" },
  { id: "phone", title: "Phone plan" },
  { id: "transport", title: "Transport pass" },
];
export const TIE_INDEX = 4;

function rng(seed: number) {
  return () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
}

const ORIGINS: { country: string; first: string[]; last: string[] }[] = [
  { country: "Mexico", first: ["Valentina", "Diego", "Ximena", "Emiliano"], last: ["Ríos", "Salgado", "Quintero", "Ibarra"] },
  { country: "Colombia", first: ["Mateo", "Laura", "Andrés", "Juliana"], last: ["Alvarado", "Cifuentes", "Montoya", "Restrepo"] },
  { country: "India", first: ["Rohan", "Ananya", "Vikram", "Meera"], last: ["Kulkarni", "Iyer", "Bhatt", "Sethi"] },
  { country: "China", first: ["Wei", "Xiaoyu", "Jun", "Ling"], last: ["Chen", "Huang", "Lu", "Zhao"] },
  { country: "Brazil", first: ["Lucas", "Beatriz", "Rafael", "Camila"], last: ["Moreira", "Teixeira", "Barbosa", "Nogueira"] },
  { country: "Nigeria", first: ["Chidi", "Ngozi", "Tunde", "Amara"], last: ["Okafor", "Adeyemi", "Eze", "Balogun"] },
  { country: "Peru", first: ["Sofía", "Joaquín", "Camila", "Renzo"], last: ["Huamán", "Paredes", "Quispe", "Vargas"] },
  { country: "Morocco", first: ["Yassine", "Salma", "Omar", "Ines"], last: ["Benali", "El Idrissi", "Tahiri", "Mansouri"] },
];
const PROGRAMMES = ["Master's in Industrial Engineering", "Master's in Telecommunication Engineering", "Master's in Cybersecurity", "Master's in Electric Power Industry", "Master's in Business Analytics"];

export type Status = "Not activated" | "Plan ready" | "In progress" | "At risk" | "All done";

export interface Student {
  id: string;
  name: string;
  country: string;
  programme: string;
  arrival: string;
  activated: boolean;
  plan: boolean;
  done: number;
  stuck: boolean;
  tieDaysLeft: number;
  status: Status;
}

export const STATUS_TONE: Record<Status, StatusTone> = { "Not activated": "neutral", "Plan ready": "idle", "In progress": "accent", "At risk": "warn", "All done": "ok" };

export function todayIso(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
export function daysBetween(a: string, b: string): number {
  return Math.round((new Date(b + "T12:00:00").getTime() - new Date(a + "T12:00:00").getTime()) / 86400000);
}
export function addDays(iso: string, n: number): string {
  const d = new Date(iso + "T12:00:00");
  d.setDate(d.getDate() + n);
  return d.toISOString().slice(0, 10);
}
export function fmt(iso: string): string {
  return new Date(iso + "T12:00:00").toLocaleDateString("en-GB", { day: "2-digit", month: "short" });
}
export function longDate(iso: string): string {
  return new Date(iso + "T12:00:00").toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
}

export function buildCohort(asOf: string): Student[] {
  const r = rng(2027);
  const out: Student[] = [];
  const used = new Set<string>();
  while (out.length < 42) {
    const o = ORIGINS[Math.floor(r() * ORIGINS.length)];
    const name = `${o.first[Math.floor(r() * 4)]} ${o.last[Math.floor(r() * 4)]}`;
    if (used.has(name)) continue;
    used.add(name);
    const arrival = addDays(asOf, -(25 - Math.floor(r() * 19)));
    const activated = r() < 0.79;
    const plan = activated && r() < 0.88;
    const done = plan ? Math.min(PROCS.length, Math.floor(Math.pow(r(), 0.85) * (PROCS.length + 1))) : 0;
    const stuck = plan && done < PROCS.length && r() < 0.55;
    const tieDaysLeft = TIE_WINDOW_DAYS - daysBetween(arrival, asOf);
    const tieDone = done > TIE_INDEX;
    const risk = !tieDone && tieDaysLeft <= 14;
    const status: Status = !activated ? "Not activated" : risk ? "At risk" : done >= PROCS.length ? "All done" : done > 0 ? "In progress" : "Plan ready";
    out.push({
      id: `S-${String(out.length + 1).padStart(3, "0")}`,
      name,
      country: o.country,
      programme: PROGRAMMES[Math.floor(r() * PROGRAMMES.length)],
      arrival,
      activated,
      plan,
      done,
      stuck,
      tieDaysLeft,
      status,
    });
  }
  return out.sort((a, b) => a.arrival.localeCompare(b.arrival) || a.name.localeCompare(b.name));
}

/** Cohort for today. Null until mounted, so the prerendered page never disagrees with the visitor's clock. */
export function useCohort() {
  const [asOf, setAsOf] = useState<string | null>(null);
  useEffect(() => setAsOf(todayIso()), []);
  const cohort = useMemo(() => (asOf ? buildCohort(asOf) : []), [asOf]);
  const titles = useMemo(() => {
    const map: Record<string, string> = {};
    if (destinations.some((d) => d.id === "madrid")) for (const t of buildChecklist("madrid", "non-eu", "study")) map[t.id] = t.title;
    return (id: string, fallback: string) => map[id] ?? fallback;
  }, []);
  const n = cohort.length;
  const activated = cohort.filter((s) => s.activated).length;
  const planned = cohort.filter((s) => s.plan).length;
  const first = cohort.filter((s) => s.done >= 1).length;
  const atRisk = cohort.filter((s) => s.status === "At risk").sort((a, b) => a.tieDaysLeft - b.tieDaysLeft);
  const sortedDone = cohort.filter((s) => s.plan).map((s) => s.done).sort((a, b) => a - b);
  const median = sortedDone.length ? sortedDone[Math.floor(sortedDone.length / 2)] : 0;
  const current = (s: Student) => (!s.plan ? "Not started" : s.done >= PROCS.length ? "Complete" : titles(PROCS[s.done].id, PROCS[s.done].title));
  return { ready: !!asOf, asOf: asOf ?? "", cohort, n, activated, planned, first, atRisk, median, titles, current };
}

export const studentHref = (id: string) => `/office/students/view?id=${encodeURIComponent(id)}`;
