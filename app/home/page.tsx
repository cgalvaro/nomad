"use client";

import Link from "next/link";
import { ArrowRight, ArrowUpRight, Bot, CalendarClock, Check, Clock, Euro, Sparkles } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { cityCode, estimateDue, getDestination, isBlocked, originCode, progressOf } from "@/lib/content";
import { statusOf, useApp } from "@/lib/store";
import { STAGE_META, type AutopilotRun, type RunEntry } from "@/lib/autopilot";
import { rankMentors } from "@/lib/mentors";
import { useDocuments } from "@/lib/documents";
import { useSession } from "@/lib/session";
import { lastFromExpert, travellerThreadId, unreadFor, useMessageThreads, visibleTo } from "@/lib/expert-messages";
import Mono from "@/components/b2b/Mono";
import { IllustrationTile, MadridSkyline, illustrationForTask } from "@/components/illustrations";
import { SourceBadge, StatusText, type StatusTone } from "@/components/ui";
import { CountUp, FloatingCard, Reveal, RevealGroup } from "@/components/motion";
import { dayMonth, dayNum, daysUntil, longDate, monthShort, relativeDays } from "@/components/autopilot/helpers";
import type { Phase } from "@/lib/types";

const PLAN_LABEL = { compass: "Compass", autopilot: "Autopilot", "first-class": "First Class" } as const;
const JOURNEY: { id: Phase; label: string }[] = [
  { id: "before", label: "Before you leave" },
  { id: "arrival", label: "First days" },
  { id: "settle", label: "Settling in" },
];

const ROUTE = "M20 118 C 150 118, 190 18, 300 18 S 450 118, 580 100";

function RouteArt({ from, to }: { from: string; to: string }) {
  const reduce = useReducedMotion();
  return (
    <div className="relative mt-8 max-w-[640px]">
      <svg viewBox="0 0 600 140" className="w-full overflow-visible" aria-hidden>
        <path d={ROUTE} stroke="rgba(255,255,255,.55)" strokeWidth="2.5" strokeDasharray="2 9" strokeLinecap="round" fill="none" />
        <circle cx="20" cy="118" r="6" fill="#fff" />
        <circle cx="580" cy="100" r="9" fill="#3dd68c" />
        <circle cx="580" cy="100" r="15" fill="#3dd68c" opacity=".25" />
        <g transform={reduce ? "translate(300 18)" : undefined}>
          <g transform="scale(.62)">
            <path d="M-26 0c0-6 4-8 12-8h32c10 0 18 5 18 8s-8 8-18 8h-32c-8 0-12-2-12-8z" fill="#fff" />
            <path d="M-6 -1l-13-24h9l19 24z" fill="#e4e5ff" />
            <path d="M-6 3l-13 24h9l19-24z" fill="#c3c6f7" />
            <path d="M-26 0l-6-13h7l8 10z" fill="#e4e5ff" />
          </g>
          {!reduce && <animateMotion dur="11s" repeatCount="indefinite" path={ROUTE} rotate="auto" />}
        </g>
      </svg>
      <span className="absolute -bottom-1 left-0 text-[15px] font-semibold tracking-wide text-white">{from}</span>
      <span className="absolute -bottom-1 right-0 text-[15px] font-semibold tracking-wide text-white">{to}</span>
    </div>
  );
}

function focusLine(r: AutopilotRun): string {
  switch (r.stage) {
    case "needs_input":
      return r.expert?.decision === "changes" ? "The expert asked for a change. Fix it and send it back." : "A few details are missing. Add them and it is ready to sign.";
    case "ready_for_review":
      return "Everything is prepared. Read it through, then sign.";
    default:
      return STAGE_META[r.stage].label;
  }
}

function when(ts: string) {
  const d = new Date(ts);
  const time = d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
  const days = daysUntil(ts.slice(0, 10));
  if (days === 0) return `today at ${time}`;
  if (days === -1) return `yesterday at ${time}`;
  return `${dayMonth(ts.slice(0, 10))} at ${time}`;
}

const GROUP_TONE: Record<string, StatusTone> = { you: "warn", nomad: "accent", authority: "accent", done: "ok" };

export default function Home() {
  const { profile, checklist, statuses, runs, plan, inPerson } = useApp();
  const wallet = useDocuments();
  const reduce = useReducedMotion();
  const { session } = useSession();
  const { threads: expertThreads } = useMessageThreads();
  if (!profile) return null;
  const expertUnread = visibleTo(expertThreads, "traveller", session?.email).filter((t) => unreadFor(t, "traveller") > 0);

  const dest = getDestination(profile.destinationId);
  const firstName = profile.name.split(" ")[0];
  const main = checklist.filter((t) => t.phase !== "return");
  const prog = progressOf(checklist, statuses);
  const delta = daysUntil(profile.arrivalDate);
  const runList = Object.values(runs);
  const activeRuns = runList.filter((r) => r.stage !== "done");

  const needsYou = runList.filter((r) => STAGE_META[r.stage].group === "you");
  const next = main.find((t) => statusOf(statuses, t.id) !== "completed" && !isBlocked(t, statuses));
  const focusRun = needsYou[0];
  const focusTask = focusRun ? checklist.find((t) => t.id === focusRun.taskId) : next;
  const nextRun = next ? runs[next.id] : undefined;
  const others = needsYou.slice(1);

  const feed = runList
    .flatMap((r) => r.timeline.map((e) => ({ e, r })))
    .sort((a, b) => b.e.ts.localeCompare(a.e.ts))
    .slice(0, 5) as { e: RunEntry; r: AutopilotRun }[];
  const working = runList.some((r) => STAGE_META[r.stage].group === "nomad");

  const upcoming = checklist
    .filter((t) => t.deadline && statusOf(statuses, t.id) !== "completed")
    .map((t) => ({ t, due: estimateDue(profile.arrivalDate, t.deadlineRule) }))
    .sort((a, b) => (a.due ?? "9999").localeCompare(b.due ?? "9999"))
    .slice(0, 3);

  // Documents for the steps still ahead that have no file yet, and files the check did not accept.
  const have = new Set(wallet.docs.map((d) => d.docType));
  const toUpload = new Set(checklist.filter((t) => statusOf(statuses, t.id) !== "completed").flatMap((t) => t.documentsNeeded).filter((d) => !have.has(d) && !inPerson.includes(d))).size;
  const attention = wallet.docs.filter((d) => d.status === "needs_attention" && !d.docType.startsWith("proof:")).length;
  const docsLine = !wallet.ready ? "your wallet" : toUpload === 0 && attention === 0 ? "all uploaded" : [toUpload > 0 && `${toUpload} to upload`, attention > 0 && `${attention} ${attention === 1 ? "needs" : "need"} attention`].filter(Boolean).join(", ");

  const top = rankMentors(profile, checklist, statuses)[0];
  const phaseStats = JOURNEY.map((p) => {
    const list = checklist.filter((t) => t.phase === p.id);
    const done = list.filter((t) => statusOf(statuses, t.id) === "completed").length;
    return { ...p, total: list.length, done };
  }).filter((p) => p.total > 0);
  const curPhase = Math.max(0, phaseStats.findIndex((p) => p.done < p.total));
  const FocusArt = illustrationForTask(focusTask);

  return (
    <main className="pb-28 lg:pb-14">
      {/* hero: the route home */}
      <div className="px-4 pt-4 sm:px-5 lg:pt-8">
        <section className="relative mx-auto max-w-6xl overflow-hidden rounded-[36px] bg-[linear-gradient(165deg,#b9b0ff_0%,#7f72ff_30%,#3a37e0_62%,#13155e_100%)] px-6 pb-8 pt-8 text-white sm:px-10 sm:pb-12 sm:pt-12">
          <div className="pointer-events-none absolute -right-24 -top-24 h-[420px] w-[420px] rounded-full bg-white/25 blur-3xl" aria-hidden />
          <div className="pointer-events-none absolute -bottom-6 right-4 hidden opacity-95 md:block" aria-hidden>
            <MadridSkyline size={300} />
          </div>
          <p className="relative text-[15px] font-medium text-white/80">Hi, {firstName}.</p>
          <h1 className="display relative mt-3 max-w-[16ch] text-[40px] !text-white sm:max-w-[18ch] sm:text-[56px] lg:text-[68px]">
            {delta > 0 ? `You land in ${dest.city} on ${longDate(profile.arrivalDate)}.` : delta === 0 ? `You land in ${dest.city} today.` : `You landed in ${dest.city} on ${longDate(profile.arrivalDate)}.`}
          </h1>
          <p className="relative mt-5 inline-flex items-baseline gap-2 rounded-full bg-white/15 px-4 py-2 text-[15px] text-white/85 backdrop-blur">
            {delta > 0 ? (
              <>
                <CountUp to={delta} className="fig text-[22px] !text-white" /> {delta === 1 ? "day" : "days"} to go
              </>
            ) : delta === 0 ? (
              "Welcome to " + dest.city
            ) : -delta < 60 ? (
              <>
                Day <CountUp to={-delta + 1} className="fig text-[22px] !text-white" /> in {dest.city}
              </>
            ) : (
              <>
                <CountUp to={-delta} className="fig text-[22px] !text-white" /> days in {dest.city}
              </>
            )}
          </p>
          <RouteArt from={originCode(profile.nationalityLabel)} to={cityCode[dest.id] ?? dest.city.slice(0, 3).toUpperCase()} />
        </section>
      </div>

      {/* journey along the phases */}
      <div className="mx-auto mt-12 max-w-6xl px-5">
        <Reveal>
          <Link href="/tasks" className="group block">
            <div className="flex items-baseline justify-between gap-4">
              <h2 className="font-display text-[26px] font-semibold tracking-[-0.035em] text-ink">Your journey</h2>
              <span className="inline-flex items-center gap-1 text-[14px] font-semibold text-accent">
                See the route <ArrowRight size={14} className="transition group-hover:translate-x-1" />
              </span>
            </div>
            <p className="mt-1 text-[14.5px] text-muted">
              <CountUp to={prog.done} />/{prog.total} done · <CountUp to={prog.pct} suffix="%" />
            </p>
            <div className="relative mt-8">
              <div className="absolute left-[18px] right-[18px] top-[17px] h-[4px] rounded-full bg-sunk" aria-hidden>
                <motion.span
                  className="block h-full origin-left rounded-full bg-gradient-to-r from-blue to-violet"
                  initial={reduce ? false : { scaleX: 0 }}
                  whileInView={{ scaleX: Math.max(0.02, prog.pct / 100) }}
                  viewport={{ once: true }}
                  transition={{ duration: 1.3, ease: [0.2, 0.7, 0.2, 1], delay: 0.2 }}
                />
              </div>
              <ol className="relative grid" style={{ gridTemplateColumns: `repeat(${phaseStats.length}, minmax(0,1fr))` }}>
                {phaseStats.map((p, i) => {
                  const done = p.done === p.total;
                  const here = i === curPhase && !done;
                  return (
                    <li key={p.id} className={`flex flex-col ${i === 0 ? "items-start" : i === phaseStats.length - 1 ? "items-end text-right" : "items-center text-center"}`}>
                      <span
                        className={`relative grid h-9 w-9 place-items-center rounded-full text-[13px] font-semibold ring-[6px] ring-[var(--bg)] ${done ? "bg-gradient-to-br from-blue to-violet text-white" : here ? "bg-card text-accent shadow-[0_0_0_3px_#6a5cff]" : "bg-sunk text-muted"}`}
                      >
                        {done ? <Check size={15} strokeWidth={3} /> : i + 1}
                        {here && !reduce && <motion.i className="absolute inset-0 rounded-full shadow-[0_0_0_3px_#6a5cff]" animate={{ scale: [1, 1.6], opacity: [0.5, 0] }} transition={{ duration: 2, repeat: Infinity, ease: "easeOut" }} />}
                      </span>
                      <span className="mt-3 text-[15px] font-semibold text-ink">{p.label}</span>
                      <span className="text-[13.5px] text-muted">
                        {p.done} of {p.total} done
                      </span>
                    </li>
                  );
                })}
              </ol>
            </div>
          </Link>
        </Reveal>
      </div>

      <div className="mx-auto mt-16 max-w-6xl px-5 lg:grid lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)] lg:gap-16">
        {/* ---------------- main column ---------------- */}
        <div className="space-y-16">
          {/* the one thing that needs you */}
          <section aria-label="Right now">
            <Reveal>
              <h2 className="font-display mb-5 text-[26px] font-semibold tracking-[-0.035em] text-ink">{focusRun ? "Waiting for you" : "Your next step"}</h2>
            </Reveal>
            {focusTask ? (
              <Reveal>
                <div className="relative overflow-hidden rounded-[32px] bg-card p-6 shadow-[var(--shadow-lift)] sm:p-9">
                  <div className="pointer-events-none absolute -right-16 -top-16 h-72 w-72 rounded-full bg-accent-soft blur-3xl" aria-hidden />
                  <div className="relative grid items-center gap-6 xl:grid-cols-[minmax(0,1fr)_auto] xl:gap-8">
                    <div className="min-w-0">
                      {focusRun ? (
                        <StatusText tone="warn">{STAGE_META[focusRun.stage].label}</StatusText>
                      ) : nextRun ? (
                        <StatusText tone={GROUP_TONE[STAGE_META[nextRun.stage].group]}>{STAGE_META[nextRun.stage].label}</StatusText>
                      ) : (
                        <StatusText tone="idle">{focusTask.critical ? "Time-sensitive" : "Ready to start"}</StatusText>
                      )}
                      <h3 className="display mt-3 text-[28px] sm:text-[30px] lg:text-[32px]">{focusTask.title}</h3>
                      {focusTask.localName && <p className="mt-1 text-[14px] text-muted">{focusTask.localName}</p>}
                      {focusRun ? (
                        <p className="mt-3 max-w-[48ch] text-[16px] leading-relaxed text-ink-2">{focusLine(focusRun)}</p>
                      ) : (
                        <div className="mt-4 flex flex-col items-start gap-2">
                          <span className="chip max-w-full" title={focusTask.estimatedTime}>
                            <Clock size={13} /> <span className="truncate">{focusTask.estimatedTime}</span>
                          </span>
                          <span className="chip max-w-full" title={focusTask.cost}>
                            <Euro size={13} /> <span className="truncate">{focusTask.cost}</span>
                          </span>
                          {focusTask.deadline && (
                            <span className="chip max-w-full" title={focusTask.deadline}>
                              <CalendarClock size={13} /> <span className="truncate">{focusTask.deadline}</span>
                            </span>
                          )}
                        </div>
                      )}
                      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                        {focusRun ? (
                          <Link href={`/autopilot/${focusRun.taskId}`} className="btn-primary py-3.5">
                            {focusRun.stage === "ready_for_review" ? "Review and sign" : "Finish the details"} <ArrowRight size={16} />
                          </Link>
                        ) : (
                          focusTask.doneForYouAvailable && (
                            <Link href={`/autopilot/${focusTask.id}`} className="btn-primary py-3.5">
                              {nextRun ? "Continue with Nomad" : "Let Nomad handle it"} <ArrowRight size={16} />
                            </Link>
                          )
                        )}
                        <Link href={`/tasks/${focusTask.id}`} className="btn-ghost py-3.5">
                          See the steps
                        </Link>
                      </div>
                      <div className="mt-5">
                        <SourceBadge name={focusTask.officialSourceName} url={focusTask.officialSourceUrl} lastVerified={focusTask.lastVerified} status={focusTask.verificationStatus} compact />
                      </div>
                    </div>
                    <FloatingCard className="order-first mx-auto xl:order-none xl:mx-0" amplitude={8}>
                      <FocusArt size={200} className="h-[130px] w-[130px] xl:h-[170px] xl:w-[170px]" />
                    </FloatingCard>
                  </div>
                </div>
              </Reveal>
            ) : (
              <p className="text-[16px] text-ink-2">Nothing pending. Every procedure unlocked so far is done.</p>
            )}

            {expertUnread.length > 0 && (
              <RevealGroup className="mt-6 space-y-2" stagger={0.07} y={12}>
                {expertUnread.map((t) => {
                  const last = lastFromExpert(t);
                  return (
                    <Reveal key={t.key}>
                      <Link href={`/chat/${travellerThreadId(t.caseId)}`} className="group -mx-3 flex items-center gap-4 rounded-[22px] px-3 py-2.5 transition hover:bg-card hover:shadow-[var(--shadow)]">
                        <Mono name={t.expertName} size={56} />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-[16px] font-semibold text-ink">{t.expertName} wrote to you</span>
                          <span className="block truncate text-[13.5px] text-muted">
                            {t.title}: {last?.text}
                          </span>
                        </span>
                        <ArrowRight size={17} className="text-faint transition group-hover:translate-x-1 group-hover:text-ink" />
                      </Link>
                    </Reveal>
                  );
                })}
              </RevealGroup>
            )}

            {others.length > 0 && (
              <RevealGroup className="mt-6 space-y-2" stagger={0.07} y={12}>
                {others.map((r) => (
                  <Reveal key={r.taskId}>
                    <Link href={`/autopilot/${r.taskId}`} className="group -mx-3 flex items-center gap-4 rounded-[22px] px-3 py-2.5 transition hover:bg-card hover:shadow-[var(--shadow)]">
                      <IllustrationTile task={r.taskId} size={56} />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[16px] font-semibold text-ink">{r.taskTitle}</span>
                        <span className="block text-[13.5px] text-muted">{STAGE_META[r.stage].label}</span>
                      </span>
                      <ArrowRight size={17} className="text-faint transition group-hover:translate-x-1 group-hover:text-ink" />
                    </Link>
                  </Reveal>
                ))}
              </RevealGroup>
            )}
          </section>

          {/* Autopilot as a living feed */}
          <section aria-label="Autopilot activity">
            <Reveal>
              <div className="mb-6 flex items-baseline justify-between gap-4">
                <h2 className="font-display text-[26px] font-semibold tracking-[-0.035em] text-ink">Nomad at work</h2>
                <Link href="/autopilot" className="text-[14px] font-semibold text-accent">
                  Open Autopilot
                </Link>
              </div>
            </Reveal>
            {feed.length > 0 ? (
              <>
                <StatusText tone={working ? "accent" : "ok"} className="mb-5">
                  {working ? `Working on ${activeRuns.length === 1 ? "one procedure" : `${activeRuns.length} procedures`} now` : "All caught up"}
                </StatusText>
                <ol className="relative">
                  <span className="absolute bottom-3 left-[11px] top-3 w-[2px] rounded-full bg-sunk" aria-hidden />
                  {feed.map(({ e, r }, i) => (
                    <motion.li
                      key={r.taskId + e.ts + i}
                      initial={reduce ? false : { opacity: 0, x: -10 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true, margin: "0px 0px -8% 0px" }}
                      transition={{ delay: i * 0.12, duration: 0.5, ease: [0.2, 0.7, 0.2, 1] }}
                      className="relative flex items-start gap-4 pb-6 last:pb-0"
                    >
                      <span className={`relative z-10 mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full ring-4 ring-[var(--bg)] ${e.actor === "agent" ? "bg-gradient-to-br from-blue to-violet text-white" : "bg-ink text-paper"}`}>
                        <Check size={12} strokeWidth={3.2} />
                      </span>
                      <Link href={`/autopilot/${r.taskId}`} className="min-w-0 flex-1">
                        <span className="block text-[15.5px] leading-snug text-ink">{e.text}</span>
                        <span className="mt-0.5 block text-[13px] text-muted">
                          {r.taskTitle}, {when(e.ts)}
                        </span>
                      </Link>
                    </motion.li>
                  ))}
                </ol>
              </>
            ) : (
              <div className="flex items-center gap-5">
                <IllustrationTile name="documents" size={84} />
                <div>
                  <p className="text-[16px] font-medium text-ink">Nothing running yet.</p>
                  <p className="mt-1 text-[14.5px] text-muted">Forms, documents, appointment: Nomad prepares them.</p>
                  <Link href="/autopilot" className="mt-2 inline-flex items-center gap-1 text-[14px] font-semibold text-accent">
                    See what Nomad can prepare <ArrowRight size={14} />
                  </Link>
                </div>
              </div>
            )}
          </section>
        </div>

        {/* ---------------- side column ---------------- */}
        <div className="mt-16 space-y-14 lg:mt-0">
          <section aria-label="Next dates">
            <Reveal>
              <div className="mb-6 flex items-baseline justify-between gap-4">
                <h2 className="font-display text-[26px] font-semibold tracking-[-0.035em] text-ink">Coming up</h2>
                <Link href="/deadlines" className="text-[14px] font-semibold text-accent">
                  All dates
                </Link>
              </div>
            </Reveal>
            {upcoming.length ? (
              <ol className="relative">
                <span className="absolute bottom-4 left-[59px] top-4 w-[2px] rounded-full bg-sunk" aria-hidden />
                {upcoming.map(({ t, due }) => (
                  <Reveal key={t.id} y={14}>
                    <li>
                      <Link href={`/tasks/${t.id}`} className="group -mx-2 flex items-center rounded-[20px] px-2 py-3 transition hover:bg-card hover:shadow-[var(--shadow)]">
                        <span className="w-[56px] shrink-0 text-center">
                          {due ? (
                            <>
                              <span className="fig block text-[30px] leading-none">{dayNum(due)}</span>
                              <span className="text-[13px] text-muted">{monthShort(due)}</span>
                            </>
                          ) : (
                            <span className="text-[13px] text-muted">Date to confirm</span>
                          )}
                        </span>
                        <span className="relative z-10 mx-3.5 h-[11px] w-[11px] shrink-0 rounded-full bg-card shadow-[inset_0_0_0_3px_#6a5cff] ring-[5px] ring-[var(--bg)]" aria-hidden />
                        <span className="min-w-0 flex-1">
                          <span className="block text-[15.5px] font-semibold leading-snug text-ink">{t.title}</span>
                          <span className="block text-[13.5px] text-muted">
                            {t.deadline}
                            {due ? `, ${relativeDays(due)}` : ""}
                          </span>
                        </span>
                      </Link>
                    </li>
                  </Reveal>
                ))}
              </ol>
            ) : (
              <p className="text-[15px] text-ink-2">No open deadlines with a known rule.</p>
            )}
            <p className="mt-3 text-[13px] text-muted">Estimated from your arrival. The official rule counts.</p>
          </section>

          {top && (
            <Reveal>
              <section aria-label="Your mentor match">
                <div className="mb-5 flex items-baseline justify-between gap-4">
                  <h2 className="font-display text-[26px] font-semibold tracking-[-0.035em] text-ink">Your mentor</h2>
                  <Link href="/mentors" className="text-[14px] font-semibold text-accent">
                    All mentors
                  </Link>
                </div>
                <Link href="/mentors" className="group flex items-center gap-4">
                  <span className="grid h-16 w-16 shrink-0 place-items-center rounded-full bg-gradient-to-br from-blue to-violet text-[22px] font-semibold text-white shadow-[0_14px_28px_-12px_rgba(58,54,235,.7)] transition group-hover:scale-105" aria-hidden>
                    {top.mentor.name
                      .split(" ")
                      .map((w) => w[0])
                      .slice(0, 2)
                      .join("")}
                  </span>
                  <span className="min-w-0">
                    <span className="block text-[17px] font-semibold text-ink">{top.mentor.name}</span>
                    <span className="block text-[14px] text-muted">{top.mentor.move}</span>
                  </span>
                </Link>
                {top.reasons.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1.5" aria-label="Matched because of">
                    {top.reasons.slice(0, 3).map((r) => (
                      <span key={r} className="chip">
                        <Check size={12} className="text-ok" /> {r}
                      </span>
                    ))}
                  </div>
                )}
              </section>
            </Reveal>
          )}

          <Reveal>
            <section aria-label="Your plan and shortcuts">
              <div className="flex flex-wrap items-center gap-2">
                <span className="chip">
                  <Sparkles size={13} className="text-accent" /> {PLAN_LABEL[plan]}
                </span>
                <span className="chip">
                  <Bot size={13} /> {activeRuns.length} on Autopilot
                </span>
                {plan !== "first-class" && (
                  <Link href="/plans" className="inline-flex items-center gap-0.5 text-[13.5px] font-semibold text-accent">
                    Compare plans <ArrowUpRight size={14} />
                  </Link>
                )}
              </div>
              <ul className="mt-5 divide-y divide-line/60">
                <li>
                  <Link href="/chat/assistant" className="group flex items-center justify-between py-3.5 text-[16px] font-medium text-ink">
                    Ask the assistant <ArrowRight size={17} className="text-faint transition group-hover:translate-x-1 group-hover:text-ink" />
                  </Link>
                </li>
                <li>
                  <Link href="/documents" className="group flex items-center justify-between py-3.5 text-[16px] font-medium text-ink">
                    <span>
                      Your documents <span className="font-normal text-muted">({docsLine})</span>
                    </span>
                    <ArrowRight size={17} className="text-faint transition group-hover:translate-x-1 group-hover:text-ink" />
                  </Link>
                </li>
              </ul>
            </section>
          </Reveal>
        </div>
      </div>
    </main>
  );
}
