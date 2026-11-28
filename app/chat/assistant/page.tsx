"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUp, Check, Copy, Mic, RotateCcw, ThumbsDown, ThumbsUp } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { LogoMark } from "@/components/brand/Logo";
import { formatDate, getDestination, isBlocked } from "@/lib/content";
import { askAssistantClient } from "@/lib/assistant-client";
import { statusOf, useApp, type ChatMsg } from "@/lib/store";
import { STAGE_META } from "@/lib/autopilot";

const MADRID_QUESTIONS = [
  "How do I get my TIE?",
  "Do I need the padrón before the TIE?",
  "Can I work while studying?",
  "How do I switch to a work permit after my master's?",
];

/**
 * Reveals the latest answer progressively, like a live reply.
 * The full text is the source of truth: whenever the reveal is not running (finished, interrupted, reduced motion, remounted)
 * the whole answer is shown, so an answer can never stay cut mid-sentence.
 */
function Typewriter({ text, active }: { text: string; active: boolean }) {
  const reduce = useReducedMotion();
  const [n, setN] = useState(0);
  const [finished, setFinished] = useState(false);
  useEffect(() => {
    if (!active || reduce) return;
    setFinished(false);
    setN(0);
    let i = 0;
    const id = setInterval(() => {
      i += Math.max(2, Math.round(text.length / 90));
      setN(Math.min(i, text.length));
      if (i >= text.length) {
        clearInterval(id);
        setFinished(true);
      }
    }, 16);
    return () => clearInterval(id);
  }, [text, active, reduce]);
  const running = active && !reduce && !finished;
  return <>{running ? text.slice(0, n) : text}</>;
}

/** Sources as quiet numbered footnotes. */
function Sources({ sources }: { sources: NonNullable<ChatMsg["sources"]> }) {
  return (
    <ol className="space-y-1.5 pt-1 text-[13px] leading-snug text-muted">
      {sources.map((s, i) => {
        const verified = s.verificationStatus === "verified" && !!s.url;
        const label = (
          <>
            <span className="font-medium text-ink-2">{s.name}</span>
            {verified ? `, last verified ${s.lastVerified ? formatDate(s.lastVerified) : "on an unknown date"}` : ", source still to be confirmed"}
          </>
        );
        return (
          <li key={s.taskId} className="flex gap-2.5">
            <span className="tnum w-3 shrink-0 text-right text-faint">{i + 1}</span>
            {s.url ? (
              <a href={s.url} target="_blank" rel="noreferrer" className="underline decoration-line-2 underline-offset-[3px] transition hover:text-accent hover:decoration-accent">
                {label}
              </a>
            ) : (
              <span>{label}</span>
            )}
          </li>
        );
      })}
    </ol>
  );
}

function Assistant() {
  const app = useApp();
  const { profile, statuses, assistant, addAssistant, setHighlighted, log, checklist, setStatus, setFeedback, clearAssistant, runs } = app;
  const params = useSearchParams();
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [fresh, setFresh] = useState(-1);
  const [copied, setCopied] = useState(-1);
  const asked = useRef(false);
  const bottom = useRef<HTMLDivElement>(null);

  const dest = profile ? getDestination(profile.destinationId) : null;
  const suggestions = useMemo(() => {
    if (!dest) return [];
    if (dest.id === "madrid") return MADRID_QUESTIONS;
    const next = checklist.find((t) => t.phase !== "return" && statusOf(statuses, t.id) !== "completed" && !isBlocked(t, statuses));
    const withDeadline = checklist.find((t) => t.deadline && statusOf(statuses, t.id) !== "completed");
    const list = [
      "What's my next step, and in what order should I do the rest?",
      next && `What do I need for ${next.localName ?? next.title}?`,
      withDeadline && `What is the deadline for ${withDeadline.localName ?? withDeadline.title}?`,
      `How do I avoid housing scams in ${dest.city}?`,
    ];
    return list.filter(Boolean) as string[];
  }, [checklist, statuses, dest]);

  async function ask(question: string) {
    if (!profile || !question.trim() || busy) return;
    setBusy(true);
    addAssistant({ role: "user", text: question, ts: new Date().toISOString() });
    log("assistant_question", { channel: "text" });
    try {
      const history = assistant.slice(-6).map((m) => ({ role: m.role, text: m.text }));
      const j = await askAssistantClient({ question, destinationId: profile.destinationId, nationality: profile.nationality, purpose: profile.purpose, statuses, history });
      setFresh(assistant.length + 1);
      addAssistant({ role: "assistant", text: j.answer, sources: j.sources, covered: j.covered, offline: j.offline, missingTaskIds: j.missingTaskIds, ts: new Date().toISOString() });
      if (j.missingTaskIds?.length) setHighlighted(j.missingTaskIds);
      log("assistant_answer", { covered: j.covered, offline: j.offline });
    } catch {
      addAssistant({ role: "assistant", text: "I couldn't reach the assistant right now. Please try again in a moment.", covered: false });
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => {
    const q = params.get("q");
    if (q && !asked.current) {
      asked.current = true;
      ask(q);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params]);

  useEffect(() => {
    bottom.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [assistant.length, busy]);

  if (!profile || !dest) return null;
  const startVoice = () => {
    log("voice_from_chat");
    window.VoiceAgent?.start();
  };

  return (
    <main className="mx-auto flex min-h-[calc(100dvh-3.5rem)] max-w-3xl flex-col lg:min-h-dvh">
      {/* header */}
      <div className="sticky top-14 z-20 flex items-center gap-3 bg-[var(--blur-bg)] px-4 py-3 backdrop-blur-md sm:px-5 lg:top-0">
        <Link href="/chat" className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-sunk text-ink transition hover:bg-hover" aria-label="Back to chat">
          <ArrowLeft size={17} />
        </Link>
        <LogoMark size={36} />
        <div className="min-w-0 flex-1">
          <h1 className="font-display text-[19px] font-semibold leading-tight tracking-[-0.03em] text-ink">Nomad assistant</h1>
          <p className="truncate text-[13px] text-muted">Official sources for {dest.city}</p>
        </div>
        {assistant.length > 0 && (
          <button type="button" onClick={clearAssistant} className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-sunk text-ink transition hover:bg-hover" aria-label="New conversation" title="New conversation">
            <RotateCcw size={16} />
          </button>
        )}
      </div>

      <div className="flex-1 space-y-7 px-4 pt-6 sm:px-5">
        {assistant.length === 0 && (
          <section className="rise">
            <LogoMark size={52} />
            <p className="font-display mt-5 text-[30px] font-semibold leading-[1.1] tracking-[-0.035em] text-ink sm:text-[36px]">Hi {profile.name.split(" ")[0]}, ask about your move.</p>
            <p className="mt-3 max-w-[56ch] text-[15px] leading-relaxed text-ink-2">
              Answers come only from official pages the Nomad team has checked, each with its source and the date it was last verified. When there is no verified source, the assistant says so.
            </p>
            <p className="mt-9 text-[14px] font-semibold text-ink">Try asking</p>
            <ul className="mt-1">
              {suggestions.map((q, i) => (
                <motion.li key={q} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 + i * 0.06 }} className="border-b border-line last:border-0">
                  <button type="button" onClick={() => ask(q)} className="group flex w-full items-center gap-3 py-3.5 text-left">
                    <span className="flex-1 text-[16px] leading-snug text-ink transition group-hover:text-accent">{q}</span>
                    <ArrowRight size={16} className="shrink-0 text-faint transition group-hover:translate-x-1 group-hover:text-accent" />
                  </button>
                </motion.li>
              ))}
            </ul>
          </section>
        )}

        {assistant.map((m: ChatMsg, i) => {
          if (m.role === "user")
            return (
              <motion.p
                key={i}
                initial={{ opacity: 0, y: 10, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ type: "spring", stiffness: 380, damping: 30 }}
                className="ml-auto w-fit max-w-[85%] rounded-[22px] rounded-br-md bg-gradient-to-br from-blue to-violet px-4 py-2.5 text-[15px] leading-snug text-white shadow-[0_8px_20px_-10px_rgba(58,54,235,0.7)]"
              >
                {m.text}
              </motion.p>
            );

          // Tasks Nomad can prepare for the user, from what the answer cites or flags.
          const ids = Array.from(new Set([...(m.missingTaskIds ?? []), ...(m.sources?.map((s) => s.taskId) ?? [])]));
          const handle = ids
            .map((id) => checklist.find((t) => t.id === id))
            .filter((t): t is NonNullable<typeof t> => !!t && t.doneForYouAvailable && statusOf(statuses, t.id) !== "completed")
            .slice(0, 2);

          return (
            <motion.article key={i} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }} className="flex gap-3">
              <LogoMark size={30} className="mt-0.5" />
              <div className="min-w-0 flex-1 space-y-3.5">
                <p className="whitespace-pre-line text-[15.5px] leading-[1.65] text-ink">
                  <Typewriter text={m.text} active={i === fresh} />
                </p>
                {m.covered === false && <p className="text-[13.5px] leading-snug text-ink-2">There is no verified source for this yet, so treat it as a starting point and check it with a mentor or an expert.</p>}

                {m.sources && m.sources.length > 0 && <Sources sources={m.sources} />}

                {m.missingTaskIds && m.missingTaskIds.length > 0 && (
                  <div>
                    <p className="text-[14px] font-semibold text-ink">Marked in your plan</p>
                    <ul className="mt-1">
                      {m.missingTaskIds.slice(0, 5).map((id) => {
                        const t = checklist.find((x) => x.id === id);
                        if (!t) return null;
                        const done = statusOf(statuses, id) === "completed";
                        const run = runs[id];
                        return (
                          <li key={id} className="flex items-center gap-3 border-b border-line py-2.5 last:border-0">
                            <Link href={`/tasks/${id}`} className={`flex-1 text-[14.5px] font-medium hover:text-accent ${done ? "text-muted line-through" : "text-ink"}`}>
                              {t.title}
                            </Link>
                            {done ? (
                              <span className="status-text" data-tone="ok">
                                <i aria-hidden />
                                Done
                              </span>
                            ) : run ? (
                              <Link href={`/autopilot/${id}`} className="inline-flex items-center gap-1 text-[13.5px] font-semibold text-accent hover:underline">
                                {STAGE_META[run.stage].label} <ArrowRight size={13} />
                              </Link>
                            ) : (
                              <button type="button" onClick={() => setStatus(id, "completed")} className="inline-flex items-center gap-1 text-[13.5px] font-semibold text-accent hover:underline">
                                <Check size={13} strokeWidth={2.6} /> Mark done
                              </button>
                            )}
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                )}

                {handle.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {handle.map((t) => (
                      <Link key={t.id} href={`/autopilot/${t.id}`} className="btn-ghost !px-4 !py-2 !text-[13.5px]">
                        {runs[t.id] ? `Open the Autopilot run for ${t.localName ?? t.title}` : `Let Nomad handle ${t.localName ?? t.title}`}
                        <ArrowRight size={13} />
                      </Link>
                    ))}
                  </div>
                )}

                {m.covered === false && (
                  <Link href="/mentors" className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-accent hover:underline">
                    Ask a mentor or an expert <ArrowRight size={14} />
                  </Link>
                )}

                {m.offline && <p className="text-[13px] text-muted">Answered from verified content, without the AI model.</p>}

                <div className="-ml-2 flex items-center gap-0.5 text-faint">
                  <button type="button" onClick={() => setFeedback(i, "up")} className={`grid h-9 w-9 place-items-center rounded-full transition hover:bg-hover hover:text-ink ${m.feedback === "up" ? "!text-ok" : ""}`} aria-label="Helpful" aria-pressed={m.feedback === "up"}>
                    <ThumbsUp size={15} />
                  </button>
                  <button type="button" onClick={() => setFeedback(i, "down")} className={`grid h-9 w-9 place-items-center rounded-full transition hover:bg-hover hover:text-ink ${m.feedback === "down" ? "!text-stamp" : ""}`} aria-label="Not helpful" aria-pressed={m.feedback === "down"}>
                    <ThumbsDown size={15} />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(m.text).catch(() => {});
                      setCopied(i);
                      setTimeout(() => setCopied(-1), 1500);
                    }}
                    className="grid h-9 w-9 place-items-center rounded-full transition hover:bg-hover hover:text-ink"
                    aria-label="Copy answer"
                  >
                    {copied === i ? <Check size={15} /> : <Copy size={15} />}
                  </button>
                </div>
              </div>
            </motion.article>
          );
        })}

        {busy && (
          <div className="flex items-center gap-3" aria-live="polite">
            <LogoMark size={30} />
            <span className="flex items-center gap-1 rounded-[22px] rounded-bl-md bg-sunk px-4 py-3.5" aria-hidden>
              {[0, 1, 2].map((d) => (
                <span key={d} className="h-2 w-2 animate-bounce rounded-full bg-faint" style={{ animationDelay: `${d * 140}ms`, animationDuration: "1s" }} />
              ))}
            </span>
            <span className="text-[13px] text-muted">Checking official sources</span>
          </div>
        )}
        <div ref={bottom} />
      </div>

      <div className="sticky bottom-[76px] z-10 mt-4 space-y-2 bg-gradient-to-t from-[var(--bg)] from-75% to-transparent px-4 pb-3 pt-6 sm:px-5 lg:bottom-0">
        {assistant.length > 0 && !busy && (
          <div className="-mx-4 flex gap-2 overflow-x-auto px-4 sm:-mx-5 sm:px-5">
            {suggestions.slice(0, 4).map((q) => (
              <button key={q} type="button" onClick={() => ask(q)} className="pill shrink-0 !py-1.5 transition hover:bg-hover">
                {q}
              </button>
            ))}
          </div>
        )}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            ask(text);
            setText("");
          }}
          className="field-soft flex items-center gap-1.5 !rounded-full p-1.5 pl-5 shadow-[var(--shadow)] focus-within:shadow-[0_0_0_2px_var(--accent)]"
        >
          <input value={text} onChange={(e) => setText(e.target.value)} className="min-w-0 flex-1 bg-transparent text-[15px] outline-none" placeholder="Ask about your paperwork" aria-label="Your question" />
          <button type="button" onClick={startVoice} className="grid h-10 w-10 place-items-center rounded-full text-ink-2 transition hover:bg-hover" aria-label="Talk by voice" title="Talk by voice">
            <Mic size={17} />
          </button>
          <button className="btn-primary !h-10 !w-10 !p-0 disabled:opacity-40" type="submit" disabled={busy || !text.trim()} aria-label="Ask">
            <ArrowUp size={17} />
          </button>
        </form>
      </div>
    </main>
  );
}

export default function AssistantPage() {
  return (
    <Suspense>
      <Assistant />
    </Suspense>
  );
}
