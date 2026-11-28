"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowRight, Check, Star } from "lucide-react";
import { cityCode, formatDate, getDestination, personas, progressOf, purposeLabel, taskWallet, walletOf } from "@/lib/content";
import { statusOf, useApp } from "@/lib/store";
import { useTheme, type Theme } from "@/components/AppShell";
import BoardingPass from "@/components/BoardingPass";
import { Mentors } from "@/components/illustrations";
import { Reveal, motion, useReducedMotion } from "@/components/motion";
import { Meter } from "@/components/ui";

const PLAN_LABEL = { compass: "Compass", autopilot: "Autopilot", "first-class": "First Class" } as const;
const PLAN_NOTE = {
  compass: "Every procedure in order, with its official source and date.",
  autopilot: "Nomad prepares forms, documents and appointments. You approve and sign.",
  "first-class": "A mentor who made your move plus an expert who checks your files.",
} as const;
const PAYER_LABEL = { self: "You", university: "Your university", employer: "Your employer" } as const;
const THEME_OPTIONS: { value: Theme; label: string }[] = [
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
  { value: "system", label: "System" },
];
const RATING_WORDS = ["", "Not much yet", "Could be better", "Useful", "Very useful", "I would tell friends"];
const GRADS = ["from-blue to-violet", "from-violet to-[#b09cff]", "from-[#13155e] to-[#4a46d8]", "from-[#2fc57f] to-blue", "from-[#ff9a5c] to-violet", "from-blue to-[#7ff0bd]"];

/** Quiet key/value row on the page background: whitespace and a hairline only. */
function Row({ k, v }: { k: string; v: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-6 border-b border-line py-3.5 text-[15px] last:border-0">
      <span className="text-muted">{k}</span>
      <span className="min-w-0 truncate text-right font-medium text-ink">{v}</span>
    </div>
  );
}

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="font-display text-[22px] font-semibold tracking-[-0.03em] text-ink">{title}</h2>
      <div className="mt-2">{children}</div>
    </section>
  );
}

function Rating({ value, onRate }: { value?: number; onRate: (n: number) => void }) {
  const [hover, setHover] = useState(0);
  const reduce = useReducedMotion();
  const shown = hover || value || 0;
  return (
    <div>
      <div className="flex items-center gap-1" onPointerLeave={() => setHover(0)} role="group" aria-label="Rate Nomad">
        {[1, 2, 3, 4, 5].map((n) => {
          const on = n <= shown;
          return (
            <motion.button
              key={n}
              type="button"
              onClick={() => onRate(n)}
              onPointerEnter={() => setHover(n)}
              onFocus={() => setHover(n)}
              onBlur={() => setHover(0)}
              aria-label={`${n} of 5`}
              aria-pressed={!!value && n <= value}
              whileTap={reduce ? undefined : { scale: 0.8 }}
              animate={reduce ? undefined : { scale: on ? 1.08 : 1, rotate: on && value === n ? [0, -14, 10, 0] : 0 }}
              transition={{ type: "spring", stiffness: 500, damping: 18 }}
              className="grid h-11 w-11 place-items-center rounded-full outline-offset-0 transition-colors hover:bg-accent-soft"
            >
              <Star size={28} strokeWidth={1.6} className={on ? "text-violet" : "text-faint"} fill={on ? "currentColor" : "none"} />
            </motion.button>
          );
        })}
      </div>
      <p className="mt-1 h-5 pl-1 text-[13.5px] text-muted" aria-live="polite">
        {RATING_WORDS[shown] ?? ""}
      </p>
    </div>
  );
}

export default function Profile() {
  const { profile, checklist, statuses, docs, startPersona, reset, satisfaction, rate, plan, planPayer, trialEndsOn } = useApp();
  const { theme, set: setTheme } = useTheme();
  const router = useRouter();
  if (!profile) return null;
  const dest = getDestination(profile.destinationId);
  const prog = progressOf(checklist, statuses);
  const done = (id: string) => statusOf(statuses, id) === "completed";
  const has = (id: string) => checklist.some((t) => t.id === id);
  const visaId = ["student-visa", "visa", "ds160-interview"].find(has);
  const insuranceId = ["health-insurance", "ehic", "health-non-eu", "insurance"].find(has);
  const accId = has("accommodation") ? "accommodation" : undefined;
  const trialActive = !!trialEndsOn && trialEndsOn >= new Date().toISOString().slice(0, 10);

  const wallet = walletOf(checklist, docs);
  const passportReady = checklist.flatMap((t) => t.documentsNeeded).some((d) => /^passport|^identity document/i.test(d) && docs.includes(d));
  const ok = (text: string) => (
    <span className="inline-flex items-center gap-1.5">
      <Check size={15} className="text-ok" strokeWidth={2.6} /> {text}
    </span>
  );
  /* Read from the document wallet, the same data as /documents. */
  const status = (id?: string) => {
    if (!id) return <span className="text-muted">Not needed</span>;
    const w = taskWallet(checklist.find((t) => t.id === id), docs);
    if (w.total > 0 && w.ready === w.total) return ok("Ready");
    return w.ready > 0 ? `${w.ready} of ${w.total} ready` : "Still to get";
  };

  return (
    <main className="pb-10">
      <header className="px-4 pb-6 pt-8 sm:px-5 lg:pb-10 lg:pt-12">
        <p className="eyebrow">Your profile</p>
        <h1 className="display mt-2 text-[40px] sm:text-[52px] lg:text-[64px]">{profile.name}</h1>
        <p className="mt-3 max-w-[60ch] text-[16px] leading-relaxed text-ink-2">
          {purposeLabel[profile.purpose]}, {profile.institution}
        </p>
      </header>

      <div className="space-y-12 px-4 sm:px-5 lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-start lg:gap-x-16 lg:gap-y-12 lg:space-y-0">
        <div className="space-y-12">
          <Reveal>
            <BoardingPass profile={profile} checklist={checklist} statuses={statuses} />
          </Reveal>

          <Reveal>
            <Group title="Your move">
              <Row k="Nationality" v={profile.nationalityLabel} />
              <Row k="Passport" v={<span className="tnum">{profile.passport}</span>} />
              <Row k="Destination" v={`${dest.city}, ${dest.country} (${cityCode[dest.id] ?? ""})`} />
              <Row k={profile.purpose === "study" ? "University" : "Host"} v={profile.institution} />
              <Row k="Arrival" v={<span className="tnum">{formatDate(profile.arrivalDate)}</span>} />
              <Row k="Neighbourhood" v={profile.neighbourhood} />
              <Row k="Email" v={profile.email} />
              <Row k="Phone" v={<span className="tnum">{profile.phone}</span>} />
            </Group>
          </Reveal>

          <Reveal>
            <Group title="Documents">
              <Row k="Passport or ID" v={passportReady ? ok("Ready") : "Still to get"} />
              {insuranceId && <Row k="Insurance" v={status(insuranceId)} />}
              <Row k="Visa" v={status(visaId)} />
              {accId && <Row k="Accommodation" v={status(accId)} />}
              <Link href="/documents" className="mt-3 inline-flex items-center gap-1.5 text-[14.5px] font-semibold text-accent transition hover:gap-2.5">
                Open document wallet, {wallet.ready} of {wallet.total} ready <ArrowRight size={15} />
              </Link>
            </Group>
          </Reveal>
        </div>

        <div className="space-y-12">
          {/* Plan & billing as a statement */}
          <Reveal>
            <section>
              <h2 className="font-display text-[22px] font-semibold tracking-[-0.03em] text-ink">Plan and billing</h2>
              <div className="card mt-3 p-6 sm:p-7">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-[13px] text-muted">{trialActive ? "Free trial" : plan === "compass" ? "Free plan" : "Current plan"}</p>
                    <p className="font-display mt-1 text-[36px] font-semibold leading-none tracking-[-0.04em] text-ink">{PLAN_LABEL[plan]}</p>
                  </div>
                  <Link href="/plans" className="btn-ghost shrink-0">
                    {plan === "compass" ? "See plans" : "Manage"} <ArrowRight size={14} />
                  </Link>
                </div>
                <p className="mt-3 max-w-[44ch] text-[14.5px] leading-relaxed text-ink-2">{PLAN_NOTE[plan]}</p>
                <div className="mt-5">
                  {plan !== "compass" && <Row k="Paid by" v={PAYER_LABEL[planPayer ?? "self"]} />}
                  {trialEndsOn && <Row k={trialActive ? "Trial ends" : "Trial ended"} v={<span className="tnum">{formatDate(trialEndsOn)}</span>} />}
                  <Row k="Billing" v={plan === "compass" ? "Nothing to pay" : "Quarterly, cancel anytime"} />
                </div>
              </div>
            </section>
          </Reveal>

          <Reveal>
            <Link href="/tasks" className="group block">
              <div className="flex items-baseline justify-between gap-3">
                <p className="font-display text-[22px] font-semibold tracking-[-0.03em] text-ink">Move progress</p>
                <p className="tnum text-[14px] text-muted">
                  {prog.done} of {prog.total} steps, {prog.pct}%
                </p>
              </div>
              <div className="mt-3 flex">
                <Meter value={prog.pct} label={`${prog.pct}% ready`} />
              </div>
            </Link>
          </Reveal>

          <Reveal>
            <Link href="/mentors" className="group flex items-center gap-4 rounded-[28px] bg-gradient-to-br from-accent-soft to-sunk p-5 transition hover:-translate-y-0.5">
              <Mentors size={84} className="shrink-0" />
              <span className="min-w-0 flex-1">
                <span className="block text-[17px] font-semibold tracking-[-0.02em] text-ink">Talk to someone who made your move</span>
                <span className="mt-0.5 block text-[14px] text-ink-2">Same passport, same city, one year ahead.</span>
              </span>
              <ArrowRight size={18} className="shrink-0 text-muted transition group-hover:translate-x-1" />
            </Link>
          </Reveal>

          <Reveal>
            <Group title="Appearance and privacy">
              <div className="flex items-center justify-between gap-4 border-b border-line py-3.5 text-[15px]">
                <span className="text-muted">Theme</span>
                <div role="group" aria-label="Theme" className="relative flex rounded-full bg-sunk p-1">
                  {THEME_OPTIONS.map((o) => (
                    <button
                      key={o.value}
                      type="button"
                      aria-pressed={theme === o.value}
                      onClick={() => setTheme(o.value)}
                      className={`relative rounded-full px-3.5 py-1.5 text-[13px] font-semibold transition ${theme === o.value ? "text-ink" : "text-muted hover:text-ink"}`}
                    >
                      {theme === o.value && <motion.span layoutId="theme-pick" className="absolute inset-0 rounded-full bg-card shadow-[var(--shadow)]" transition={{ type: "spring", stiffness: 420, damping: 34 }} />}
                      <span className="relative">{o.label}</span>
                    </button>
                  ))}
                </div>
              </div>
              <p className="py-3.5 text-[14px] leading-relaxed text-muted">Everything you enter stays in this browser. Nothing is uploaded or sent to any authority from this demo. Resetting below erases it.</p>
            </Group>
          </Reveal>

          <Reveal>
            <section>
              <h2 className="font-display text-[22px] font-semibold tracking-[-0.03em] text-ink">How useful is Nomad so far?</h2>
              <div className="mt-2">
                <Rating value={satisfaction} onRate={rate} />
              </div>
            </section>
          </Reveal>

          <Reveal>
            <section>
              <h2 className="font-display text-[22px] font-semibold tracking-[-0.03em] text-ink">Try another traveller</h2>
              <p className="mt-1 text-[14px] text-muted">This is a sandbox, so you can see Nomad through someone else&apos;s move.</p>
              <ul className="mt-4 grid grid-cols-1 gap-1 sm:grid-cols-2">
                {personas.map((p, i) => {
                  const pd = getDestination(p.destinationId);
                  const active = profile.personaId === p.id;
                  return (
                    <li key={p.id}>
                      <button
                        type="button"
                        onClick={() => {
                          startPersona(p.id);
                          router.push("/home");
                        }}
                        aria-pressed={active}
                        className={`flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-left transition ${active ? "bg-accent-soft" : "hover:bg-hover"}`}
                      >
                        <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-full bg-gradient-to-br ${GRADS[i % GRADS.length]} text-[15px] font-semibold text-white`}>{p.name.slice(0, 1)}</span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-[15px] font-semibold text-ink">{p.name.split(" ")[0]}</span>
                          <span className="block truncate text-[13px] text-muted">
                            {p.nationalityLabel} to {pd.city}, {purposeLabel[p.purpose].toLowerCase()}
                          </span>
                        </span>
                        {active && <Check size={16} className="shrink-0 text-accent" strokeWidth={2.6} />}
                      </button>
                    </li>
                  );
                })}
              </ul>
              <button
                type="button"
                className="mt-5 text-[14px] font-semibold text-stamp underline-offset-4 hover:underline"
                onClick={() => {
                  reset();
                  router.push("/onboarding");
                }}
              >
                Reset and erase local data
              </button>
            </section>
          </Reveal>
        </div>
      </div>
    </main>
  );
}
