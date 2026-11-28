"use client";

import { useCallback, useEffect, useMemo } from "react";
import { B2B_KEYS, useStore } from "@/lib/b2b";
import type { StatusTone } from "@/components/ui";

export const PRICE_CENTS = 3999; // EUR 39.99 per foreign employee per quarter
export const FINE_MIN = 10001;
export const FINE_MAX = 100000;

export type PermitKey = "study-to-work" | "highly-qualified" | "eu-registration";

export interface Permit {
  label: string;
  blurb: string;
  renewalMonths: number;
  steps: { label: string; detail: string }[];
  docs: string[];
}

export const PERMITS: Record<PermitKey, Permit> = {
  "study-to-work": {
    label: "Study-to-work switch",
    blurb: "For graduates already in Spain on a student stay who are hired by the company.",
    renewalMonths: 12,
    steps: [
      { label: "Offer and contract signed", detail: "Employment contract with the company; HR signs." },
      { label: "Documents collected", detail: "Passport, degree or enrolment proof, criminal record where required, company documents." },
      { label: "File submitted", detail: "Application filed electronically; HR signs the employer part." },
      { label: "Resolution", detail: "The authority decides; Nomad tracks the deadline and chases." },
      { label: "TIE updated", detail: "New card appointment and fingerprints; Social Security registration by the company." },
    ],
    docs: ["Passport", "Current TIE (student)", "Degree or enrolment proof", "Criminal record certificate", "Signed employment contract"],
  },
  "highly-qualified": {
    label: "Highly-qualified professional",
    blurb: "For skilled hires from abroad whose salary and role meet the conditions of this route.",
    renewalMonths: 24,
    steps: [
      { label: "Offer and contract signed", detail: "Contract that meets the salary and role conditions for this route." },
      { label: "Documents collected", detail: "Passport, qualifications, company documents and proof of salary level." },
      { label: "File submitted", detail: "Company files through the large-companies and strategic-groups unit; HR signs." },
      { label: "Resolution", detail: "Authority resolution; visa stamping if the worker is abroad." },
      { label: "TIE issued", detail: "Card appointment after arrival and Social Security registration." },
    ],
    docs: ["Passport", "Qualifications, apostilled", "Proof of salary level", "Signed employment contract", "Company documents"],
  },
  "eu-registration": {
    label: "EU registration",
    blurb: "For EU citizens: no work permit, just the registration certificate and Social Security.",
    renewalMonths: 60,
    steps: [
      { label: "Offer and contract signed", detail: "No work permit needed; the contract is signed." },
      { label: "Registration booked", detail: "Appointment for the EU citizen registration certificate." },
      { label: "Certificate issued", detail: "Registro de ciudadano de la UE with NIE." },
      { label: "Social Security registration", detail: "Company registers the employee before day one of work." },
    ],
    docs: ["Passport or national ID", "Signed employment contract", "Proof of address in Spain"],
  },
};

export interface Employee {
  id: string;
  name: string;
  nationality: string;
  role: string;
  permit: PermitKey;
  stage: number; // index of the step currently in progress
  nextDate: string; // ISO date of the next deadline
  renewal: string; // ISO date
  note?: string;
  start?: string;
  email?: string;
  /** Documents the employee has handed over, by label. Missing keys fall back to a default from the stage. */
  docs?: Record<string, boolean>;
  reminded?: Record<string, string>;
  hrSigned?: { by: string; at: string };
}

export function iso(d: Date): string {
  const x = new Date(d);
  return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, "0")}-${String(x.getDate()).padStart(2, "0")}`;
}
export function inDays(n: number): string {
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  d.setDate(d.getDate() + n);
  return iso(d);
}
export function daysUntil(isoDate: string): number {
  const t = new Date();
  t.setHours(12, 0, 0, 0);
  return Math.round((new Date(isoDate + "T12:00:00").getTime() - t.getTime()) / 86400000);
}
export function fmt(isoDate: string): string {
  return new Date(isoDate + "T12:00:00").toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}
export function fmtShort(isoDate: string): string {
  return new Date(isoDate + "T12:00:00").toLocaleDateString("en-GB", { day: "numeric", month: "short" });
}
/** "in 6 days", "tomorrow", "3 days ago". */
export function rel(isoDate: string): string {
  const d = daysUntil(isoDate);
  if (d === 0) return "today";
  if (d === 1) return "tomorrow";
  if (d === -1) return "yesterday";
  if (d > 0) return d >= 60 ? `in ${Math.round(d / 30)} months` : `in ${d} days`;
  return `${-d} days ago`;
}

/** Seed offsets are relative to the day the demo is first opened, then stored as absolute dates. */
function seed(): Employee[] {
  const e = (id: string, name: string, nationality: string, role: string, permit: PermitKey, stage: number, next: number, renew: number, note?: string, extra?: Partial<Employee>): Employee => ({
    id, name, nationality, role, permit, stage, nextDate: inDays(next), renewal: inDays(renew), note, ...extra,
  });
  return [
    e("e1", "Mateo Alvarado", "Colombian", "Backend engineer", "study-to-work", 2, 6, 330, "File must be submitted before the student stay expires."),
    e("e2", "Ananya Iyer", "Indian", "Data scientist", "highly-qualified", 3, 12, 410),
    e("e3", "Lucas Moreira", "Brazilian", "Product designer", "study-to-work", 4, 20, 40, "Renewal window is open."),
    e("e4", "Wei Zhao", "Chinese", "ML engineer", "study-to-work", 1, 3, 365, "Criminal record certificate still missing.", { docs: { "Criminal record certificate": false, "Degree or enrolment proof": false } }),
    e("e5", "Giulia Ferrante", "Italian", "Frontend engineer", "eu-registration", 3, 30, 1700),
    e("e6", "Amara Okafor", "Nigerian", "Customer success lead", "study-to-work", 0, 15, 300),
    e("e7", "Ximena Ibarra", "Mexican", "Security engineer", "highly-qualified", 4, 45, 150),
    e("e8", "Tomás Becker", "German", "Sales engineer", "eu-registration", 2, 9, 1400),
  ];
}

export type Level = "high" | "medium" | "low";
export function riskOf(e: Employee): { level: Level; reason: string } {
  const next = daysUntil(e.nextDate);
  const ren = daysUntil(e.renewal);
  if (next < 0) return { level: "high", reason: `Deadline passed ${-next} days ago` };
  if (ren <= 30) return { level: "high", reason: `Renewal in ${ren} days` };
  if (next <= 7) return { level: "high", reason: `Deadline in ${next} days` };
  if (next <= 21) return { level: "medium", reason: `Deadline in ${next} days` };
  if (ren <= 90) return { level: "medium", reason: `Renewal in ${ren} days` };
  return { level: "low", reason: "On track" };
}
export const RISK_TONE: Record<Level, StatusTone> = { high: "warn", medium: "accent", low: "ok" };
export const RISK_LABEL: Record<Level, string> = { high: "At risk", medium: "Watch", low: "On track" };

export function docsOf(e: Employee): { label: string; received: boolean }[] {
  const list = PERMITS[e.permit].docs;
  const base = e.stage >= 2 ? list.length : e.stage === 1 ? Math.ceil(list.length / 2) : 0;
  return list.map((label, i) => ({ label, received: e.docs?.[label] ?? i < base }));
}

export function signedOf(e: Employee): { by: string; at: string } | null {
  if (e.hrSigned) return e.hrSigned;
  return e.stage >= 3 ? { by: "HR", at: "" } : null;
}

/** What Nomad has done, or will do, for this person. `at` is the stage from which it is done. */
export function preparedOf(e: Employee): { label: string; detail: string; done: boolean }[] {
  const p = PERMITS[e.permit];
  const items: { label: string; detail: string; at: number }[] = [
    { label: "Checklist for this route", detail: `${p.docs.length} documents, with who provides each one.`, at: 0 },
    { label: "Deadline calendar and renewal date", detail: "Reminders to HR and to the employee, so nothing lapses.", at: 0 },
    { label: "Application form pre-filled", detail: "From the contract and the documents received.", at: 2 },
    { label: "Employer declaration ready to sign", detail: "HR reviews it and signs; Nomad never files on its own.", at: 2 },
    { label: "Follow-up with the authority", detail: "Nomad checks the status and chases when the deadline gets close.", at: 3 },
    { label: "Card appointment and Social Security registration", detail: "Booked for the employee once the resolution arrives.", at: 4 },
  ];
  return items.map((i) => ({ label: i.label, detail: i.detail, done: e.stage >= i.at }));
}

/** What needs HR to do something about this person right now. */
export function actionsFor(e: Employee): { text: string; tone: StatusTone }[] {
  const out: { text: string; tone: StatusTone }[] = [];
  const missing = docsOf(e).filter((d) => !d.received).length;
  if (missing > 0 && e.stage <= 2) out.push({ text: `Waiting for ${missing} ${missing === 1 ? "document" : "documents"} from ${e.name.split(" ")[0]}`, tone: "warn" });
  if (missing === 0 && e.stage >= 1 && e.stage <= 2 && !e.hrSigned) out.push({ text: "File ready for your signature", tone: "accent" });
  const next = daysUntil(e.nextDate);
  if (next <= 7) out.push({ text: next < 0 ? `Deadline passed ${-next} days ago` : `Deadline ${rel(e.nextDate)}`, tone: "warn" });
  const ren = daysUntil(e.renewal);
  if (ren <= 60) out.push({ text: `Permit renewal ${rel(e.renewal)}`, tone: ren <= 30 ? "warn" : "accent" });
  return out;
}

export function useEmployees() {
  const [stored, update, ready] = useStore<Employee[] | null>(B2B_KEYS.employees, null);
  useEffect(() => {
    if (ready && (stored === null || !Array.isArray(stored))) update(() => seed());
  }, [ready, stored, update]);
  const emps = useMemo(() => (Array.isArray(stored) ? stored : []), [stored]);
  const add = useCallback((e: Employee) => update((p) => [...(p ?? []), e]), [update]);
  const patch = useCallback((id: string, fn: (e: Employee) => Employee) => update((p) => (p ?? []).map((x) => (x.id === id ? fn(x) : x))), [update]);
  const remove = useCallback((id: string) => update((p) => (p ?? []).filter((x) => x.id !== id)), [update]);
  return { emps, ready: ready && Array.isArray(stored), add, patch, remove };
}
