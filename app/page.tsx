"use client";

import Link from "next/link";
import { ArrowRight, ArrowUpRight, BadgeCheck, Check } from "lucide-react";
import { useApp } from "@/lib/store";
import { ThemeCycle, useTheme } from "@/components/AppShell";
import { Wordmark } from "@/components/ui";

const STEPS = [
  { n: "01", title: "Plan", body: "Tell us your passport, your city and why you are moving. You get every procedure in order, with what unlocks what, its official source and the date we last checked it." },
  { n: "02", title: "Autopilot prepares", body: "The agent fills the forms, gathers the documents, finds the appointment and calculates the fees. Experts validate what matters." },
  { n: "03", title: "You approve & sign", body: "Nothing is submitted without your OK. You review one clear summary per procedure and sign. That is the only part left to you." },
];

const PLANS = [
  { name: "Compass", what: "See every procedure, in order, with source and date.", study: "Free", work: "Free", free: true },
  { name: "Autopilot", what: "The AI handles the procedures. You approve and sign.", study: "€12.99", work: "€19.99", featured: true },
  { name: "First Class", what: "A person handles it: a mentor who made your exact move plus an expert.", study: "€24.99", work: "€39.99" },
];

export default function Landing() {
  const { ready, profile } = useApp();
  const { theme, set } = useTheme();
  const hasProfile = ready && !!profile;

  return (
    <div className="min-h-dvh bg-bg text-text">
      {/* top bar */}
      <header className="sticky top-0 z-40 border-b border-line bg-[var(--blur-bg)] backdrop-blur-md backdrop-saturate-150">
        <div className="mx-auto flex h-14 max-w-[1120px] items-center justify-between gap-3 px-4 sm:px-6">
          <Link href="/" aria-label="Nomad">
            <Wordmark size={19} />
          </Link>
          <nav className="hidden items-center gap-6 text-[13.5px] font-medium text-ink-2 md:flex" aria-label="Sections">
            <a href="#how" className="transition hover:text-ink">How it works</a>
            <a href="#plans" className="transition hover:text-ink">Plans</a>
            <Link href="/office" className="transition hover:text-ink">Universities</Link>
            <Link href="/employer" className="transition hover:text-ink">Employers</Link>
          </nav>
          <div className="flex items-center gap-2">
            <ThemeCycle theme={theme} set={set} />
            <Link href={hasProfile ? "/home" : "/onboarding"} className="btn-primary !px-3.5 !py-2 text-[13px]">
              {hasProfile ? "Continue" : "Start"}
            </Link>
          </div>
        </div>
      </header>

      {/* hero */}
      <section className="grid-hero">
        <div className="relative mx-auto grid max-w-[1120px] gap-12 px-4 pb-16 pt-14 sm:px-6 sm:pb-20 sm:pt-20 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:items-center lg:gap-14 lg:pb-24 lg:pt-24">
          <div>
            <span className="pill">
              For non-EU students moving to Spain · <b>Madrid first</b>
            </span>
            <h1 className="display mt-6 text-[40px] sm:text-[56px] lg:text-[64px]">Moving abroad shouldn&apos;t be this painful.</h1>
            <p className="mt-5 max-w-[52ch] text-[16px] leading-relaxed text-ink-2 sm:text-[17px]">
              Nomad is the AI agent that handles the paperwork of moving to another country. It prepares every procedure; you approve and sign.
            </p>
            <div className="mt-8 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center">
              <Link href={hasProfile ? "/home" : "/onboarding"} className="btn-primary !px-5 !py-3 text-[15px]">
                {hasProfile ? "Continue to your plan" : "Start your move"} <ArrowRight size={16} />
              </Link>
              <div className="flex flex-wrap gap-2.5">
                <Link href="/office" className="btn-ghost !py-3">I&apos;m a university</Link>
                <Link href="/employer" className="btn-ghost !py-3">I&apos;m an employer</Link>
              </div>
            </div>
            <p className="mt-5 text-[13px] text-muted">Free to start with Compass. Your university can invite you with a code.</p>
          </div>

          {/* example approval card */}
          <figure className="card overflow-hidden" aria-label="Example of an Autopilot procedure">
            <div className="flex items-center justify-between border-b border-line px-5 py-3">
              <span className="eyebrow">Autopilot · Madrid</span>
              <span className="chip border-accent/25 bg-accent-soft text-accent">Waiting for your OK</span>
            </div>
            <div className="p-5">
              <p className="font-display text-[22px] font-semibold leading-tight tracking-[-0.03em] text-ink">TIE: foreigner identity card</p>
              <p className="mt-1 text-[13px] text-muted">Prepared for you. Nothing has been sent.</p>
              <ul className="mt-5 space-y-2.5 text-[13.5px]">
                {[
                  ["Form EX-17", "filled"],
                  ["Modelo 790 código 012", "fee calculated"],
                  ["Cita previa", "slot found"],
                  ["Passport, photo, empadronamiento", "documents attached"],
                ].map(([k, v]) => (
                  <li key={k} className="flex items-center gap-3">
                    <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-accent-soft text-accent">
                      <Check size={12} strokeWidth={3} />
                    </span>
                    <span className="min-w-0 flex-1 truncate font-medium text-ink">{k}</span>
                    <span className="font-mono text-[11px] text-muted">{v}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-5 flex items-center gap-2.5 rounded-xl border border-line bg-bg-2 p-2.5 text-[12.5px]">
                <BadgeCheck size={16} className="shrink-0 text-muted" />
                <span className="min-w-0 truncate text-ink-2">Official source and last-verified date on every step</span>
              </div>
              <div className="mt-4 flex gap-2.5">
                <span className="btn-primary flex-1 cursor-default select-none">Review &amp; sign</span>
                <span className="btn-ghost cursor-default select-none">Not yet</span>
              </div>
            </div>
            <figcaption className="border-t border-line bg-bg-2 px-5 py-2.5 font-mono text-[11px] uppercase tracking-[0.08em] text-muted">Example · demo sandbox, nothing is sent to any authority</figcaption>
          </figure>
        </div>
      </section>

      {/* facts strip */}
      <section className="border-b border-line">
        <div className="mx-auto grid max-w-[1120px] gap-px px-4 sm:px-6 md:grid-cols-3">
          {[
            ["37+", "procedures across 6 cities, each with official source and date"],
            ["Madrid", "first, then Italy and France"],
            ["Your OK", "before anything is submitted to an authority"],
          ].map(([k, v]) => (
            <div key={k} className="py-6 md:px-6 md:first:pl-0 md:last:pr-0 [&:not(:first-child)]:border-t [&:not(:first-child)]:border-line md:[&:not(:first-child)]:border-l md:[&:not(:first-child)]:border-t-0">
              <p className="tnum font-display text-[28px] font-semibold leading-none tracking-[-0.04em] text-ink">{k}</p>
              <p className="mt-2 max-w-[34ch] text-[13.5px] leading-snug text-muted">{v}</p>
            </div>
          ))}
        </div>
      </section>

      {/* how it works */}
      <section id="how" className="scroll-mt-16">
        <div className="mx-auto max-w-[1120px] px-4 py-16 sm:px-6 sm:py-24">
          <p className="eyebrow">How it works</p>
          <h2 className="display mt-3 max-w-[22ch] text-[30px] sm:text-[40px]">Three steps. The last one is yours.</h2>
          <ol className="mt-10 grid gap-4 md:grid-cols-3">
            {STEPS.map((s) => (
              <li key={s.n} className="card p-6">
                <span className="font-mono text-[12px] font-medium text-accent">{s.n}</span>
                <h3 className="mt-6 font-display text-[22px] font-semibold tracking-[-0.03em] text-ink">{s.title}</h3>
                <p className="mt-2 text-[14.5px] leading-relaxed text-ink-2">{s.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* plans */}
      <section id="plans" className="scroll-mt-16 border-y border-line bg-bg-2">
        <div className="mx-auto max-w-[1120px] px-4 py-16 sm:px-6 sm:py-24">
          <p className="eyebrow">Plans</p>
          <h2 className="display mt-3 max-w-[22ch] text-[30px] sm:text-[40px]">Start free. Pay for the help you use.</h2>
          <p className="mt-3 max-w-[60ch] text-[15px] text-ink-2">Billed quarterly, cancel anytime. Your university or employer can pay for the person-led plan.</p>
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {PLANS.map((p) => (
              <article key={p.name} className={`card flex flex-col p-6 ${p.featured ? "!border-accent/50 shadow-[0_0_0_1px_var(--accent)]" : ""}`}>
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-[22px] font-semibold tracking-[-0.03em] text-ink">{p.name}</h3>
                  {p.featured && <span className="chip border-accent/30 bg-accent-soft text-accent">AI agent</span>}
                </div>
                <p className="mt-2 min-h-[3.2em] text-[14px] leading-relaxed text-ink-2">{p.what}</p>
                <dl className="mt-6 space-y-3 border-t border-line pt-5">
                  {[
                    ["Study", p.study],
                    ["With work procedures", p.work],
                  ].map(([k, v]) => (
                    <div key={k} className="flex items-baseline justify-between gap-3">
                      <dt className="text-[13px] text-muted">{k}</dt>
                      <dd className="fig text-[17px]">
                        {v}
                        {!p.free && <span className="font-sans text-[12px] font-normal tracking-normal text-muted"> / quarter</span>}
                      </dd>
                    </div>
                  ))}
                </dl>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* partners */}
      <section>
        <div className="mx-auto grid max-w-[1120px] gap-4 px-4 py-16 sm:px-6 sm:py-24 md:grid-cols-2">
          <Link href="/office" className="card group block p-6">
            <p className="eyebrow">For universities</p>
            <h3 className="mt-3 font-display text-[22px] font-semibold tracking-[-0.03em] text-ink">Your international office, without the inbox.</h3>
            <p className="mt-2 text-[14.5px] leading-relaxed text-ink-2">Invite admitted students from the admission email and see where each one stands. About €1 per student per month, billed yearly.</p>
            <span className="mt-5 inline-flex items-center gap-1 text-[13.5px] font-semibold text-accent">University panel <ArrowUpRight size={14} className="transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" /></span>
          </Link>
          <Link href="/employer" className="card group block p-6">
            <p className="eyebrow">For employers</p>
            <h3 className="mt-3 font-display text-[22px] font-semibold tracking-[-0.03em] text-ink">Hire from abroad. We keep the permits in order.</h3>
            <p className="mt-2 text-[14.5px] leading-relaxed text-ink-2">Permit, renewals and deadlines for each foreign employee. <span className="tnum font-semibold text-ink">€39.99</span> per foreign employee per quarter.</p>
            <span className="mt-5 inline-flex items-center gap-1 text-[13.5px] font-semibold text-accent">Employer workspace <ArrowUpRight size={14} className="transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" /></span>
          </Link>
        </div>
      </section>

      {/* footer */}
      <footer className="border-t border-line bg-bg-2">
        <div className="mx-auto max-w-[1120px] px-4 py-14 sm:px-6 sm:py-20">
          <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-muted">Madrid first · then Italy and France</p>
          <p className="display mt-4 text-[32px] sm:text-[48px]">Take a seat. We handle the rest.</p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link href={hasProfile ? "/home" : "/onboarding"} className="btn-primary !px-5 !py-3 text-[15px]">
              {hasProfile ? "Continue to your plan" : "Start your move"} <ArrowRight size={16} />
            </Link>
            <Link href="/expert" className="text-[13.5px] font-medium text-muted transition hover:text-ink">Expert console</Link>
          </div>
          <p className="mt-12 text-[12px] text-muted">Nomad is a pilot. Procedures show their official source and last-verified date; anything simulated is labelled as such.</p>
        </div>
      </footer>
    </div>
  );
}
