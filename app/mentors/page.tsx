"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowRight, Search } from "lucide-react";
import { useApp } from "@/lib/store";
import { rankMentors, type MentorMatch } from "@/lib/mentors";
import { B2B_KEYS, useStore, type MentorThread } from "@/lib/b2b";
import { Header, Note } from "@/components/ui";
import Mono from "@/components/b2b/Mono";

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

  const renderRow = ({ mentor: m, reasons }: MentorMatch, i: number, primary: boolean) => {
    const talking = !!mt[`mentor-${m.id}`];
    return (
      <li key={m.id}>
        <Link href={`/mentors/${m.id}`} className="flex items-start gap-3 px-4 py-4 transition hover:bg-paper-2">
          <Mono name={m.name} size={40} />
          <span className="min-w-0 flex-1">
            <span className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
              <span className="text-[15px] font-semibold tracking-tight">{m.name}</span>
              <span className="text-[12.5px] text-muted">{m.nationalityLabel} · {m.city}</span>
              {primary && i === 0 && reasons.length > 1 && !q && <span className="chip border-accent/30 bg-accent-soft text-accent">Best match</span>}
              {talking && <span className="chip border-line text-muted">In your chats</span>}
            </span>
            <span className="mt-0.5 block text-[13px] text-ink-2">{m.move}</span>
            {reasons.length > 0 && <span className="mt-1.5 block text-[12.5px] text-accent">{reasons.join(" · ")}</span>}
            <span className="mt-1 block text-[12.5px] text-muted">{m.response}</span>
          </span>
          <ArrowRight size={15} className="mt-2 shrink-0 text-muted" />
        </Link>
      </li>
    );
  };

  return (
    <main>
      <Header eyebrow="Mentors" title="Same passport, same city" subtitle="This year's students guide next year's. Mentors did your exact move and the same procedures, recently." />
      <div className="space-y-5 px-5 pb-10 lg:max-w-4xl">
        {plan !== "first-class" ? (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-paper-2 px-4 py-3 text-[13px]">
            <span className="text-ink-2">
              <b className="font-semibold text-ink">Included in First Class.</b> On your plan you can send one free intro message to a mentor.
            </span>
            <Link href="/plans" className="font-semibold text-accent">See plans</Link>
          </div>
        ) : (
          <div className="rounded-xl border border-line bg-paper-2 px-4 py-3 text-[13px] text-ink-2"><b className="font-semibold text-ink">First Class:</b> unlimited chat with your mentor.</div>
        )}

        <label className="flex items-center gap-2 rounded-lg border border-line bg-card px-3.5 py-2.5 focus-within:border-accent">
          <Search size={15} className="text-muted" />
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by name, country, city or university" aria-label="Search mentors" className="flex-1 bg-transparent text-[14px] outline-none" />
        </label>

        <section aria-label="Mentors in your destination">
          {others.length > 0 && <h2 className="eyebrow mb-2 px-1">{mine[0] ? `In ${mine[0].mentor.city}` : "Your city"}</h2>}
          <ul className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-card">
            {mine.map((x, i) => renderRow(x, i, true))}
            {mine.length === 0 && <li className="px-4 py-6 text-center text-[13px] text-ink-3">{others.length > 0 ? "No mentors in your destination match." : "No mentors match."}</li>}
          </ul>
        </section>
        {others.length > 0 && (
          <section aria-label="Other cities">
            <h2 className="eyebrow mb-2 px-1">Other cities</h2>
            <ul className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-card">{others.map((x, i) => renderRow(x, i, false))}</ul>
          </section>
        )}
        <Note>Demo data: mentors are fictional examples of the community Nomad is building.</Note>
      </div>
    </main>
  );
}
