"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { use, useState } from "react";
import { ArrowLeft, ArrowRight, Bot, Check, Lock, MessageCircle, ShieldAlert } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { getDestination, isBlocked, unlocksOf } from "@/lib/content";
import { statusOf, useApp } from "@/lib/store";
import RunStatusPill, { SandboxNote } from "@/components/autopilot/RunStatusPill";
import { docIllustration, longDate } from "@/components/autopilot/helpers";
import { StatusBadge, TaskSources } from "@/components/ui";
import { Documents, IllustrationTile, illustrationForTask } from "@/components/illustrations";
import { FloatingCard, Reveal } from "@/components/motion";

export default function TaskDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { profile, checklist, statuses, completedOn, setStatus, runs, plan, startRun, startTrial } = useApp();
  const router = useRouter();
  const [checked, setChecked] = useState<string[]>([]);
  if (!profile) return null;
  const task = checklist.find((t) => t.id === id);
  const back = (
    <Link href="/tasks" className="inline-flex items-center gap-1.5 text-[13.5px] font-medium text-muted transition hover:text-ink">
      <ArrowLeft size={15} /> Your route
    </Link>
  );
  if (!task)
    return (
      <main className="px-5 pt-8">
        {back}
        <h1 className="display mt-6 text-[34px]">Not in your checklist</h1>
        <p className="mt-3 text-ink-2">This step does not apply to your profile.</p>
      </main>
    );
  const dest = getDestination(profile.destinationId);
  const st = statusOf(statuses, task.id);
  const needs = task.dependsOn.map((d) => checklist.find((t) => t.id === d)!).filter(Boolean);
  const unlocks = unlocksOf(task, checklist);
  const n = checklist.indexOf(task) + 1;
  const run = runs[task.id];
  const missing = needs.filter((x) => statusOf(statuses, x.id) !== "completed");
  const blockedNow = st !== "completed" && missing.length > 0;
  const first = missing[0];
  const Art = illustrationForTask(task);
  const facts: [string, string][] = [
    ["Takes about", task.estimatedTime],
    ["Costs", task.cost],
    ["Deadline", task.deadline ?? "None"],
  ];

  return (
    <main className="pb-28 lg:pb-14">
      {/* hero */}
      <div className="px-4 pt-5 sm:px-5 lg:pt-8">
        <section className="relative mx-auto max-w-6xl overflow-hidden rounded-[36px] bg-gradient-to-br from-accent-soft via-sunk to-card px-6 pb-8 pt-6 sm:px-10 sm:pb-10 sm:pt-8">
          {back}
          <div className="mt-6 grid items-center gap-6 sm:grid-cols-[minmax(0,1fr)_auto] lg:gap-12">
            <div className="min-w-0">
              <p className="text-[14px] text-muted">
                Step {n} of {checklist.length}, {task.category.toLowerCase()}
              </p>
              <h1 className="display mt-2 text-[38px] sm:text-[52px] lg:text-[64px]">{task.title}</h1>
              {task.localName && <p className="mt-2 text-[15px] text-muted">{task.localName}</p>}
              <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-1">
                <StatusBadge status={st} blocked={blockedNow && st === "pending"} />
                {st === "completed" && completedOn[task.id] && <span className="text-[13.5px] text-muted">Completed on {longDate(completedOn[task.id])}</span>}
              </div>
              <dl className="mt-7 grid grid-cols-3 gap-x-5 gap-y-3">
                {facts.map(([k, v]) => (
                  <div key={k} className="min-w-0">
                    <dt className="text-[13px] text-muted">{k}</dt>
                    <dd className="mt-0.5 text-[15px] font-semibold leading-snug text-ink sm:text-[16px]">{v}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <FloatingCard className="mx-auto -mb-2 sm:mb-0" amplitude={9} duration={7}>
              <Art size={260} className="h-[210px] w-[210px] sm:h-[280px] sm:w-[280px] lg:h-[320px] lg:w-[320px]" title={task.title} />
            </FloatingCard>
          </div>
        </section>
      </div>

      <div className="mx-auto mt-12 flex max-w-6xl flex-col gap-12 px-5 lg:grid lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start lg:gap-16">
        <div className="contents lg:flex lg:flex-col lg:gap-14">
          <div className="order-1 flex flex-col gap-6 lg:order-none">
            <p className="display max-w-[34ch] text-[22px] font-medium !leading-[1.3] tracking-[-0.025em] sm:text-[26px]">{task.description}</p>
            {task.warning && (
              <p className="flex max-w-[60ch] gap-3 text-[15px] leading-relaxed text-ink">
                <ShieldAlert size={20} className="mt-0.5 shrink-0 text-accent" />
                {task.warning}
              </p>
            )}
            {st === "completed" && <p className="text-[15.5px] font-medium text-ink">Done. One less thing.</p>}
          </div>

          <section className="order-3 lg:order-none" aria-label="Steps">
            <h2 className="font-display mb-6 text-[26px] font-semibold tracking-[-0.035em] text-ink">How it goes</h2>
            <ol className="relative">
              <span className="absolute bottom-3 left-[17px] top-3 w-[3px] rounded-full bg-sunk" aria-hidden />
              {task.steps.map((s, i) => (
                <Reveal key={s} y={14}>
                  <li className="relative flex items-start gap-5 pb-7 last:pb-0">
                    <span className="fig relative z-10 grid h-9 w-9 shrink-0 place-items-center rounded-full bg-gradient-to-br from-[#2330e8] to-[#6a5cff] text-[15px] !text-white shadow-[0_8px_18px_-8px_rgba(58,54,235,.7)]">{i + 1}</span>
                    <span className="pt-1 text-[16.5px] leading-snug text-ink">{s}</span>
                  </li>
                </Reveal>
              ))}
            </ol>
          </section>

          {task.documentsNeeded.length > 0 && (
            <section className="order-4 lg:order-none" aria-label="Documents">
              <h2 className="font-display mb-1 text-[26px] font-semibold tracking-[-0.035em] text-ink">What to bring</h2>
              <p className="mb-5 text-[14.5px] text-muted">Tap each one as you get it ready.</p>
              <ul className="grid gap-x-8 gap-y-2 sm:grid-cols-2">
                {task.documentsNeeded.map((d) => {
                  const on = checked.includes(d);
                  return (
                    <li key={d}>
                      <button onClick={() => setChecked(on ? checked.filter((x) => x !== d) : [...checked, d])} aria-pressed={on} className="group -mx-2 flex w-full items-center gap-3.5 rounded-2xl px-2 py-2 text-left transition hover:bg-card">
                        <span className="relative">
                          <IllustrationTile name={docIllustration(d)} size={52} className={`transition ${on ? "opacity-50" : ""}`} />
                          <AnimatePresence>
                            {on && (
                              <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} transition={{ type: "spring", stiffness: 500, damping: 20 }} className="absolute -bottom-1 -right-1 grid h-5 w-5 place-items-center rounded-full bg-[#3dd68c] text-[#0a0b2e] ring-2 ring-[var(--bg)]">
                                <Check size={11} strokeWidth={3.4} />
                              </motion.span>
                            )}
                          </AnimatePresence>
                        </span>
                        <span className={`text-[15px] leading-snug transition ${on ? "text-muted line-through" : "text-ink"}`}>{d}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>
          )}

          <section className="order-7 lg:order-none" aria-label="Help">
            <h2 className="font-display mb-3 text-[26px] font-semibold tracking-[-0.035em] text-ink">Need a hand?</h2>
            <ul className="divide-y divide-line/60">
              <li>
                <Link href={`/chat/assistant?q=${encodeURIComponent(`What do I need for: ${task.title}?`)}`} className="group flex items-center gap-3.5 py-4">
                  <Bot size={19} className="text-accent" />
                  <span className="flex-1 text-[16px] font-medium text-ink">Ask the assistant about this step</span>
                  <ArrowRight size={17} className="text-faint transition group-hover:translate-x-1 group-hover:text-ink" />
                </Link>
              </li>
              <li>
                <Link href="/chat" className="group flex items-center gap-3.5 py-4">
                  <MessageCircle size={19} className="text-accent" />
                  <span className="flex-1 text-[16px] font-medium text-ink">Talk to a mentor or the international office</span>
                  <ArrowRight size={17} className="text-faint transition group-hover:translate-x-1 group-hover:text-ink" />
                </Link>
              </li>
            </ul>
            {task.category === "Accommodation" && (
              <div className="mt-8">
                <h3 className="text-[16px] font-semibold text-ink">Scam red flags in {dest.city}</h3>
                <ul className="mt-3 space-y-2.5">
                  {dest.housingAlert.map((a) => (
                    <li key={a} className="flex gap-3 text-[15px] leading-snug text-ink-2">
                      <i className="mt-[8px] h-1.5 w-1.5 shrink-0 rounded-full bg-[#ff9a5c]" aria-hidden />
                      {a}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </section>

          <div className="order-8 flex flex-col gap-3 sm:flex-row lg:order-none lg:max-w-lg">
            {st !== "completed" ? (
              <>
                {st === "pending" && (
                  <button className="btn-ghost flex-1" onClick={() => setStatus(task.id, "in_progress")} disabled={blockedNow}>
                    Start
                  </button>
                )}
                {blockedNow && first && (
                  <Link href={`/tasks/${first.id}`} className="btn-primary flex-1">
                    Go to {first.title} <ArrowRight size={16} />
                  </Link>
                )}
                <button className={`${blockedNow ? "btn-ghost" : "btn-primary"} flex-1`} onClick={() => setStatus(task.id, "completed")} disabled={blockedNow} aria-describedby={blockedNow ? "blocked-why" : undefined}>
                  <Check size={16} /> Mark as done
                </button>
              </>
            ) : (
              <button className="btn-ghost flex-1" onClick={() => setStatus(task.id, "pending")}>
                Undo
              </button>
            )}
          </div>
          {blockedNow && (
            <p id="blocked-why" className="order-9 flex items-center gap-1.5 text-[14px] text-muted lg:order-none">
              <Lock size={13} className="shrink-0" /> Locked until you finish {missing.map((m) => m.title).join(" and ")}.
            </p>
          )}
        </div>

        <aside className="contents lg:sticky lg:top-6 lg:flex lg:flex-col lg:gap-10">
          {task.doneForYouAvailable && (
            <section className="spotlight navy order-2 p-6 sm:p-7 lg:order-none" aria-label="Autopilot">
              <p className="text-[13px] font-medium text-[#c3c6f7]">Autopilot</p>
              {run ? (
                <>
                  <h2 className="font-display mt-1.5 text-[28px] font-semibold leading-[1.05] tracking-[-0.04em] text-white">Nomad is on it.</h2>
                  <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-[14.5px] text-[#c3c6f7]">
                    <span className="font-mono text-[13px] text-white">{run.formCode}</span>
                    <span className="navy">
                      <RunStatusPill stage={run.stage} />
                    </span>
                  </p>
                  <Link href={`/autopilot/${task.id}`} className="btn-light mt-6 w-full">
                    {run.stage === "ready_for_review" || run.stage === "needs_input" ? "Review and sign" : "Open the run"} <ArrowRight size={16} />
                  </Link>
                  {["submitted", "in_progress_with_authority", "done"].includes(run.stage) && <SandboxNote className="mt-3 !text-[#9a9dc9]" />}
                </>
              ) : st === "completed" ? (
                <p className="font-display mt-2 text-[22px] font-semibold tracking-[-0.03em] text-white">This step is already done.</p>
              ) : blockedNow ? (
                <>
                  <h2 className="font-display mt-1.5 flex items-center gap-2 text-[24px] font-semibold tracking-[-0.035em] text-white">
                    <Lock size={18} /> Not yet
                  </h2>
                  <p className="mt-2 text-[14.5px] leading-relaxed text-[#c3c6f7]">
                    Autopilot can start once you finish{" "}
                    {missing.map((m, i) => (
                      <span key={m.id}>
                        {i > 0 && " and "}
                        <Link href={`/tasks/${m.id}`} className="font-semibold text-white underline underline-offset-4">
                          {m.title}
                        </Link>
                      </span>
                    ))}
                    .
                  </p>
                </>
              ) : (
                <>
                  <h2 className="font-display mt-1.5 text-[30px] font-semibold leading-[1.02] tracking-[-0.04em] text-white">Let Nomad handle it.</h2>
                  <p className="mt-3 text-[14.5px] leading-relaxed text-[#c3c6f7]">The agent pre-fills the form, checks your documents and finds an appointment. You review and sign. Nothing is submitted without you.</p>
                  <div className="mt-5 flex justify-center">
                    <FloatingCard amplitude={6}>
                      <Documents size={120} />
                    </FloatingCard>
                  </div>
                  <button
                    className="btn-light mt-2 w-full py-3.5"
                    onClick={() => {
                      if (plan === "compass") startTrial();
                      startRun(task.id);
                      router.push(`/autopilot/${task.id}`);
                    }}
                  >
                    {plan === "compass" ? "Start the 14-day trial and begin" : "Let Nomad handle it"} <ArrowRight size={16} />
                  </button>
                  {plan === "compass" && (
                    <Link href="/plans" className="mt-3 block text-center text-[13.5px] text-[#c3c6f7] underline underline-offset-4">
                      See the plans. This is a demo, no payment.
                    </Link>
                  )}
                </>
              )}
            </section>
          )}

          <section className="order-5 lg:order-none" aria-label="What comes before and after">
            <h2 className="font-display mb-4 text-[20px] font-semibold tracking-[-0.03em] text-ink">Where it sits on your route</h2>
            <ul className="relative space-y-3">
              <span className="absolute bottom-3 left-[8px] top-3 w-[2px] rounded-full bg-sunk" aria-hidden />
              {needs.map((x) => {
                const done = statusOf(statuses, x.id) === "completed";
                return (
                  <li key={x.id} className="relative flex items-center gap-3.5">
                    <span className={`relative z-10 grid h-[18px] w-[18px] shrink-0 place-items-center rounded-full ring-4 ring-[var(--bg)] ${done ? "bg-[#3dd68c] text-[#0a0b2e]" : "bg-sunk text-muted"}`}>{done ? <Check size={10} strokeWidth={3.4} /> : <Lock size={9} />}</span>
                    <Link href={`/tasks/${x.id}`} className="text-[15px] text-ink-2 hover:text-ink">
                      {x.title}
                    </Link>
                  </li>
                );
              })}
              <li className="relative flex items-center gap-3.5">
                <span className="relative z-10 h-[18px] w-[18px] shrink-0 rounded-full bg-gradient-to-br from-[#2330e8] to-[#6a5cff] ring-4 ring-[var(--bg)]" />
                <span className="text-[15.5px] font-semibold text-ink">{task.title}</span>
              </li>
              {unlocks.map((x) => (
                <li key={x.id} className="relative flex items-center gap-3.5">
                  <span className="relative z-10 h-[18px] w-[18px] shrink-0 rounded-full bg-sunk ring-4 ring-[var(--bg)]" />
                  <Link href={`/tasks/${x.id}`} className="text-[15px] text-ink-2 hover:text-ink">
                    {x.title}
                  </Link>
                </li>
              ))}
            </ul>
            {!needs.length && <p className="mt-3 text-[13.5px] text-muted">Nothing comes first, you can start now.</p>}
          </section>

          <div className="order-6 lg:order-none">
            <h2 className="font-display mb-3 text-[20px] font-semibold tracking-[-0.03em] text-ink">Official source</h2>
            <TaskSources task={task} />
            {task.lastVerified && task.verificationStatus === "verified" && <p className="mt-2 px-1 text-[13px] text-muted">Last checked on {longDate(task.lastVerified)}.</p>}
            {task.deadline && st !== "completed" && <p className="mt-4 px-1 text-[14px] text-ink-2">Deadline: {task.deadline}.</p>}
          </div>
        </aside>
      </div>
    </main>
  );
}
