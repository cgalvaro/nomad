"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowRight, Search } from "lucide-react";
import { useApp } from "@/lib/store";
import { rankMentors, type MentorMatch } from "@/lib/mentors";
import { B2B_KEYS, useStore, type MentorThread } from "@/lib/b2b";
import { Mentors as MentorsArt } from "@/components/illustrations";
import { Reveal, RevealGroup } from "@/components/motion";
import { Note } from "@/components/ui";
import Mono, { naturalReasons } from "@/components/b2b/Mono";

export default function Mentors() {
  const app = useApp();
  const { profile, checklist, statuses } = app;
  const plan = (app as unknown as { plan?: string }).plan ?? "compass";
  const [q, setQ] = useState("");
  const [mt] = useStore<Record<string, MentorThread>>(B2B_KEYS.mentorThreads, {});
  const ranked = useMemo(() => rankMentors(profile, checklist, statuses), [profile, checklist, statuses]);
  const shown = ranked.filter(({ mentor: m }) => `${m.name} ${m.country} ${m.city} ${m.university}`.toLowerCase().includes(q.toLowerCase()));

  const mine = shown.filter(({ mentor }) => !profile || mentor.destinationId === profile.destinationId);
  const others = shown.filter(({ mentor }) => profile && mentor.destinationId !== profile.destinationId);

  const renderCard = ({ mentor: m, reasons }: MentorMatch, i: number, primary: boolean) => {
    const talking = !!mt[`mentor-${m.id}`];
    const best = primary && i === 0 && reasons.length > 1 && !q;
    return (
      <Reveal key={m.id}>
        <Link href={`/mentors/${m.id}`} className="card group flex h-full gap-4 p-5 sm:gap-5 sm:p-6">
          <Mono name={m.name} size={72} />
          <span className="min-w-0 flex-1">
            <span className="flex flex-wrap items-baseline gap-x-2.5">
              <span className="font-display text-[22px] font-semibold leading-tight tracking-[-0.03em] text-ink">{m.name}</span>
              <span className="text-[13.5px] text-muted">
                {m.nationalityLabel} in {m.city}
              </span>
            </span>
            {(best || talking) && (
              <span className="mt-1 block text-[13px] font-medium text-accent">{talking ? "You are already talking" : "Our best match for you"}</span>
            )}
            <span className="mt-2 block text-[14.5px] leading-snug text-ink-2">{m.move}</span>
            {reasons.length > 0 && <span className="mt-2 block text-[14.5px] leading-snug text-ink">{naturalReasons(reasons)}</span>}
            <span className="mt-2 flex items-center justify-between gap-3 text-[13px] text-muted">
              {m.response}
              <ArrowRight size={16} className="shrink-0 transition group-hover:translate-x-1 group-hover:text-accent" />
            </span>
          </span>
        </Link>
      </Reveal>
    );
  };

  return (
    <main>
      <header className="px-4 pb-8 pt-8 sm:px-5 lg:pt-12">
        <div className="flex items-end justify-between gap-6">
          <div>
            <p className="eyebrow">Mentors</p>
            <h1 className="display mt-2 text-[40px] sm:text-[52px] lg:text-[64px]">Same passport, same city</h1>
            <p className="mt-3 max-w-[56ch] text-[16px] leading-relaxed text-ink-2">This year&apos;s students guide next year&apos;s. Mentors did your exact move and the same procedures, recently.</p>
          </div>
          <MentorsArt size={168} className="hidden shrink-0 lg:block" />
        </div>
      </header>

      <div className="space-y-8 px-4 pb-10 sm:px-5 lg:max-w-5xl">
        <p className="text-[14.5px] leading-relaxed text-ink-2">
          {plan !== "first-class" ? (
            <>
              <b className="font-semibold text-ink">Mentor chat is part of First Class.</b> On your plan you can send one free intro message to a mentor.{" "}
              <Link href="/plans" className="font-semibold text-accent hover:underline">
                See plans
              </Link>
            </>
          ) : (
            <>
              <b className="font-semibold text-ink">You have First Class,</b> so you can chat with your mentor as much as you need.
            </>
          )}
        </p>

        <label className="field-soft flex items-center gap-2.5 px-4 py-3 focus-within:shadow-[0_0_0_2px_var(--accent)]">
          <Search size={16} className="text-muted" />
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by name, country, city or university" aria-label="Search mentors" className="flex-1 bg-transparent text-[15px] outline-none" />
        </label>

        <section aria-label="Mentors in your destination">
          {others.length > 0 && <h2 className="font-display mb-4 text-[22px] font-semibold tracking-[-0.03em] text-ink">{mine[0] ? `In ${mine[0].mentor.city}` : "Your city"}</h2>}
          <RevealGroup className="grid gap-4 md:grid-cols-2" stagger={0.07} y={16}>
            {mine.map((x, i) => renderCard(x, i, true))}
          </RevealGroup>
          {mine.length === 0 && <p className="py-8 text-center text-[14px] text-muted">{others.length > 0 ? "No mentors in your destination match." : "No mentors match."}</p>}
        </section>
        {others.length > 0 && (
          <section aria-label="Other cities">
            <h2 className="font-display mb-4 text-[22px] font-semibold tracking-[-0.03em] text-ink">Other cities</h2>
            <RevealGroup className="grid gap-4 md:grid-cols-2" stagger={0.07} y={16}>
              {others.map((x, i) => renderCard(x, i, false))}
            </RevealGroup>
          </section>
        )}
        <Note>These mentors are fictional examples of the community Nomad is building.</Note>
      </div>
    </main>
  );
}
