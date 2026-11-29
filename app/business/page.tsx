"use client";

import Link from "next/link";
import { ArrowRight, Check, Hourglass, ShieldAlert, Wallet } from "lucide-react";
import { CountUp, FloatingCard, Reveal, RevealGroup } from "@/components/motion";
import { ApprovedStamp, Company, Contract, Documents } from "@/components/illustrations";
import { PublicFooter, PublicHeader } from "@/components/landing/Chrome";
import { Closing, HeroShell } from "@/components/landing/Sections";
import { TeamsMap } from "@/components/landing/Visuals";
import { FaceAvatar } from "@/components/illustrations/faces";
import { StatusText } from "@/components/ui";

const PAINS = [
  { title: "Slow", Icon: Hourglass, big: "Weeks", body: "Forms, certified documents and appointments across several offices." },
  { title: "Risky", Icon: ShieldAlert, big: "€10,001–€100,000", body: "Fine per worker without the right authorisation (Spain, LO 4/2000)." },
  { title: "Expensive", Icon: Wallet, big: "Per case", body: "Relocation firms bill per case. In-house, HR pays in hours." },
];

const FLOW = [
  { title: "Nomad prepares every permit file", Art: Documents, body: "Forms, documents, fees, appointment. From the passport and your contract." },
  { title: "It tracks renewals and deadlines", Art: Contract, body: "Every end date and filing window, with early reminders." },
  { title: "HR signs", Art: ApprovedStamp, body: "One summary per employee. Nothing is sent without your OK." },
];

const TEAM = [
  { name: "Daniela Ortiz", role: "Product designer, Colombia", status: "Permit ready for your OK", tone: "ok" as const, face: 1 },
  { name: "Dev Patel", role: "Engineer, India", status: "Renewal in 74 days", tone: "accent" as const, face: 16 },
  { name: "Amara Okafor", role: "Analyst, Nigeria", status: "Waiting for a document", tone: "idle" as const, face: 7 },
];

export default function Business() {
  return (
    <div className="min-h-dvh bg-bg text-text">
      <PublicHeader active="business" />

      <HeroShell
        visual={
          <div className="pointer-events-none absolute inset-x-0 bottom-0 top-20 flex items-end lg:items-center" style={{ maskImage: "linear-gradient(180deg, transparent 0%, #000 22%, #000 80%, transparent 100%)" }} aria-hidden>
            <TeamsMap className="h-auto w-full" />
          </div>
        }
      >
        <Reveal>
          <p className="mb-5 text-[15px] font-medium text-lavender">For companies hiring from abroad</p>
        </Reveal>
        <Reveal delay={0.08}>
          <h1 className="display max-w-[13ch] text-[46px] text-white sm:text-[72px] lg:text-[88px]">Hire anyone. Keep every permit in order.</h1>
        </Reveal>
        <Reveal delay={0.2}>
          <p className="mt-6 max-w-[48ch] text-[17px] leading-relaxed text-[#dcdcfb] sm:text-[19px]">Nomad prepares every permit file and watches renewals. HR signs.</p>
          <div className="mt-9 flex flex-wrap items-center gap-3">
            <Link href="/signup?space=company" className="btn-light !px-7 !py-4 text-[16px]">
              Create your workspace <ArrowRight size={18} />
            </Link>
            <Link href="/signin?space=company" className="rounded-full px-5 py-4 text-[15px] font-semibold text-white/90 transition hover:text-white">
              Sign in
            </Link>
          </div>
        </Reveal>
      </HeroShell>

      <section className="section-light">
        <div className="mx-auto max-w-[1200px] px-5 py-24 sm:px-8 sm:py-36">
          <Reveal>
            <h2 className="display max-w-[18ch] text-[40px] sm:text-[64px]">Hiring abroad is slow, risky and expensive.</h2>
          </Reveal>
          <RevealGroup className="mt-16 grid gap-12 md:grid-cols-3 md:gap-10">
            {PAINS.map((p) => (
              <Reveal key={p.title}>
                <span className="inline-flex items-center gap-2 text-[15px] font-semibold text-ink-2">
                  <span className="grid h-10 w-10 place-items-center rounded-2xl bg-accent-soft text-accent">
                    <p.Icon size={19} />
                  </span>
                  {p.title}
                </span>
                <p className="fig mt-5 text-[30px] leading-tight sm:text-[34px]">{p.big}</p>
                <p className="mt-2 max-w-[34ch] text-[15.5px] leading-relaxed text-ink-2">{p.body}</p>
              </Reveal>
            ))}
          </RevealGroup>
        </div>
      </section>

      <section className="section-navy navy">
        <div className="mx-auto max-w-[1200px] px-5 py-24 sm:px-8 sm:py-36">
          <Reveal>
            <h2 className="display max-w-[16ch] text-[40px] sm:text-[64px]">Nomad does the files. HR does the signing.</h2>
          </Reveal>
          <RevealGroup className="mt-16 grid gap-6 md:grid-cols-3" stagger={0.15}>
            {FLOW.map((s, i) => (
              <Reveal key={s.title} className="rounded-[32px] bg-white/[0.06] p-8 sm:p-10">
                <FloatingCard amplitude={6} duration={5 + i} delay={i * 0.6}>
                  <s.Art size={150} />
                </FloatingCard>
                <h3 className="mt-6 font-display text-[26px] font-semibold leading-tight tracking-[-0.035em] text-ink">{s.title}</h3>
                <p className="mt-3 text-[15.5px] leading-relaxed text-ink-2">{s.body}</p>
              </Reveal>
            ))}
          </RevealGroup>
        </div>
      </section>

      <section className="section-light">
        <div className="mx-auto grid max-w-[1200px] items-center gap-14 px-5 py-24 sm:px-8 sm:py-36 lg:grid-cols-2">
          <Reveal>
            <h2 className="display text-[38px] sm:text-[56px]">Every foreign employee, one clear line.</h2>
            <p className="mt-5 max-w-[44ch] text-[17px] leading-relaxed text-ink-2">Who is ready, who is waiting, whose permit renews next.</p>
            <Link href="/signup?space=company" className="btn-primary mt-8">
              Create your workspace <ArrowRight size={16} />
            </Link>
          </Reveal>
          <Reveal delay={0.1}>
            <div className="rounded-[32px] bg-surface p-3 shadow-[var(--shadow-lift)] sm:p-5">
              <ul>
                {TEAM.map((t) => (
                  <li key={t.name} className="flex items-center gap-4 rounded-2xl px-3 py-3.5">
                    <FaceAvatar idx={t.face} size={48} />
                    <div className="min-w-0 flex-1">
                      <p className="text-[15.5px] font-semibold text-ink">{t.name}</p>
                      <p className="text-[13.5px] text-muted">{t.role}</p>
                    </div>
                    <StatusText tone={t.tone} className="hidden sm:inline-flex">{t.status}</StatusText>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="section-navy navy">
        <div className="mx-auto grid max-w-[1200px] items-center gap-12 px-5 py-24 sm:px-8 sm:py-32 lg:grid-cols-[1.1fr_0.9fr]">
          <Reveal>
            <p className="display text-[52px] sm:text-[96px]">
              <CountUp to={39.99} decimals={2} prefix="€" />
            </p>
            <p className="mt-2 font-display text-[24px] font-semibold tracking-[-0.03em] text-ink sm:text-[32px]">per foreign employee, per quarter.</p>
            <ul className="mt-6 flex flex-wrap gap-2">
              {["No setup fee", "No minimum", "Stop any time"].map((t) => (
                <li key={t} className="chip !bg-white/10 !text-ink">
                  <Check size={13} className="text-mint" /> {t}
                </li>
              ))}
            </ul>
          </Reveal>
          <Reveal delay={0.1} className="flex justify-center">
            <FloatingCard amplitude={8} duration={6}>
              <Company size={300} />
            </FloatingCard>
          </Reveal>
        </div>
      </section>

      <Closing title="Make permits the quiet part." line="Your next hire shouldn't wait on paperwork." primary={{ label: "Create your workspace", href: "/signup?space=company" }} secondary={{ label: "Sign in", href: "/signin?space=company" }} />
      <PublicFooter />
    </div>
  );
}
