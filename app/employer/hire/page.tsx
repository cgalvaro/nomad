"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, Check } from "lucide-react";
import { Page, PageHead, fieldCls } from "@/components/b2b/kit";
import { PERMITS, PRICE_CENTS, fmt, iso, inDays, useEmployees, type Employee, type PermitKey } from "@/components/b2b/employer/model";
import { personHref } from "@/components/b2b/employer/bits";
import { eur } from "@/lib/b2b";
import { Contract } from "@/components/illustrations";

const STEPS = ["Person", "Role and start", "Permit route", "Review"] as const;

const PREP = ["Building the document checklist", "Setting the deadline calendar and renewal date", "Pre-filling the application form", "Preparing the employer declaration for HR to sign"];

export default function Hire() {
  const { emps, add } = useEmployees();
  const [step, setStep] = useState(0);
  const [f, setF] = useState({ name: "", nationality: "", email: "", role: "", start: "", permit: "study-to-work" as PermitKey });
  const [done, setDone] = useState<Employee | null>(null);
  const [shown, setShown] = useState(0);
  const [touched, setTouched] = useState(false);

  const valid = [f.name.trim() && f.nationality.trim(), f.role.trim(), true, true][step];
  const n = emps.length;

  const next = () => {
    if (!valid) return setTouched(true);
    setTouched(false);
    setStep((s) => s + 1);
  };

  const submit = () => {
    const start = f.start || inDays(30);
    const d = new Date(start + "T12:00:00");
    d.setMonth(d.getMonth() + PERMITS[f.permit].renewalMonths);
    const emp: Employee = { id: `e${Date.now()}`, name: f.name.trim(), nationality: f.nationality.trim(), email: f.email.trim() || undefined, role: f.role.trim(), permit: f.permit, stage: 0, nextDate: inDays(10), renewal: iso(d), start };
    add(emp);
    setDone(emp);
  };

  // The "Nomad prepares the file" moment: items check off one by one.
  useEffect(() => {
    if (!done) return;
    if (shown >= PREP.length) return;
    const t = setTimeout(() => setShown((x) => x + 1), 750);
    return () => clearTimeout(t);
  }, [done, shown]);

  if (done)
    return (
      <Page narrow>
        <PageHead crumbs={[{ label: "People", href: "/employer/people" }, { label: "New hire" }]} title={`Nomad is preparing ${done.name.split(" ")[0]}'s file`} lead={`${PERMITS[done.permit].label}. Nothing is sent anywhere until you sign.`} />
        <ul className="space-y-5">
          {PREP.map((p, i) => (
            <li key={p} className="flex items-center gap-3.5 text-[16px]">
              <span className={`grid h-6 w-6 place-items-center rounded-full transition-colors duration-500 ${i < shown ? "bg-gradient-to-br from-blue to-violet text-white" : "bg-sunk"}`}>{i < shown && <Check size={13} strokeWidth={3.4} />}</span>
              <span className={i < shown ? "text-ink" : "text-muted"}>{p}</span>
            </li>
          ))}
        </ul>
        {shown >= PREP.length && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mt-10">
            <p className="text-[15.5px] leading-relaxed text-ink-2">
              The file is ready for the next step: {done.name.split(" ")[0]} gets a request for {PERMITS[done.permit].docs.length} documents, and you get the file to sign when they are in. Billing is now {eur(((n) * PRICE_CENTS) / 100)} a quarter.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href={personHref(done.id)} className="btn btn-primary">
                Open {done.name.split(" ")[0]}&apos;s file
              </Link>
              <Link href="/employer/people" className="btn btn-ghost">
                Back to people
              </Link>
            </div>
          </motion.div>
        )}
      </Page>
    );

  return (
    <Page narrow>
      <PageHead crumbs={[{ label: "Overview", href: "/employer" }, { label: "People", href: "/employer/people" }, { label: "New hire" }]} title="Add a hire" lead="Tell Nomad who is joining. It prepares the permit file, asks the employee for their documents and tracks every deadline." art={<Contract size={130} />} />

      <ol className="mb-10 flex items-center" aria-label="Progress">
        {STEPS.map((s, i) => (
          <li key={s} className="flex flex-1 items-center last:flex-none">
            <span className="flex items-center gap-2.5">
              <span className={`grid h-7 w-7 place-items-center rounded-full text-[13px] font-semibold transition-colors ${i < step ? "bg-gradient-to-br from-blue to-violet text-white" : i === step ? "bg-card text-ink shadow-[inset_0_0_0_2.5px_var(--accent)]" : "bg-sunk text-muted"}`}>
                {i < step ? <Check size={14} strokeWidth={3.2} /> : i + 1}
              </span>
              <span className={`hidden text-[14px] sm:block ${i === step ? "font-semibold text-ink" : "text-muted"}`}>{s}</span>
            </span>
            {i < STEPS.length - 1 && <span className={`mx-3 h-0.5 flex-1 rounded-full ${i < step ? "bg-gradient-to-r from-blue to-violet" : "bg-sunk"}`} />}
          </li>
        ))}
      </ol>

      <AnimatePresence mode="wait">
        <motion.div key={step} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.25 }}>
          {step === 0 && (
            <div className="space-y-5">
              <label className="block space-y-1.5 text-[14px] text-muted">
                Full name
                <input autoFocus className={fieldCls} value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} />
              </label>
              <label className="block space-y-1.5 text-[14px] text-muted">
                Nationality
                <input className={fieldCls} value={f.nationality} onChange={(e) => setF({ ...f, nationality: e.target.value })} placeholder="e.g. Peruvian" />
              </label>
              <label className="block space-y-1.5 text-[14px] text-muted">
                Work email (optional)
                <input type="email" className={fieldCls} value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} placeholder="Nomad sends the document request here" />
              </label>
            </div>
          )}
          {step === 1 && (
            <div className="space-y-5">
              <label className="block space-y-1.5 text-[14px] text-muted">
                Job title
                <input autoFocus className={fieldCls} value={f.role} onChange={(e) => setF({ ...f, role: e.target.value })} />
              </label>
              <label className="block space-y-1.5 text-[14px] text-muted">
                Planned start date
                <input type="date" className={fieldCls} value={f.start} onChange={(e) => setF({ ...f, start: e.target.value })} />
              </label>
              <p className="text-[13.5px] text-muted">Without a date, Nomad plans for 30 days from today.</p>
            </div>
          )}
          {step === 2 && (
            <div className="space-y-3" role="radiogroup" aria-label="Permit route">
              {(Object.keys(PERMITS) as PermitKey[]).map((k) => {
                const on = f.permit === k;
                return (
                  <button key={k} type="button" role="radio" aria-checked={on} onClick={() => setF({ ...f, permit: k })} className={`block w-full rounded-[22px] p-5 text-left transition ${on ? "bg-accent-soft shadow-[inset_0_0_0_2px_var(--accent)]" : "bg-sunk hover:bg-hover"}`}>
                    <span className="block text-[16.5px] font-semibold text-ink">{PERMITS[k].label}</span>
                    <span className="mt-1 block text-[14px] leading-snug text-ink-2">{PERMITS[k].blurb}</span>
                    <span className="mt-2 block text-[13px] text-muted">
                      {PERMITS[k].steps.length} steps, {PERMITS[k].docs.length} documents, renews every {PERMITS[k].renewalMonths >= 24 ? `${PERMITS[k].renewalMonths / 12} years` : "year"}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
          {step === 3 && (
            <div>
              <dl className="text-[15.5px]">
                {[
                  ["Person", `${f.name}, ${f.nationality}`],
                  ["Role", f.role],
                  ["Start date", fmt(f.start || inDays(30))],
                  ["Permit route", PERMITS[f.permit].label],
                  ["Documents to collect", String(PERMITS[f.permit].docs.length)],
                ].map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-4 border-t border-line py-3.5">
                    <dt className="text-muted">{k}</dt>
                    <dd className="text-right font-medium text-ink">{v}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-5 text-[15px] leading-relaxed text-ink-2">
                This adds <b className="font-semibold text-ink">{eur(PRICE_CENTS / 100)} a quarter</b>. Billing goes from {eur((n * PRICE_CENTS) / 100)} to {eur(((n + 1) * PRICE_CENTS) / 100)} a quarter for {n + 1} employees.
              </p>
            </div>
          )}
        </motion.div>
      </AnimatePresence>

      {touched && !valid && (
        <p role="alert" className="mt-5 text-[14.5px] text-ink">
          {step === 0 ? "Name and nationality are required." : "Add the job title to continue."}
        </p>
      )}

      <div className="mt-10 flex items-center justify-between">
        {step > 0 ? (
          <button type="button" className="inline-flex items-center gap-1.5 text-[14.5px] font-medium text-muted hover:text-ink" onClick={() => setStep(step - 1)}>
            <ArrowLeft size={15} /> Back
          </button>
        ) : (
          <Link href="/employer/people" className="text-[14.5px] font-medium text-muted hover:text-ink">
            Cancel
          </Link>
        )}
        {step < 3 ? (
          <button type="button" className="btn btn-primary" onClick={next}>
            Continue
          </button>
        ) : (
          <button type="button" className="btn btn-primary" onClick={submit}>
            Add and let Nomad prepare the file
          </button>
        )}
      </div>
    </Page>
  );
}
