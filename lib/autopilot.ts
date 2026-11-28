/**
 * Nomad Autopilot: procedure playbooks and run types.
 * Pure module (no React, no store import) so the store, the pages and the expert console can share it.
 * Everything here is a SANDBOX: nothing is sent to any authority.
 */
import type { Task, UserProfile } from "./types";

/* ------------------------------------------------------------------ types */

export type RunStage =
  | "draft"
  | "needs_input"
  | "ready_for_review"
  | "expert_review"
  | "approved"
  | "submitted"
  | "in_progress_with_authority"
  | "done";

export type Actor = "agent" | "you" | "expert";
export interface RunEntry {
  ts: string;
  actor: Actor;
  text: string;
}
export interface RunField {
  value: string;
  source: "profile" | "you";
}
export interface ChosenSlot {
  id: string;
  date: string; // ISO yyyy-mm-dd
  time: string; // HH:MM
  office: string;
}
export type FeeStatus = "to_pay" | "prepared" | "paid";
export type FeeVia = "self" | "nomad";
export interface ExpertState {
  name: string;
  role: string;
  decision: "pending" | "approved" | "changes";
  note?: string;
  decidedAt?: string;
}
export interface AutopilotRun {
  taskId: string;
  taskTitle: string;
  formCode: string;
  formName: string;
  applicant: string;
  stage: RunStage;
  createdAt: string;
  updatedAt: string;
  fields: Record<string, RunField>;
  slot: ChosenSlot | null;
  feeStatus: FeeStatus;
  /** How the user settled the fee (only set when feeStatus is "paid"). */
  feeVia?: FeeVia;
  /** First Class plan: an expert must approve before the user can sign. */
  needsExpert: boolean;
  expert?: ExpertState;
  signature?: { name: string; at: string };
  timeline: RunEntry[];
}

export const ASSIGNED_EXPERT = { name: "Marta Iglesias", role: "Gestora administrativa (demo profile)" };

export const SANDBOX_LABEL = "Sandbox: nothing is sent to any authority";

export type StageGroup = "you" | "nomad" | "authority" | "done";
export const STAGE_META: Record<RunStage, { label: string; group: StageGroup; step: number }> = {
  draft: { label: "Preparing", group: "nomad", step: 0 },
  needs_input: { label: "Needs you", group: "you", step: 0 },
  ready_for_review: { label: "Ready for your review", group: "you", step: 1 },
  expert_review: { label: "With an expert", group: "nomad", step: 1 },
  approved: { label: "Signed", group: "nomad", step: 2 },
  submitted: { label: "Submitted (sandbox)", group: "authority", step: 3 },
  in_progress_with_authority: { label: "With the authority", group: "authority", step: 4 },
  done: { label: "Done", group: "done", step: 5 },
};
export const STEPS = ["Prepare", "Review", "Sign", "Submitted", "Tracking"] as const;

/* --------------------------------------------------------------- playbook */

export interface FieldDef {
  key: string;
  label: string;
  required: boolean;
  fromProfile?: (p: UserProfile) => string | undefined;
  hint?: string;
  placeholder?: string;
  type?: "text" | "date" | "email" | "tel";
}

const isoToday = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};
/** Sensible bounds for date inputs (birth: 1900 to today; others: five years back to five years ahead). */
export function dateBounds(d: Pick<FieldDef, "key" | "type">): { min: string; max: string } | null {
  if (d.type !== "date") return null;
  if (d.key === "dob") return { min: "1900-01-01", max: isoToday() };
  const y = new Date().getFullYear();
  return { min: `${y - 5}-01-01`, max: `${y + 5}-12-31` };
}
/** Inline validation message for a field value, or null when fine. */
export function fieldError(d: FieldDef, value: string | undefined): string | null {
  const v = (value ?? "").trim();
  if (!v) return null;
  if (d.type === "date") {
    const b = dateBounds(d)!;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(v) || Number.isNaN(Date.parse(v + "T12:00:00"))) return "Enter a valid date.";
    if (v < b.min || v > b.max) return d.key === "dob" ? "Enter a birth date between 1900 and today." : `Enter a date between ${b.min.slice(0, 4)} and ${b.max.slice(0, 4)}.`;
  }
  if (d.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return "Enter a valid email address.";
  return null;
}

export interface Place {
  city: string;
  country: string;
}
export interface DocDef {
  label: string;
  test: (walletName: string) => boolean;
}
export interface Playbook {
  taskId: string;
  generic: boolean;
  formCode: string;
  formName: string;
  authority: string;
  fee: { label: string; code?: string };
  appointment: { label: string; offices: string[] } | null;
  fields: FieldDef[];
  docs: DocDef[];
  /** What the agent does, in order. */
  steps: string[];
  /** Procedures with a high cost of error: an expert check is recommended even on Autopilot. */
  expertFlag: boolean;
  note?: string;
}

const re = (r: RegExp) => (s: string) => r.test(s);
const FEE_FALLBACK = "Check the current fee on the official page";

const f = {
  fullName: { key: "fullName", label: "Full name (as in passport)", required: true, fromProfile: (p: UserProfile) => p.name },
  passport: { key: "passport", label: "Passport number", required: true, fromProfile: (p: UserProfile) => p.passport },
  nationality: { key: "nationality", label: "Nationality", required: true, fromProfile: (p: UserProfile) => p.nationalityLabel },
  email: { key: "email", label: "Email", required: true, type: "email" as const, fromProfile: (p: UserProfile) => p.email },
  phone: { key: "phone", label: "Phone", required: true, type: "tel" as const, fromProfile: (p: UserProfile) => p.phone },
  dob: { key: "dob", label: "Date of birth", required: true, type: "date" as const, hint: "As in your passport" },
  birthplace: { key: "birthplace", label: "Place and country of birth", required: true, placeholder: "City, Country" },
  street: { key: "street", label: "Street address in {city}", required: true, placeholder: "Street, number, floor, postcode", hint: "Your profile only has the neighbourhood" },
  area: {
    key: "area",
    label: "Housing and neighbourhood",
    required: true,
    fromProfile: (p: UserProfile) => [p.accommodation, p.neighbourhood].filter(Boolean).join(", ") || undefined,
  },
  institution: { key: "institution", label: "Institution", required: true, fromProfile: (p: UserProfile) => p.institution },
  arrival: { key: "arrival", label: "Arrival date in {country}", required: true, type: "date" as const, fromProfile: (p: UserProfile) => p.arrivalDate },
  duration: { key: "duration", label: "Planned stay", required: false, fromProfile: (p: UserProfile) => p.duration },
  nie: { key: "nie", label: "NIE (if you already have one)", required: false, placeholder: "X1234567L" },
} satisfies Record<string, FieldDef>;

const D = {
  passport: { label: "Valid passport", test: re(/passport|pasaporte/i) },
  photo: { label: "Passport-size photo", test: re(/photo|foto/i) },
  admission: { label: "Admission / enrolment letter", test: re(/admission|enrol|matr[ií]cula|acceptance|letter of/i) },
  insurance: { label: "Health insurance policy", test: re(/insurance|seguro/i) },
  funds: { label: "Proof of funds", test: re(/funds|financial|means|bank statement|scholarship/i) },
  criminal: { label: "Criminal record certificate", test: re(/criminal|police|antecedentes/i) },
  medical: { label: "Medical certificate", test: re(/medical/i) },
  visa: { label: "Student visa (copy)", test: re(/visa|\bNIE\b/i) },
  address: { label: "Proof of address (lease or host letter)", test: re(/accommodation|rental|lease|contract|address|housing|host/i) },
  padron: { label: "Padrón certificate", test: re(/padr[oó]n|empadron/i) },
  employment: { label: "Job offer or employment contract", test: re(/employment|job offer|work contract|contract of/i) },
  degree: { label: "Degree or enrolment proof", test: re(/degree|diploma|t[ií]tulo|enrol|matr[ií]cula/i) },
  tie: { label: "Current TIE / residence card", test: re(/\bTIE\b|card|tarjeta/i) },
};

const MAD_POLICE = ["Comisaría de Policía Nacional – Aluche", "Comisaría de Policía Nacional – Moratalaz", "Comisaría de Policía Nacional – Retiro"];

const playbooks: Record<string, Playbook> = {
  tie: {
    taskId: "tie",
    generic: false,
    formCode: "EX-17",
    formName: "Solicitud de Tarjeta de Identidad de Extranjero (TIE)",
    authority: "Policía Nacional, Ministerio del Interior",
    fee: { label: "Modelo 790 código 012 (tasa de expedición de la TIE). " + FEE_FALLBACK, code: "Modelo 790, 012" },
    appointment: { label: "Cita previa: Policía – toma de huellas (expedición de tarjetas)", offices: MAD_POLICE },
    fields: [f.fullName, f.passport, f.nationality, f.dob, f.birthplace, f.nie, f.street, f.area, f.email, f.phone, f.institution, f.arrival],
    docs: [D.passport, D.photo, D.visa, D.admission, D.address],
    steps: [
      "Reads your profile and the requirements on the official page",
      "Pre-fills form EX-17 from your profile",
      "Generates the Modelo 790, 012 fee form for you to pay",
      "Checks your document wallet against the list",
      "Looks up appointment slots for the fingerprint visit",
    ],
    expertFlag: false,
    note: "You have to book and attend within 30 days of arriving; the visit in person is always yours.",
  },
  "student-visa": {
    taskId: "student-visa",
    generic: false,
    formCode: "Visado nacional",
    formName: "Solicitud de visado nacional de estudios",
    authority: "Consulado de España, Ministerio de Asuntos Exteriores",
    fee: { label: "Consular visa fee. " + FEE_FALLBACK, code: "Consular fee" },
    appointment: { label: "Cita en el Consulado de España de tu país de residencia", offices: ["Consulate of Spain in your country (office to confirm)"] },
    fields: [f.fullName, f.passport, f.nationality, f.dob, f.birthplace, f.email, f.phone, f.institution, f.arrival, f.duration],
    docs: [D.passport, D.photo, D.admission, D.insurance, D.funds, D.criminal, D.medical],
    steps: [
      "Reads your profile and the consulate requirements",
      "Pre-fills the national visa application",
      "Lists the documents that may need legalisation or translation",
      "Checks your document wallet against the list",
      "Finds consulate appointment slots",
    ],
    expertFlag: true,
    note: "Consulates differ in requirements and booking systems. An expert check is recommended.",
  },
  empadronamiento: {
    taskId: "empadronamiento",
    generic: false,
    formCode: "Alta en el Padrón",
    formName: "Solicitud de alta en el Padrón Municipal de Habitantes (Ayuntamiento de Madrid)",
    authority: "Ayuntamiento de Madrid",
    fee: { label: "No fee for the padrón registration", code: "Free" },
    appointment: { label: "Cita previa: Oficina de Atención a la Ciudadanía (Línea Madrid)", offices: ["Oficina de Atención a la Ciudadanía – Distrito Centro", "Oficina de Atención a la Ciudadanía – Chamberí", "Oficina de Atención a la Ciudadanía – Moncloa-Aravaca"] },
    fields: [f.fullName, f.passport, f.nationality, f.dob, f.birthplace, f.street, f.area, f.email, f.phone, f.arrival],
    docs: [D.passport, D.address],
    steps: [
      "Reads your profile and the city hall requirements",
      "Pre-fills the padrón registration form with your address",
      "Checks that your proof of address is in the wallet",
      "Looks up appointment slots at city offices",
    ],
    expertFlag: false,
  },
  "eu-registration": {
    taskId: "eu-registration",
    generic: false,
    formCode: "EX-18",
    formName: "Solicitud de certificado de registro de ciudadano de la Unión",
    authority: "Oficina de Extranjería, Ministerio de Política Territorial",
    fee: { label: "Modelo 790 código 012. " + FEE_FALLBACK, code: "Modelo 790, 012" },
    appointment: { label: "Cita previa: Oficina de Extranjería – certificado de registro de ciudadano de la UE", offices: ["Oficina de Extranjería – Madrid (c/ Alcalá)", "Comisaría de Policía Nacional – Aluche"] },
    fields: [f.fullName, f.passport, f.nationality, f.dob, f.birthplace, f.nie, f.street, f.area, f.email, f.phone, f.institution, f.arrival],
    docs: [D.passport, D.address, D.insurance, D.funds, D.degree],
    steps: [
      "Reads your profile and the requirements on the official page",
      "Pre-fills form EX-18",
      "Generates the Modelo 790, 012 fee form",
      "Checks your document wallet against the list",
      "Looks up appointment slots",
    ],
    expertFlag: false,
  },
  "stay-renewal": {
    taskId: "stay-renewal",
    generic: false,
    formCode: "EX-00",
    formName: "Solicitud de prórroga de estancia por estudios",
    authority: "Oficina de Extranjería, Ministerio de Política Territorial",
    fee: { label: "Modelo 790 (tasa de prórroga). " + FEE_FALLBACK, code: "Modelo 790" },
    appointment: { label: "Presentación en la Oficina de Extranjería (cita previa si procede)", offices: ["Oficina de Extranjería – Madrid", "Registro electrónico (sede electrónica)"] },
    fields: [f.fullName, f.passport, f.nationality, f.dob, f.nie, f.street, f.area, f.email, f.phone, f.institution, f.duration],
    docs: [D.passport, D.tie, D.admission, D.insurance, D.funds],
    steps: [
      "Reads your current permit and the renewal requirements",
      "Pre-fills the extension form from your profile",
      "Flags any document that expires before the new period",
      "Checks your document wallet against the list",
    ],
    expertFlag: true,
    note: "Renewals are time-sensitive and refusals are costly. An expert check is recommended.",
  },
  "study-to-work": {
    taskId: "study-to-work",
    generic: false,
    formCode: "EX-26",
    formName: "Modificación de estancia por estudios a residencia y trabajo por cuenta ajena (Hoja informativa 58)",
    authority: "Oficina de Extranjería, Ministerio de Inclusión",
    fee: { label: "Modelo 790 código 052 (you) and código 062 (paid by the employer). " + FEE_FALLBACK, code: "Modelo 790, 052 / 062" },
    appointment: null,
    fields: [f.fullName, f.passport, f.nationality, f.dob, f.nie, f.street, f.area, f.email, f.phone, f.institution, { key: "employer", label: "Employer (legal name)", required: true, placeholder: "Company S.L." } satisfies FieldDef],
    docs: [D.passport, D.tie, D.degree, D.employment],
    steps: [
      "Reads your profile and the study-to-work requirements",
      "Pre-fills the application and the employer details",
      "Checks that your degree and the job offer are in the wallet",
      "Prepares the fee form",
    ],
    expertFlag: true,
    note: "Resolution takes up to 3 months and the permit takes effect once you are registered with Social Security. An expert checks your route (employee vs. job-search) before you sign.",
  },
  "social-security": {
    taskId: "social-security",
    generic: false,
    formCode: "TA.1",
    formName: "Solicitud de asignación de número de la Seguridad Social",
    authority: "Tesorería General de la Seguridad Social",
    fee: { label: "No fee", code: "Free" },
    appointment: { label: "Cita previa: Tesorería General de la Seguridad Social (CAISS)", offices: ["CAISS Madrid – Centro", "CAISS Madrid – Chamartín", "CAISS Madrid – Arganzuela"] },
    fields: [f.fullName, f.passport, f.nationality, f.dob, f.birthplace, f.nie, f.street, f.email, f.phone],
    docs: [D.passport, D.tie, D.padron],
    steps: [
      "Reads your profile and the requirements",
      "Pre-fills form TA.1",
      "Checks your document wallet against the list",
      "Looks up appointment slots",
    ],
    expertFlag: false,
  },
};

type TaskLike = Partial<Pick<Task, "id" | "title" | "documentsNeeded" | "officialSourceName" | "officialSourceUrl" | "cost">>;

/** Playbook for a task. Falls back to a generic one so any `doneForYouAvailable` task works. */
export function getPlaybook(taskId: string, task?: TaskLike, place: Place = { city: "Madrid", country: "Spain" }): Playbook {
  const pb = rawPlaybook(taskId, task);
  const loc = (t: string) => t.replace("{city}", place.city).replace("{country}", place.country);
  return { ...pb, fields: pb.fields.map((d) => ({ ...d, label: loc(d.label) })) };
}

/** True when the procedure has a fee the user has to settle before signing. */
export function feeRequired(pb: Playbook): boolean {
  return !!pb.fee.code && pb.fee.code !== "Free";
}

function rawPlaybook(taskId: string, task?: TaskLike): Playbook {
  const known = playbooks[taskId];
  if (known) return known;
  const needed = task?.documentsNeeded ?? [];
  return {
    taskId,
    generic: true,
    formCode: "Official form",
    formName: task?.title ? `Application: ${task.title}` : "Application",
    authority: task?.officialSourceName ?? "Competent authority",
    fee: { label: task?.cost && task.cost !== "Free" ? `${task.cost}. ${FEE_FALLBACK}` : FEE_FALLBACK },
    appointment: { label: "Appointment at the competent office", offices: ["Office to confirm on the official page"] },
    fields: [f.fullName, f.passport, f.nationality, f.dob, f.street, f.area, f.email, f.phone],
    docs: needed.length ? needed.map((n) => ({ label: n, test: (s: string) => s === n })) : [D.passport],
    steps: ["Reads your profile and the official requirements", "Pre-fills what it can from your profile", "Checks your document wallet", "Looks for an appointment"],
    expertFlag: false,
    note: "Generic playbook: Nomad does not have a dedicated form template for this procedure yet.",
  };
}

export function hasPlaybook(taskId: string): boolean {
  return taskId in playbooks;
}

/* ------------------------------------------------------------ derivations */

export function prefill(pb: Playbook, profile: UserProfile | null): Record<string, RunField> {
  const out: Record<string, RunField> = {};
  for (const d of pb.fields) {
    const v = profile && d.fromProfile ? d.fromProfile(profile) : undefined;
    out[d.key] = v ? { value: v, source: "profile" } : { value: "", source: "you" };
  }
  return out;
}

/** Wallet state for a playbook document. `walletName` is what to toggle in the wallet. */
export function docState(def: DocDef, docs: string[], checklist: Pick<Task, "documentsNeeded">[]) {
  const hit = docs.find((d) => def.test(d) || d === def.label);
  if (hit) return { ready: true, walletName: hit };
  const known = checklist.flatMap((t) => t.documentsNeeded).find((d) => def.test(d));
  return { ready: false, walletName: known ?? def.label };
}

export interface Blocker {
  kind: "field" | "document" | "slot" | "expert";
  key?: string;
  label: string;
}

export function runBlockers(run: AutopilotRun, pb: Playbook, docs: string[], checklist: Pick<Task, "documentsNeeded">[]): Blocker[] {
  const out: Blocker[] = [];
  for (const d of pb.fields) {
    if (d.required && !run.fields[d.key]?.value?.trim()) out.push({ kind: "field", key: d.key, label: d.label });
    else if (fieldError(d, run.fields[d.key]?.value)) out.push({ kind: "field", key: d.key, label: `${d.label}: ${fieldError(d, run.fields[d.key]?.value)}` });
  }
  for (const d of pb.docs) if (!docState(d, docs, checklist).ready) out.push({ kind: "document", label: d.label });
  if (pb.appointment && !run.slot) out.push({ kind: "slot", label: "Pick an appointment slot" });
  if (run.expert?.decision === "changes") out.push({ kind: "expert", label: `Expert asked for changes${run.expert.note ? `: ${run.expert.note}` : ""}` });
  return out;
}

/* ------------------------------------------------------------------ slots */

const TIMES = ["09:30", "10:15", "11:00", "12:30", "13:15", "16:00"];

function isoLocal(d: Date) {
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
}

/** Deterministic sample slots: next working days (from the 4th working day), rotating offices. */
export function slotsFor(pb: Playbook, from: Date = new Date(), count = 6): ChosenSlot[] {
  if (!pb.appointment) return [];
  const d = new Date(from.getFullYear(), from.getMonth(), from.getDate());
  let skip = 3;
  const out: ChosenSlot[] = [];
  let i = 0;
  while (out.length < count && i < 60) {
    d.setDate(d.getDate() + 1);
    i++;
    const wd = d.getDay();
    if (wd === 0 || wd === 6) continue;
    if (skip > 0) {
      skip--;
      continue;
    }
    const n = out.length;
    const date = isoLocal(d);
    const time = TIMES[(n * 2 + d.getDate()) % TIMES.length];
    out.push({ id: `${date}-${time}-${n}`, date, time, office: pb.appointment.offices[n % pb.appointment.offices.length] });
  }
  return out;
}

export function formatSlot(s: ChosenSlot): string {
  const dt = new Date(s.date + "T12:00:00").toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });
  return `${dt}, ${s.time}`;
}
