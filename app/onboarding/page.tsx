"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, ArrowRight, ArrowUpRight, Check } from "lucide-react";
import { destinations, getDestination, personas } from "@/lib/content";
import { useApp } from "@/lib/store";
import { Meter } from "@/components/ui";
import { Logo } from "@/components/brand/Logo";
import { FloatingCard } from "@/components/motion";
import { HeroScene, MadridSkyline, Passport, PlaneRoute, Visa } from "@/components/illustrations";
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
  "mt-2 w-full rounded-2xl bg-sunk px-4 py-3.5 text-[15px] text-ink outline-none transition placeholder:text-faint focus:bg-card focus:shadow-[0_0_0_2px_var(--accent)]";
const LABEL = "text-[13.5px] font-medium text-ink-2";
const CHOICE_ON = "bg-accent-soft shadow-[inset_0_0_0_2px_var(--accent)]";
const CHOICE_OFF = "bg-sunk hover:bg-hover";

const AVATARS = ["from-[#2330e8] to-[#6a5cff]", "from-[#6a5cff] to-[#b09cff]", "from-[#13155e] to-[#4a46d8]", "from-[#2fc57f] to-[#2330e8]", "from-[#7a6dff] to-[#2330e8]"];

function initialsOf(name: string) {
  return name
    .split(/\s+/)
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

function Option({ active, onClick, children, hint }: { active: boolean; onClick: () => void; children: React.ReactNode; hint?: string }) {
  return (
    <button type="button" onClick={onClick} aria-pressed={active} className={`flex w-full items-center justify-between gap-3 rounded-2xl px-4 py-4 text-left transition ${active ? CHOICE_ON : CHOICE_OFF}`}>
      <span className="min-w-0">
        <span className="block text-[15.5px] font-medium text-ink">{children}</span>
        {hint && <span className="mt-0.5 block text-[13px] text-muted">{hint}</span>}
      </span>
      <span className={`grid h-6 w-6 shrink-0 place-items-center rounded-full transition ${active ? "bg-accent text-accent-fg" : "bg-card"}`}>{active && <Check size={13} strokeWidth={3} />}</span>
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
  const steps = ["About you", "Destination", "Purpose and dates"];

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

  /* Illustration + caption shown on the right (desktop) and as a small header (mobile). */
  const scene =
    step === -1
      ? { key: "plane", Art: PlaneRoute, caption: "Every procedure, in order." }
      : step === 0
        ? { key: "passport", Art: Passport, caption: "Your passport decides which visa and residence steps you need." }
        : step === 1
          ? { key: "madrid", Art: dest === "madrid" ? MadridSkyline : PlaneRoute, caption: dest === "madrid" ? "Madrid first, more cities soon." : "Same plan, different city." }
          : { key: "visa", Art: Visa, caption: "Your arrival date sets every deadline." };

  const topBar = (
    <div className="flex items-center justify-between">
      <Link href="/" aria-label="Nomad">
        <Logo size={20} />
      </Link>
      <span className="text-[13px] text-muted">Pilot in Madrid</span>
    </div>
  );

  const artPanel = (
    <aside className="navy relative isolate hidden overflow-hidden bg-[#0a0b2e] lg:sticky lg:top-0 lg:block lg:h-dvh" aria-hidden>
      <HeroScene className="absolute inset-0 -z-10 h-full w-full" parallax={false} plane={step === -1} />
      <div className="flex h-full flex-col items-center justify-center px-12 pb-24">
        <AnimatePresence mode="wait">
          <motion.div key={scene.key} initial={{ opacity: 0, y: 24, scale: 0.94 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -16, scale: 0.97 }} transition={{ duration: 0.45, ease: [0.2, 0.7, 0.2, 1] }} className="flex flex-col items-center text-center">
            <FloatingCard amplitude={9} duration={6}>
              <span className="grid place-items-center rounded-[48px] bg-white/10 p-8 shadow-[0_40px_80px_-30px_rgba(0,0,0,.6)] backdrop-blur-sm">
                <scene.Art size={280} />
              </span>
            </FloatingCard>
            <p className="mt-10 max-w-[26ch] font-display text-[26px] font-semibold leading-tight tracking-[-0.03em] text-white">{scene.caption}</p>
          </motion.div>
        </AnimatePresence>
      </div>
    </aside>
  );

  /* ---------- intro + demo travellers ---------- */
  if (step === -1)
    return (
      <main className="min-h-dvh lg:grid lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
        <div className="mx-auto flex w-full max-w-[640px] flex-col px-5 pb-16 pt-6 sm:px-8 lg:max-w-none lg:px-14">
          {topBar}
          <div className="mt-14 lg:mt-20">
            <h1 className="display text-[44px] sm:text-[60px] lg:text-[68px]">Tell us where you are going. We prepare the rest.</h1>
            <p className="mt-5 max-w-[46ch] text-[17px] leading-relaxed text-ink-2">
              Three questions give you every procedure for your passport, city and reason for moving, in the right order, each with its official source and the date we last checked it.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <button className="btn-primary !px-7 !py-4 text-[16px]" onClick={() => setStep(0)}>
                Build my plan <ArrowRight size={17} />
              </button>
              <span className="text-[14px] text-muted">Takes about a minute. Free with Compass.</span>
            </div>
          </div>

          <section className="mt-16">
            <h2 className="font-display text-[22px] font-semibold tracking-[-0.03em] text-ink">Or try a demo traveller</h2>
            <p className="mb-5 mt-1 text-[14px] text-muted">Fictional profiles based on real interview cases. Your data stays in your browser.</p>
            <ul className="grid gap-3 sm:grid-cols-2">
              {people.map((p, i) => {
                const pd = getDestination(p.destinationId);
                return (
                  <motion.li key={p.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 + i * 0.06, duration: 0.5, ease: [0.2, 0.7, 0.2, 1] }}>
                    <button
                      className="group flex h-full w-full items-start gap-4 rounded-3xl bg-card p-5 text-left shadow-[var(--shadow)] transition hover:-translate-y-1 hover:shadow-[var(--shadow-lift)]"
                      onClick={() => {
                        startPersona(p.id);
                        router.push("/home");
                      }}
                    >
                      <span className={`grid h-12 w-12 shrink-0 place-items-center rounded-full bg-gradient-to-br ${AVATARS[i % AVATARS.length]} text-[15px] font-semibold text-white`}>{initialsOf(p.name)}</span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-[16px] font-semibold text-ink">{p.name}</span>
                        <span className="block text-[13.5px] text-muted">
                          {p.nationalityLabel}, {PURPOSE_SHORT[p.purpose].toLowerCase()} in {pd.city}
                        </span>
                        <span className="mt-1.5 line-clamp-2 block text-[13px] leading-snug text-ink-2">{p.note}</span>
                      </span>
                      <ArrowRight size={16} className="mt-1 shrink-0 text-faint transition group-hover:translate-x-0.5 group-hover:text-ink" />
                    </button>
                  </motion.li>
                );
              })}
            </ul>
            <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-[14px] font-medium text-accent">
              <Link href="/office" className="inline-flex items-center gap-1">
                I&apos;m a university <ArrowUpRight size={14} />
              </Link>
              <Link href="/employer" className="inline-flex items-center gap-1">
                I&apos;m an employer <ArrowUpRight size={14} />
              </Link>
            </div>
          </section>
        </div>
        {artPanel}
      </main>
    );

  /* ---------- custom flow ---------- */
  return (
    <main className="min-h-dvh lg:grid lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
      <div className="mx-auto flex min-h-dvh w-full max-w-[600px] flex-col px-5 pb-8 pt-6 sm:px-8 lg:max-w-none lg:px-14">
        <div className="flex items-center justify-between">
          <button onClick={() => setStep(step - 1)} className="grid h-10 w-10 place-items-center rounded-full bg-card shadow-[var(--shadow)] transition hover:-translate-x-0.5" aria-label="Back">
            <ArrowLeft size={17} />
          </button>
          <span className="tnum text-[13.5px] font-medium text-muted">
            Step {step + 1} of {steps.length}
          </span>
        </div>
        <div className="mt-5 flex">
          <Meter value={((step + 1) / steps.length) * 100} label={`Step ${step + 1} of ${steps.length}`} />
        </div>

        <div className="mt-8 flex items-center gap-4 lg:hidden" aria-hidden>
          <scene.Art size={84} />
        </div>

        <motion.div key={step} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.4, ease: [0.2, 0.7, 0.2, 1] }} className="flex flex-1 flex-col lg:max-w-[520px]">
          <p className="mt-6 text-[14px] font-medium text-accent lg:mt-12">{steps[step]}</p>
          <h1 className="display mb-8 mt-2 text-[36px] sm:text-[44px]">
            {step === 0 && "Who is moving?"}
            {step === 1 && "Where are you going?"}
            {step === 2 && "Why, and when?"}
          </h1>

          <div className="flex-1 space-y-7">
            {step === 0 && (
              <>
                <label className="block">
                  <span className={LABEL}>Full name</span>
                  <input className={FIELD} value={name} onChange={(e) => setName(e.target.value)} onBlur={() => touch("name")} placeholder="Your first and last name" autoComplete="name" aria-invalid={!!show("name")} aria-describedby={show("name") ? "err-name" : undefined} />
                  {show("name") && <span id="err-name" role="alert" className="mt-1.5 block text-[13px] text-stamp">{show("name")}</span>}
                </label>
                <fieldset>
                  <legend className={`${LABEL} mb-2`}>Country of passport</legend>
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                    {PASSPORTS.map((n, i) => (
                      <button
                        key={n.country}
                        type="button"
                        onClick={() => {
                          setPass(i);
                          touch("pass");
                        }}
                        aria-pressed={pass === i}
                        className={`rounded-2xl px-3.5 py-3 text-left text-[14px] font-medium transition ${pass === i ? `${CHOICE_ON} text-ink` : `${CHOICE_OFF} text-ink-2 hover:text-ink`}`}
                      >
                        {n.country}
                      </button>
                    ))}
                  </div>
                  {show("pass") ? (
                    <p role="alert" className="mt-3 text-[13px] text-stamp">{show("pass")}</p>
                  ) : (
                    pass >= 0 && (
                      <p className="mt-3 text-[13.5px] text-muted">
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
                  <legend className={`${LABEL} mb-2`}>City</legend>
                  <div className="grid grid-cols-2 gap-2.5">
                    {dests.map((x) => (
                      <button key={x.id} type="button" onClick={() => setDest(x.id)} aria-pressed={dest === x.id} className={`rounded-3xl p-5 text-left transition ${dest === x.id ? CHOICE_ON : CHOICE_OFF}`}>
                        <span className="block font-display text-[22px] font-semibold leading-none tracking-[-0.03em] text-ink">{x.city}</span>
                        <span className="mt-2 block text-[13.5px] text-muted">{x.country}</span>
                      </button>
                    ))}
                  </div>
                </fieldset>
                <label className="block">
                  <span className={LABEL}>University or company</span>
                  <input className={FIELD} value={institution} onChange={(e) => setInstitution(e.target.value)} placeholder={d.institutions[0]} list="inst" />
                  <datalist id="inst">
                    {d.institutions.map((i) => (
                      <option key={i} value={i} />
                    ))}
                  </datalist>
                </label>
                <label className="block">
                  <span className={LABEL}>Invite code from your university (optional)</span>
                  <input className={`${FIELD} font-mono uppercase tracking-[0.06em]`} value={invite} onChange={(e) => setInvite(e.target.value)} placeholder="From your admission email" autoComplete="off" />
                  <span className="mt-2 block text-[13px] text-muted">If your international office invited you, they may cover the person-led plan.</span>
                </label>
              </>
            )}

            {step === 2 && (
              <>
                <fieldset className="space-y-2.5">
                  <legend className={`${LABEL} mb-2`}>Reason</legend>
                  {PURPOSES.map((p) => (
                    <Option key={p.value} active={purpose === p.value} onClick={() => setPurpose(p.value)} hint={p.hint}>
                      {p.label}
                    </Option>
                  ))}
                </fieldset>
                <div className="grid grid-cols-2 gap-3">
                  <label className="block">
                    <span className={LABEL}>Arrival</span>
                    <input type="date" className={FIELD} value={arrival} min={today} max={maxArrival} onChange={(e) => setArrival(e.target.value)} onBlur={() => touch("arrival")} aria-invalid={!!show("arrival")} />
                    {show("arrival") && <span role="alert" className="mt-1.5 block text-[13px] text-stamp">{show("arrival")}</span>}
                  </label>
                  <label className="block">
                    <span className={LABEL}>Duration</span>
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
            className="btn-primary mt-10 w-full !py-4 text-[16px]"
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
            {step < 2 ? "Continue" : "Generate my plan"} <ArrowRight size={17} />
          </button>
        </motion.div>
      </div>
      {artPanel}
    </main>
  );
}
