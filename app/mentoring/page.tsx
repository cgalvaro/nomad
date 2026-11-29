"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { FloatingCard, Reveal, RevealGroup } from "@/components/motion";
import { Mentors } from "@/components/illustrations";
import { PublicFooter, PublicHeader } from "@/components/landing/Chrome";
import { Closing, HeroShell } from "@/components/landing/Sections";
import Community from "@/components/landing/Community";
import WorldRoutes from "@/components/landing/WorldMap";
import { RATES } from "@/lib/mentor-space";

const ROLES = [
  { title: "Mentors", body: "You already made the move. You guide a few students heading to the same city on the same passport: the questions no official page answers, in sessions you schedule." },
  { title: "Campus ambassadors", body: "You bring students from your university into Nomad. You follow each referral from sign-up to activation and see what it earns." },
];

const STEPS = [
  { title: "Tell us your route", body: "Passport, destination city, the procedures you went through and the cities you know." },
  { title: "We match you", body: "Students are matched by same passport and same city, so what you lived is what they need." },
  { title: "Guide and track", body: "Your private space shows your mentees, sessions, referrals and earnings in one place." },
];

const EARN = [
  { amount: RATES.perMenteeMonth, unit: "per active First Class mentee, each month" },
  { amount: RATES.perSession, unit: `per completed session, up to ${RATES.maxPaidSessionsPerMenteeMonth} a month per mentee` },
  { amount: RATES.perActivation, unit: "per referred student who activates" },
  { amount: RATES.perSubscription, unit: "extra when a referral subscribes to a paid plan" },
];

export default function Mentoring() {
  return (
    <div className="min-h-dvh bg-bg text-text">
      <PublicHeader active="mentors" />

      <HeroShell visual={<WorldRoutes className="absolute inset-x-0 bottom-0 h-[70%] w-full opacity-60" />}>
        <Reveal>
          <p className="mb-5 text-[15px] font-medium text-lavender">For mentors and campus ambassadors</p>
        </Reveal>
        <Reveal delay={0.08}>
          <h1 className="display max-w-[12ch] text-[46px] text-white sm:text-[72px] lg:text-[88px]">You made the move. Guide the next one.</h1>
        </Reveal>
        <Reveal delay={0.2}>
          <p className="mt-6 max-w-[48ch] text-[17px] leading-relaxed text-[#dcdcfb] sm:text-[19px]">Same passport, same city. Help students who are about to do what you did, or bring them in from your campus, and see what you earn.</p>
          <div className="mt-9 flex flex-wrap items-center gap-3">
            <Link href="/signup?space=mentor" className="btn-light !px-7 !py-4 text-[16px]">
              Sign up as a mentor <ArrowRight size={18} />
            </Link>
            <Link href="/signin?space=mentor" className="rounded-full px-5 py-4 text-[15px] font-semibold text-white/90 transition hover:text-white">
              Sign in
            </Link>
          </div>
        </Reveal>
      </HeroShell>

      <section className="section-light">
        <div className="mx-auto grid max-w-[1200px] gap-14 px-5 py-20 sm:px-8 sm:py-28 md:grid-cols-2 md:gap-20">
          {ROLES.map((r, i) => (
            <Reveal key={r.title} delay={i * 0.1}>
              <h2 className="display text-[34px] sm:text-[44px]">{r.title}</h2>
              <p className="mt-4 max-w-[42ch] text-[16.5px] leading-relaxed text-ink-2">{r.body}</p>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="section-light">
        <div className="mx-auto max-w-[1200px] px-5 pb-24 sm:px-8 sm:pb-36">
          <Reveal>
            <h2 className="display max-w-[18ch] text-[40px] sm:text-[64px]">How matching works.</h2>
          </Reveal>
          <RevealGroup className="mt-16 grid gap-12 md:grid-cols-3 md:gap-10">
            {STEPS.map((p) => (
              <Reveal key={p.title}>
                <h3 className="font-display text-[26px] font-semibold leading-tight tracking-[-0.035em] text-ink">{p.title}</h3>
                <p className="mt-3 max-w-[34ch] text-[16px] leading-relaxed text-ink-2">{p.body}</p>
              </Reveal>
            ))}
          </RevealGroup>
        </div>
      </section>

      <Community headline="Nomads guiding nomads." body="A mentor is a nomad who already made the move: same passport, same destination. You answer the questions no official page does, and students on First Class get to talk to you." />

      <section className="section-light">
        <div className="mx-auto grid max-w-[1200px] items-center gap-12 px-5 py-24 sm:px-8 sm:py-32 lg:grid-cols-2">
          <Reveal>
            <h2 className="display text-[38px] sm:text-[56px]">What you earn.</h2>
            <ul className="mt-8 space-y-5">
              {EARN.map((e) => (
                <li key={e.unit} className="flex items-baseline gap-4">
                  <span className="font-display text-[34px] font-semibold tracking-[-0.035em] text-ink">{e.amount} EUR</span>
                  <span className="text-[16px] leading-snug text-ink-2">{e.unit}</span>
                </li>
              ))}
            </ul>
            <p className="mt-6 text-[15px] text-muted">Paid on the {RATES.payoutDay}th of the following month.</p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link href="/signup?space=mentor" className="btn-primary">
                Join as a mentor or ambassador <ArrowRight size={16} />
              </Link>
              <Link href="/signin?space=mentor" className="px-4 py-3 text-[15px] font-semibold text-ink-2 transition hover:text-ink">
                Sign in
              </Link>
            </div>
          </Reveal>
          <Reveal delay={0.1} className="flex justify-center">
            <FloatingCard amplitude={8} duration={6}>
              <Mentors size={320} />
            </FloatingCard>
          </Reveal>
        </div>
      </section>

      <Closing title="Already moved?" line="Help the next one." primary={{ label: "Sign up as a mentor", href: "/signup?space=mentor" }} secondary={{ label: "Sign in", href: "/signin?space=mentor" }} />
      <PublicFooter />
    </div>
  );
}
