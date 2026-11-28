import madrid from "@/content/madrid.json";
import turin from "@/content/turin.json";
import milan from "@/content/milan.json";
import munich from "@/content/munich.json";
import luxembourg from "@/content/luxembourg.json";
import newYork from "@/content/new-york.json";
import personasJson from "@/content/personas.json";
import type { Destination, Nationality, Persona, Purpose, Task, TaskStatus } from "./types";

export const APP_NAME = "Nomad";
export const TAGLINE = "Moving abroad shouldn't be this painful.";

export const destinations = [madrid, turin, milan, munich, luxembourg, newYork] as unknown as Destination[];
export const DEFAULT_DESTINATION_ID = "madrid";
export const personas = personasJson as unknown as Persona[];

/** Total number of procedures across all destinations (landing page). */
export function allTasksCount(): number {
  return destinations.reduce((n, d) => n + d.tasks.length, 0);
}
/** Share of procedures whose official source was opened and verified (0..1), over all destinations. */
export function verifiedShare(): { verified: number; total: number; pct: number } {
  const all = destinations.flatMap((d) => d.tasks);
  const verified = all.filter((t) => t.verificationStatus === "verified").length;
  return { verified, total: all.length, pct: all.length ? Math.round((verified / all.length) * 100) : 0 };
}

/** IATA-style city codes for the boarding-pass card. */
export const cityCode: Record<string, string> = { madrid: "MAD", turin: "TRN", milan: "MIL", munich: "MUC", luxembourg: "LUX", "new-york": "NYC" };
export function originCode(nationalityLabel: string): string {
  return (
    ({
      Spanish: "ESP", Indian: "IND", Chinese: "CHN", Mexican: "MEX", Colombian: "COL", American: "USA",
      Brazilian: "BRA", Moroccan: "MAR", Italian: "ITA", German: "DEU", French: "FRA",
    } as Record<string, string>)[nationalityLabel] ?? "HOME"
  );
}
export function shortDate(iso: string | null | undefined): string {
  if (!iso) return "—";
  return new Date(iso + "T12:00:00").toLocaleDateString("en-GB", { day: "2-digit", month: "short" }).toUpperCase();
}

/** Estimated due date from the arrival date (move-in assumed on arrival). Returns ISO date or null. */
export function estimateDue(arrivalIso: string, rule?: { days: number; workingDays: boolean }): string | null {
  if (!rule || !arrivalIso) return null;
  const d = new Date(arrivalIso + "T12:00:00");
  let left = rule.days;
  while (left > 0) {
    d.setDate(d.getDate() + 1);
    const wd = d.getDay();
    if (!rule.workingDays || (wd !== 0 && wd !== 6)) left--;
  }
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/** Keep document lines meant for the user's nationality: "Non-EU: x" only for non-EU, "EU: x" only for EU; prefix stripped. */
export function documentsFor(docs: string[], nationality: Nationality): string[] {
  return docs.flatMap((line) => {
    const m = /^(non-eu|eu)\s*:\s*/i.exec(line);
    if (!m) return [line];
    const wanted = m[1].toLowerCase() === "eu" ? "eu" : "non-eu";
    if (wanted !== nationality) return [];
    const rest = line.slice(m[0].length);
    return [rest.charAt(0).toUpperCase() + rest.slice(1)];
  });
}

export function getDestination(id: string): Destination {
  return destinations.find((d) => d.id === id) ?? destinations[0];
}

/** Personalised checklist: filters by nationality and purpose, sorted so every task comes after the tasks it depends on. */
export function buildChecklist(destinationId: string, nationality: Nationality, purpose: Purpose): Task[] {
  const dest = getDestination(destinationId);
  const applicable = dest.tasks.filter(
    (t) => (t.appliesTo.nationality === "any" || t.appliesTo.nationality === nationality) && t.appliesTo.purpose.includes(purpose),
  );
  const ids = new Set(applicable.map((t) => t.id));
  // Drop dependencies that don't apply to this profile (e.g. "visa" for EU citizens).
  const cleaned = applicable.map((t) => ({ ...t, dependsOn: t.dependsOn.filter((d) => ids.has(d)), documentsNeeded: documentsFor(t.documentsNeeded, nationality) }));
  const phaseRank = { before: 0, arrival: 1, settle: 2, return: 3 } as const;
  const sorted = [...cleaned].sort((a, b) => phaseRank[a.phase] - phaseRank[b.phase] || a.order - b.order);
  // Topological pass (stable): a task is placed only after its dependencies.
  const out: Task[] = [];
  const placed = new Set<string>();
  let guard = 0;
  while (out.length < sorted.length && guard++ < 100) {
    for (const t of sorted) {
      if (!placed.has(t.id) && t.dependsOn.every((d) => placed.has(d))) {
        out.push(t);
        placed.add(t.id);
      }
    }
  }
  return out;
}

export function unlocksOf(task: Task, checklist: Task[]): Task[] {
  return checklist.filter((t) => t.dependsOn.includes(task.id));
}

export function isBlocked(task: Task, statuses: Record<string, TaskStatus>): boolean {
  return task.dependsOn.some((d) => statuses[d] !== "completed");
}

export function progressOf(checklist: Task[], statuses: Record<string, TaskStatus>) {
  const counted = checklist.filter((t) => t.phase !== "return");
  const done = counted.filter((t) => statuses[t.id] === "completed").length;
  return { done, total: counted.length, pct: counted.length ? Math.round((done / counted.length) * 100) : 0 };
}

/** Document wallet: one entry per document the checklist asks for, with the steps that need it. Single source for /documents and /profile. */
export function walletOf(checklist: Task[], docs: string[]) {
  const map = new Map<string, { title: string; id: string }[]>();
  for (const t of checklist) for (const d of t.documentsNeeded) map.set(d, [...(map.get(d) ?? []), { title: t.title, id: t.id }]);
  const all = [...map.entries()].sort((a, b) => b[1].length - a[1].length);
  const ready = all.filter(([d]) => docs.includes(d)).length;
  return { all, ready, total: all.length, pct: all.length ? Math.round((ready / all.length) * 100) : 0 };
}
/** How many of one task's documents are ready in the wallet. */
export function taskWallet(task: Task | undefined, docs: string[]) {
  const list = task?.documentsNeeded ?? [];
  const ready = list.filter((d) => docs.includes(d)).length;
  return { ready, total: list.length };
}
/** Wallet documents to pre-mark for a demo traveller: the passport, plus every document of the steps already completed. */
export function initialWallet(checklist: Task[], statuses: Record<string, TaskStatus>): string[] {
  const out = new Set<string>();
  for (const t of checklist) {
    for (const d of t.documentsNeeded) {
      if (statuses[t.id] === "completed" || (/^(passport|identity document)/i.test(d) && !/visa|tie|residence/i.test(d))) out.add(d);
    }
  }
  return [...out];
}

export const purposeLabel: Record<Purpose, string> = {
  study: "Study exchange",
  internship: "Internship",
  work: "First job / work",
};

export const phaseLabel = {
  before: "Before you leave",
  arrival: "First days",
  settle: "Settling in",
  return: "When you go back",
} as const;

export function formatDate(iso: string | null | undefined): string {
  if (!iso) return "—";
  const d = new Date(iso + "T12:00:00");
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

/** Compact, verified-only knowledge base for the assistant (one destination). */
export function knowledgeBase(destinationId: string, nationality: Nationality, purpose: Purpose) {
  const dest = getDestination(destinationId);
  const list = buildChecklist(destinationId, nationality, purpose);
  return {
    destination: `${dest.city}, ${dest.country}`,
    housingScamAlert: dest.housingAlert,
    tasks: list.map((t) => ({
      id: t.id,
      title: t.title,
      localName: t.localName,
      phase: t.phase,
      description: t.description,
      dependsOn: t.dependsOn,
      documentsNeeded: t.documentsNeeded,
      steps: t.steps,
      deadline: t.deadline,
      cost: t.cost,
      estimatedTime: t.estimatedTime,
      verificationStatus: t.verificationStatus,
      officialSource: t.officialSourceUrl ? { name: t.officialSourceName, url: t.officialSourceUrl, lastVerified: t.lastVerified } : null,
      openQuestions: t.todo,
    })),
  };
}
