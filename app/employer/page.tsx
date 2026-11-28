"use client";

import { useEffect, useMemo, useState } from "react";
import { B2B_KEYS, eur, useStore } from "@/lib/b2b";
import PublicHeader from "@/components/b2b/PublicHeader";
import { Note } from "@/components/ui";

const COMPANY = "Tallo Systems, S.L.";
const PRICE_CENTS = 3999; // EUR 39.99 per foreign employee per quarter

type PermitKey = "study-to-work" | "highly-qualified" | "eu-registration";

const PERMITS: Record<PermitKey, { label: string; renewalMonths: number; steps: { label: string; detail: string }[] }> = {
  "study-to-work": {
    label: "Study-to-work switch",
    renewalMonths: 12,
    steps: [
      { label: "Offer and contract signed", detail: "Employment contract with the company; HR signs." },
      { label: "Documents collected", detail: "Passport, degree or enrolment proof, criminal record where required, company documents." },
      { label: "File submitted", detail: "Application filed electronically; HR signs the employer part." },
      { label: "Resolution", detail: "The authority decides; Nomad tracks the deadline and chases." },
      { label: "TIE updated", detail: "New card appointment and fingerprints; Social Security registration by the company." },
    ],
  },
  "highly-qualified": {
    label: "Highly-qualified professional",
    renewalMonths: 24,
    steps: [
      { label: "Offer and contract signed", detail: "Contract that meets the salary and role conditions for this route." },
      { label: "Documents collected", detail: "Passport, qualifications, company documents and proof of salary level." },
      { label: "File submitted", detail: "Company files through the large-companies and strategic-groups unit; HR signs." },
      { label: "Resolution", detail: "Authority resolution; visa stamping if the worker is abroad." },
      { label: "TIE issued", detail: "Card appointment after arrival and Social Security registration." },
    ],
  },
  "eu-registration": {
    label: "EU registration",
    renewalMonths: 60,
    steps: [
      { label: "Offer and contract signed", detail: "No work permit needed; the contract is signed." },
      { label: "Registration booked", detail: "Appointment for the EU citizen registration certificate." },
      { label: "Certificate issued", detail: "Registro de ciudadano de la UE with NIE." },
      { label: "Social Security registration", detail: "Company registers the employee before day one of work." },
    ],
  },
};

interface Employee {
  id: string;
  name: string;
  nationality: string;
  role: string;
  permit: PermitKey;
  stage: number; // index of the step currently in progress
  nextDate: string; // ISO date of the next deadline
  renewal: string; // ISO date
  note?: string;
}

function iso(d: Date): string {
  return d.toISOString().slice(0, 10);
}
function inDays(n: number): string {
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  d.setDate(d.getDate() + n);
  return iso(d);
}
function daysUntil(isoDate: string): number {
  const t = new Date();
  t.setHours(12, 0, 0, 0);
  return Math.round((new Date(isoDate + "T12:00:00").getTime() - t.getTime()) / 86400000);
}
function fmt(isoDate: string): string {
  return new Date(isoDate + "T12:00:00").toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
}

/** Seed offsets are relative to the day the demo is first opened, then stored as absolute dates. */
function seed(): Employee[] {
  const e = (id: string, name: string, nationality: string, role: string, permit: PermitKey, stage: number, next: number, renew: number, note?: string): Employee => ({
    id, name, nationality, role, permit, stage, nextDate: inDays(next), renewal: inDays(renew), note,
  });
  return [
    e("e1", "Mateo Alvarado", "Colombian", "Backend engineer", "study-to-work", 2, 6, 330, "File must be submitted before the student stay expires."),
    e("e2", "Ananya Iyer", "Indian", "Data scientist", "highly-qualified", 3, 12, 410),
    e("e3", "Lucas Moreira", "Brazilian", "Product designer", "study-to-work", 4, 20, 40, "Renewal window is open."),
    e("e4", "Wei Zhao", "Chinese", "ML engineer", "study-to-work", 1, 3, 365, "Criminal record certificate still missing."),
    e("e5", "Giulia Ferrante", "Italian", "Frontend engineer", "eu-registration", 3, 30, 1700),
    e("e6", "Amara Okafor", "Nigerian", "Customer success lead", "study-to-work", 0, 15, 300),
    e("e7", "Ximena Ibarra", "Mexican", "Security engineer", "highly-qualified", 4, 45, 150),
    e("e8", "Tomás Becker", "German", "Sales engineer", "eu-registration", 2, 9, 1400),
  ];
}

type Level = "high" | "medium" | "low";
function riskOf(e: Employee): { level: Level; reason: string } {
  const next = daysUntil(e.nextDate);
  const ren = daysUntil(e.renewal);
  if (next < 0) return { level: "high", reason: `Deadline passed ${-next} days ago` };
  if (ren <= 30) return { level: "high", reason: `Renewal in ${ren} days` };
  if (next <= 7) return { level: "high", reason: `Deadline in ${next} days` };
  if (next <= 21) return { level: "medium", reason: `Deadline in ${next} days` };
  if (ren <= 90) return { level: "medium", reason: `Renewal in ${ren} days` };
  return { level: "low", reason: "On track" };
}
const RISK_STYLE: Record<Level, string> = {
  high: "border-stamp/30 bg-stamp-soft text-stamp",
  medium: "border-line text-ink-2",
  low: "border-ok/30 bg-ok-soft text-ok",
};
const RISK_LABEL: Record<Level, string> = { high: "At risk", medium: "Watch", low: "On track" };

export default function Employer() {
  const [stored, update, ready] = useStore<Employee[] | null>(B2B_KEYS.employees, null);
  const [open, setOpen] = useState<string | null>(null);
  const [form, setForm] = useState({ name: "", nationality: "", role: "", permit: "study-to-work" as PermitKey, start: "" });
  const [err, setErr] = useState("");

  useEffect(() => {
    if (ready && (stored === null || !Array.isArray(stored))) update(() => seed());
  }, [ready, stored, update]);

  // Clear the add-form error as soon as the required fields are valid.
  useEffect(() => {
    if (err && form.name.trim() && form.role.trim() && form.nationality.trim()) setErr("");
  }, [err, form.name, form.role, form.nationality]);

  const emps = useMemo(() => (Array.isArray(stored) ? stored : []), [stored]);
  const n = emps.length;
  const quarter = (n * PRICE_CENTS) / 100;
  const selected = emps.find((x) => x.id === open) ?? null;
  const risks = emps.map((x) => ({ x, r: riskOf(x) }));
  const highCount = risks.filter((x) => x.r.level === "high").length;

  useEffect(() => {
    if (!selected) return;
    const h = (e: KeyboardEvent) => e.key === "Escape" && setOpen(null);
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [selected]);

  const months = useMemo(() => {
    const base = new Date();
    return Array.from({ length: 12 }, (_, i) => {
      const d = new Date(base.getFullYear(), base.getMonth() + i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      return { key, label: d.toLocaleDateString("en-GB", { month: "short", year: "2-digit" }), items: emps.filter((x) => x.renewal.startsWith(key)) };
    });
  }, [emps]);

  const add = (ev: React.FormEvent) => {
    ev.preventDefault();
    if (!form.name.trim() || !form.role.trim() || !form.nationality.trim()) {
      setErr("Name, nationality and role are required.");
      return;
    }
    setErr("");
    const start = form.start || inDays(30);
    const d = new Date(start + "T12:00:00");
    d.setMonth(d.getMonth() + PERMITS[form.permit].renewalMonths);
    const emp: Employee = {
      id: `e${Date.now()}`,
      name: form.name.trim(),
      nationality: form.nationality.trim(),
      role: form.role.trim(),
      permit: form.permit,
      stage: 0,
      nextDate: inDays(10),
      renewal: iso(d),
    };
    update((p) => [...(p ?? []), emp]);
    setForm({ name: "", nationality: "", role: "", permit: form.permit, start: "" });
  };

  const remove = (id: string) => {
    update((p) => (p ?? []).filter((x) => x.id !== id));
    setOpen(null);
  };

  const th = "whitespace-nowrap px-4 py-2.5 font-mono text-[11px] font-medium uppercase tracking-wider";
  const input = "w-full rounded-lg border border-line bg-card px-3 py-2 text-[13.5px] outline-none focus:border-accent";

  return (
    <div className="min-h-dvh bg-paper">
      <PublicHeader current="employer" />
      <main className="mx-auto w-full min-w-0 max-w-6xl space-y-10 px-4 py-8 lg:px-8 lg:py-12">
        <section className="space-y-3">
          <p className="eyebrow">Employer workspace</p>
          <h1 className="display text-[34px] lg:text-[48px]">Hiring abroad is slow, risky and expensive.</h1>
          <p className="max-w-[62ch] text-[15px] leading-relaxed text-ink-2">
            Permits, renewals and deadlines for every foreign employee, in one table. Nomad prepares the file; HR signs. Nothing is submitted without your approval.
          </p>
          <Note className="max-w-[72ch]">
            <b>Demo data.</b> {COMPANY} and its employees are fictional. Employees you add are saved in this browser only.
          </Note>
        </section>

        <section>
          <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
            <h2 className="eyebrow">{COMPANY} · Madrid</h2>
            <p className="text-[12.5px] tabular-nums text-ink-3">
              {n} foreign employees · {highCount} at risk
            </p>
          </div>
          <div className="fade-x rounded-xl border border-line bg-card"><div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-[13.5px]">
              <thead className="border-b border-line text-ink-3">
                <tr>
                  {["Employee", "Permit", "Stage", "Next deadline", "Renewal", "Risk"].map((h) => (
                    <th key={h} className={th}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {risks.map(({ x, r }) => {
                  const p = PERMITS[x.permit];
                  return (
                    <tr key={x.id} className="cursor-pointer hover:bg-paper-2" onClick={() => setOpen(x.id)}>
                      <td className="px-4 py-2.5">
                        <button className="text-left font-medium hover:text-accent" onClick={() => setOpen(x.id)}>{x.name}</button>
                        <span className="block text-[12px] text-ink-3">{x.role} · {x.nationality}</span>
                      </td>
                      <td className="px-4 py-2.5 text-ink-2">{p.label}</td>
                      <td className="px-4 py-2.5 text-ink-2">{p.steps[Math.min(x.stage, p.steps.length - 1)].label}</td>
                      <td className="whitespace-nowrap px-4 py-2.5 font-mono tabular-nums text-ink-2">{fmt(x.nextDate)}</td>
                      <td className="whitespace-nowrap px-4 py-2.5 font-mono tabular-nums text-ink-2">{fmt(x.renewal)}</td>
                      <td className="px-4 py-2.5">
                        <span className={`chip ${RISK_STYLE[r.level]}`} title={r.reason}>{RISK_LABEL[r.level]}</span>
                      </td>
                    </tr>
                  );
                })}
                {ready && n === 0 && (
                  <tr>
                    <td colSpan={6} className="px-4 py-6 text-center text-ink-3">No employees yet. Add one below.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div></div>
          <p className="mt-2 text-[12px] text-ink-3">Select a row to see the permit timeline.</p>
        </section>

        <section className="grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
          <div>
            <h2 className="eyebrow mb-3">Add an employee</h2>
            <form onSubmit={add} className="card grid gap-3 p-4 sm:grid-cols-2">
              <label className="space-y-1 text-[12.5px] text-ink-3">Full name
                <input className={input} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              </label>
              <label className="space-y-1 text-[12.5px] text-ink-3">Nationality
                <input className={input} value={form.nationality} onChange={(e) => setForm({ ...form, nationality: e.target.value })} placeholder="e.g. Peruvian" />
              </label>
              <label className="space-y-1 text-[12.5px] text-ink-3">Role
                <input className={input} value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} />
              </label>
              <label className="space-y-1 text-[12.5px] text-ink-3">Permit type
                <select className={input} value={form.permit} onChange={(e) => setForm({ ...form, permit: e.target.value as PermitKey })}>
                  {(Object.keys(PERMITS) as PermitKey[]).map((k) => (
                    <option key={k} value={k}>{PERMITS[k].label}</option>
                  ))}
                </select>
              </label>
              <label className="space-y-1 text-[12.5px] text-ink-3">Planned start date
                <input type="date" className={input} value={form.start} onChange={(e) => setForm({ ...form, start: e.target.value })} />
              </label>
              <div className="flex items-end">
                <button type="submit" className="btn-primary w-full justify-center">Add employee</button>
              </div>
              {err && <p className="text-[12.5px] text-stamp sm:col-span-2" role="alert">{err}</p>}
            </form>
          </div>

          <div>
            <h2 className="eyebrow mb-3">Billing</h2>
            <div className="card space-y-3 p-4">
              <p className="fig text-[20px] leading-snug">{n} {n === 1 ? "employee" : "employees"} × €39.99 = {eur(quarter)} / quarter</p>
              <p className="text-[13.5px] leading-relaxed text-ink-2">€39.99 per foreign employee per quarter. Includes permit preparation, renewals and deadline tracking. Cancel anytime.</p>
              <p className="text-[12px] text-ink-3">Updates as you add or remove employees. Demo: no invoice is issued.</p>
            </div>
          </div>
        </section>

        <section>
          <h2 className="eyebrow mb-3">Renewals, next 12 months</h2>
          <div className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-3 lg:grid-cols-6">
            {months.map((m) => (
              <div key={m.key} className="min-h-[84px] bg-card p-3">
                <p className="font-mono text-[11px] uppercase tracking-wider text-ink-3">{m.label}</p>
                {m.items.length === 0 ? (
                  <p className="mt-2 text-[12px] text-ink-3">—</p>
                ) : (
                  <ul className="mt-2 space-y-1">
                    {m.items.map((x) => (
                      <li key={x.id}>
                        <button onClick={() => setOpen(x.id)} className="text-left text-[12.5px] font-medium hover:text-accent">
                          {x.name.split(" ")[0]} <span className="font-mono text-[11px] font-normal text-ink-3">{new Date(x.renewal + "T12:00:00").getDate()}</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-xl border border-stamp/30 bg-stamp-soft p-5">
          <p className="eyebrow !text-stamp">What irregular employment costs</p>
          <p className="mt-2 max-w-[70ch] text-[14.5px] leading-relaxed text-ink">
            In Spain, employing a foreign worker without the required authorisation is a very serious infringement. Fines range from <b className="font-mono font-medium">€10,001 to €100,000 per worker</b>.
          </p>
          <p className="mt-2 font-mono text-[11.5px] text-ink-2">
            Source: Ley Orgánica 4/2000, art. 54.1.d (infringement) and art. 55 (penalty scale). Check current text with your legal counsel.
          </p>
        </section>
      </main>

      {selected && (
        <div className="fixed inset-0 z-40 flex justify-end" role="dialog" aria-modal="true" aria-label={`Permit timeline for ${selected.name}`}>
          <button className="absolute inset-0 bg-ink/30" aria-label="Close timeline" onClick={() => setOpen(null)} />
          <aside className="relative flex h-full w-full max-w-md flex-col overflow-y-auto border-l border-line bg-card p-5 shadow-xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="eyebrow">{PERMITS[selected.permit].label}</p>
                <h3 className="mt-1 text-[22px] font-semibold tracking-tight">{selected.name}</h3>
                <p className="text-[13px] text-ink-3">{selected.nationality} · {selected.role}</p>
              </div>
              <button onClick={() => setOpen(null)} className="btn-ghost" aria-label="Close">Close</button>
            </div>
            {selected.note && <p className="mt-4 rounded-lg border border-stamp/30 bg-stamp-soft px-3 py-2 text-[13px] text-stamp">{selected.note}</p>}
            <ol className="mt-6 space-y-0">
              {PERMITS[selected.permit].steps.map((s, i) => {
                const done = i < selected.stage;
                const now = i === selected.stage;
                return (
                  <li key={s.label} className="relative flex gap-3 pb-5 last:pb-0">
                    {i < PERMITS[selected.permit].steps.length - 1 && <span className="absolute left-[7px] top-4 h-full w-px bg-line" aria-hidden />}
                    <span className={`relative z-10 mt-1 h-[15px] w-[15px] shrink-0 rounded-full border-2 ${done ? "border-ok bg-ok" : now ? "border-accent bg-card" : "border-line-2 bg-card"}`} aria-hidden />
                    <div>
                      <p className={`text-[14px] ${now ? "font-semibold" : done ? "text-ink-2" : "text-ink-3"}`}>
                        {s.label}
                        {now && <span className="ml-2 font-mono text-[11px] font-normal tabular-nums text-accent">by {fmt(selected.nextDate)}</span>}
                      </p>
                      <p className="text-[12.5px] leading-snug text-ink-3">{s.detail}</p>
                    </div>
                  </li>
                );
              })}
            </ol>
            <dl className="mt-6 divide-y divide-line border-t border-line text-[13.5px]">
              <div className="flex justify-between py-2"><dt className="text-ink-3">Next deadline</dt><dd className="font-mono tabular-nums">{fmt(selected.nextDate)}</dd></div>
              <div className="flex justify-between py-2"><dt className="text-ink-3">Renewal</dt><dd className="font-mono tabular-nums">{fmt(selected.renewal)}</dd></div>
              <div className="flex justify-between py-2"><dt className="text-ink-3">Status</dt><dd>{riskOf(selected).reason}</dd></div>
            </dl>
            <p className="mt-4 text-[12.5px] text-ink-3">Nomad prepares the file; HR signs. Demo: nothing is sent to any authority.</p>
            <button onClick={() => remove(selected.id)} className="mt-4 self-start text-[12.5px] text-ink-3 underline underline-offset-2 hover:text-stamp">Remove from workspace</button>
          </aside>
        </div>
      )}
    </div>
  );
}
