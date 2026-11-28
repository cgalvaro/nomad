"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { FloatingCard, Reveal, RevealGroup } from "@/components/motion";
import { Documents, Mentors } from "@/components/illustrations";
import { PublicFooter, PublicHeader } from "@/components/landing/Chrome";
import { Closing, HeroShell } from "@/components/landing/Sections";
import Community from "@/components/landing/Community";
import { ExpertConsole } from "@/components/landing/Visuals";

const POINTS = [
  { title: "The AI prepares the case", body: "Forms, documents, fees and sources are assembled from the client's file before it reaches you." },
  { title: "You validate what matters", body: "Review one clear summary, correct it and sign it off in the console. Your judgement stays the last word." },
  { title: "Take the cases you want", body: "Work by procedure, passport and city. Clients are matched to your specialty." },
];

export default function Experts() {
  return (
    <div className="min-h-dvh bg-bg text-text">
      <PublicHeader active="experts" cta={{ label: "Join as an expert", href: "/signin?space=expert" }} />

      <HeroShell aside={<FloatingCard amplitude={7} duration={7}><ExpertConsole /></FloatingCard>}>
        <Reveal>
          <p className="mb-5 text-[15px] font-medium text-lavender">For lawyers, gestores and mentors</p>
        </Reveal>
        <Reveal delay={0.08}>
          <h1 className="display max-w-[12ch] text-[46px] text-white sm:text-[72px] lg:text-[88px]">Less paperwork. More judgement.</h1>
        </Reveal>
        <Reveal delay={0.2}>
          <p className="mt-6 max-w-[48ch] text-[17px] leading-relaxed text-[#dcdcfb] sm:text-[19px]">Nomad prepares each case. You review it, fix what needs fixing and approve it, for clients who arrive with their documents in order.</p>
          <div className="mt-9 flex flex-wrap items-center gap-3">
            <Link href="/signin?space=expert" className="btn-light !px-7 !py-4 text-[16px]">
              Sign in to the console <ArrowRight size={18} />
            </Link>
            <a href="#mentors" className="rounded-full px-5 py-4 text-[15px] font-semibold text-white/90 transition hover:text-white">
              Or become a mentor
            </a>
          </div>
        </Reveal>
      </HeroShell>

      <section className="section-light">
        <div className="mx-auto max-w-[1200px] px-5 py-24 sm:px-8 sm:py-36">
          <Reveal>
            <h2 className="display max-w-[18ch] text-[40px] sm:text-[64px]">The expert console, built around your review.</h2>
          </Reveal>
          <RevealGroup className="mt-16 grid gap-12 md:grid-cols-3 md:gap-10">
            {POINTS.map((p) => (
              <Reveal key={p.title}>
                <h3 className="font-display text-[26px] font-semibold leading-tight tracking-[-0.035em] text-ink">{p.title}</h3>
                <p className="mt-3 max-w-[34ch] text-[16px] leading-relaxed text-ink-2">{p.body}</p>
              </Reveal>
            ))}
          </RevealGroup>
          <Reveal className="mt-16 flex items-center gap-6">
            <Documents size={120} />
            <p className="max-w-[44ch] text-[16px] leading-relaxed text-ink-2">Every field the AI filled shows its official source and the date it was checked, so a review takes minutes instead of an afternoon.</p>
          </Reveal>
        </div>
      </section>

      <div id="mentors" className="scroll-mt-16">
        <Community body="A mentor is a nomad who already made the move: same passport, same destination. You answer the questions no official page does, and clients on First Class get to talk to you." />
      </div>

      <section className="section-light">
        <div className="mx-auto grid max-w-[1200px] items-center gap-12 px-5 py-24 sm:px-8 sm:py-32 lg:grid-cols-2">
          <Reveal>
            <h2 className="display text-[38px] sm:text-[56px]">Already moved? Help the next one.</h2>
            <p className="mt-5 max-w-[44ch] text-[17px] leading-relaxed text-ink-2">Sign in, tell us your route and the cities you know, and we match you with people about to make it.</p>
            <Link href="/signin?space=expert" className="btn-primary mt-8">
              Join as a mentor <ArrowRight size={16} />
            </Link>
          </Reveal>
          <Reveal delay={0.1} className="flex justify-center">
            <FloatingCard amplitude={8} duration={6}>
              <Mentors size={320} />
            </FloatingCard>
          </Reveal>
        </div>
      </section>

      <Closing title="Bring your expertise." line="We bring the paperwork." primary={{ label: "Sign in to the console", href: "/signin?space=expert" }} />
      <PublicFooter />
    </div>
  );
}
