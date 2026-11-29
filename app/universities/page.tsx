"use client";

import Link from "next/link";
import { ArrowRight, ListChecks, Mail, Radar } from "lucide-react";
import { CountUp, FloatingCard, Reveal, RevealGroup } from "@/components/motion";
import { Passport, University } from "@/components/illustrations";
import { FaceAvatar } from "@/components/illustrations/faces";
import { PublicFooter, PublicHeader } from "@/components/landing/Chrome";
import { Closing, HeroShell } from "@/components/landing/Sections";
import WorldRoutes from "@/components/landing/WorldMap";
import { CohortList } from "@/components/landing/Visuals";

const TO_CAMPUS: [string, string][] = [["mexico", "madrid"], ["bogota", "madrid"], ["saopaulo", "madrid"], ["mumbai", "madrid"], ["lagos", "madrid"], ["beijing", "madrid"], ["cairo", "madrid"], ["ny", "madrid"], ["dubai", "madrid"], ["seoul", "madrid"]];

const STEPS = [
  { title: "Invite from the admission email", Icon: Mail, body: "A code or link in the email you already send. One tap to join." },
  { title: "Students build their own plan", Icon: ListChecks, body: "Their passport and city, in order, with official sources and dates." },
  { title: "You see where they get stuck", Icon: Radar, body: "Live cohort view: ready, waiting on a document, needs a nudge." },
];

export default function Universities() {
  return (
    <div className="min-h-dvh bg-bg text-text">
      <PublicHeader active="universities" />

      <HeroShell
        visual={
          <div className="pointer-events-none absolute inset-x-0 bottom-0 top-20 flex items-end opacity-80 lg:items-center" style={{ maskImage: "linear-gradient(180deg, transparent 0%, #000 22%, #000 80%, transparent 100%)" }} aria-hidden>
            <WorldRoutes className="h-auto w-full" routes={TO_CAMPUS} planes={10} labels={["madrid"]} />
          </div>
        }
        aside={
          <div className="relative">
            <FloatingCard amplitude={8} duration={6}>
              <University size={340} className="max-w-full" />
            </FloatingCard>
            <div className="absolute -bottom-6 left-2 flex -space-x-3">
              {[1, 16, 17, 7, 3].map((f, i) => (
                <FaceAvatar key={f} idx={f} size={44} className={`rounded-full ring-2 ring-white`} />
              ))}
            </div>
          </div>
        }
      >
        <Reveal>
          <p className="mb-5 text-[15px] font-medium text-lavender">For international offices</p>
        </Reveal>
        <Reveal delay={0.08}>
          <h1 className="display max-w-[12ch] text-[46px] text-white sm:text-[72px] lg:text-[84px]">Your admitted students, landed.</h1>
        </Reveal>
        <Reveal delay={0.2}>
          <p className="mt-6 max-w-[48ch] text-[17px] leading-relaxed text-[#dcdcfb] sm:text-[19px]">Invite them from the admission email. See where each one stands.</p>
          <div className="mt-9 flex flex-wrap items-center gap-3">
            <Link href="/signup?space=university" className="btn-light !px-7 !py-4 text-[16px]">
              Get started <ArrowRight size={18} />
            </Link>
            <a href="#pricing" className="rounded-full px-5 py-4 text-[15px] font-semibold text-white/90 transition hover:text-white">
              See pricing
            </a>
          </div>
        </Reveal>
      </HeroShell>

      <section className="section-light">
        <div className="mx-auto max-w-[1200px] px-5 py-24 sm:px-8 sm:py-36">
          <Reveal>
            <h2 className="display max-w-[18ch] text-[40px] sm:text-[64px]">From the admission email to the first day of class.</h2>
          </Reveal>
          <RevealGroup className="mt-16 grid gap-12 md:grid-cols-3 md:gap-10">
            {STEPS.map((s, i) => (
              <Reveal key={s.title}>
                <div className="flex items-center gap-4">
                  <p className="tnum font-display text-[56px] font-semibold leading-none tracking-[-0.05em] grad-text">{i + 1}</p>
                  <span className="grid h-12 w-12 place-items-center rounded-2xl bg-accent-soft text-accent">
                    <s.Icon size={22} />
                  </span>
                </div>
                <h3 className="mt-4 font-display text-[26px] font-semibold leading-tight tracking-[-0.035em] text-ink">{s.title}</h3>
                <p className="mt-3 max-w-[36ch] text-[16px] leading-relaxed text-ink-2">{s.body}</p>
              </Reveal>
            ))}
          </RevealGroup>
        </div>
      </section>

      <section className="section-navy navy">
        <div className="mx-auto grid max-w-[1200px] items-center gap-14 px-5 py-24 sm:px-8 sm:py-36 lg:grid-cols-2">
          <Reveal>
            <h2 className="display text-[38px] sm:text-[56px]">See who is stuck before they land.</h2>
            <p className="mt-5 max-w-[44ch] text-[17px] leading-relaxed text-ink-2">Progress per student and what each one waits for. Step in only where it helps.</p>
          </Reveal>
          <Reveal delay={0.1} className="flex justify-center lg:justify-end">
            <FloatingCard amplitude={7} duration={7}>
              <CohortList />
            </FloatingCard>
          </Reveal>
        </div>
      </section>

      <section id="pricing" className="section-light scroll-mt-16">
        <div className="mx-auto grid max-w-[1200px] items-center gap-12 px-5 py-24 sm:px-8 sm:py-32 lg:grid-cols-[1.1fr_0.9fr]">
          <Reveal>
            <h2 className="display text-[40px] sm:text-[60px]">Free for your first intake, then about €1 per student a month.</h2>
            <dl className="mt-8 grid max-w-md grid-cols-2 gap-6">
              <div>
                <dt className="fig text-[44px] leading-none">€0</dt>
                <dd className="mt-1.5 text-[14px] text-muted">first intake</dd>
              </div>
              <div>
                <dt className="fig text-[44px] leading-none">
                  ~<CountUp to={1} prefix="€" />
                </dt>
                <dd className="mt-1.5 text-[14px] text-muted">per student a month, billed yearly</dd>
              </div>
            </dl>
            <p className="mt-5 max-w-[48ch] text-[15px] leading-relaxed text-ink-2">Students can upgrade to a person-led plan. You can cover it.</p>
            <Link href="/signup?space=university" className="btn-primary mt-8">
              Get started <ArrowRight size={16} />
            </Link>
          </Reveal>
          <Reveal delay={0.1} className="flex justify-center">
            <FloatingCard amplitude={8} duration={6}>
              <Passport size={260} />
            </FloatingCard>
          </Reveal>
        </div>
      </section>

      <Closing title="A calmer September." line="Let the paperwork arrive before the students do." primary={{ label: "Get started", href: "/signup?space=university" }} secondary={{ label: "Sign in", href: "/signin?space=university" }} />
      <PublicFooter />
    </div>
  );
}
