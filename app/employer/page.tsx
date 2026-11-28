"use client";

import { useEffect, useMemo, useState } from "react";
import { B2B_KEYS, eur, useStore } from "@/lib/b2b";
import PublicHeader from "@/components/b2b/PublicHeader";
import { StatusText, type StatusTone } from "@/components/ui";
import { B2BHero, B2BSection } from "@/components/b2b/Hero";
import { Company } from "@/components/illustrations";
import { Reveal } from "@/components/motion";
import { AnimatePresence, motion } from "motion/react";
import { Check } from "lucide-react";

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
  return new Date(isoDate + "T12:00:00").toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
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
const RISK_TONE: Record<Level, StatusTone> = { high: "warn", medium: "accent", low: "ok" };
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
      return { key, label: d.toLocaleDateString("en-GB", { month: "short", year: "numeric" }), items: emps.filter((x) => x.renewal.startsWith(key)) };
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

  const input = "field-soft w-full px-4 py-3 text-[15px] outline-none focus:shadow-[0_0_0_2px_var(--accent)]";
  const renewSoon = emps.filter((x) => daysUntil(x.renewal) <= 90).length;

  return (
    <div className="min-h-dvh bg-paper">
      <PublicHeader current="employer" />
      <B2BHero
        eyebrow={`Employer workspace for ${COMPANY}`}
        title="Hiring abroad is slow, risky and expensive."
        lead="Permits, renewals and deadlines for every foreign employee, in one table. Nomad prepares the file and HR signs. Nothing is submitted without your approval."
        art={<Company size={280} />}
        kpis={[
          { label: "Foreign employees", to: n, note: "In your workspace" },
          { label: "Need attention now", to: highCount, note: "Deadline or renewal close" },
          { label: "Renewals in 90 days", to: renewSoon },
          { label: "Per quarter", to: quarter, decimals: 2, prefix: "€", note: "At €39.99 per employee" },
        ]}
        disclosure={`${COMPANY} and its employees are fictional. Employees you add are saved in this browser only.`}
      />

      <main className="mx-auto w-full min-w-0 max-w-6xl space-y-20 px-4 py-14 lg:space-y-24 lg:px-8 lg:py-20">
        <B2BSection title="Your foreign employees" lead="Select a person to see the timeline of their permit.">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-[15px]">
              <thead className="text-[13.5px] text-muted">
                <tr>
                  {["Employee", "Permit", "Stage", "Next deadline", "Renewal", "Status"].map((h) => (
                    <th key={h} className="whitespace-nowrap pb-3 pr-5 font-medium last:pr-0">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {risks.map(({ x, r }) => {
                  const p = PERMITS[x.permit];
                  return (
                    <tr key={x.id} className="cursor-pointer border-t border-line transition-colors hover:bg-hover" onClick={() => setOpen(x.id)}>
                      <td className="py-4 pr-5">
                        <button className="text-left font-medium text-ink hover:text-accent" onClick={() => setOpen(x.id)}>
                          {x.name}
                        </button>
                        <span className="block text-[13.5px] text-muted">
                          {x.role}, {x.nationality}
                        </span>
                      </td>
                      <td className="py-4 pr-5 text-ink-2">{p.label}</td>
                      <td className="py-4 pr-5 text-ink-2">{p.steps[Math.min(x.stage, p.steps.length - 1)].label}</td>
                      <td className="tnum whitespace-nowrap py-4 pr-5 text-ink-2">{fmt(x.nextDate)}</td>
                      <td className="tnum whitespace-nowrap py-4 pr-5 text-ink-2">{fmt(x.renewal)}</td>
                      <td className="py-4" title={r.reason}>
                        <StatusText tone={RISK_TONE[r.level]}>{RISK_LABEL[r.level]}</StatusText>
                      </td>
                    </tr>
                  );
                })}
                {ready && n === 0 && (
                  <tr className="border-t border-line">
                    <td colSpan={6} className="py-8 text-center text-muted">
                      No employees yet. Add one below.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </B2BSection>

        <section className="grid grid-cols-[minmax(0,1fr)] gap-14 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] lg:gap-20">
          <B2BSection title="Add an employee">
            <form onSubmit={add} className="grid gap-4 sm:grid-cols-2">
              <label className="space-y-1.5 text-[13.5px] text-muted">
                Full name
                <input className={input} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              </label>
              <label className="space-y-1.5 text-[13.5px] text-muted">
                Nationality
                <input className={input} value={form.nationality} onChange={(e) => setForm({ ...form, nationality: e.target.value })} placeholder="e.g. Peruvian" />
              </label>
              <label className="space-y-1.5 text-[13.5px] text-muted">
                Role
                <input className={input} value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} />
              </label>
              <label className="space-y-1.5 text-[13.5px] text-muted">
                Permit type
                <select className={input} value={form.permit} onChange={(e) => setForm({ ...form, permit: e.target.value as PermitKey })}>
                  {(Object.keys(PERMITS) as PermitKey[]).map((k) => (
                    <option key={k} value={k}>
                      {PERMITS[k].label}
                    </option>
                  ))}
                </select>
              </label>
              <label className="space-y-1.5 text-[13.5px] text-muted">
                Planned start date
                <input type="date" className={input} value={form.start} onChange={(e) => setForm({ ...form, start: e.target.value })} />
              </label>
              <div className="flex items-end">
                <button type="submit" className="btn-primary w-full">
                  Add employee
                </button>
              </div>
              {err && (
                <p className="text-[14px] text-ink sm:col-span-2" role="alert">
                  {err}
                </p>
              )}
            </form>
          </B2BSection>

          <B2BSection title="Billing">
            <p className="font-display text-[28px] font-semibold leading-tight tracking-[-0.035em] text-ink">
              {n} {n === 1 ? "employee" : "employees"} × €39.99
              <span className="mt-1 block text-accent">{eur(quarter)} a quarter</span>
            </p>
            <p className="mt-3 text-[15px] leading-relaxed text-ink-2">€39.99 per foreign employee per quarter. Includes permit preparation, renewals and deadline tracking. Cancel anytime.</p>
            <p className="mt-2 text-[13.5px] text-muted">This updates as you add or remove employees. It is a demo, so no invoice is issued.</p>
          </B2BSection>
        </section>

        <B2BSection title="Renewals in the next 12 months">
          <div className="grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-3 lg:grid-cols-6">
            {months.map((m) => (
              <div key={m.key} className="min-h-[72px] border-t border-line pt-3">
                <p className="text-[14px] font-semibold text-ink">{m.label}</p>
                {m.items.length === 0 ? (
                  <p className="mt-2 text-[14px] text-faint">No renewals</p>
                ) : (
                  <ul className="mt-2 space-y-1.5">
                    {m.items.map((x) => (
                      <li key={x.id}>
                        <button onClick={() => setOpen(x.id)} className="text-left text-[14px] font-medium text-ink hover:text-accent">
                          {x.name.split(" ")[0]} <span className="tnum font-normal text-muted">on the {new Date(x.renewal + "T12:00:00").getDate()}th</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        </B2BSection>

        <Reveal>
          <section className="max-w-3xl">
            <h2 className="font-display text-[26px] font-semibold tracking-[-0.035em] text-ink sm:text-[30px]">What irregular employment costs</h2>
            <p className="fig mt-4 text-[40px] leading-none sm:text-[56px]">€10,001 to €100,000</p>
            <p className="mt-3 text-[16px] leading-relaxed text-ink-2">
              In Spain, employing a foreign worker without the required authorisation is a very serious infringement. Fines range from €10,001 to €100,000 per worker.
            </p>
            <p className="mt-2 text-[13.5px] leading-relaxed text-muted">Source: Ley Orgánica 4/2000, art. 54.1.d (infringement) and art. 55 (penalty scale). Check the current text with your legal counsel.</p>
          </section>
        </Reveal>
      </main>

      <AnimatePresence>
        {selected && (
          <motion.div key="drawer" className="fixed inset-0 z-40 flex justify-end" role="dialog" aria-modal="true" aria-label={`Permit timeline for ${selected.name}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <button className="absolute inset-0 bg-[#0a0b2e]/50 backdrop-blur-[2px]" aria-label="Close timeline" onClick={() => setOpen(null)} />
            <motion.aside
              initial={{ x: 40, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: 40, opacity: 0 }}
              transition={{ duration: 0.3, ease: [0.2, 0.7, 0.2, 1] }}
              className="relative flex h-full w-full max-w-md flex-col overflow-y-auto bg-card p-6 shadow-[var(--shadow-lift)] sm:p-8"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[14px] text-muted">{PERMITS[selected.permit].label}</p>
                  <h3 className="font-display mt-1 text-[30px] font-semibold leading-tight tracking-[-0.035em] text-ink">{selected.name}</h3>
                  <p className="text-[14px] text-muted">
                    {selected.nationality}, {selected.role}
                  </p>
                </div>
                <button onClick={() => setOpen(null)} className="btn-ghost" aria-label="Close">
                  Close
                </button>
              </div>
              {selected.note && <p className="mt-5 text-[15px] leading-relaxed text-ink">{selected.note}</p>}
              <ol className="mt-7">
                {PERMITS[selected.permit].steps.map((s, i) => {
                  const done = i < selected.stage;
                  const now = i === selected.stage;
                  const last = i === PERMITS[selected.permit].steps.length - 1;
                  return (
                    <li key={s.label} className="relative flex gap-4 pb-6 last:pb-0">
                      {!last && <span className={`absolute left-[8px] top-5 h-full w-0.5 ${done ? "bg-gradient-to-b from-[#2330e8] to-[#6a5cff]" : "bg-line"}`} aria-hidden />}
                      <span
                        className={`relative z-10 mt-1 grid h-[18px] w-[18px] shrink-0 place-items-center rounded-full ${done ? "bg-gradient-to-br from-[#2330e8] to-[#6a5cff] text-white" : now ? "bg-card shadow-[inset_0_0_0_2.5px_var(--accent)]" : "bg-sunk"}`}
                        aria-hidden
                      >
                        {done && <Check size={11} strokeWidth={3.4} />}
                      </span>
                      <div>
                        <p className={`text-[15.5px] ${now ? "font-semibold text-ink" : done ? "text-ink-2" : "text-muted"}`}>{s.label}</p>
                        {now && <p className="text-[13.5px] font-medium text-accent">Due {fmt(selected.nextDate)}</p>}
                        <p className="mt-0.5 text-[14px] leading-snug text-muted">{s.detail}</p>
                      </div>
                    </li>
                  );
                })}
              </ol>
              <dl className="mt-8 text-[15px]">
                {[
                  ["Next deadline", fmt(selected.nextDate)],
                  ["Renewal", fmt(selected.renewal)],
                  ["Status", riskOf(selected).reason],
                ].map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-4 border-t border-line py-3">
                    <dt className="text-muted">{k}</dt>
                    <dd className="tnum text-right font-medium text-ink">{v}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-4 text-[13.5px] text-muted">Nomad prepares the file and HR signs. This is a demo, so nothing is sent to any authority.</p>
              <button onClick={() => remove(selected.id)} className="mt-4 self-start text-[13.5px] text-muted underline underline-offset-4 hover:text-ink">
                Remove from workspace
              </button>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
