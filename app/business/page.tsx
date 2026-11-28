"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { CountUp, FloatingCard, Reveal, RevealGroup } from "@/components/motion";
import { ApprovedStamp, Company, Contract, Documents } from "@/components/illustrations";
import { PublicFooter, PublicHeader } from "@/components/landing/Chrome";
import { Closing, HeroShell } from "@/components/landing/Sections";
import { TeamsMap } from "@/components/landing/Visuals";
import { FaceAvatar } from "@/components/illustrations/faces";
import { StatusText } from "@/components/ui";

const PAINS = [
  { title: "Slow", body: "Every permit means forms, certified documents and appointments across several offices. Weeks go by before the first file is complete." },
  { title: "Risky", body: "Under Spain's LO 4/2000, employing a foreign worker without the right authorisation can be fined between €10,001 and €100,000 per worker." },
  { title: "Expensive", body: "A relocation firm charges per case, and an HR team that learns the rules on the job pays for it in hours." },
];

const FLOW = [
  { title: "Nomad prepares every permit file", Art: Documents, body: "Forms, documents, fees and the appointment, built from the employee's passport and your contract." },
  { title: "It tracks renewals and deadlines", Art: Contract, body: "Every permit end date and every filing window in one place, with reminders long before they bite." },
  { title: "HR signs", Art: ApprovedStamp, body: "One clear summary per employee. Nothing is submitted without your OK." },
];

const TEAM = [
  { name: "Lucia Fernandez", role: "Product designer, Colombia", status: "Permit ready for your OK", tone: "ok" as const, face: 1 },
  { name: "Dev Patel", role: "Engineer, India", status: "Renewal in 74 days", tone: "accent" as const, face: 16 },
  { name: "Amara Okafor", role: "Analyst, Nigeria", status: "Waiting for a document", tone: "idle" as const, face: 7 },
];

export default function Business() {
  return (
    <div className="min-h-dvh bg-bg text-text">
      <PublicHeader active="business" cta={{ label: "Sign in to your workspace", href: "/signin?space=employer" }} />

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
          <p className="mt-6 max-w-[48ch] text-[17px] leading-relaxed text-[#dcdcfb] sm:text-[19px]">Nomad prepares the permit file for each foreign employee and watches the renewals. Your HR team reviews and signs.</p>
          <div className="mt-9 flex flex-wrap items-center gap-3">
            <Link href="/signin?space=employer" className="btn-light !px-7 !py-4 text-[16px]">
              Sign in to your workspace <ArrowRight size={18} />
            </Link>
            <Link href="/signin?space=employer" className="rounded-full px-5 py-4 text-[15px] font-semibold text-white/90 transition hover:text-white">
              Book a demo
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
                <h3 className="font-display text-[34px] font-semibold tracking-[-0.04em] text-ink">{p.title}</h3>
                <p className="mt-3 max-w-[34ch] text-[16px] leading-relaxed text-ink-2">{p.body}</p>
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
            <p className="mt-5 max-w-[44ch] text-[17px] leading-relaxed text-ink-2">See who is ready, who is waiting for a document and whose permit renews next, without chasing anyone by email.</p>
            <Link href="/signin?space=employer" className="btn-primary mt-8">
              Open the workspace <ArrowRight size={16} />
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
              <p className="px-3 pb-2 pt-1 text-[12.5px] text-faint">Example workspace with invented people.</p>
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
            <p className="mt-5 max-w-[46ch] text-[16px] leading-relaxed text-ink-2">No setup fee and no minimum. You only pay for the people you actually employ from abroad, and you can stop any time.</p>
          </Reveal>
          <Reveal delay={0.1} className="flex justify-center">
            <FloatingCard amplitude={8} duration={6}>
              <Company size={300} />
            </FloatingCard>
          </Reveal>
        </div>
      </section>

      <Closing title="Make permits the quiet part." line="Your next hire shouldn't wait on paperwork." primary={{ label: "Sign in to your workspace", href: "/signin?space=employer" }} secondary={{ label: "Book a demo", href: "/signin?space=employer" }} />
      <PublicFooter />
    </div>
  );
}
