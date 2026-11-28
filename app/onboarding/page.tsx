"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { destinations, getDestination, personas } from "@/lib/content";
import { useApp } from "@/lib/store";
import { Logo } from "@/components/brand/Logo";
import { FloatingCard } from "@/components/motion";
import { Company, Contract, HeroScene, MadridSkyline, Passport, PlaneRoute, ResidenceCard, University, Visa } from "@/components/illustrations";
import { FaceAvatar } from "@/components/illustrations/faces";
import type { Nationality } from "@/lib/types";
import BuildingPlan from "./BuildingPlan";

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

type Mode = "student" | "firstjob" | "worker";
type StepKey = "passport" | "permit" | "dest" | "when";

const FLOWS: Record<Mode, StepKey[]> = {
  student: ["passport", "dest", "when"],
  firstjob: ["passport", "permit", "dest", "when"],
  worker: ["passport", "dest", "when"],
};

const PERMITS = ["Student visa or student residence", "Post-study job search permit", "Something else, or not sure"];

const FIELD = "mt-2 w-full rounded-2xl bg-sunk px-5 py-4 text-[17px] text-ink outline-none transition placeholder:text-faint focus:bg-card focus:shadow-[0_0_0_2px_var(--accent)]";
const LABEL = "text-[14px] font-medium text-ink-2";
const CHOICE_ON = "bg-accent-soft shadow-[inset_0_0_0_2px_var(--accent)]";
const CHOICE_OFF = "bg-sunk hover:bg-hover";

const WHO: { mode: Mode | "company" | "university"; title: string; hint: string; Art: typeof Visa }[] = [
  { mode: "student", title: "I'm coming to study", hint: "Degree, master's, exchange or internship", Art: Visa },
  { mode: "firstjob", title: "My first job after studies", hint: "Switching from a student permit to a work permit", Art: Contract },
  { mode: "worker", title: "I'm relocating for a job", hint: "Madrid content covers the student to work route first", Art: PlaneRoute },
  { mode: "company", title: "My company hires from abroad", hint: "Go to the employer workspace", Art: Company },
  { mode: "university", title: "I run an international office", hint: "Go to the university workspace", Art: University },
];

const isoIn = (days: number) => new Date(Date.now() + days * 864e5).toISOString().slice(0, 10);

function Dots({ n, i }: { n: number; i: number }) {
  return (
    <div className="flex items-center gap-1.5" role="progressbar" aria-valuemin={1} aria-valuemax={n} aria-valuenow={i + 1} aria-label={`Question ${i + 1} of ${n}`}>
      {Array.from({ length: n }, (_, k) => (
        <motion.span key={k} animate={{ width: k === i ? 26 : 8, opacity: k <= i ? 1 : 0.35 }} transition={{ type: "spring", stiffness: 400, damping: 32 }} className="h-2 rounded-full bg-gradient-to-r from-blue to-violet" />
      ))}
    </div>
  );
}

export default function Onboarding() {
  const router = useRouter();
  const reduce = useReducedMotion();
  const { startPersona, startCustom, log } = useApp();
  const [mode, setMode] = useState<Mode | null>(null);
  const [idx, setIdx] = useState(0);
  const [dir, setDir] = useState(1);
  const [building, setBuilding] = useState<{ city: string } | null>(null);
  const pending = useRef<(() => void) | null>(null);
  const [pass, setPass] = useState(-1);
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const touch = (k: string) => setTouched((t) => ({ ...t, [k]: true }));
  const [dest, setDest] = useState("madrid");
  const [institution, setInstitution] = useState("");
  const [employer, setEmployer] = useState("");
  const [permit, setPermit] = useState("");
  const [invite, setInvite] = useState("");
  const [arrival, setArrival] = useState("");
  const [duration, setDuration] = useState("1 academic year");
  const [name, setName] = useState("");
  const d = getDestination(dest);
  const today = new Date().toISOString().slice(0, 10);
  const maxArrival = `${new Date().getFullYear() + 2}-12-31`;

  useEffect(() => {
    const w = new URLSearchParams(window.location.search).get("who");
    if (w === "student" || w === "firstjob" || w === "worker") setMode(w);
  }, []);

  const errors: Record<string, string> = {};
  if (name.trim().length < 2 || !/\S+\s+\S+/.test(name.trim())) errors.name = name.trim() ? "Enter your first and last name." : "Tell us your name.";
  if (pass < 0) errors.pass = "Choose your passport country.";
  if (!dest) errors.dest = "Choose a destination.";
  if (!permit) errors.permit = "Choose the option closest to your situation.";
  if (!arrival) errors.arrival = "Pick a date.";
  else if (arrival < today || arrival > maxArrival) errors.arrival = arrival < today ? "That date is in the past." : "Choose a date within the next two years.";
  const FIELDS: Record<StepKey, string[]> = { passport: ["name", "pass"], permit: ["permit"], dest: ["dest"], when: ["arrival"] };
  const show = (k: string) => (touched[k] ? errors[k] : undefined);

  const dests = useMemo(() => [...destinations].sort((a, b) => Number(b.id === "madrid") - Number(a.id === "madrid")), []);
  const people = useMemo(() => {
    const rank = (id: string) => (id === "valentina" ? 0 : id === "wei" ? 1 : 2);
    return [...personas].sort((a, b) => rank(a.id) - rank(b.id));
  }, []);

  const steps = mode ? FLOWS[mode] : [];
  const key = steps[idx];
  const valid = key ? FIELDS[key].every((k) => !errors[k]) : false;

  function go(n: number) {
    setDir(n);
    if (n < 0 && idx === 0) {
      setMode(null);
      return;
    }
    setIdx((i) => i + n);
  }

  function finish() {
    if (!mode || Object.keys(errors).some((k) => k !== "permit" || mode === "firstjob")) return;
    const n = PASSPORTS[pass];
    const inst = mode === "student" ? institution.trim() || d.institutions[0] : mode === "firstjob" ? employer.trim() || institution.trim() || d.institutions[0] : employer.trim() || d.institutions[0];
    const code = invite.trim().toUpperCase();
    pending.current = () => {
      startCustom({
        name: name.trim(),
        nationality: n.value,
        nationalityLabel: n.label,
        passport: `${n.label} passport`,
        phone: "—",
        email: "—",
        destinationId: dest,
        purpose: mode === "student" ? "study" : "work",
        institution: inst,
        arrivalDate: arrival,
        duration: mode === "student" ? duration : "Open-ended",
        neighbourhood: "—",
        accommodation: "Searching",
      });
      if (mode === "firstjob") log("current_permit", { permit });
      if (code && mode === "student") log("invite_code", { code, institution: inst });
    };
    setBuilding({ city: d.city });
  }

  function done() {
    pending.current?.();
    router.push("/home");
  }

  if (building) return <BuildingPlan city={building.city} onDone={done} />;

  const sceneFor = (): { k: string; Art: typeof Visa; caption: string } => {
    if (!mode) return { k: "who", Art: PlaneRoute, caption: "Every procedure, in order." };
    if (key === "passport") return { k: "passport", Art: Passport, caption: "Your passport decides which visa and residence steps you need." };
    if (key === "permit") return { k: "permit", Art: ResidenceCard, caption: "Your current permit sets the deadline for the next one." };
    if (key === "dest") return dest === "madrid" ? { k: "madrid", Art: MadridSkyline, caption: "Madrid first, more cities soon." } : { k: "other", Art: PlaneRoute, caption: "Same plan, different city." };
    return { k: "when", Art: Visa, caption: "Your date sets every deadline." };
  };
  const scene = sceneFor();

  const artPanel = (
    <aside className="navy relative isolate hidden overflow-hidden bg-[#0a0b2e] lg:sticky lg:top-0 lg:block lg:h-dvh" aria-hidden>
      <HeroScene className="absolute inset-0 -z-10 h-full w-full" parallax={false} plane={!mode} />
      <div className="flex h-full flex-col items-center justify-center px-12 pb-24">
        <AnimatePresence mode="wait">
          <motion.div key={scene.k} initial={{ opacity: 0, y: 24, scale: 0.94 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -16, scale: 0.97 }} transition={{ duration: 0.45, ease: [0.2, 0.7, 0.2, 1] }} className="flex flex-col items-center text-center">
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

  /* ---------- 1. who are you ---------- */
  if (!mode)
    return (
      <main className="min-h-dvh lg:grid lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
        <div className="mx-auto flex w-full max-w-[640px] flex-col px-5 pb-16 pt-6 sm:px-8 lg:max-w-none lg:px-14">
          <div className="flex items-center justify-between">
            <Link href="/" aria-label="Nomad">
              <Logo size={20} />
            </Link>
            <Link href="/signin" className="text-[14px] font-semibold text-ink-2 transition hover:text-ink">
              Sign in
            </Link>
          </div>
          <div className="mt-12 lg:mt-16 lg:max-w-[560px]">
            <h1 className="display text-[38px] sm:text-[52px]">First, who are you?</h1>
            <p className="mt-3 text-[16.5px] text-ink-2">Pick the closest one. We tailor the next questions to it.</p>
            <ul className="mt-8 space-y-2.5">
              {WHO.map((w, i) => {
                const inner = (
                  <>
                    <w.Art size={64} className="shrink-0" />
                    <span className="min-w-0 flex-1">
                      <span className="block text-[17px] font-semibold text-ink">{w.title}</span>
                      <span className="mt-0.5 block text-[13.5px] text-muted">{w.hint}</span>
                    </span>
                    <ArrowRight size={17} className="shrink-0 text-faint transition group-hover:translate-x-0.5 group-hover:text-ink" />
                  </>
                );
                const cls = "group flex w-full items-center gap-4 rounded-3xl bg-card p-3.5 pr-5 text-left shadow-[var(--shadow)] transition hover:-translate-y-0.5 hover:shadow-[var(--shadow-lift)]";
                return (
                  <motion.li key={w.mode} initial={reduce ? false : { opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08 + i * 0.06, duration: 0.45, ease: [0.2, 0.7, 0.2, 1] }}>
                    {w.mode === "company" || w.mode === "university" ? (
                      <Link href={w.mode === "company" ? "/signin?space=employer" : "/signin?space=university"} className={cls}>
                        {inner}
                      </Link>
                    ) : (
                      <button
                        type="button"
                        className={cls}
                        onClick={() => {
                          setDir(1);
                          setIdx(0);
                          setMode(w.mode as Mode);
                        }}
                      >
                        {inner}
                      </button>
                    )}
                  </motion.li>
                );
              })}
            </ul>

            <section className="mt-14">
              <h2 className="font-display text-[20px] font-semibold tracking-[-0.03em] text-ink">Or explore with a demo traveller</h2>
              <p className="mb-4 mt-1 text-[14px] text-muted">Fictional profiles based on real interview cases. Your data stays in your browser.</p>
              <ul className="flex flex-wrap gap-2.5">
                {people.map((p, i) => (
                  <li key={p.id}>
                    <button
                      type="button"
                      className="flex items-center gap-2.5 rounded-full bg-sunk py-1.5 pl-1.5 pr-4 text-[14px] font-medium text-ink transition hover:bg-hover"
                      onClick={() => {
                        pending.current = () => startPersona(p.id);
                        setBuilding({ city: getDestination(p.destinationId).city });
                      }}
                    >
                      <FaceAvatar idx={i * 3 + 1} size={32} />
                      {p.name.split(" ")[0]}
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </div>
        {artPanel}
      </main>
    );

  /* ---------- 2. mini onboarding, one question per screen ---------- */
  const titles: Record<StepKey, string> = {
    passport: mode === "student" ? "Where are you coming from?" : "Where is your passport from?",
    permit: "What permit do you hold today?",
    dest: mode === "student" ? "Where are you going to study?" : mode === "firstjob" ? "Where will you work?" : "Where are you moving?",
    when: mode === "student" ? "When do you land?" : "When does the job start?",
  };
  const last = idx === steps.length - 1;

  return (
    <main className="min-h-dvh lg:grid lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
      <div className="mx-auto flex min-h-dvh w-full max-w-[600px] flex-col px-5 pb-8 pt-6 sm:px-8 lg:max-w-none lg:px-14">
        <div className="flex items-center justify-between">
          <button onClick={() => go(-1)} className="grid h-10 w-10 place-items-center rounded-full bg-card shadow-[var(--shadow)] transition hover:-translate-x-0.5" aria-label="Back">
            <ArrowLeft size={17} />
          </button>
          <Dots n={steps.length} i={idx} />
        </div>

        <div className="mt-6 lg:hidden" aria-hidden>
          <scene.Art size={84} />
        </div>

        <AnimatePresence mode="wait" custom={dir} initial={false}>
          <motion.div
            key={key}
            custom={dir}
            variants={{ in: (c: number) => ({ opacity: 0, x: reduce ? 0 : 36 * c }), mid: { opacity: 1, x: 0 }, out: (c: number) => ({ opacity: 0, x: reduce ? 0 : -36 * c }) }}
            initial="in"
            animate="mid"
            exit="out"
            transition={{ duration: 0.3, ease: [0.2, 0.7, 0.2, 1] }}
            className="flex flex-1 flex-col lg:max-w-[540px]"
          >
            <h1 className="display mb-8 mt-8 text-[36px] sm:text-[46px] lg:mt-14">{titles[key]}</h1>

            <div className="flex-1 space-y-7">
              {key === "passport" && (
                <>
                  <label className="block">
                    <span className={LABEL}>Your name</span>
                    <input className={FIELD} value={name} onChange={(e) => setName(e.target.value)} onBlur={() => touch("name")} placeholder="First and last name" autoComplete="name" aria-invalid={!!show("name")} />
                    {show("name") && <span role="alert" className="mt-1.5 block text-[13px] text-stamp">{show("name")}</span>}
                  </label>
                  <fieldset>
                    <legend className={`${LABEL} mb-2`}>Country of passport</legend>
                    <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                      {PASSPORTS.map((n, i) => (
                        <button
                          key={n.country}
                          type="button"
                          onClick={() => {
                            setPass(i);
                            touch("pass");
                          }}
                          aria-pressed={pass === i}
                          className={`rounded-2xl px-4 py-3.5 text-left text-[15px] font-medium transition ${pass === i ? `${CHOICE_ON} text-ink` : `${CHOICE_OFF} text-ink-2 hover:text-ink`}`}
                        >
                          {n.country}
                        </button>
                      ))}
                    </div>
                    {show("pass") ? (
                      <p role="alert" className="mt-3 text-[13px] text-stamp">{show("pass")}</p>
                    ) : (
                      pass >= 0 && <p className="mt-3 text-[13.5px] text-muted">{PASSPORTS[pass].value === "eu" ? "EU / EEA passport: no visa, a registration instead of a residence card." : "Non-EU passport: includes the visa and residence-card procedures."}</p>
                    )}
                  </fieldset>
                </>
              )}

              {key === "permit" && (
                <fieldset className="space-y-2.5">
                  <legend className="sr-only">Current permit</legend>
                  {PERMITS.map((p) => (
                    <button key={p} type="button" aria-pressed={permit === p} onClick={() => setPermit(p)} className={`flex w-full items-center justify-between gap-3 rounded-2xl px-5 py-4.5 text-left text-[16px] font-medium text-ink transition ${permit === p ? CHOICE_ON : CHOICE_OFF}`}>
                      {p}
                      <span className={`grid h-6 w-6 shrink-0 place-items-center rounded-full ${permit === p ? "bg-accent text-accent-fg" : "bg-card"}`}>{permit === p && <Check size={13} strokeWidth={3} />}</span>
                    </button>
                  ))}
                  {show("permit") && <p role="alert" className="text-[13px] text-stamp">{show("permit")}</p>}
                </fieldset>
              )}

              {key === "dest" && (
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
                    {mode === "worker" && <p className="mt-3 text-[13.5px] text-muted">Madrid content covers the student to work route first. For other routes you get the general plan, and we mark what is not verified yet.</p>}
                  </fieldset>
                  {mode === "worker" ? (
                    <label className="block">
                      <span className={LABEL}>Your employer (optional)</span>
                      <input className={FIELD} value={employer} onChange={(e) => setEmployer(e.target.value)} placeholder="Company name" autoComplete="organization" />
                    </label>
                  ) : (
                    <label className="block">
                      <span className={LABEL}>{mode === "student" ? "Your university" : "The university you studied at"}</span>
                      <input className={FIELD} value={institution} onChange={(e) => setInstitution(e.target.value)} placeholder={d.institutions[0]} list="inst" />
                      <datalist id="inst">
                        {d.institutions.map((i) => (
                          <option key={i} value={i} />
                        ))}
                      </datalist>
                    </label>
                  )}
                  {mode === "student" && (
                    <label className="block">
                      <span className={LABEL}>Invite code from your university (optional)</span>
                      <input className={`${FIELD} font-mono uppercase tracking-[0.06em]`} value={invite} onChange={(e) => setInvite(e.target.value)} placeholder="From your admission email" autoComplete="off" />
                      <span className="mt-2 block text-[13px] text-muted">If your international office invited you, they may cover the person-led plan.</span>
                    </label>
                  )}
                </>
              )}

              {key === "when" && (
                <>
                  <label className="block">
                    <span className={LABEL}>{mode === "student" ? "Arrival date" : "Start date"}</span>
                    <input type="date" className={FIELD} value={arrival} min={today} max={maxArrival} onChange={(e) => setArrival(e.target.value)} onBlur={() => touch("arrival")} aria-invalid={!!show("arrival")} />
                    {show("arrival") && <span role="alert" className="mt-1.5 block text-[13px] text-stamp">{show("arrival")}</span>}
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {[["In a month", 30], ["In 3 months", 90], ["In 6 months", 180]].map(([l, days]) => (
                      <button key={l as string} type="button" onClick={() => { setArrival(isoIn(days as number)); touch("arrival"); }} className="rounded-full bg-sunk px-4 py-2 text-[14px] font-medium text-ink-2 transition hover:bg-hover hover:text-ink">
                        {l}
                      </button>
                    ))}
                  </div>
                  {mode === "student" && (
                    <label className="block">
                      <span className={LABEL}>How long will you stay?</span>
                      <select className={FIELD} value={duration} onChange={(e) => setDuration(e.target.value)}>
                        <option>3 months</option>
                        <option>1 semester</option>
                        <option>1 academic year</option>
                        <option>2 academic years</option>
                        <option>More than 2 years</option>
                      </select>
                    </label>
                  )}
                  {mode === "firstjob" && (
                    <label className="block">
                      <span className={LABEL}>Employer (optional)</span>
                      <input className={FIELD} value={employer} onChange={(e) => setEmployer(e.target.value)} placeholder="Company name" autoComplete="organization" />
                    </label>
                  )}
                </>
              )}
            </div>

            <button
              className="btn-primary mt-10 w-full !py-4 text-[16px]"
              disabled={!valid}
              onClick={() => {
                if (!valid) {
                  FIELDS[key].forEach(touch);
                  return;
                }
                if (!last) go(1);
                else finish();
              }}
            >
              {last ? "Build my plan" : "Continue"} <ArrowRight size={17} />
            </button>
          </motion.div>
        </AnimatePresence>
      </div>
      {artPanel}
    </main>
  );
}
