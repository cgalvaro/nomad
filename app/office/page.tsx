"use client";

import { useMemo, useState } from "react";
import { buildChecklist, destinations } from "@/lib/content";
import { downloadText, eur } from "@/lib/b2b";
import PublicHeader from "@/components/b2b/PublicHeader";
import { Note } from "@/components/ui";

/** Deterministic pseudo-random generator so the demo cohort is identical on every load. */
function rng(seed: number) {
  return () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
}

const UNIVERSITY = "Universidad Pontificia Comillas – ICAI";
const INTAKE = "Spring 2027 intake";
const CODE = "COMILLAS-27";
const AS_OF = "2027-02-12";
const TIE_WINDOW_DAYS = 30;

/** Arrival-phase procedures for a non-EU student in Madrid, in order. Titles come from the Madrid checklist when available. */
const PROCS: { id: string; title: string }[] = [
  { id: "student-visa", title: "Student visa" },
  { id: "health-insurance", title: "Health insurance" },
  { id: "accommodation", title: "Accommodation" },
  { id: "empadronamiento", title: "Empadronamiento" },
  { id: "tie", title: "TIE (foreigner ID card)" },
  { id: "bank", title: "Bank account" },
  { id: "phone", title: "Phone plan" },
  { id: "transport", title: "Transport pass" },
];
const TIE_INDEX = 4;

const ORIGINS: { country: string; first: string[]; last: string[] }[] = [
  { country: "Mexico", first: ["Valentina", "Diego", "Ximena", "Emiliano"], last: ["Ríos", "Salgado", "Quintero", "Ibarra"] },
  { country: "Colombia", first: ["Mateo", "Laura", "Andrés", "Juliana"], last: ["Alvarado", "Cifuentes", "Montoya", "Restrepo"] },
  { country: "India", first: ["Rohan", "Ananya", "Vikram", "Meera"], last: ["Kulkarni", "Iyer", "Bhatt", "Sethi"] },
  { country: "China", first: ["Wei", "Xiaoyu", "Jun", "Ling"], last: ["Chen", "Huang", "Lu", "Zhao"] },
  { country: "Brazil", first: ["Lucas", "Beatriz", "Rafael", "Camila"], last: ["Moreira", "Teixeira", "Barbosa", "Nogueira"] },
  { country: "Nigeria", first: ["Chidi", "Ngozi", "Tunde", "Amara"], last: ["Okafor", "Adeyemi", "Eze", "Balogun"] },
  { country: "Peru", first: ["Sofía", "Luis", "Camila", "Renzo"], last: ["Huamán", "Paredes", "Quispe", "Vargas"] },
  { country: "Morocco", first: ["Yassine", "Salma", "Omar", "Ines"], last: ["Benali", "El Idrissi", "Tahiri", "Mansouri"] },
];
const PROGRAMMES = [
  "Master's in Industrial Engineering",
  "Master's in Telecommunication Engineering",
  "Master's in Cybersecurity",
  "Master's in Electric Power Industry",
  "Master's in Business Analytics",
];

type Status = "Not activated" | "Plan ready" | "In progress" | "At risk" | "All done";

interface Student {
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

function daysBetween(a: string, b: string): number {
  return Math.round((new Date(b + "T12:00:00").getTime() - new Date(a + "T12:00:00").getTime()) / 86400000);
}
function addDays(iso: string, n: number): string {
  const d = new Date(iso + "T12:00:00");
  d.setDate(d.getDate() + n);
  return d.toISOString().slice(0, 10);
}
function fmt(iso: string): string {
  return new Date(iso + "T12:00:00").toLocaleDateString("en-GB", { day: "2-digit", month: "short" });
}

function buildCohort(): Student[] {
  const r = rng(2027);
  const out: Student[] = [];
  const used = new Set<string>();
  while (out.length < 42) {
    const o = ORIGINS[Math.floor(r() * ORIGINS.length)];
    const name = `${o.first[Math.floor(r() * 4)]} ${o.last[Math.floor(r() * 4)]}`;
    if (used.has(name)) continue;
    used.add(name);
    const arrival = addDays("2027-01-18", Math.floor(r() * 19)); // 18 Jan to 5 Feb
    const activated = r() < 0.79;
    const plan = activated && r() < 0.88;
    const done = plan ? Math.min(PROCS.length, Math.floor(Math.pow(r(), 0.85) * (PROCS.length + 1))) : 0;
    const stuck = plan && done < PROCS.length && r() < 0.55;
    const tieDaysLeft = TIE_WINDOW_DAYS - daysBetween(arrival, AS_OF);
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

function csvCell(v: string | number): string {
  const s = String(v);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

const STATUS_STYLE: Record<Status, string> = {
  "Not activated": "border-line text-ink-3",
  "Plan ready": "border-line text-ink-2",
  "In progress": "border-accent/30 bg-accent-soft text-accent",
  "At risk": "border-stamp/30 bg-stamp-soft text-stamp",
  "All done": "border-ok/30 bg-ok-soft text-ok",
};

function Kpi({ label, value, note }: { label: string; value: string; note: string }) {
  return (
    <div className="bg-card p-4">
      <p className="eyebrow">{label}</p>
      <p className="fig mt-2 text-[30px] leading-none">{value}</p>
      <p className="mt-1.5 text-[12px] text-ink-3">{note}</p>
    </div>
  );
}

export default function Office() {
  const cohort = useMemo(buildCohort, []);
  const titles = useMemo(() => {
    const map: Record<string, string> = {};
    if (destinations.some((d) => d.id === "madrid"))
      for (const t of buildChecklist("madrid", "non-eu", "study")) map[t.id] = t.title;
    return (id: string, fallback: string) => map[id] ?? fallback;
  }, []);
  const [q, setQ] = useState("");
  const [fStatus, setFStatus] = useState<"All" | Status>("All");
  const [copied, setCopied] = useState<string | null>(null);

  const n = cohort.length;
  const activated = cohort.filter((s) => s.activated).length;
  const planned = cohort.filter((s) => s.plan).length;
  const first = cohort.filter((s) => s.done >= 1).length;
  const atRisk = cohort.filter((s) => s.status === "At risk");
  const pct = (x: number) => `${Math.round((x / n) * 100)}%`;
  const sortedDone = cohort.filter((s) => s.plan).map((s) => s.done).sort((a, b) => a - b);
  const median = sortedDone.length ? sortedDone[Math.floor(sortedDone.length / 2)] : 0;

  const funnel = [
    { label: "Invited", n },
    { label: "Activated", n: activated },
    { label: "Plan generated", n: planned },
    { label: "First procedure done", n: first },
  ];

  const stuckBy = PROCS.map((p, i) => ({ ...p, n: cohort.filter((s) => s.stuck && s.done === i).length })).filter((x) => x.n > 0).sort((a, b) => b.n - a.n);
  const maxStuck = Math.max(1, ...stuckBy.map((x) => x.n));

  const rows = cohort.filter((s) => (fStatus === "All" || s.status === fStatus) && `${s.name} ${s.country} ${s.programme} ${s.id}`.toLowerCase().includes(q.toLowerCase()));
  const current = (s: Student) => (!s.plan ? "—" : s.done >= PROCS.length ? "Complete" : titles(PROCS[s.done].id, PROCS[s.done].title));

  const snippet = `Subject: Your Nomad access for ${UNIVERSITY} (${INTAKE})

Welcome to Madrid. Moving here as a non-EU student means a visa, empadronamiento, the TIE card and more, all with deadlines.

${UNIVERSITY} gives you free access to Nomad, which turns that into one ordered checklist with the official source and the date it was verified for every step.

1. Open https://nomad.app/join?code=${CODE}
2. Enter your invite code: ${CODE}
3. Tell us where you come from and when you land.

Questions? Reply to this email and the International Office will help.`;

  const copy = async (key: string, text: string) => {
    let ok = false;
    try {
      await navigator.clipboard.writeText(text);
      ok = true;
    } catch {
      try {
        const ta = document.createElement("textarea");
        ta.value = text;
        ta.setAttribute("readonly", "");
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        ok = document.execCommand("copy");
        ta.remove();
      } catch {}
    }
    setCopied(ok ? key : key + "-fail");
    setTimeout(() => setCopied((c) => (c === key || c === key + "-fail" ? null : c)), 2000);
  };

  const exportCsv = () => {
    const head = ["id", "name", "origin", "programme", "arrival", "activated", "plan_generated", "procedures_done", "procedures_total", "current_step", "tie_days_left", "status"];
    const body = rows.map((s) => [s.id, s.name, s.country, s.programme, s.arrival, s.activated ? "yes" : "no", s.plan ? "yes" : "no", s.done, PROCS.length, current(s), s.tieDaysLeft, s.status]);
    downloadText(`nomad-comillas-spring-2027-demo.csv`, [head, ...body].map((r) => r.map(csvCell).join(",")).join("\n"));
  };

  return (
    <div className="min-h-dvh bg-paper">
      <PublicHeader current="office" />
      <main className="mx-auto w-full min-w-0 max-w-6xl space-y-10 px-4 py-8 lg:px-8 lg:py-12">
        <section className="space-y-3">
          <p className="eyebrow">International office · University panel</p>
          <h1 className="display text-[34px] lg:text-[48px]">{UNIVERSITY}</h1>
          <p className="max-w-[62ch] text-[15px] leading-relaxed text-ink-2">
            {INTAKE}. See which incoming non-EU students have activated Nomad, where their procedures stall and who is about to miss the TIE window, without reading anyone's documents.
          </p>
          <Note className="max-w-[72ch]">
            <b>Demo cohort.</b> {n} fictional students, generated deterministically. Snapshot as of {fmt(AS_OF)} 2027. Every figure below is computed from this cohort; none is a measured result.
          </Note>
        </section>

        <section aria-label="Key figures">
          <div className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-line bg-line md:grid-cols-4">
            <Kpi label="Invited" value={String(n)} note="Demo cohort" />
            <Kpi label="Activation" value={pct(activated)} note={`${activated} of ${n} · Demo cohort`} />
            <Kpi label="Median procedures done" value={`${median}/${PROCS.length}`} note="Students with a plan" />
            <Kpi label="At risk" value={String(atRisk.length)} note="TIE window closing · Demo cohort" />
          </div>
        </section>

        <section className="grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-2">
          <div>
            <h2 className="eyebrow mb-3">Activation funnel</h2>
            <ul className="space-y-3">
              {funnel.map((f, i) => (
                <li key={f.label}>
                  <div className="flex items-baseline justify-between text-[13.5px]">
                    <span>{f.label}</span>
                    <span className="font-mono tabular-nums text-ink-2">
                      {f.n} <span className="text-ink-3">· {pct(f.n)}</span>
                      {i > 0 && <span className="text-ink-3"> · {Math.round((f.n / Math.max(1, funnel[i - 1].n)) * 100)}% of previous</span>}
                    </span>
                  </div>
                  <div className="mt-1.5 h-[5px] rounded-full bg-paper-2">
                    <div className="h-[5px] rounded-full bg-accent" style={{ width: `${(f.n / n) * 100}%` }} />
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="eyebrow mb-3">Where students are stuck</h2>
            <ul className="space-y-3">
              {stuckBy.map((s) => (
                <li key={s.id}>
                  <div className="flex items-baseline justify-between text-[13.5px]">
                    <span>{titles(s.id, s.title)}</span>
                    <span className="font-mono tabular-nums text-ink-2">{s.n} {s.n === 1 ? "student" : "students"}</span>
                  </div>
                  <div className="mt-1.5 h-[5px] rounded-full bg-paper-2">
                    <div className="h-[5px] rounded-full bg-stamp" style={{ width: `${(s.n / maxStuck) * 100}%` }} />
                  </div>
                </li>
              ))}
              {stuckBy.length === 0 && <li className="text-[13px] text-ink-3">No student is stuck.</li>}
            </ul>
          </div>
        </section>

        <section>
          <h2 className="eyebrow mb-3">Students at risk</h2>
          <p className="mb-3 max-w-[70ch] text-[13.5px] text-ink-2">
            The TIE application must be filed within {TIE_WINDOW_DAYS} days of arrival. Listed here: arrived, TIE not done, 14 days or fewer left.
          </p>
          <div className="fade-x rounded-xl border border-line bg-card"><div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-left text-[13.5px]">
              <thead className="border-b border-line text-ink-3">
                <tr>
                  <th className="px-4 py-2.5 font-mono text-[11px] font-medium uppercase tracking-wider">Student</th>
                  <th className="px-4 py-2.5 font-mono text-[11px] font-medium uppercase tracking-wider">Arrived</th>
                  <th className="px-4 py-2.5 font-mono text-[11px] font-medium uppercase tracking-wider">TIE deadline</th>
                  <th className="px-4 py-2.5 font-mono text-[11px] font-medium uppercase tracking-wider">Days left</th>
                  <th className="px-4 py-2.5 font-mono text-[11px] font-medium uppercase tracking-wider">App</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {atRisk
                  .slice()
                  .sort((a, b) => a.tieDaysLeft - b.tieDaysLeft)
                  .map((s) => (
                    <tr key={s.id}>
                      <td className="px-4 py-2.5 font-medium">{s.name}</td>
                      <td className="px-4 py-2.5 font-mono tabular-nums text-ink-2">{fmt(s.arrival)}</td>
                      <td className="px-4 py-2.5 font-mono tabular-nums text-ink-2">{fmt(addDays(s.arrival, TIE_WINDOW_DAYS))}</td>
                      <td className="px-4 py-2.5 font-mono tabular-nums text-stamp">{s.tieDaysLeft}</td>
                      <td className="px-4 py-2.5 text-ink-3">{s.plan ? `${s.done}/${PROCS.length} done` : "No plan yet"}</td>
                    </tr>
                  ))}
                {atRisk.length === 0 && (
                  <tr>
                    <td className="px-4 py-4 text-ink-3" colSpan={5}>No student at risk.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div></div>
        </section>

        <section>
          <div className="mb-3 flex flex-wrap items-end justify-between gap-3">
            <h2 className="eyebrow">Students</h2>
            <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
              <input
                type="search"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search name, origin, programme"
                aria-label="Search students"
                className="w-full rounded-lg sm:w-56 border border-line bg-card px-3 py-2 text-[13.5px] outline-none focus:border-accent"
              />
              <select value={fStatus} onChange={(e) => setFStatus(e.target.value as "All" | Status)} aria-label="Filter by status" className="rounded-lg border border-line bg-card px-3 py-2 text-[13.5px] outline-none focus:border-accent">
                {(["All", "At risk", "In progress", "Plan ready", "Not activated", "All done"] as const).map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
              <button onClick={exportCsv} className="btn-ghost">Export CSV</button>
            </div>
          </div>
          <div className="fade-x rounded-xl border border-line bg-card"><div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-left text-[13.5px]">
              <thead className="border-b border-line text-ink-3">
                <tr>
                  {["ID", "Student", "Origin", "Programme", "Arrival", "Progress", "Current step", "Status"].map((h) => (
                    <th key={h} className="whitespace-nowrap px-4 py-2.5 font-mono text-[11px] font-medium uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {rows.map((s) => (
                  <tr key={s.id} className="hover:bg-paper-2">
                    <td className="px-4 py-2.5 font-mono text-[12px] text-ink-3">{s.id}</td>
                    <td className="whitespace-nowrap px-4 py-2.5 font-medium">{s.name}</td>
                    <td className="px-4 py-2.5 text-ink-2">{s.country}</td>
                    <td className="px-4 py-2.5 text-ink-2">{s.programme.replace("Master's in ", "")}</td>
                    <td className="px-4 py-2.5 font-mono tabular-nums text-ink-2">{fmt(s.arrival)}</td>
                    <td className="px-4 py-2.5">
                      <span className="flex items-center gap-2">
                        <span className="h-[5px] w-16 rounded-full bg-paper-2">
                          <span className="block h-[5px] rounded-full bg-accent" style={{ width: `${(s.done / PROCS.length) * 100}%` }} />
                        </span>
                        <span className="font-mono text-[12px] tabular-nums text-ink-2">{s.done}/{PROCS.length}</span>
                      </span>
                    </td>
                    <td className="px-4 py-2.5 text-ink-2">{current(s)}{s.stuck && <span className="ml-1.5 text-[12px] font-medium text-stamp">stuck</span>}</td>
                    <td className="px-4 py-2.5">
                      <span className={`chip ${STATUS_STYLE[s.status]}`}>{s.status}</span>
                    </td>
                  </tr>
                ))}
                {rows.length === 0 && (
                  <tr>
                    <td className="px-4 py-6 text-center text-ink-3" colSpan={8}>No students match.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div></div>
          <p className="mt-2 font-mono text-[11px] text-ink-3">{rows.length} of {n} · Demo cohort · CSV exports the rows shown.</p>
        </section>

        <section className="grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
          <div>
            <h2 className="eyebrow mb-3">Invite your students</h2>
            <div className="card space-y-3 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-wider text-ink-3">Invite code</p>
                  <p className="font-mono text-[20px] font-medium tracking-wide">{CODE}</p>
                </div>
                <div className="flex gap-2" aria-live="polite">
                  <button className="btn-ghost" onClick={() => copy("link", `https://nomad.app/join?code=${CODE}`)}>{copied === "link" ? "Copied ✓" : copied === "link-fail" ? "Select and copy" : "Copy link"}</button>
                  <button className="btn-primary" onClick={() => copy("email", snippet)}>{copied === "email" ? "Copied ✓" : copied === "email-fail" ? "Select and copy" : "Copy email text"}</button>
                </div>
              </div>
              <pre className="max-h-64 overflow-auto whitespace-pre-wrap rounded-lg border border-line bg-paper-2 p-3 font-mono text-[11.5px] leading-relaxed text-ink-2">{snippet}</pre>
              <p className="font-mono text-[11px] text-ink-3">Text for the admission email. The link and code are examples for this demo.</p>
            </div>
          </div>

          <div>
            <h2 className="eyebrow mb-3">Pilot and billing</h2>
            <div className="card space-y-3 p-4">
              <p className="text-[15px] font-semibold tracking-tight">Free pilot this semester</p>
              <p className="text-[13.5px] leading-relaxed text-ink-2">Then about €1 per student per month, billed yearly. Students keep the free Compass plan; the office can also cover Autopilot or First Class for them.</p>
              <dl className="divide-y divide-line border-t border-line text-[13.5px]">
                <div className="flex flex-wrap justify-between gap-x-3 py-2">
                  <dt className="text-ink-3">This cohort</dt>
                  <dd className="font-mono tabular-nums">{n} students</dd>
                </div>
                <div className="flex flex-wrap justify-between gap-x-3 py-2">
                  <dt className="text-ink-3">After the pilot (est.)</dt>
                  <dd className="font-mono tabular-nums">{n} × €1 × 12 = {eur(n * 12)} / year</dd>
                </div>
                <div className="flex flex-wrap justify-between gap-x-3 py-2">
                  <dt className="text-ink-3">Pilot</dt>
                  <dd className="font-mono tabular-nums">{eur(0)}</dd>
                </div>
              </dl>
              <p className="font-mono text-[11px] text-ink-3">Illustrative estimate from the demo cohort; final terms are agreed with each university.</p>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
