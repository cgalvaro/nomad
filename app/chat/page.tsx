"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ArrowRight, Search } from "lucide-react";
import { getDestination } from "@/lib/content";
import { threadsFor, deliverDue, type ChatFilter } from "@/lib/chats";
import { getMentor } from "@/lib/mentors";
import { B2B_KEYS, fmtTime, useStore, type MentorThread, type MsgRec } from "@/lib/b2b";
import { useApp } from "@/lib/store";
import { Header, Tabs } from "@/components/ui";
import Mono from "@/components/b2b/Mono";

interface Row {
  id: string;
  name: string;
  role: string;
  group: string;
  time: string;
  unread: number;
  last: string;
  sortKey: number;
}

export default function Chats() {
  const { profile } = useApp();
  const [filter, setFilter] = useState<ChatFilter>("All");
  const [q, setQ] = useState("");
  const [mt, updateMt] = useStore<Record<string, MentorThread>>(B2B_KEYS.mentorThreads, {});
  const [extra] = useStore<Record<string, MsgRec[]>>(B2B_KEYS.chatExtra, {});

  // Deliver simulated replies that came due while the user was elsewhere.
  useEffect(() => {
    const tick = () => updateMt((p) => deliverDue(p));
    tick();
    const i = setInterval(tick, 2000);
    return () => clearInterval(i);
  }, [updateMt]);

  const rows = useMemo<Row[]>(() => {
    if (!profile) return [];
    const base: Row[] = threadsFor(getDestination(profile.destinationId), profile.institution).map((t, i) => {
      // Messages the user sent in this thread are the latest ones.
      const mine = extra[t.id] ?? [];
      const lastMine = mine[mine.length - 1];
      const seeded = t.messages[t.messages.length - 1];
      return {
        id: t.id,
        name: t.name,
        role: t.role,
        group: t.group,
        time: lastMine ? fmtTime(lastMine.ts) : t.time,
        unread: lastMine ? 0 : t.unread ?? 0,
        last: lastMine ? `You: ${lastMine.text}` : seeded.from === "me" ? `You: ${seeded.text}` : seeded.text,
        sortKey: lastMine ? new Date(lastMine.ts).getTime() : -i,
      };
    });
    const mentorRows: Row[] = Object.values(mt).flatMap((t) => {
      const m = getMentor(t.mentorId);
      if (!m) return [];
      const last = t.messages[t.messages.length - 1];
      return [{ id: t.id, name: m.name, role: `Mentor · ${m.nationalityLabel}, ${m.city}`, group: "Mentors", time: fmtTime(last?.ts ?? t.updated), unread: t.unread, last: last ? (last.from === "me" ? `You: ${last.text}` : last.text) : "", sortKey: new Date(last?.ts ?? t.updated).getTime() }];
    });
    // Threads you wrote in float above the untouched seeded ones.
    const touched = base.filter((r) => r.sortKey > 0);
    const rest = base.filter((r) => r.sortKey <= 0);
    return [...[...mentorRows, ...touched].sort((a, b) => b.sortKey - a.sortKey), ...rest];
  }, [profile, mt, extra]);

  if (!profile) return null;
  const shown = rows.filter((t) => (filter === "All" || t.group === filter) && (t.name + t.role).toLowerCase().includes(q.toLowerCase()));

  return (
    <main>
      <Header eyebrow="Messages" title="People who help you" subtitle="Mentors who made your exact move, your university and partner advisors." />
      <div className="space-y-5 px-5 pb-10 lg:max-w-3xl">
        <Link href="/chat/assistant" className="group card flex items-center justify-between gap-4 p-4">
          <span className="min-w-0">
            <span className="eyebrow block">Nomad assistant · always on</span>
            <span className="mt-1.5 block text-[15px] font-semibold tracking-tight">Ask with official sources and last-verified dates</span>
            <span className="mt-0.5 block truncate text-[13px] text-ink-3">“What do I need to register my address?”</span>
          </span>
          <ArrowRight size={16} className="shrink-0 text-ink-3 transition group-hover:translate-x-0.5 group-hover:text-ink" />
        </Link>

        <label className="flex items-center gap-2 rounded-lg border border-line bg-card px-3.5 py-2.5 focus-within:border-accent">
          <Search size={15} className="text-ink-3" />
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search chats" aria-label="Search chats" className="flex-1 bg-transparent text-[14px] outline-none" />
        </label>
        <Tabs<ChatFilter> options={["All", "Mentors", "Uni", "City", "Work"]} value={filter} onChange={setFilter} />

        {Object.keys(mt).length === 0 && (filter === "All" || filter === "Mentors") && (
          <Link href="/mentors" className="flex items-center justify-between rounded-lg border border-dashed border-line-2 px-4 py-3 text-[13px] text-ink-2 transition hover:border-accent">
            <span>No mentor yet. Find someone with your passport who already did this in your city.</span>
            <span className="shrink-0 font-semibold text-accent">Find a mentor</span>
          </Link>
        )}

        <ul className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-card">
          {shown.length === 0 && <li className="px-4 py-6 text-center text-[13px] text-ink-3">No chats match.</li>}
          {shown.map((t) => (
            <li key={t.id}>
              <Link href={`/chat/${t.id}`} className="flex items-center gap-3 px-4 py-3.5 transition hover:bg-paper-2">
                <Mono name={t.name} size={38} />
                <span className="min-w-0 flex-1">
                  <span className="flex items-baseline justify-between gap-2">
                    <span className="truncate text-[14.5px] font-semibold tracking-tight">{t.name}</span>
                    <span className="shrink-0 font-mono text-[11px] tabular-nums text-ink-3">{t.time}</span>
                  </span>
                  <span className="block truncate font-mono text-[11px] uppercase tracking-wider text-ink-3">{t.role}</span>
                  <span className="mt-0.5 block truncate text-[13px] text-ink-2">{t.last}</span>
                </span>
                {t.unread > 0 && <span className="grid h-5 min-w-5 shrink-0 place-items-center rounded-full bg-accent px-1 font-mono text-[11px] text-white">{t.unread}</span>}
              </Link>
            </li>
          ))}
        </ul>
        <p className="text-[12px] text-ink-3">Demo: mentors and replies are simulated; nothing is delivered to real people.</p>
      </div>
    </main>
  );
}
