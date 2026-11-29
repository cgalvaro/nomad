"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowUp } from "lucide-react";
import { Bar } from "@/components/b2b/Bar";
import { H2, Page, PageHead, useQueryId } from "@/components/b2b/kit";
import { Avatar, Dot, Soft } from "@/components/mentor/bits";
import { SessionRow } from "@/components/mentor/rows";
import { getMentor } from "@/lib/mentors";
import { FIRST_CLASS, PROC_LABEL, RATES, dayMonth, eur, isoDate, longDay, messagesFor, monthKey, relDay, useMentorSpace } from "@/lib/mentor-space";

export default function MenteePage() {
  const id = useQueryId();
  const { model: m, state, update, now } = useMentorSpace();
  const [note, setNote] = useState("");
  const [draft, setDraft] = useState("");
  const endRef = useRef<HTMLDivElement>(null);
  const msgCount = m && id ? messagesFor(id, state, now, m.isDemo).length : 0;
  useEffect(() => {
    if (msgCount) endRef.current?.parentElement?.scrollTo({ top: 1e6 });
  }, [msgCount]);
  if (!m) return <Page />;
  const x = m.mentees.find((y) => y.id === id);
  if (!x)
    return (
      <Page narrow>
        <PageHead crumbs={[{ label: "Mentees", href: "/mentor/mentees" }, { label: "Not found" }]} title="We could not find that mentee" actions={<Link href="/mentor/mentees" className="btn btn-primary">Back to mentees</Link>} />
      </Page>
    );

  const first = x.name.split(" ")[0];
  const mine = m.isDemo ? getMentor("camila-herrera") : undefined;
  const youDid = (pid: string) => mine?.procedures.find((p) => p.id === pid);
  const msgs = messagesFor(x.id, state, now, m.isDemo);
  const notes = state.notes[x.id] ?? [];
  const calls = m.sessions.filter((s) => s.menteeId === x.id).sort((a, b) => b.date.localeCompare(a.date));
  const monthCalls = calls.filter((s) => s.status === "completed" && s.date.slice(0, 7) === monthKey(now)).length;
  const monthEarn = (x.until ? 0 : RATES.perMenteeMonth) + Math.min(monthCalls, RATES.maxPaidSessionsPerMenteeMonth) * RATES.perSession;
  const pct = Math.round((x.done / x.total) * 100);

  const send = () => {
    const t = draft.trim();
    if (!t) return;
    update((s) => ({ ...s, messages: { ...s.messages, [x.id]: [...(s.messages[x.id] ?? []), { from: "me", text: t, ts: new Date().toISOString() }] } }));
    setDraft("");
  };
  const addNote = () => {
    const t = note.trim();
    if (!t) return;
    update((s) => ({ ...s, notes: { ...s.notes, [x.id]: [{ text: t, at: isoDate(new Date()) }, ...(s.notes[x.id] ?? [])] } }));
    setNote("");
  };

  return (
    <Page>
      <PageHead
        crumbs={[{ label: "Overview", href: "/mentor" }, { label: "Mentees", href: "/mentor/mentees" }, { label: x.name }]}
        title={
          <span className="flex items-center gap-4">
            <Avatar idx={x.face} size={72} />
            <span>
              {x.name}
              <span className="mt-1 block text-[16px] font-normal tracking-normal text-muted">
                {x.passport} to {x.city}, {x.university}
              </span>
            </span>
          </span>
        }
        lead={x.until ? `First Class finished on ${dayMonth(x.until)}. ${first} completed every step.` : `On First Class for ${x.purpose === "work" ? "work procedures" : "studies"} since ${dayMonth(x.since)}.`}
        actions={
          !x.until ? (
            <Link href={`/mentor/sessions?mentee=${encodeURIComponent(x.id)}#log`} className="btn btn-primary">
              Log a session with {first}
            </Link>
          ) : undefined
        }
      />

      <div className="grid gap-12 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <div className="min-w-0 space-y-12">
          <section aria-label="Progress">
            <H2>Their move</H2>
            <div className="flex items-baseline justify-between gap-4 text-[15px]">
              <span className="font-semibold text-ink">{x.stage}</span>
              <span className="tnum text-muted">
                {x.done} of {x.total} steps
              </span>
            </div>
            <div className="mt-2.5">
              <Bar value={pct} tone="mint" height={12} />
            </div>
            {x.deadline && !x.until && (
              <p className="mt-6 text-[16px] leading-relaxed text-ink">
                <span className="font-semibold">Next deadline: </span>
                {x.deadline.label}, {longDay(x.deadline.date)} ({relDay(x.deadline.date, now)}).
              </p>
            )}
            {x.ahead.length > 0 && (
              <div className="mt-6">
                <p className="text-[14px] font-medium text-ink-2">Still ahead for {first}</p>
                <ul className="mt-2 space-y-1.5">
                  {x.ahead.map((p) => {
                    const d = youDid(p);
                    return (
                      <li key={p} className="text-[15px] text-ink">
                        {PROC_LABEL[p] ?? p}
                        {d && <span className="text-muted">, you did this in {d.when}</span>}
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}
          </section>

          <section aria-label="Conversation">
            <H2>Conversation</H2>
            <Soft className="!p-0">
              <div className="max-h-[360px] space-y-3 overflow-y-auto p-5 sm:p-6" aria-live="polite">
                {msgs.length === 0 && <p className="py-6 text-center text-[15px] text-muted">No messages yet. Say hello to {first}.</p>}
                {msgs.map((g, i) => (
                  <div key={i} className={`flex ${g.from === "me" ? "justify-end" : "justify-start"}`}>
                    <p className={`max-w-[85%] rounded-[22px] px-4 py-2.5 text-[15px] leading-snug sm:max-w-[75%] ${g.from === "me" ? "rounded-br-md bg-gradient-to-br from-[#0b8a60] to-[#2fc57f] text-white" : "rounded-bl-md bg-sunk text-ink"}`}>{g.text}</p>
                  </div>
                ))}
                <div ref={endRef} />
              </div>
              <form
                className="flex items-center gap-2 p-3"
                onSubmit={(e) => {
                  e.preventDefault();
                  send();
                }}
              >
                <input value={draft} onChange={(e) => setDraft(e.target.value)} placeholder={`Message ${first}`} aria-label={`Message ${first}`} className="field-soft min-w-0 flex-1 px-5 py-3 text-[15px] outline-none focus:shadow-[0_0_0_2px_var(--accent)]" />
                <button type="submit" disabled={!draft.trim()} aria-label="Send" className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-gradient-to-br from-[#0b8a60] to-[#2fc57f] text-white transition disabled:opacity-40">
                  <ArrowUp size={18} />
                </button>
              </form>
            </Soft>
          </section>

          <section aria-label="Notes">
            <H2>Your notes</H2>
            <p className="-mt-2 mb-4 text-[14px] text-muted">Only you see these.</p>
            <form
              className="flex gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                addNote();
              }}
            >
              <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="What to remember for the next call" aria-label="New note" className="field-soft min-w-0 flex-1 px-5 py-3 text-[15px] outline-none focus:shadow-[0_0_0_2px_var(--accent)]" />
              <button type="submit" disabled={!note.trim()} className="btn btn-primary disabled:opacity-40">
                Add
              </button>
            </form>
            <ul className="mt-4 space-y-3">
              {notes.map((n, i) => (
                <li key={i} className="text-[15.5px] leading-relaxed text-ink">
                  {n.text}
                  <span className="ml-2 text-[13px] text-muted">{dayMonth(n.at)}</span>
                </li>
              ))}
              {notes.length === 0 && <li className="text-[15px] text-muted">No notes yet.</li>}
            </ul>
          </section>
        </div>

        <aside className="min-w-0 space-y-12" aria-label="Details">
          <section>
            <H2>Plan</H2>
            <p className="text-[16px] font-semibold text-ink">First Class for {x.plan === "work" ? "work procedures" : "studies"}</p>
            <p className="mt-1 text-[14.5px] text-muted">
              €{FIRST_CLASS[x.plan]} per quarter. A mentor who made the same move, plus a Nomad expert.
            </p>
            <p className="mt-5 text-[15px] leading-relaxed text-ink-2">
              {x.until ? "Finished, nothing more accrues." : <>You earn {eur(monthEarn)} from {first} in {now.toLocaleString("en-GB", { month: "long" })} so far.</>}{" "}
              <Link href="/mentor/earnings" className="font-semibold text-accent">
                How earnings work
              </Link>
            </p>
          </section>
          <section>
            <H2>Calls with {first}</H2>
            {calls.length === 0 ? (
              <p className="text-[15px] text-muted">No calls yet.</p>
            ) : (
              <div>
                {calls.slice(0, 6).map((s) => (
                  <SessionRow key={s.id} s={s} name={s.topic} hideTopic face={x.face} now={now} right={s.status === "scheduled" ? <Dot tone="accent">Planned</Dot> : <Dot tone="ok">Done</Dot>} />
                ))}
              </div>
            )}
          </section>
        </aside>
      </div>
    </Page>
  );
}
