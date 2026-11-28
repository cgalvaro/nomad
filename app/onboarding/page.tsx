"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, ArrowUpRight, Check } from "lucide-react";
import { cityCode, destinations, getDestination, personas } from "@/lib/content";
import { useApp } from "@/lib/store";
import { Meter, Wordmark } from "@/components/ui";
import type { Nationality, Purpose } from "@/lib/types";

/** Country of passport -> demonym (stored as nationalityLabel) and EU / non-EU. */
const PASSPORTS: { country: string; label: string; value: Nationality }[] = [
  { country: "Mexico", label: "Mexican", value: "non-eu" },
  { country: "Colombia", label: "Colombian", value: "non-eu" },
  { country: "India", label: "Indian", value: "non-eu" },
  { country: "China", label: "Chinese", value: "non-eu" },
  { country: "USA", label: "American", value: "non-eu" },
  { country: "Brazil", label: "Brazilian", value: "non-eu" },
  { country: "Morocco", label: "Moroccan", value: "non-eu" },
  { country: "Spain", label: "Spanish", value: "eu" },
  { country: "Italy", label: "Italian", value: "eu" },
  { country: "Germany", label: "German", value: "eu" },
  { country: "France", label: "French", value: "eu" },
  { country: "Other EU / EEA / Swiss", label: "EU / EEA", value: "eu" },
  { country: "Other (non-EU)", label: "Non-EU", value: "non-eu" },
];

const PURPOSES: { value: Purpose; label: string; hint: string }[] = [
  { value: "study", label: "Study", hint: "Degree, master's or exchange" },
  { value: "internship", label: "Internship", hint: "Placement or traineeship" },
  { value: "work", label: "First job / work", hint: "Finishing studies and switching to work, or hired from abroad" },
];

const PURPOSE_SHORT: Record<Purpose, string> = { study: "Study", internship: "Internship", work: "First job / work" };

const FIELD =
  "mt-2 w-full rounded-[10px] border border-line-2 bg-card px-3.5 py-3 text-[15px] text-ink outline-none transition placeholder:text-faint focus:border-accent focus:shadow-[0_0_0_3px_var(--accent-soft)]";

function Option({ active, onClick, children, hint }: { active: boolean; onClick: () => void; children: React.ReactNode; hint?: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`flex w-full items-center justify-between gap-3 rounded-xl border px-4 py-3.5 text-left transition ${
        active ? "border-accent bg-accent-soft shadow-[0_0_0_1px_var(--accent)]" : "border-line-2 bg-card hover:bg-hover"
      }`}
    >
      <span className="min-w-0">
        <span className="block text-[15px] font-medium text-ink">{children}</span>
        {hint && <span className="mt-0.5 block text-[12.5px] text-muted">{hint}</span>}
      </span>
      <span className={`grid h-5 w-5 shrink-0 place-items-center rounded-full border ${active ? "border-accent bg-accent text-accent-fg" : "border-line-2"}`}>{active && <Check size={12} strokeWidth={3} />}</span>
    </button>
  );
}

export default function Onboarding() {
  const router = useRouter();
  const { startPersona, startCustom, log } = useApp();
  const [step, setStep] = useState(-1);
  const [pass, setPass] = useState(-1);
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const touch = (k: string) => setTouched((t) => ({ ...t, [k]: true }));
  const [dest, setDest] = useState("madrid");
  const [purpose, setPurpose] = useState<Purpose>("study");
  const [institution, setInstitution] = useState("");
  const [invite, setInvite] = useState("");
  const [arrival, setArrival] = useState("2027-02-01");
  const [duration, setDuration] = useState("1 academic year");
  const [name, setName] = useState("");
  const d = getDestination(dest);
  const today = new Date().toISOString().slice(0, 10);
  const maxArrival = `${new Date().getFullYear() + 2}-12-31`;
  const errors: Record<string, string> = {};
  if (name.trim().length < 2 || !/\S+\s+\S+/.test(name.trim())) errors.name = name.trim() ? "Enter your first and last name." : "Name is required.";
  if (pass < 0) errors.pass = "Choose your passport country.";
  if (!dest) errors.dest = "Choose a destination.";
  if (!purpose) errors.purpose = "Choose a reason.";
  if (!arrival) errors.arrival = "Arrival date is required.";
  else if (arrival < today || arrival > maxArrival) errors.arrival = arrival < today ? "Arrival can't be in the past." : "Choose a date within the next two years.";
  const stepFields: string[][] = [["name", "pass"], ["dest"], ["purpose", "arrival"]];
  const stepValid = (i: number) => stepFields[i].every((k) => !errors[k]);
  const show = (k: string) => (touched[k] ? errors[k] : undefined);
  const steps = ["About you", "Destination", "Purpose & dates"];

  // Madrid first, then the rest in content order.
  const dests = useMemo(() => [...destinations].sort((a, b) => Number(b.id === "madrid") - Number(a.id === "madrid")), []);
  // New personas (valentina, wei) first; the rest keep their order.
  const people = useMemo(() => {
    const rank = (id: string) => (id === "valentina" ? 0 : id === "wei" ? 1 : 2);
    return [...personas].sort((a, b) => rank(a.id) - rank(b.id));
  }, []);

  function finish() {
    if (Object.keys(errors).length) return;
    const n = PASSPORTS[pass];
    startCustom({
      name: name.trim(),
      nationality: n.value,
      nationalityLabel: n.label,
      passport: `${n.label} passport`,
      phone: "—",
      email: "—",
      destinationId: dest,
      purpose,
      institution: institution.trim() || d.institutions[0],
      arrivalDate: arrival,
      duration,
      neighbourhood: "—",
      accommodation: "Searching",
    });
    if (invite.trim()) log("invite_code", { code: invite.trim().toUpperCase(), institution: institution.trim() || d.institutions[0] });
    router.push("/home");
  }

  const topBar = (
    <div className="flex items-center justify-between">
      <Link href="/" aria-label="Nomad">
        <Wordmark size={19} />
      </Link>
      <span className="eyebrow">Pilot · Madrid</span>
    </div>
  );

  /* ---------- intro + demo travellers ---------- */
  if (step === -1)
    return (
      <main className="mx-auto min-h-dvh max-w-[1120px] px-4 pb-14 pt-5 sm:px-6 lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-16 lg:pt-6">
        <div className="flex flex-col lg:min-h-[calc(100dvh-3rem)]">
          {topBar}
          <div className="mt-14 lg:mt-auto">
            <p className="eyebrow mb-4">Your move, in order</p>
            <h1 className="display rise text-[38px] sm:text-[52px]">Tell us where you are going. We prepare the rest.</h1>
            <p className="mt-5 max-w-[46ch] text-[16px] leading-relaxed text-ink-2">
              Three questions give you every procedure for your passport, city and reason for moving, in the right order, each with its official source and the date we last checked it.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <button className="btn-primary !px-5 !py-3 text-[15px]" onClick={() => setStep(0)}>
                Build my plan <ArrowRight size={16} />
              </button>
              <span className="text-[13px] text-muted">Takes about a minute. Free with Compass.</span>
            </div>
          </div>
          <div className="mt-10 flex flex-wrap gap-2 lg:mb-2 lg:mt-10">
            {dests.map((x) => (
              <span key={x.id} className="pill font-mono !text-[11px]">
                <b>{cityCode[x.id] ?? x.city.slice(0, 3).toUpperCase()}</b> {x.city}
              </span>
            ))}
          </div>
        </div>

        <section className="mt-14 lg:mt-0 lg:self-center">
          <h2 className="font-display text-[22px] font-semibold tracking-[-0.03em] text-ink">Or try a demo traveller</h2>
          <p className="mb-4 mt-1 text-[13px] text-muted">Fictional profiles based on real interview cases. Demo: data stays in your browser.</p>
          <ul className="card divide-y divide-line overflow-hidden">
            {people.map((p) => {
              const pd = getDestination(p.destinationId);
              return (
                <li key={p.id}>
                  <button
                    className="group flex w-full items-center gap-4 px-4 py-4 text-left transition hover:bg-hover"
                    onClick={() => {
                      startPersona(p.id);
                      router.push("/home");
                    }}
                  >
                    <span className="w-11 shrink-0 font-mono text-[12.5px] font-medium text-accent">{cityCode[pd.id] ?? pd.city.slice(0, 3).toUpperCase()}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-[15px] font-semibold text-ink">
                        {p.name} <span className="font-normal text-muted">· {p.nationalityLabel}</span>
                      </span>
                      <span className="block truncate text-[12.5px] text-muted">
                        {PURPOSE_SHORT[p.purpose]} in {pd.city}. {p.note}
                      </span>
                    </span>
                    <ArrowRight size={16} className="shrink-0 text-faint transition group-hover:translate-x-0.5 group-hover:text-ink" />
                  </button>
                </li>
              );
            })}
          </ul>
          <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-[13px] font-medium text-accent">
            <Link href="/office" className="inline-flex items-center gap-1">
              I&apos;m a university <ArrowUpRight size={14} />
            </Link>
            <Link href="/employer" className="inline-flex items-center gap-1">
              I&apos;m an employer <ArrowUpRight size={14} />
            </Link>
          </div>
        </section>
      </main>
    );

  /* ---------- custom flow ---------- */
  return (
    <main className="mx-auto flex min-h-dvh max-w-[560px] flex-col px-4 pb-8 pt-5 sm:px-6">
      <div className="flex items-center justify-between">
        <button onClick={() => setStep(step - 1)} className="grid h-9 w-9 place-items-center rounded-[10px] border border-line-2 bg-card transition hover:bg-hover" aria-label="Back">
          <ArrowLeft size={16} />
        </button>
        <span className="eyebrow tnum">
          Step {step + 1} / {steps.length}
        </span>
      </div>
      <div className="mt-5 flex">
        <Meter value={((step + 1) / steps.length) * 100} label={`Step ${step + 1} of ${steps.length}`} />
      </div>

      <p className="eyebrow mt-9">{steps[step]}</p>
      <h1 className="display mb-7 mt-2 text-[32px] sm:text-[38px]">
        {step === 0 && "Who is moving?"}
        {step === 1 && "Where are you going?"}
        {step === 2 && "Why, and when?"}
      </h1>

      <div className="flex-1 space-y-6">
        {step === 0 && (
          <>
            <label className="block">
              <span className="eyebrow">Full name</span>
              <input className={FIELD} value={name} onChange={(e) => setName(e.target.value)} onBlur={() => touch("name")} placeholder="Your first and last name" autoComplete="name" aria-invalid={!!show("name")} aria-describedby={show("name") ? "err-name" : undefined} />
              {show("name") && <span id="err-name" role="alert" className="mt-1.5 block text-[12.5px] text-stamp">{show("name")}</span>}
            </label>
            <fieldset>
              <legend className="eyebrow mb-2">Country of passport</legend>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {PASSPORTS.map((n, i) => (
                  <button
                    key={n.country}
                    type="button"
                    onClick={() => { setPass(i); touch("pass"); }}
                    aria-pressed={pass === i}
                    className={`rounded-[10px] border px-3 py-2.5 text-left text-[13.5px] font-medium transition ${
                      pass === i ? "border-accent bg-accent-soft text-ink shadow-[0_0_0_1px_var(--accent)]" : "border-line-2 bg-card text-ink-2 hover:bg-hover hover:text-ink"
                    }`}
                  >
                    {n.country}
                  </button>
                ))}
              </div>
              {show("pass") ? (
                <p role="alert" className="mt-2.5 text-[12.5px] text-stamp">{show("pass")}</p>
              ) : (
                pass >= 0 && (
                  <p className="mt-2.5 text-[12.5px] text-muted">
                    {PASSPORTS[pass].value === "eu" ? "EU / EEA passport: no visa, a registration instead of a residence card." : "Non-EU passport: includes the visa and residence-card procedures."}
                  </p>
                )
              )}
            </fieldset>
          </>
        )}

        {step === 1 && (
          <>
            <fieldset>
              <legend className="eyebrow mb-2">City</legend>
              <div className="grid grid-cols-2 gap-2">
                {dests.map((x) => (
                  <button
                    key={x.id}
                    type="button"
                    onClick={() => setDest(x.id)}
                    aria-pressed={dest === x.id}
                    className={`rounded-xl border p-4 text-left transition ${dest === x.id ? "border-accent bg-accent-soft shadow-[0_0_0_1px_var(--accent)]" : "border-line-2 bg-card hover:bg-hover"}`}
                  >
                    <span className="block font-mono text-[22px] font-medium leading-none tracking-[-0.02em] text-ink">{cityCode[x.id] ?? x.city.slice(0, 3).toUpperCase()}</span>
                    <span className="mt-2.5 block text-[13.5px] font-semibold text-ink">{x.city}</span>
                    <span className="block text-[12px] text-muted">{x.country}</span>
                  </button>
                ))}
              </div>
            </fieldset>
            <label className="block">
              <span className="eyebrow">University or company</span>
              <input className={FIELD} value={institution} onChange={(e) => setInstitution(e.target.value)} placeholder={d.institutions[0]} list="inst" />
              <datalist id="inst">
                {d.institutions.map((i) => (
                  <option key={i} value={i} />
                ))}
              </datalist>
            </label>
            <label className="block">
              <span className="eyebrow">Invite code from your university (optional)</span>
              <input className={`${FIELD} font-mono uppercase tracking-[0.06em]`} value={invite} onChange={(e) => setInvite(e.target.value)} placeholder="From your admission email" autoComplete="off" />
              <span className="mt-1.5 block text-[12.5px] text-muted">If your international office invited you, they may cover the person-led plan.</span>
            </label>
          </>
        )}

        {step === 2 && (
          <>
            <fieldset className="space-y-2">
              <legend className="eyebrow mb-2">Reason</legend>
              {PURPOSES.map((p) => (
                <Option key={p.value} active={purpose === p.value} onClick={() => setPurpose(p.value)} hint={p.hint}>
                  {p.label}
                </Option>
              ))}
            </fieldset>
            <div className="grid grid-cols-2 gap-3">
              <label className="block">
                <span className="eyebrow">Arrival</span>
                <input type="date" className={FIELD} value={arrival} min={today} max={maxArrival} onChange={(e) => setArrival(e.target.value)} onBlur={() => touch("arrival")} aria-invalid={!!show("arrival")} />
                {show("arrival") && <span role="alert" className="mt-1.5 block text-[12.5px] text-stamp">{show("arrival")}</span>}
              </label>
              <label className="block">
                <span className="eyebrow">Duration</span>
                <select className={FIELD} value={duration} onChange={(e) => setDuration(e.target.value)}>
                  <option>3 months</option>
                  <option>1 semester</option>
                  <option>1 academic year</option>
                  <option>2 academic years</option>
                  <option>More than 2 years</option>
                </select>
              </label>
            </div>
          </>
        )}
      </div>

      <button
        className="btn-primary mt-8 w-full !py-3.5 text-[15px] disabled:cursor-not-allowed disabled:opacity-40"
        disabled={!stepValid(step)}
        onClick={() => {
          if (!stepValid(step)) {
            stepFields[step].forEach(touch);
            return;
          }
          if (step < 2) setStep(step + 1);
          else finish();
        }}
      >
        {step < 2 ? "Continue" : "Generate my plan"} <ArrowRight size={16} />
      </button>
    </main>
  );
}
