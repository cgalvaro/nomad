"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUp, ArrowUpRight, Check, Copy, Mic, RotateCcw, ThumbsDown, ThumbsUp, UserRoundCheck, WifiOff } from "lucide-react";
import { formatDate, getDestination, isBlocked } from "@/lib/content";
import { statusOf, useApp, type ChatMsg } from "@/lib/store";

const MADRID_QUESTIONS = [
  "How do I get my TIE?",
  "Do I need the padrón before the TIE?",
  "Can I work while studying?",
  "How do I switch to a work permit after my master's?",
];

/** Reveals the latest answer progressively, like a live reply. */
function Typewriter({ text, active }: { text: string; active: boolean }) {
  const [n, setN] = useState(active ? 0 : text.length);
  useEffect(() => {
    if (!active) return;
    let i = 0;
    const id = setInterval(() => {
      i += Math.max(2, Math.round(text.length / 90));
      setN(Math.min(i, text.length));
      if (i >= text.length) clearInterval(id);
    }, 16);
    return () => clearInterval(id);
  }, [text, active]);
  return <>{text.slice(0, n)}</>;
}

function Sources({ sources }: { sources: NonNullable<ChatMsg["sources"]> }) {
  return (
    <div className="border-t border-line pt-3">
      <p className="eyebrow mb-1.5">Sources</p>
      <ul className="divide-y divide-line">
        {sources.map((s) => {
          const verified = s.verificationStatus === "verified" && !!s.url;
          const body = (
            <>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[13px] font-medium text-ink">{s.name}</span>
                <span className={`tnum block font-mono text-[10.5px] ${verified ? "text-muted" : "text-stamp"}`}>
                  {verified ? `Last verified ${s.lastVerified ? formatDate(s.lastVerified) : "date unknown"}` : "Source to confirm"}
                </span>
              </span>
              {s.url && <ArrowUpRight size={14} className="shrink-0 text-faint" />}
            </>
          );
          return (
            <li key={s.taskId}>
              {s.url ? (
                <a href={s.url} target="_blank" rel="noreferrer" className="flex items-center gap-3 py-2 transition hover:text-accent">
                  {body}
                </a>
              ) : (
                <div className="flex items-center gap-3 py-2">{body}</div>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function Assistant() {
  const app = useApp();
  const { profile, statuses, assistant, addAssistant, setHighlighted, log, checklist, setStatus, setFeedback, clearAssistant } = app;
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
      const r = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question, destinationId: profile.destinationId, nationality: profile.nationality, purpose: profile.purpose, statuses, history }),
      });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error || "error");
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
  const offline = assistant.some((m) => m.offline);

  return (
    <main className="mx-auto flex min-h-[calc(100dvh-3.5rem)] max-w-3xl flex-col lg:min-h-dvh">
      {/* header */}
      <div className="sticky top-14 z-20 flex items-center gap-3 border-b border-line bg-[var(--blur-bg)] px-4 py-3 backdrop-blur-md sm:px-5 lg:top-0">
        <Link href="/chat" className="grid h-9 w-9 shrink-0 place-items-center rounded-[10px] border border-line-2 bg-card text-ink transition hover:bg-hover" aria-label="Back to chat">
          <ArrowLeft size={16} />
        </Link>
        <div className="min-w-0 flex-1">
          <h1 className="font-display text-[18px] font-semibold leading-none tracking-[-0.03em] text-ink">Assistant</h1>
          <p className="mt-1 truncate font-mono text-[10.5px] uppercase tracking-[0.08em] text-muted">Official sources · {dest.city}</p>
        </div>
        {offline && (
          <span className="chip border-stamp/30 bg-stamp-soft text-stamp" title="Answers come from the checked knowledge base without the AI model">
            <WifiOff size={11} /> <span className="hidden sm:inline">Offline mode · answers from verified content</span>
            <span className="sm:hidden">Offline mode</span>
          </span>
        )}
        {assistant.length > 0 && (
          <button type="button" onClick={clearAssistant} className="grid h-9 w-9 shrink-0 place-items-center rounded-[10px] border border-line-2 bg-card text-ink transition hover:bg-hover" aria-label="New conversation" title="New conversation">
            <RotateCcw size={15} />
          </button>
        )}
      </div>

      <div className="flex-1 space-y-7 px-4 pt-6 sm:px-5">
        {assistant.length === 0 && (
          <section className="rise">
            <p className="font-display text-[22px] font-semibold tracking-[-0.03em] text-ink">Hi {profile.name.split(" ")[0]}, ask about your move.</p>
            <p className="mt-2.5 max-w-[56ch] text-[14.5px] leading-relaxed text-ink-2">
              Answers come only from official pages the Nomad team has checked, each with its source and the date it was last verified. When there is no verified source, the assistant says so.
            </p>
            <p className="eyebrow mt-8">Try asking</p>
            <ul className="card mt-2 divide-y divide-line overflow-hidden">
              {suggestions.map((q) => (
                <li key={q}>
                  <button type="button" onClick={() => ask(q)} className="group flex w-full items-center gap-3 px-4 py-3.5 text-left transition hover:bg-hover">
                    <span className="flex-1 text-[14px] font-medium leading-snug text-ink">{q}</span>
                    <ArrowRight size={14} className="shrink-0 text-faint transition group-hover:translate-x-0.5 group-hover:text-ink" />
                  </button>
                </li>
              ))}
            </ul>
          </section>
        )}

        {assistant.map((m: ChatMsg, i) => {
          if (m.role === "user")
            return (
              <p key={i} className="ml-auto w-fit max-w-[85%] rounded-xl bg-sunk px-3.5 py-2.5 text-[14.5px] leading-snug text-ink shadow-[inset_0_0_0_1px_var(--line)]">
                {m.text}
              </p>
            );

          // Tasks Nomad can prepare for the user, from what the answer cites or flags.
          const ids = Array.from(new Set([...(m.missingTaskIds ?? []), ...(m.sources?.map((s) => s.taskId) ?? [])]));
          const handle = ids
            .map((id) => checklist.find((t) => t.id === id))
            .filter((t): t is NonNullable<typeof t> => !!t && t.doneForYouAvailable && statusOf(statuses, t.id) !== "completed")
            .slice(0, 2);

          return (
            <article key={i} className="space-y-3.5">
              <div className="flex items-center gap-2">
                <span className="eyebrow !text-ink">Nomad</span>
                {m.covered === false && <span className="chip border-stamp/30 bg-stamp-soft text-stamp">No verified source</span>}
                {m.offline && (
                  <span className="text-faint" title="Offline mode · answers from verified content" aria-label="Offline mode">
                    <WifiOff size={11} />
                  </span>
                )}
              </div>
              <p className="whitespace-pre-line text-[15px] leading-[1.65] text-ink">
                <Typewriter text={m.text} active={i === fresh} />
              </p>

              {m.sources && m.sources.length > 0 && <Sources sources={m.sources} />}

              {m.missingTaskIds && m.missingTaskIds.length > 0 && (
                <div className="card overflow-hidden">
                  <p className="eyebrow border-b border-line px-4 py-2.5">Marked in your plan</p>
                  <ul className="divide-y divide-line">
                    {m.missingTaskIds.slice(0, 5).map((id) => {
                      const t = checklist.find((x) => x.id === id);
                      if (!t) return null;
                      const done = statusOf(statuses, id) === "completed";
                      return (
                        <li key={id} className="flex items-center gap-3 px-4 py-2.5">
                          <Link href={`/tasks/${id}`} className={`flex-1 text-[13.5px] font-medium hover:text-accent ${done ? "text-muted line-through" : "text-ink"}`}>
                            {t.title}
                          </Link>
                          {done ? (
                            <span className="chip border-ok/25 bg-ok-soft text-ok">Done</span>
                          ) : (
                            <button type="button" onClick={() => setStatus(id, "completed")} className="chip border-line-2 text-ink-2 transition hover:bg-hover">
                              <Check size={11} /> Mark done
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
                    <Link key={t.id} href={`/autopilot/${t.id}`} className="btn-ghost !px-3 !py-2 !text-[13px]">
                      Let Nomad handle it <span className="font-normal text-muted">· {t.localName ?? t.title}</span>
                      <ArrowRight size={13} />
                    </Link>
                  ))}
                </div>
              )}

              {m.covered === false && (
                <Link href="/mentors" className="flex items-center gap-3 rounded-xl border border-stamp/30 bg-stamp-soft px-3.5 py-3 text-[13.5px] font-semibold text-stamp">
                  <UserRoundCheck size={16} /> <span className="flex-1">Ask a mentor or an expert</span> <ArrowRight size={14} />
                </Link>
              )}

              <div className="-ml-2 flex items-center gap-0.5 text-faint">
                <button type="button" onClick={() => setFeedback(i, "up")} className={`grid h-8 w-8 place-items-center rounded-lg transition hover:bg-hover hover:text-ink ${m.feedback === "up" ? "!text-ok" : ""}`} aria-label="Helpful" aria-pressed={m.feedback === "up"}>
                  <ThumbsUp size={14} />
                </button>
                <button type="button" onClick={() => setFeedback(i, "down")} className={`grid h-8 w-8 place-items-center rounded-lg transition hover:bg-hover hover:text-ink ${m.feedback === "down" ? "!text-stamp" : ""}`} aria-label="Not helpful" aria-pressed={m.feedback === "down"}>
                  <ThumbsDown size={14} />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(m.text).catch(() => {});
                    setCopied(i);
                    setTimeout(() => setCopied(-1), 1500);
                  }}
                  className="grid h-8 w-8 place-items-center rounded-lg transition hover:bg-hover hover:text-ink"
                  aria-label="Copy answer"
                >
                  {copied === i ? <Check size={14} /> : <Copy size={14} />}
                </button>
              </div>
            </article>
          );
        })}

        {busy && (
          <div className="flex items-center gap-2.5" aria-live="polite">
            <span className="flex gap-1">
              {[0, 1, 2].map((d) => (
                <span key={d} className="h-1.5 w-1.5 animate-bounce rounded-full bg-faint" style={{ animationDelay: `${d * 120}ms` }} />
              ))}
            </span>
            <span className="font-mono text-[11px] text-muted">Checking official sources…</span>
          </div>
        )}
        <div ref={bottom} />
      </div>

      <div className="sticky bottom-[76px] z-10 mt-4 space-y-2 border-t border-line bg-paper px-4 pb-3 pt-3 sm:px-5 lg:bottom-0">
        {assistant.length > 0 && !busy && (
          <div className="-mx-4 flex gap-2 overflow-x-auto px-4 sm:-mx-5 sm:px-5">
            {suggestions.slice(0, 4).map((q) => (
              <button key={q} type="button" onClick={() => ask(q)} className="pill shrink-0 !py-1.5 transition hover:border-line-2 hover:bg-hover">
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
          className="flex items-center gap-1.5 rounded-xl border border-line-2 bg-card p-1.5 pl-3.5 shadow-[var(--shadow)] focus-within:border-accent"
        >
          <input value={text} onChange={(e) => setText(e.target.value)} className="min-w-0 flex-1 bg-transparent text-[14.5px] outline-none" placeholder="Ask about your paperwork" aria-label="Your question" />
          <button type="button" onClick={startVoice} className="grid h-9 w-9 place-items-center rounded-lg text-ink-2 transition hover:bg-hover" aria-label="Talk by voice" title="Talk by voice">
            <Mic size={16} />
          </button>
          <button className="grid h-9 w-9 place-items-center rounded-lg bg-btn text-btn-text transition disabled:opacity-40" type="submit" disabled={busy || !text.trim()} aria-label="Ask">
            <ArrowUp size={16} />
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
