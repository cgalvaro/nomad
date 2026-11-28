"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { useApp } from "@/lib/store";
import { ThemeCycle, useTheme } from "@/components/AppShell";
import { StatusText } from "@/components/ui";
import { Logo } from "@/components/brand/Logo";
import { CountUp, FloatingCard, Reveal, RevealGroup } from "@/components/motion";
import { ApprovedStamp, BankCard, Company, Documents, HeroScene, Mentors, Padron, Passport, ResidenceCard, University, Visa } from "@/components/illustrations";
import AutopilotCard from "@/components/landing/AutopilotCard";
import RouteMap from "@/components/landing/RouteMap";

const STEPS = [
  { title: "Plan", Art: Passport, body: "Tell us your passport, your city and why you are moving. You get every procedure in order, each with its official source and the date it was last checked." },
  { title: "Nomad prepares", Art: Documents, body: "The agent fills the forms, gathers the documents, finds the appointment and works out the fees. Experts validate what matters." },
  { title: "You approve and sign", Art: ApprovedStamp, body: "Nothing is submitted without your OK. You review one clear summary per procedure and sign. That is the only part left to you." },
];

const QUEUE = [
  { name: "Student visa", tone: "ok" as const, status: "Ready for your OK", Art: Visa },
  { name: "Registration at your address", tone: "accent" as const, status: "Preparing", Art: Padron },
  { name: "Residence card", tone: "idle" as const, status: "Starts when you arrive", Art: ResidenceCard },
  { name: "Spanish bank account", tone: "idle" as const, status: "Queued", Art: BankCard },
];

const PLANS = [
  { name: "Compass", what: "See every procedure, in order, with its source and date.", study: 0, work: 0, rows: ["Every procedure for your passport and city", "Official source and last-verified date", "Deadlines in one place"], tone: "light" },
  { name: "Autopilot", what: "The AI handles the procedures. You approve and sign.", study: 12.99, work: 19.99, rows: ["Everything in Compass", "Forms, fees and appointments prepared", "Nothing sent without your OK"], tone: "featured" },
  { name: "First Class", what: "A person handles it: a mentor who made your exact move, plus an expert.", study: 24.99, work: 39.99, rows: ["Everything in Autopilot", "A mentor with your passport and city", "An expert reviews each procedure"], tone: "navy" },
];

export default function Landing() {
  const { ready, profile } = useApp();
  const { theme, set } = useTheme();
  const hasProfile = ready && !!profile;
  const start = hasProfile ? "/home" : "/onboarding";
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  return (
    <div className="min-h-dvh bg-bg text-text">
      {/* top bar: floats over the scene, turns into a blurred bar after scrolling */}
      <header className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${scrolled ? "bg-[var(--blur-bg)] shadow-[0_10px_30px_-24px_rgba(19,21,94,.5)] backdrop-blur-xl" : "navy bg-transparent"}`}>
        <div className="mx-auto flex h-[68px] max-w-[1200px] items-center justify-between gap-3 px-5 sm:px-8">
          <Link href="/" aria-label="Nomad">
            <Logo size={20} variant={scrolled ? "color" : "white"} />
          </Link>
          <nav className="hidden items-center gap-8 text-[14px] font-medium text-ink-2 md:flex" aria-label="Sections">
            <a href="#how" className="transition hover:text-ink">How it works</a>
            <a href="#autopilot" className="transition hover:text-ink">Autopilot</a>
            <a href="#plans" className="transition hover:text-ink">Plans</a>
            <Link href="/office" className="transition hover:text-ink">Universities</Link>
            <Link href="/employer" className="transition hover:text-ink">Employers</Link>
          </nav>
          <div className="flex items-center gap-2.5">
            <ThemeCycle theme={theme} set={set} />
            <Link href={start} className={scrolled ? "btn-primary !py-2.5" : "btn-light !py-2.5"}>
              {hasProfile ? "Continue" : "Get started"}
            </Link>
          </div>
        </div>
      </header>

      {/* hero */}
      <section className="navy relative isolate flex min-h-[100svh] items-center overflow-hidden bg-[#0a0b2e]">
        <HeroScene className="absolute inset-0 -z-10 h-full w-full" />
        <div className="mx-auto grid w-full max-w-[1200px] items-center gap-12 px-5 pb-28 pt-32 sm:px-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] lg:gap-8 lg:pt-28">
          <div>
            <Reveal>
              <p className="mb-5 text-[15px] font-medium text-[#c3c6f7]">For non-EU students moving to Spain, starting in Madrid</p>
            </Reveal>
            <Reveal delay={0.08}>
              <h1 className="display max-w-[12ch] text-[48px] text-white sm:text-[76px] lg:text-[96px]">Moving abroad shouldn&apos;t be this painful.</h1>
            </Reveal>
            <Reveal delay={0.2}>
              <p className="mt-6 max-w-[48ch] text-[17px] leading-relaxed text-[#dcdcfb] sm:text-[19px]">
                Nomad is the AI agent that handles the paperwork of moving to another country. It prepares every procedure. You approve and sign.
              </p>
            </Reveal>
            <Reveal delay={0.3}>
              <div className="mt-9 flex flex-wrap items-center gap-3">
                <Link href={start} className="btn-light !px-7 !py-4 text-[16px]">
                  {hasProfile ? "Continue to your plan" : "Start your move"} <ArrowRight size={18} />
                </Link>
                <a href="#how" className="inline-flex items-center gap-2 rounded-full px-5 py-4 text-[15px] font-semibold text-white/90 transition hover:text-white">
                  See how it works
                </a>
              </div>
              <p className="mt-4 text-[14px] text-[#c3c6f7]">Free to start with Compass. Your university can invite you with a code.</p>
            </Reveal>
          </div>

          <Reveal delay={0.35} y={40} className="flex justify-center lg:justify-end">
            <FloatingCard amplitude={7} duration={7} depth={30}>
              <AutopilotCard />
            </FloatingCard>
          </Reveal>
        </div>
      </section>

      {/* 1. the problem */}
      <section className="section-light">
        <div className="mx-auto max-w-[1200px] px-5 py-24 sm:px-8 sm:py-36">
          <Reveal>
            <p className="eyebrow">The problem</p>
            <h2 className="display mt-4 max-w-[18ch] text-[40px] sm:text-[64px]">Help with a move abroad is either a friend or a fortune.</h2>
          </Reveal>
          <RevealGroup className="mt-16 grid gap-6 md:grid-cols-2">
            <Reveal className="card flex flex-col items-start gap-6 p-8 sm:p-10">
              <Mentors size={150} />
              <div>
                <h3 className="font-display text-[28px] font-semibold tracking-[-0.035em] text-ink">A friend who did it last year</h3>
                <p className="mt-2 max-w-[38ch] text-[16px] leading-relaxed text-ink-2">Kind and free, but they only know their own case, and the rules moved since.</p>
              </div>
            </Reveal>
            <Reveal className="card flex flex-col items-start gap-6 p-8 sm:p-10">
              <Company size={150} />
              <div>
                <h3 className="font-display text-[28px] font-semibold tracking-[-0.035em] text-ink">A relocation firm</h3>
                <p className="mt-2 max-w-[38ch] text-[16px] leading-relaxed text-ink-2">They know the rules and charge accordingly. Built for companies, not for a student with a suitcase.</p>
              </div>
            </Reveal>
          </RevealGroup>
          <Reveal className="mt-14">
            <p className="max-w-[30ch] font-display text-[28px] font-semibold leading-[1.15] tracking-[-0.035em] text-ink sm:text-[40px]">
              Nomad is the third option: <span className="grad-text">an agent that does the paperwork</span>, with people behind it.
            </p>
          </Reveal>
        </div>
      </section>

      {/* 2. how it works */}
      <section id="how" className="section-navy navy scroll-mt-16">
        <div className="mx-auto max-w-[1200px] px-5 py-24 sm:px-8 sm:py-36">
          <Reveal>
            <p className="eyebrow">How it works</p>
            <h2 className="display mt-4 max-w-[16ch] text-[40px] sm:text-[64px]">Three steps. The last one is yours.</h2>
          </Reveal>
          <RevealGroup className="relative mt-16 grid gap-6 md:grid-cols-3" stagger={0.15}>
            <svg className="pointer-events-none absolute left-[16%] right-[16%] top-[118px] hidden h-4 w-[68%] md:block" preserveAspectRatio="none" viewBox="0 0 100 2" aria-hidden>
              <line x1="0" y1="1" x2="100" y2="1" stroke="#c3c6f7" strokeOpacity=".45" strokeWidth="2" strokeDasharray="1 7" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
            </svg>
            {STEPS.map((s, i) => (
              <Reveal key={s.title} className="rounded-[32px] bg-white/[0.06] p-8 sm:p-10">
                <FloatingCard amplitude={6} duration={5 + i} delay={i * 0.6}>
                  <s.Art size={168} className="mx-auto" />
                </FloatingCard>
                <p className="tnum mt-6 text-[14px] font-semibold text-accent">Step {i + 1}</p>
                <h3 className="mt-1 font-display text-[28px] font-semibold tracking-[-0.035em] text-ink">{s.title}</h3>
                <p className="mt-3 text-[15.5px] leading-relaxed text-ink-2">{s.body}</p>
              </Reveal>
            ))}
          </RevealGroup>
        </div>
      </section>

      {/* 3. autopilot showcase */}
      <section id="autopilot" className="section-light scroll-mt-16">
        <div className="mx-auto max-w-[1200px] px-5 py-24 sm:px-8 sm:py-36">
          <Reveal>
            <div className="spotlight navy grid gap-12 p-8 sm:p-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-center">
              <div>
                <p className="eyebrow">Autopilot</p>
                <h2 className="display mt-4 text-[38px] sm:text-[56px]">It does the paperwork. You do the signing.</h2>
                <p className="mt-5 max-w-[44ch] text-[17px] leading-relaxed text-ink-2">
                  Autopilot works through your procedures in order. When one is ready, it shows you a single summary to check. Nothing leaves Nomad until you say so.
                </p>
                <ul className="mt-8 space-y-4 text-[16px] text-ink">
                  {["It finds the appointment slot", "It fills the forms, like EX-17", "It works out the fees, like 790-012", "It waits for your OK"].map((t) => (
                    <li key={t} className="flex items-center gap-3.5">
                      <span className="h-2 w-2 rounded-full bg-[#3dd68c]" aria-hidden />
                      {t}
                    </li>
                  ))}
                </ul>
                <Link href={start} className="btn-light mt-9">
                  Try it with your passport <ArrowRight size={16} />
                </Link>
              </div>
              <div className="rounded-[28px] bg-white/[0.07] p-3 sm:p-4">
                <p className="px-4 pb-2 pt-3 font-display text-[18px] font-semibold tracking-[-0.02em] text-ink">Your queue</p>
                <ul>
                  {QUEUE.map((q, i) => (
                    <li key={q.name} className={`flex items-center gap-4 rounded-2xl px-3 py-3 ${i === 0 ? "bg-white/[0.08]" : ""}`}>
                      <q.Art size={56} />
                      <span className="min-w-0 flex-1 text-[15.5px] font-medium text-ink">{q.name}</span>
                      <StatusText tone={q.tone} className="hidden sm:inline-flex">{q.status}</StatusText>
                    </li>
                  ))}
                </ul>
                <p className="px-4 pb-3 pt-2 text-[12.5px] text-muted">Example queue. Demo only, nothing is sent to any authority.</p>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 4. mentors */}
      <section className="section-navy navy">
        <div className="mx-auto grid max-w-[1200px] items-center gap-14 px-5 py-24 sm:px-8 sm:py-36 lg:grid-cols-2">
          <Reveal className="flex justify-center">
            <FloatingCard amplitude={8} duration={6}>
              <Mentors size={380} className="max-w-full" />
            </FloatingCard>
          </Reveal>
          <Reveal>
            <p className="eyebrow">Mentors</p>
            <h2 className="display mt-4 text-[40px] sm:text-[60px]">This year&apos;s students guide next year&apos;s.</h2>
            <p className="mt-5 max-w-[46ch] text-[17px] leading-relaxed text-ink-2">
              A mentor is a student who already made your exact move: same passport, same city. They answer the questions no official page does, and with First Class they are part of your plan.
            </p>
            <div className="mt-8 flex max-w-[420px] items-center gap-4 rounded-[24px] bg-white/[0.07] p-4">
              <span className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-gradient-to-br from-[#2330e8] to-[#6a5cff] text-[17px] font-semibold text-white">M</span>
              <div className="min-w-0">
                <p className="text-[15.5px] font-semibold text-ink">Mentor profile</p>
                <p className="text-[13.5px] text-muted">Mexican passport, master&apos;s in Madrid. Example, not a real person.</p>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 5. plans */}
      <section id="plans" className="section-light scroll-mt-16">
        <div className="mx-auto max-w-[1200px] px-5 py-24 sm:px-8 sm:py-36">
          <Reveal>
            <p className="eyebrow">Plans</p>
            <h2 className="display mt-4 max-w-[16ch] text-[40px] sm:text-[64px]">Start free. Pay for the help you use.</h2>
            <p className="mt-4 max-w-[56ch] text-[16.5px] text-ink-2">Billed quarterly, cancel anytime. Your university or employer can pay for First Class.</p>
          </Reveal>
          <RevealGroup className="mt-14 grid gap-5 lg:grid-cols-3">
            {PLANS.map((p) => {
              const featured = p.tone === "featured";
              const navy = p.tone === "navy";
              return (
                <Reveal key={p.name} className={`flex flex-col rounded-[32px] p-8 sm:p-9 ${featured ? "bg-gradient-to-br from-[#2330e8] to-[#6a5cff] text-white shadow-[0_40px_70px_-30px_rgba(58,54,235,.8)]" : navy ? "navy bg-[#13155e] text-white shadow-[var(--shadow)]" : "card"}`}>
                  <h3 className={`font-display text-[28px] font-semibold tracking-[-0.035em] ${featured || navy ? "text-white" : "text-ink"}`}>{p.name}</h3>
                  <p className={`mt-2 min-h-[3.4em] text-[15px] leading-relaxed ${featured ? "text-white/85" : navy ? "text-[#c3c6f7]" : "text-ink-2"}`}>{p.what}</p>
                  <div className="mt-6 space-y-3">
                    {[
                      ["Study", p.study],
                      ["With work procedures", p.work],
                    ].map(([k, v]) => (
                      <div key={k as string} className="flex items-baseline justify-between gap-3">
                        <span className={`text-[14px] ${featured ? "text-white/80" : navy ? "text-[#c3c6f7]" : "text-muted"}`}>{k}</span>
                        <span className={`fig text-[26px] ${featured || navy ? "!text-white" : ""}`}>
                          {(v as number) === 0 ? "Free" : <CountUp to={v as number} decimals={2} prefix="€" />}
                          {(v as number) > 0 && <span className={`font-sans text-[12.5px] font-normal tracking-normal ${featured ? "text-white/75" : "text-[#9a9dc9]"}`}> per quarter</span>}
                        </span>
                      </div>
                    ))}
                  </div>
                  <ul className="mt-7 space-y-3 text-[14.5px]">
                    {p.rows.map((r) => (
                      <li key={r} className="flex items-start gap-3">
                        <span className={`mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full ${featured ? "bg-white" : "bg-[#3dd68c]"}`} aria-hidden />
                        <span className={featured || navy ? "text-white/90" : "text-ink-2"}>{r}</span>
                      </li>
                    ))}
                  </ul>
                </Reveal>
              );
            })}
          </RevealGroup>
        </div>
      </section>

      {/* 6. universities and employers */}
      <section className="bg-bg-2 text-text">
        <div className="mx-auto grid max-w-[1200px] gap-6 px-5 py-24 sm:px-8 sm:py-32 md:grid-cols-2">
          <Reveal>
            <Link href="/office" className="card group flex h-full flex-col p-8 sm:p-10">
              <University size={150} />
              <p className="eyebrow mt-6">For universities</p>
              <h3 className="mt-2 font-display text-[28px] font-semibold leading-tight tracking-[-0.035em] text-ink">Your international office, without the inbox.</h3>
              <p className="mt-3 text-[15.5px] leading-relaxed text-ink-2">Invite admitted students from the admission email and see where each one stands. About €1 per student per month, billed yearly.</p>
              <span className="mt-6 inline-flex items-center gap-1 text-[14.5px] font-semibold text-accent">
                University panel <ArrowUpRight size={15} className="transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </span>
            </Link>
          </Reveal>
          <Reveal delay={0.1}>
            <Link href="/employer" className="card group flex h-full flex-col p-8 sm:p-10">
              <Company size={150} />
              <p className="eyebrow mt-6">For employers</p>
              <h3 className="mt-2 font-display text-[28px] font-semibold leading-tight tracking-[-0.035em] text-ink">Hire from abroad. We keep the permits in order.</h3>
              <p className="mt-3 text-[15.5px] leading-relaxed text-ink-2">
                Permit, renewals and deadlines for each foreign employee. <span className="tnum font-semibold text-ink">€39.99</span> per foreign employee per quarter.
              </p>
              <span className="mt-6 inline-flex items-center gap-1 text-[14.5px] font-semibold text-accent">
                Employer workspace <ArrowUpRight size={15} className="transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </span>
            </Link>
          </Reveal>
        </div>
      </section>

      {/* 7. route map */}
      <section className="section-navy navy">
        <div className="mx-auto grid max-w-[1200px] items-center gap-12 px-5 py-24 sm:px-8 sm:py-36 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
          <Reveal>
            <p className="eyebrow">Where we are going</p>
            <h2 className="display mt-4 text-[40px] sm:text-[60px]">Madrid first. Then Italy and France.</h2>
            <p className="mt-5 max-w-[42ch] text-[17px] leading-relaxed text-ink-2">We start where we can verify every step, with non-EU students arriving in Madrid, and open new routes one country at a time.</p>
          </Reveal>
          <Reveal delay={0.1}>
            <RouteMap className="h-auto w-full" />
          </Reveal>
        </div>
      </section>

      {/* 8. closing */}
      <section className="navy relative isolate flex min-h-[80svh] items-center overflow-hidden bg-[#0a0b2e]">
        <HeroScene className="absolute inset-0 -z-10 h-full w-full" plane={false} parallax={false} />
        <div className="mx-auto w-full max-w-[1200px] px-5 py-28 sm:px-8">
          <Reveal>
            <h2 className="display max-w-[14ch] text-[48px] text-white sm:text-[84px]">Want to take this trip?</h2>
            <p className="mt-5 max-w-[30ch] font-display text-[26px] font-semibold leading-tight tracking-[-0.03em] text-[#dcdcfb] sm:text-[36px]">Take a seat. We handle the rest.</p>
            <div className="mt-10 flex flex-wrap items-center gap-3">
              <Link href={start} className="btn-light !px-7 !py-4 text-[16px]">
                {hasProfile ? "Continue to your plan" : "Start your move"} <ArrowRight size={18} />
              </Link>
              <Link href="/office" className="px-4 py-4 text-[15px] font-semibold text-white/85 transition hover:text-white">For universities</Link>
              <Link href="/employer" className="px-2 py-4 text-[15px] font-semibold text-white/85 transition hover:text-white">For employers</Link>
            </div>
          </Reveal>
        </div>
      </section>

      <footer className="navy bg-[#0a0b2e]">
        <div className="mx-auto flex max-w-[1200px] flex-col gap-6 px-5 py-10 sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <Logo size={18} variant="white" />
          <p className="max-w-[60ch] text-[13px] leading-relaxed text-muted">
            Nomad is a pilot. Every procedure shows its official source and last-verified date, and anything simulated is labelled as such.
            <Link href="/expert" className="ml-2 text-ink-2 underline-offset-4 hover:underline">Expert console</Link>
          </p>
        </div>
      </footer>
    </div>
  );
}
