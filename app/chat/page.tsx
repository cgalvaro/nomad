"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ArrowRight, Search } from "lucide-react";
import { getDestination } from "@/lib/content";
import { threadsFor, deliverDue, type ChatFilter } from "@/lib/chats";
import { getMentor } from "@/lib/mentors";
import { B2B_KEYS, fmtTime, useStore, type MentorThread, type MsgRec } from "@/lib/b2b";
import { useApp } from "@/lib/store";
import { useSession } from "@/lib/session";
import { lastMessage, travellerThreadId, unreadFor, useMessageThreads, visibleTo } from "@/lib/expert-messages";
import { Tabs } from "@/components/ui";
import { LogoMark } from "@/components/brand/Logo";
import { Mentors } from "@/components/illustrations";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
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
  /** Name shown in the avatar when it differs from the row name. */
  avatar?: string;
}

export default function Chats() {
  const { profile } = useApp();
  const { session } = useSession();
  const { threads: expertThreads } = useMessageThreads();
  const reduce = useReducedMotion();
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
      return [{ id: t.id, name: m.name, role: `Mentor, ${m.nationalityLabel} in ${m.city}`, group: "Mentors", time: fmtTime(last?.ts ?? t.updated), unread: t.unread, last: last ? (last.from === "me" ? `You: ${last.text}` : last.text) : "", sortKey: new Date(last?.ts ?? t.updated).getTime() }];
    });
    const expertRows: Row[] = visibleTo(expertThreads, "traveller", session?.email)
      .filter((t) => t.messages.length > 0)
      .map((t) => {
        const last = lastMessage(t);
        return {
          id: travellerThreadId(t.caseId),
          name: "Your Nomad expert",
          avatar: t.expertName,
          role: `${t.expertName}, ${t.title}`,
          group: "Work",
          time: fmtTime(last.ts),
          unread: unreadFor(t, "traveller"),
          last: last.from === "traveller" ? `You: ${last.text}` : last.text,
          sortKey: new Date(last.ts).getTime(),
        };
      });
    // Threads you wrote in float above the untouched seeded ones.
    const touched = base.filter((r) => r.sortKey > 0);
    const rest = base.filter((r) => r.sortKey <= 0);
    return [...[...expertRows, ...mentorRows, ...touched].sort((a, b) => b.sortKey - a.sortKey), ...rest];
  }, [profile, mt, extra, expertThreads, session?.email]);

  if (!profile) return null;
  const shown = rows.filter((t) => (filter === "All" || t.group === filter) && (t.name + t.role).toLowerCase().includes(q.toLowerCase()));

  return (
    <main>
      <header className="px-4 pb-6 pt-8 sm:px-5 lg:pt-12">
        <p className="eyebrow">Messages</p>
        <h1 className="display mt-2 text-[40px] sm:text-[52px] lg:text-[60px]">People who help you</h1>
        <p className="mt-3 max-w-[56ch] text-[16px] leading-relaxed text-ink-2">Mentors who made your exact move, your university and partner advisors.</p>
      </header>
      <div className="space-y-6 px-4 pb-10 sm:px-5 lg:max-w-3xl">
        <Link href="/chat/assistant" className="card group flex items-center gap-4 p-5 transition hover:-translate-y-0.5 sm:p-6">
          <LogoMark size={44} />
          <span className="min-w-0 flex-1">
            <span className="block text-[17px] font-semibold tracking-[-0.02em] text-ink">Nomad assistant</span>
            <span className="mt-0.5 block text-[14px] leading-snug text-ink-2">Answers with official sources and the date each was last verified.</span>
            <span className="mt-1.5 block truncate text-[13.5px] text-muted">Try: &ldquo;What do I need to register my address?&rdquo;</span>
          </span>
          <ArrowRight size={18} className="shrink-0 text-ink-2 transition group-hover:translate-x-1" />
        </Link>

        <label className="field-soft flex items-center gap-2.5 px-4 py-3 focus-within:shadow-[0_0_0_2px_var(--accent)]">
          <Search size={16} className="text-muted" />
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search chats" aria-label="Search chats" className="flex-1 bg-transparent text-[15px] outline-none" />
        </label>
        <Tabs<ChatFilter> options={["All", "Mentors", "Uni", "City", "Work"]} value={filter} onChange={setFilter} />

        {Object.keys(mt).length === 0 && (filter === "All" || filter === "Mentors") && (
          <Link href="/mentors" className="flex items-center gap-4 rounded-[24px] bg-gradient-to-br from-accent-soft to-sunk p-4 transition hover:-translate-y-0.5">
            <Mentors size={64} className="shrink-0" />
            <span className="min-w-0 flex-1 text-[14.5px] leading-snug text-ink-2">
              <b className="block text-[15.5px] font-semibold text-ink">No mentor yet</b>
              Find someone with your passport who already did this in your city.
            </span>
            <ArrowRight size={17} className="shrink-0 text-muted" />
          </Link>
        )}

        <ul>
          {shown.length === 0 && <li className="py-10 text-center text-[14px] text-muted">No chats match.</li>}
          <AnimatePresence initial={false}>
            {shown.map((t, i) => (
              <motion.li key={t.id} layout={!reduce} initial={reduce ? false : { opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, delay: Math.min(i, 8) * 0.03 }}>
                <Link href={`/chat/${t.id}`} className="-mx-3 flex items-center gap-3.5 rounded-2xl px-3 py-3 transition hover:bg-hover">
                  <Mono name={t.avatar ?? t.name} size={48} />
                  <span className="min-w-0 flex-1">
                    <span className="flex items-baseline justify-between gap-2">
                      <span className={`truncate text-[16px] tracking-[-0.01em] text-ink ${t.unread > 0 ? "font-semibold" : "font-medium"}`}>{t.name}</span>
                      <span className="tnum shrink-0 text-[12.5px] text-muted">{t.time}</span>
                    </span>
                    <span className="block truncate text-[12.5px] text-faint">{t.role}</span>
                    <span className={`mt-0.5 block truncate text-[14px] ${t.unread > 0 ? "font-medium text-ink" : "text-ink-2"}`}>{t.last}</span>
                  </span>
                  {t.unread > 0 && <span className="tnum grid h-5 min-w-5 shrink-0 place-items-center rounded-full bg-gradient-to-br from-blue to-violet px-1.5 text-[11.5px] font-semibold text-white">{t.unread}</span>}
                </Link>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
        <p className="text-[13px] text-muted">This is a demo. Mentors and replies are simulated, and nothing is delivered to real people.</p>
      </div>
    </main>
  );
}
