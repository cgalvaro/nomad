"use client";

import { useEffect, useMemo, useState } from "react";
import { buildChecklist, destinations } from "@/lib/content";
import { downloadText, eur } from "@/lib/b2b";
import PublicHeader from "@/components/b2b/PublicHeader";
import { StatusText, type StatusTone } from "@/components/ui";
import { B2BHero, B2BSection } from "@/components/b2b/Hero";
import { Bar } from "@/components/b2b/Bar";
import { University } from "@/components/illustrations";

/** Deterministic pseudo-random generator so the demo cohort is identical on every load. */
function rng(seed: number) {
  return () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
}

const UNIVERSITY = "Universidad Pontificia Comillas – ICAI";
const INTAKE = "Current intake";
const CODE = "COMILLAS-27";
/** Today as a local ISO date. The demo cohort is generated relative to it, so the page always shows a live-looking snapshot. */
function todayIso(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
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

function buildCohort(asOf: string): Student[] {
  const r = rng(2027);
  const out: Student[] = [];
  const used = new Set<string>();
  while (out.length < 42) {
    const o = ORIGINS[Math.floor(r() * ORIGINS.length)];
    const name = `${o.first[Math.floor(r() * 4)]} ${o.last[Math.floor(r() * 4)]}`;
    if (used.has(name)) continue;
    used.add(name);
    const arrival = addDays(asOf, -(25 - Math.floor(r() * 19))); // 7 to 25 days before today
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

function csvCell(v: string | number): string {
  const s = String(v);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

const STATUS_TONE: Record<Status, StatusTone> = {
  "Not activated": "neutral",
  "Plan ready": "idle",
  "In progress": "accent",
  "At risk": "warn",
  "All done": "ok",
};

/** Long date in plain words, e.g. "12 February 2027". */
function longDate(iso: string): string {
  return new Date(iso + "T12:00:00").toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
}

/** Activation funnel drawn as one tapering shape, with plain labels beside it. */
function Funnel({ steps, total }: { steps: { label: string; n: number }[]; total: number }) {
  const W = 320;
  const H = 64;
  const gap = 6;
  const widths = steps.map((x) => Math.max(0.1, x.n / Math.max(1, total)) * W);
  return (
    <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
      <svg viewBox={`0 0 ${W} ${steps.length * (H + gap)}`} className="w-full max-w-[320px] shrink-0" role="img" aria-label="Activation funnel">
        <defs>
          <linearGradient id="funnelfill" x1="0" y1="0" x2="1" y2="0">
            <stop stopColor="#2330e8" />
            <stop offset="1" stopColor="#6a5cff" />
          </linearGradient>
        </defs>
        {steps.map((st, i) => {
          const w = widths[i];
          const next = widths[i + 1] ?? w * 0.85;
          const y = i * (H + gap);
          const x0 = (W - w) / 2;
          const x1 = (W - next) / 2;
          return <path key={st.label} d={`M${x0} ${y} H${x0 + w} L${x1 + next} ${y + H} H${x1} Z`} fill="url(#funnelfill)" opacity={1 - i * 0.16} />;
        })}
      </svg>
      <ul className="flex-1 space-y-[34px] sm:space-y-0">
        {steps.map((st, i) => (
          <li key={st.label} className="flex flex-col justify-center sm:h-[70px]">
            <span className="text-[15px] font-medium text-ink">{st.label}</span>
            <span className="tnum text-[14px] text-muted">
              <span className="font-semibold text-ink">{st.n}</span> students, {Math.round((st.n / Math.max(1, total)) * 100)}%
              {i > 0 && ` (${Math.round((st.n / Math.max(1, steps[i - 1].n)) * 100)}% of the step before)`}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function Office() {
  // The date is read after mount so the prerendered page never disagrees with the visitor's clock.
  const [today, setToday] = useState<string | null>(null);
  useEffect(() => setToday(todayIso()), []);
  return today ? <OfficeView asOf={today} /> : <div className="min-h-dvh bg-paper" />;
}

function OfficeView({ asOf }: { asOf: string }) {
  const cohort = useMemo(() => buildCohort(asOf), [asOf]);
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
    downloadText(`nomad-comillas-demo-${asOf}.csv`, [head, ...body].map((r) => r.map(csvCell).join(",")).join("\n"));
  };

  return (
    <div className="min-h-dvh bg-paper">
      <PublicHeader current="office" />
      <B2BHero
        eyebrow="International office"
        title={UNIVERSITY}
        lead={`${INTAKE}. See which incoming non-EU students have activated Nomad, where their procedures stall and who is about to miss the TIE window, without reading anyone's documents.`}
        art={<University size={280} />}
        kpis={[
          { label: "Students invited", to: n, note: "Current intake" },
          { label: "Activated Nomad", to: Math.round((activated / n) * 100), suffix: "%", note: `${activated} of ${n} students` },
          { label: "Median procedures done", to: median, suffix: ` of ${PROCS.length}`, note: "Among students with a plan" },
          { label: "At risk of missing the TIE", to: atRisk.length, note: "Window closing" },
        ]}
        disclosure={`This is a demo cohort of ${n} fictional students, generated the same way on every load, as of ${longDate(asOf)}. Every figure is computed from it and none is a measured result.`}
      />

      <main className="mx-auto w-full min-w-0 max-w-6xl space-y-20 px-4 py-14 lg:space-y-24 lg:px-8 lg:py-20">
        <section className="grid grid-cols-[minmax(0,1fr)] gap-14 lg:grid-cols-2 lg:gap-20">
          <B2BSection title="Activation funnel" lead="From invitation to a first procedure done.">
            <Funnel steps={funnel} total={n} />
          </B2BSection>

          <B2BSection title="Where students are stuck" lead="The procedure each stalled student is waiting on.">
            <ul className="space-y-6">
              {stuckBy.map((s) => (
                <li key={s.id}>
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="text-[15px] font-medium text-ink">{titles(s.id, s.title)}</span>
                    <span className="tnum text-[14px] text-muted">
                      <span className="text-[18px] font-semibold text-ink">{s.n}</span> {s.n === 1 ? "student" : "students"}
                    </span>
                  </div>
                  <div className="mt-2.5">
                    <Bar value={(s.n / maxStuck) * 100} />
                  </div>
                </li>
              ))}
              {stuckBy.length === 0 && <li className="text-[14.5px] text-muted">No student is stuck.</li>}
            </ul>
          </B2BSection>
        </section>

        <B2BSection title="Students at risk" lead={`The TIE application must be filed within ${TIE_WINDOW_DAYS} days of arrival. Listed here: arrived, TIE not done, 14 days or fewer left.`}>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-left text-[15px]">
              <thead className="text-[13.5px] text-muted">
                <tr>
                  {["Student", "Arrived", "TIE deadline", "Days left", "In Nomad"].map((h) => (
                    <th key={h} className="whitespace-nowrap pb-3 pr-6 font-medium last:pr-0">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {atRisk
                  .slice()
                  .sort((a, b) => a.tieDaysLeft - b.tieDaysLeft)
                  .map((s) => (
                    <tr key={s.id} className="border-t border-line">
                      <td className="whitespace-nowrap py-4 pr-6 font-medium text-ink">{s.name}</td>
                      <td className="tnum py-4 pr-6 text-ink-2">{fmt(s.arrival)}</td>
                      <td className="tnum py-4 pr-6 text-ink-2">{fmt(addDays(s.arrival, TIE_WINDOW_DAYS))}</td>
                      <td className="tnum py-4 pr-6 text-ink">{s.tieDaysLeft <= 7 ? <StatusText tone="warn">{s.tieDaysLeft} days</StatusText> : `${s.tieDaysLeft} days`}</td>
                      <td className="py-4 text-muted">{s.plan ? `${s.done} of ${PROCS.length} done` : "No plan yet"}</td>
                    </tr>
                  ))}
                {atRisk.length === 0 && (
                  <tr className="border-t border-line">
                    <td className="py-5 text-muted" colSpan={5}>
                      No student at risk.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </B2BSection>

        <B2BSection
          title="Students"
          aside={
            <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
              <input
                type="search"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search name, origin, programme"
                aria-label="Search students"
                className="field-soft w-full px-4 py-2.5 text-[14.5px] outline-none focus:shadow-[0_0_0_2px_var(--accent)] sm:w-64"
              />
              <select value={fStatus} onChange={(e) => setFStatus(e.target.value as "All" | Status)} aria-label="Filter by status" className="field-soft px-4 py-2.5 text-[14.5px] outline-none focus:shadow-[0_0_0_2px_var(--accent)]">
                {(["All", "At risk", "In progress", "Plan ready", "Not activated", "All done"] as const).map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
              <button onClick={exportCsv} className="btn-ghost">
                Export CSV
              </button>
            </div>
          }
        >
          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px] text-left text-[15px]">
              <thead className="text-[13.5px] text-muted">
                <tr>
                  {["Student", "Origin", "Programme", "Arrival", "Progress", "Current step", "Status"].map((h) => (
                    <th key={h} className="whitespace-nowrap pb-3 pr-5 font-medium last:pr-0">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((s) => (
                  <tr key={s.id} className="border-t border-line transition-colors hover:bg-hover">
                    <td className="whitespace-nowrap py-4 pr-5 font-medium text-ink">{s.name}</td>
                    <td className="py-4 pr-5 text-ink-2">{s.country}</td>
                    <td className="py-4 pr-5 text-ink-2">{s.programme.replace("Master's in ", "")}</td>
                    <td className="tnum whitespace-nowrap py-4 pr-5 text-ink-2">{fmt(s.arrival)}</td>
                    <td className="py-4 pr-5">
                      <span className="flex items-center gap-2.5">
                        <span className="w-16">
                          <Bar value={(s.done / PROCS.length) * 100} height={6} />
                        </span>
                        <span className="tnum text-[13.5px] text-ink-2">
                          {s.done} of {PROCS.length}
                        </span>
                      </span>
                    </td>
                    <td className="py-4 pr-5 text-ink-2">
                      {current(s)}
                      {s.stuck && <span className="ml-1.5 text-[13px] text-muted">(stuck)</span>}
                    </td>
                    <td className="py-4">
                      <StatusText tone={STATUS_TONE[s.status]}>{s.status}</StatusText>
                    </td>
                  </tr>
                ))}
                {rows.length === 0 && (
                  <tr className="border-t border-line">
                    <td className="py-8 text-center text-muted" colSpan={7}>
                      No students match.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <p className="mt-4 text-[13.5px] text-muted">
            Showing {rows.length} of {n} students from the demo cohort. The CSV exports the rows shown.
          </p>
        </B2BSection>

        <section className="grid grid-cols-[minmax(0,1fr)] gap-14 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] lg:gap-20">
          <B2BSection title="Invite your students">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-[14px] text-muted">Invite code</p>
                <p className="display mt-1 text-[44px] sm:text-[56px]">{CODE}</p>
              </div>
              <div className="flex gap-2" aria-live="polite">
                <button className="btn-ghost" onClick={() => copy("link", `https://nomad.app/join?code=${CODE}`)}>
                  {copied === "link" ? "Copied" : copied === "link-fail" ? "Select and copy" : "Copy link"}
                </button>
                <button className="btn-primary" onClick={() => copy("email", snippet)}>
                  {copied === "email" ? "Copied" : copied === "email-fail" ? "Select and copy" : "Copy email text"}
                </button>
              </div>
            </div>
            <div className="mt-8 rounded-[28px] bg-gradient-to-br from-accent-soft to-sunk p-3 sm:p-5">
              <article className="rounded-[20px] bg-card p-6 shadow-[var(--shadow)] sm:p-8">
                <p className="text-[13.5px] text-muted">From the International Office</p>
                <h3 className="font-display mt-1 text-[22px] font-semibold tracking-[-0.03em] text-ink">Your Nomad access for {UNIVERSITY}</h3>
                <div className="mt-4 space-y-3 text-[15px] leading-relaxed text-ink-2">
                  {snippet
                    .split("\n\n")
                    .slice(1)
                    .map((para, i) => (
                      <p key={i} className="whitespace-pre-line">
                        {para}
                      </p>
                    ))}
                </div>
              </article>
            </div>
            <p className="mt-3 text-[13.5px] text-muted">This is the text for the admission email. The link and code are examples for this demo.</p>
          </B2BSection>

          <B2BSection title="Pilot and billing">
            <p className="font-display text-[28px] font-semibold tracking-[-0.035em] text-ink">Free pilot this semester</p>
            <p className="mt-2 text-[15px] leading-relaxed text-ink-2">Then about €1 per student per month, billed yearly. Students keep the free Compass plan, and the office can also cover Autopilot or First Class for them.</p>
            <dl className="mt-5 text-[15px]">
              {[
                ["This cohort", `${n} students`],
                ["After the pilot (estimate)", `${n} × €1 × 12 = ${eur(n * 12)} a year`],
                ["Pilot", eur(0)],
              ].map(([k, v]) => (
                <div key={k} className="flex flex-wrap justify-between gap-x-4 gap-y-1 border-t border-line py-3.5">
                  <dt className="text-muted">{k}</dt>
                  <dd className="tnum font-medium text-ink">{v}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-2 text-[13.5px] text-muted">This is an illustrative estimate from the demo cohort. Final terms are agreed with each university.</p>
          </B2BSection>
        </section>
      </main>
    </div>
  );
}
