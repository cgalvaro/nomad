"use client";

import Link from "next/link";
import { use, useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowUp, Lock } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { getDestination } from "@/lib/content";
import { threadsFor, deliverDue, scheduleReply } from "@/lib/chats";
import { getMentor } from "@/lib/mentors";
import { B2B_KEYS, fmtTime, useStore, type MentorThread, type MsgRec } from "@/lib/b2b";
import { useApp } from "@/lib/store";
import { useSession } from "@/lib/session";
import { sendFromTraveller, threadKey, unreadFor, useMessageThread } from "@/lib/expert-messages";
import { Header } from "@/components/ui";
import { Mentors } from "@/components/illustrations";
import Mono from "@/components/b2b/Mono";

function Bubble({ from, text, ts }: { from: "me" | "them"; text: string; ts?: string }) {
  const reduce = useReducedMotion();
  const me = from === "me";
  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y: 12, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ type: "spring", stiffness: 380, damping: 30 }}
      style={{ transformOrigin: me ? "100% 100%" : "0% 100%" }}
      className={`flex flex-col ${me ? "items-end" : "items-start"}`}
    >
      <p
        className={`max-w-[85%] whitespace-pre-line rounded-[22px] px-4 py-2.5 text-[15px] leading-snug sm:max-w-[75%] ${
          me ? "rounded-br-md bg-gradient-to-br from-blue to-violet text-white shadow-[0_8px_20px_-10px_rgba(58,54,235,0.7)]" : "rounded-bl-md bg-sunk text-ink"
        }`}
      >
        {text}
      </p>
      {ts && <span className="tnum mt-1 px-1.5 text-[12px] text-muted">{fmtTime(ts)}</span>}
    </motion.div>
  );
}

function Typing({ name }: { name: string }) {
  return (
    <div className="flex items-center gap-2.5" aria-live="polite">
      <span className="flex items-center gap-1 rounded-[22px] rounded-bl-md bg-sunk px-4 py-3.5" aria-hidden>
        {[0, 1, 2].map((d) => (
          <span key={d} className="h-2 w-2 animate-bounce rounded-full bg-faint" style={{ animationDelay: `${d * 140}ms`, animationDuration: "1s" }} />
        ))}
      </span>
      <span className="text-[13px] text-muted">{name} is typing</span>
    </div>
  );
}

function ChatHeader({ title, sub, right }: { title: string; sub?: string; right?: React.ReactNode }) {
  return (
    <div className="sticky top-14 z-20 flex items-center gap-3 bg-[var(--blur-bg)] px-4 py-3 backdrop-blur-md sm:px-5 lg:top-0">
      <Link href="/chat" className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-sunk text-ink transition hover:bg-hover" aria-label="Back to chats">
        <ArrowLeft size={17} />
      </Link>
      {right}
      <div className="min-w-0 flex-1">
        <h1 className="truncate font-display text-[19px] font-semibold leading-tight tracking-[-0.03em] text-ink">{title}</h1>
        {sub && <p className="truncate text-[13px] text-muted">{sub}</p>}
      </div>
    </div>
  );
}

function Composer({ value, onChange, placeholder, disabled, onSubmit }: { value: string; onChange: (v: string) => void; placeholder: string; disabled?: boolean; onSubmit: () => void }) {
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit();
      }}
    >
      <div className="field-soft flex items-center gap-2 !rounded-full p-1.5 pl-5 shadow-[var(--shadow)] focus-within:shadow-[0_0_0_2px_var(--accent)]">
        <input value={value} onChange={(e) => onChange(e.target.value)} className="min-w-0 flex-1 bg-transparent text-[15px] outline-none" placeholder={placeholder} aria-label="Message" disabled={disabled} />
        <button className="btn-primary !h-10 !w-10 !p-0 disabled:opacity-40" type="submit" aria-label="Send message" disabled={disabled || !value.trim()}>
          <ArrowUp size={17} />
        </button>
      </div>
    </form>
  );
}

/** The thread with the Nomad expert who checks a procedure. The expert can write at any time; the traveller can reply. */
function ExpertThreadView({ taskId, name }: { taskId: string; name: string }) {
  const { session, ready: sessionReady } = useSession();
  const key = session?.email ? threadKey(session.email, taskId) : null;
  const { thread, ready, markRead } = useMessageThread(key);
  const [text, setText] = useState("");
  const bottom = useRef<HTMLDivElement>(null);
  const count = thread?.messages.length ?? 0;
  const unread = thread ? unreadFor(thread, "traveller") : 0;

  // Opening the thread, or a new message arriving while it is open, marks it as read.
  useEffect(() => {
    if (unread > 0) markRead("traveller");
  }, [unread, markRead]);
  useEffect(() => {
    bottom.current?.scrollIntoView({ block: "end" });
  }, [count]);

  if (!sessionReady || !ready) return null;
  if (!thread || !key) return <Header title="No messages yet" back="/chat" subtitle="Your Nomad expert has not written to you about this procedure." />;

  const send = () => {
    const v = text.trim();
    if (!v) return;
    sendFromTraveller(key, name, v);
    setText("");
  };

  return (
    <main className="mx-auto flex min-h-[calc(100dvh-8rem)] max-w-3xl flex-col">
      <ChatHeader title="Your Nomad expert" sub={`${thread.expertName}, about ${thread.title}`} right={<Mono name={thread.expertName} size={44} />} />
      <div className="flex-1 space-y-3 px-4 pt-4 sm:px-5">
        <p className="mx-auto max-w-[44ch] pb-2 text-center text-[13.5px] leading-snug text-muted">
          {thread.expertName} checks your {thread.title.toLowerCase()} and can write to you at any time.{" "}
          <Link href={`/autopilot/${taskId}`} className="font-semibold text-accent">
            Open the procedure
          </Link>
        </p>
        {thread.messages.map((m) => (
          <div key={m.id}>
            <Bubble from={m.from === "traveller" ? "me" : "them"} text={m.text} ts={m.ts} />
            {m.attachmentDocType && <p className="mt-1 px-1.5 text-[12.5px] text-muted">Asked for a new file: {m.attachmentDocType}</p>}
          </div>
        ))}
        <p className="mx-auto max-w-[48ch] pt-4 text-center text-[12.5px] leading-snug text-muted">This is a demo, so the expert console runs in the same browser.</p>
        <div ref={bottom} />
      </div>
      <div className="sticky bottom-24 mt-4 px-4 pb-2 sm:px-5 lg:bottom-6">
        <Composer value={text} onChange={setText} onSubmit={send} placeholder={`Reply to ${thread.expertName.split(" ")[0]}`} />
      </div>
    </main>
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

  if (id.startsWith("expert-")) return profile ? <ExpertThreadView taskId={id.slice("expert-".length)} name={profile.name} /> : null;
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
        <ChatHeader title={m.name} sub={`Mentor, ${m.nationalityLabel} in ${m.city}`} right={<Mono name={m.name} size={44} />} />
        <div className="flex-1 space-y-3 px-4 pt-4 sm:px-5">
          <p className="mx-auto max-w-[44ch] pb-2 text-center text-[13.5px] leading-snug text-muted">{m.move}</p>
          {thread.messages.map((x, i) => (
            <Bubble key={i} from={x.from} text={x.text} ts={x.ts} />
          ))}
          {typing && <Typing name={m.name.split(" ")[0]} />}
          <p className="mx-auto max-w-[48ch] pt-4 text-center text-[12.5px] leading-snug text-muted">This is a demo. {m.name.split(" ")[0]} is fictional and replies are scripted, so nothing goes to a real person.</p>
          <div ref={bottom} />
        </div>
        <div className="sticky bottom-24 mt-4 px-4 pb-2 sm:px-5 lg:bottom-6">
          {locked ? (
            <div className="flex items-center gap-4 rounded-[24px] bg-gradient-to-br from-accent-soft to-sunk p-4 shadow-[var(--shadow)]">
              <Mentors size={64} className="hidden shrink-0 sm:block" />
              <div className="min-w-0 flex-1 text-[14px] leading-snug text-ink-2">
                <p className="flex items-center gap-1.5 text-[15.5px] font-semibold text-ink">
                  <Lock size={14} className="text-muted" /> Mentor chat is part of First Class
                </p>
                <p className="mt-1">Your free intro message is sent. To keep talking with {m.name.split(" ")[0]}, switch to First Class.</p>
                <Link href="/plans" className="btn-primary mt-3 !px-4 !py-2 !text-[13px]">See plans</Link>
              </div>
            </div>
          ) : (
            <Composer value={text} onChange={setText} onSubmit={send} disabled={typing} placeholder={typing ? "Waiting for a reply" : "Write a message"} />
          )}
        </div>
      </main>
    );
  }

  const all = threadsFor(getDestination(profile.destinationId), profile.institution);
  const t = all.find((x) => x.id === id);
  if (!t) return <Header title="Chat not found" back="/chat" />;
  const mine = extra[id] ?? [];

  const submitCommunity = () => {
    const v = text.trim();
    if (!v) return;
    updateExtra((p) => ({ ...p, [id]: [...(p[id] ?? []), { from: "me", text: v, ts: new Date().toISOString() }] }));
    setText("");
    log("community_message", { thread: t.id, partner: t.id === "advisor" || t.id === "accommodation" });
  };

  return (
    <main className="mx-auto flex min-h-[calc(100dvh-8rem)] max-w-3xl flex-col">
      <ChatHeader title={t.name} sub={t.role} right={<Mono name={t.name} size={44} />} />
      <div className="flex-1 space-y-3 px-4 pt-4 sm:px-5">
        {t.messages.map((m, i) => (
          <Bubble key={i} from={m.from} text={m.text} />
        ))}
        {mine.map((m, i) => (
          <Bubble key={`x${i}`} from="me" text={m.text} ts={m.ts} />
        ))}
        {mine.length > 0 && <p className="pt-3 text-center text-[12.5px] text-muted">This is a demo, so your messages are not delivered to real people.</p>}
        <div ref={bottom} />
      </div>
      <div className="sticky bottom-24 mt-4 px-4 pb-2 sm:px-5 lg:bottom-6">
        <Composer value={text} onChange={setText} onSubmit={submitCommunity} placeholder="Write a message" />
      </div>
    </main>
  );
}
