"use client";

import Link from "next/link";
import { use, useEffect, useRef, useState } from "react";
import { ArrowUp, Lock } from "lucide-react";
import { getDestination } from "@/lib/content";
import { threadsFor, deliverDue, scheduleReply } from "@/lib/chats";
import { getMentor } from "@/lib/mentors";
import { B2B_KEYS, fmtTime, useStore, type MentorThread, type MsgRec } from "@/lib/b2b";
import { useApp } from "@/lib/store";
import { Header } from "@/components/ui";
import Mono from "@/components/b2b/Mono";

function Bubble({ from, text, ts }: { from: "me" | "them"; text: string; ts?: string }) {
  return (
    <div className={`flex flex-col ${from === "me" ? "items-end" : "items-start"}`}>
      <p className={`max-w-[85%] whitespace-pre-line rounded-2xl px-3.5 py-2.5 text-[14.5px] leading-snug ${from === "me" ? "rounded-br-md bg-ink text-paper" : "rounded-bl-md border border-line bg-card"}`}>{text}</p>
      {ts && <span className="mt-1 px-1 font-mono text-[10px] tabular-nums text-ink-3">{fmtTime(ts)}</span>}
    </div>
  );
}

export default function ThreadPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { profile, log } = useApp();
  const plan = (useApp() as unknown as { plan?: string }).plan ?? "compass";
  const [mt, updateMt, ready] = useStore<Record<string, MentorThread>>(B2B_KEYS.mentorThreads, {});
  const [extra, updateExtra] = useStore<Record<string, MsgRec[]>>(B2B_KEYS.chatExtra, {});
  const [text, setText] = useState("");
  const bottom = useRef<HTMLDivElement>(null);

  const thread = mt[id];
  const pendingAt = thread?.pending?.at;
  const msgCount = thread?.messages.length ?? 0;
  const mentorThread = id.startsWith("mentor-");

  // Deliver the simulated reply when due (works across page changes: pending is persisted).
  useEffect(() => {
    if (!ready || pendingAt === undefined) return;
    const wait = Math.max(0, pendingAt - Date.now());
    const h = setTimeout(() => updateMt((p) => deliverDue(p)), wait + 20);
    return () => clearTimeout(h);
  }, [ready, pendingAt, updateMt]);

  // Mark as read whenever this thread is open and new messages arrive.
  useEffect(() => {
    if (!ready || !thread || thread.unread === 0) return;
    updateMt((p) => (p[id] ? { ...p, [id]: { ...p[id], unread: 0 } } : p));
  }, [ready, thread, id, msgCount, updateMt]);

  useEffect(() => {
    bottom.current?.scrollIntoView({ block: "end" });
  }, [msgCount, pendingAt, extra[id]?.length]);

  if (!profile || !ready) return null;

  if (mentorThread) {
    const m = thread ? getMentor(thread.mentorId) : undefined;
    if (!thread || !m) return <Header title="Chat not found" back="/chat" subtitle="Request a mentor to start this conversation." right={<Link href="/mentors" className="btn-ghost">Find a mentor</Link>} />;
    const firstClass = plan === "first-class";
    const sent = thread.messages.filter((x) => x.from === "me").length;
    const locked = !firstClass && sent >= 1;
    const typing = thread.pending !== undefined;

    const send = () => {
      const v = text.trim();
      if (!v || locked || typing) return;
      const pending = scheduleReply(v, m.id);
      updateMt((p) => {
        const t = p[id];
        if (!t) return p;
        const now = new Date().toISOString();
        return { ...p, [id]: { ...t, updated: now, pending, messages: [...t.messages, { from: "me", text: v, ts: now }] } };
      });
      setText("");
      log("mentor_message", { mentor: m.id });
    };

    return (
      <main className="mx-auto flex min-h-[calc(100dvh-8rem)] max-w-3xl flex-col">
        <Header back="/chat" eyebrow={`Mentor · ${m.nationalityLabel}, ${m.city}`} title={m.name} subtitle={m.move} right={<Mono name={m.name} size={36} />} />
        <div className="flex-1 space-y-3 px-5">
          {thread.messages.map((x, i) => (
            <Bubble key={i} from={x.from} text={x.text} ts={x.ts} />
          ))}
          {typing && <p className="px-1 font-mono text-[11px] text-ink-3">{m.name.split(" ")[0]} is typing…</p>}
          <p className="pt-2 text-center font-mono text-[10.5px] text-ink-3">Demo: this mentor is fictional and replies are scripted. Nothing is sent to a real person.</p>
          <div ref={bottom} />
        </div>
        <div className="sticky bottom-24 mt-4 px-5 pb-2 lg:bottom-6">
          {locked ? (
            <div className="flex items-start gap-3 rounded-xl border border-line bg-card p-4">
              <Lock size={16} className="mt-0.5 shrink-0 text-ink-3" />
              <div className="text-[13px] leading-snug text-ink-2">
                <p className="font-semibold text-ink">Mentor chat is included in First Class</p>
                <p className="mt-0.5">Your free intro message is sent. To keep talking with {m.name.split(" ")[0]}, switch to First Class.</p>
                <Link href="/plans" className="mt-2 inline-block font-semibold text-accent">See plans</Link>
              </div>
            </div>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                send();
              }}
            >
              <div className="flex items-center gap-2 rounded-full border border-line bg-card p-1.5 pl-4 focus-within:border-accent">
                <input value={text} onChange={(e) => setText(e.target.value)} className="flex-1 bg-transparent text-[14px] outline-none" placeholder={typing ? "Waiting for a reply…" : "Write a message"} aria-label="Message" disabled={typing} />
                <button className="grid h-9 w-9 place-items-center rounded-full bg-ink text-paper disabled:opacity-40" type="submit" aria-label="Send message" disabled={typing || !text.trim()}>
                  <ArrowUp size={16} />
                </button>
              </div>
            </form>
          )}
        </div>
      </main>
    );
  }

  const all = threadsFor(getDestination(profile.destinationId), profile.institution);
  const t = all.find((x) => x.id === id);
  if (!t) return <Header title="Chat not found" back="/chat" />;
  const mine = extra[id] ?? [];

  return (
    <main className="mx-auto flex min-h-[calc(100dvh-8rem)] max-w-3xl flex-col">
      <Header back="/chat" eyebrow={`${t.group} · ${t.role}`} title={t.name} right={<Mono name={t.name} size={36} />} />
      <div className="flex-1 space-y-3 px-5">
        {t.messages.map((m, i) => (
          <Bubble key={i} from={m.from} text={m.text} />
        ))}
        {mine.map((m, i) => (
          <Bubble key={`x${i}`} from="me" text={m.text} ts={m.ts} />
        ))}
        {mine.length > 0 && <p className="pt-2 text-center font-mono text-[10.5px] text-ink-3">Demo: messages are not delivered to real people</p>}
        <div ref={bottom} />
      </div>
      <form
        className="sticky bottom-24 mt-4 px-5 pb-2 lg:bottom-6"
        onSubmit={(e) => {
          e.preventDefault();
          const v = text.trim();
          if (!v) return;
          updateExtra((p) => ({ ...p, [id]: [...(p[id] ?? []), { from: "me", text: v, ts: new Date().toISOString() }] }));
          setText("");
          log("community_message", { thread: t.id, partner: t.id === "advisor" || t.id === "accommodation" });
        }}
      >
        <div className="flex items-center gap-2 rounded-full border border-line bg-card p-1.5 pl-4 focus-within:border-accent">
          <input value={text} onChange={(e) => setText(e.target.value)} className="flex-1 bg-transparent text-[14px] outline-none" placeholder="Write a message" aria-label="Message" />
          <button className="grid h-9 w-9 place-items-center rounded-full bg-ink text-paper" type="submit" aria-label="Send message">
            <ArrowUp size={16} />
          </button>
        </div>
      </form>
    </main>
  );
}
