"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useApp } from "@/lib/store";
import { StatusText } from "@/components/ui";
import { FloatingCard, Reveal, RevealGroup } from "@/components/motion";
import { ApprovedStamp, BankCard, Contract, Documents, Keys, Padron, Passport, ResidenceCard, Visa } from "@/components/illustrations";
import AutopilotCard from "@/components/landing/AutopilotCard";
import WorldRoutes from "@/components/landing/WorldMap";
import Community from "@/components/landing/Community";
import Pricing from "@/components/landing/Pricing";
import { PublicFooter, PublicHeader } from "@/components/landing/Chrome";
import { Closing, HeroShell } from "@/components/landing/Sections";

const WHO = [
  { id: "student", title: "Coming to study", Art: Visa, body: "Visa, residence card, registration, bank and insurance, in the order your university needs them." },
  { id: "firstjob", title: "First job after studies", Art: Contract, body: "Switch from a student permit to a work permit without missing the deadline." },
  { id: "worker", title: "Moving for work", Art: Keys, body: "A new country, a new employer, a long list. Know what comes first and what can wait." },
];

const STEPS = [
  { title: "Plan", Art: Passport, body: "Tell us your passport, your destination and why you are moving. You get every procedure in order, each with its official source and the date it was last checked." },
  { title: "Nomad prepares", Art: Documents, body: "The agent fills the forms, gathers the documents, finds the appointment and works out the fees. Experts validate what matters." },
  { title: "You approve and sign", Art: ApprovedStamp, body: "Nothing is submitted without your OK. You review one clear summary per procedure and sign. That is the only part left to you." },
];

const QUEUE = [
  { name: "Work or study permit", tone: "ok" as const, status: "Ready for your OK", Art: Visa },
  { name: "Registration at your address", tone: "accent" as const, status: "Preparing", Art: Padron },
  { name: "Residence card", tone: "idle" as const, status: "Starts when you arrive", Art: ResidenceCard },
  { name: "Local bank account", tone: "idle" as const, status: "Queued", Art: BankCard },
];

export default function Landing() {
  const { ready, profile } = useApp();
  const hasProfile = ready && !!profile;
  const start = hasProfile ? "/home" : "/onboarding";
  const startLabel = hasProfile ? "Continue" : "Start your move";

  return (
    <div className="min-h-dvh bg-bg text-text">
      <PublicHeader active="travellers" cta={{ label: startLabel, href: start }} />

      <HeroShell
        visual={
          <div className="pointer-events-none absolute inset-x-0 bottom-0 top-20 flex items-end opacity-95 lg:items-center" style={{ maskImage: "linear-gradient(180deg, transparent 0%, #000 22%, #000 80%, transparent 100%)" }} aria-hidden>
            <WorldRoutes className="h-auto w-full" />
          </div>
        }
        aside={
          <FloatingCard amplitude={7} duration={7} depth={30}>
            <AutopilotCard />
          </FloatingCard>
        }
      >
        <Reveal>
          <p className="mb-5 text-[15px] font-medium text-lavender">For anyone moving to another country</p>
        </Reveal>
        <Reveal delay={0.08}>
          <h1 className="display max-w-[12ch] text-[48px] text-white sm:text-[76px] lg:text-[92px]">Move anywhere. We handle the paperwork.</h1>
        </Reveal>
        <Reveal delay={0.2}>
          <p className="mt-6 max-w-[48ch] text-[17px] leading-relaxed text-[#dcdcfb] sm:text-[19px]">
            Nomad is the AI agent that prepares every procedure of your move: visas, permits, registration, bank, insurance. You approve and sign.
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
          <p className="mt-5 text-[13.5px] text-white/70">Free to start. We launch in Madrid first, more cities soon.</p>
        </Reveal>
      </HeroShell>

      {/* who it is for */}
      <section className="section-light">
        <div className="mx-auto max-w-[1200px] px-5 py-24 sm:px-8 sm:py-36">
          <Reveal>
            <h2 className="display max-w-[18ch] text-[40px] sm:text-[64px]">Whatever your reason to move, there is a route.</h2>
          </Reveal>
          <RevealGroup className="mt-16 grid gap-14 md:grid-cols-3 md:gap-10">
            {WHO.map((w, i) => (
              <Reveal key={w.id}>
                <Link href={`/onboarding?who=${w.id}`} className="group block">
                  <FloatingCard amplitude={5} duration={5 + i} delay={i * 0.5}>
                    <w.Art size={150} />
                  </FloatingCard>
                  <h3 className="mt-6 font-display text-[28px] font-semibold tracking-[-0.035em] text-ink">{w.title}</h3>
                  <p className="mt-2 max-w-[34ch] text-[16px] leading-relaxed text-ink-2">{w.body}</p>
                  <span className="mt-4 inline-flex items-center gap-1.5 text-[14.5px] font-semibold text-accent">
                    Build my plan <ArrowRight size={15} className="transition group-hover:translate-x-0.5" />
                  </span>
                </Link>
              </Reveal>
            ))}
          </RevealGroup>
          <Reveal className="mt-16">
            <p className="text-[16px] text-ink-2">
              Hiring from abroad?{" "}
              <Link href="/business" className="font-semibold text-accent underline-offset-4 hover:underline">
                Nomad for companies
              </Link>
              . Running an international office?{" "}
              <Link href="/universities" className="font-semibold text-accent underline-offset-4 hover:underline">
                Nomad for universities
              </Link>
              .
            </p>
          </Reveal>
        </div>
      </section>

      {/* how it works */}
      <section id="how" className="section-navy navy scroll-mt-16">
        <div className="mx-auto max-w-[1200px] px-5 py-24 sm:px-8 sm:py-36">
          <Reveal>
            <h2 className="display max-w-[16ch] text-[40px] sm:text-[64px]">Three steps. The last one is yours.</h2>
          </Reveal>
          <RevealGroup className="relative mt-16 grid gap-6 md:grid-cols-3" stagger={0.15}>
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

      {/* autopilot */}
      <section id="autopilot" className="section-light scroll-mt-16">
        <div className="mx-auto max-w-[1200px] px-5 py-24 sm:px-8 sm:py-36">
          <Reveal>
            <div className="spotlight navy grid gap-12 p-8 sm:p-14 lg:grid-cols-2 lg:items-center">
              <div>
                <h2 className="display text-[38px] sm:text-[56px]">It does the paperwork. You do the signing.</h2>
                <p className="mt-5 max-w-[44ch] text-[17px] leading-relaxed text-ink-2">
                  Autopilot works through your procedures in order. When one is ready, it shows you a single summary to check. Nothing leaves Nomad until you say so.
                </p>
                <ul className="mt-8 space-y-4 text-[16px] text-ink">
                  {["It finds the appointment slot", "It fills the forms, like EX-17", "It works out the fees, like 790-012", "It waits for your OK"].map((t) => (
                    <li key={t} className="flex items-center gap-3.5">
                      <span className="h-2 w-2 rounded-full bg-mint" aria-hidden />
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

      <Community />
      <Pricing />

      <Closing title="Want to take this trip?" line="Take a seat. We handle the rest." primary={{ label: startLabel, href: start }} secondary={{ label: "Sign in", href: "/signin" }} />
      <PublicFooter />
    </div>
  );
}
