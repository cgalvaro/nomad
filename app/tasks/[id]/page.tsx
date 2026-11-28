"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { use, useState } from "react";
import { ArrowRight, Check, Clock3, Lock, MessageCircle, ShieldAlert, Bot } from "lucide-react";
import { formatDate, getDestination, isBlocked, unlocksOf } from "@/lib/content";
import { statusOf, useApp } from "@/lib/store";
import RunStatusPill, { SandboxNote } from "@/components/autopilot/RunStatusPill";
import { Header, StatusBadge, Tabs, TaskSources } from "@/components/ui";

type Tab = "Summary" | "Documents" | "Help";

export default function TaskDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { profile, checklist, statuses, completedOn, setStatus, runs, plan, startRun, startTrial } = useApp();
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("Summary");
  const [checked, setChecked] = useState<string[]>([]);
  if (!profile) return null;
  const task = checklist.find((t) => t.id === id);
  if (!task)
    return (
      <main>
        <Header title="Not in your checklist" back="/tasks" subtitle="This step does not apply to your profile." />
      </main>
    );
  const dest = getDestination(profile.destinationId);
  const st = statusOf(statuses, task.id);
  const blocked = isBlocked(task, statuses);
  const needs = task.dependsOn.map((d) => checklist.find((t) => t.id === d)!).filter(Boolean);
  const unlocks = unlocksOf(task, checklist);
  const n = checklist.indexOf(task) + 1;
  const run = runs[task.id];
  const missing = needs.filter((x) => statusOf(statuses, x.id) !== "completed");
  const blockedNow = st !== "completed" && missing.length > 0;
  const first = missing[0];

  return (
    <main>
      <Header back="/tasks" eyebrow={`Step ${String(n).padStart(2, "0")} · ${task.category}`} title={task.title} right={st === "completed" ? <span className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-ink-2"><Check size={13} strokeWidth={2.6} /> Done</span> : <StatusBadge status={st} blocked={blockedNow && st === "pending"} />} />
      {/* Mobile: one column in the order below. Desktop: content left, ticket + sources right (sticky). */}
      <div className="flex flex-col gap-5 px-5 lg:grid lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start lg:gap-12">
        <div className="contents lg:flex lg:flex-col lg:gap-5">
          {task.localName && <p className="order-1 -mt-3 text-[13.5px] text-muted lg:order-none">{task.localName}</p>}

          {st === "completed" && (
            <div className="card order-2 flex items-center gap-3 p-4 lg:order-none">
              <span className="grid h-8 w-8 place-items-center rounded-full border border-line-2 text-ink">
                <Check size={16} strokeWidth={2.6} />
              </span>
              <div>
                <p className="text-[15px] font-semibold text-ink">Done. One less thing.</p>
                {completedOn[task.id] && <p className="tnum font-mono text-[11.5px] text-muted">Completed on {formatDate(completedOn[task.id])}</p>}
              </div>
            </div>
          )}

          {task.warning && (
            <div className="order-5 flex gap-3 rounded-[22px] border border-stamp/30 bg-stamp-soft p-4 text-[13.5px] font-semibold text-stamp lg:order-none">
              <ShieldAlert size={18} className="shrink-0" /> {task.warning}
            </div>
          )}

          <div className="order-6 lg:order-none">
            <Tabs<Tab> options={["Summary", "Documents", "Help"]} value={tab} onChange={setTab} />
          </div>

          <div className="order-7 lg:order-none">
            {tab === "Summary" && (
              <section className="space-y-5">
                <p className="display text-[19px] font-medium leading-[1.4] tracking-[-0.01em] text-ink lg:text-[22px]">{task.description}</p>
                <div>
                  <p className="eyebrow mb-3">Next steps</p>
                  <ol className="space-y-3">
                    {task.steps.map((s, i) => (
                      <li key={s} className="flex gap-3 text-[14.5px] lg:text-[15.5px]">
                        <span className="font-mono text-[12px] text-accent">{String(i + 1).padStart(2, "0")}</span>
                        <span>{s}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              </section>
            )}

            {tab === "Documents" && (
              <section className="card divide-y divide-line">
                {task.documentsNeeded.map((d) => {
                  const on = checked.includes(d);
                  return (
                    <button key={d} onClick={() => setChecked(on ? checked.filter((x) => x !== d) : [...checked, d])} className="flex w-full items-center gap-3 px-4 py-3.5 text-left text-[14px]" aria-pressed={on}>
                      <span className={`grid h-5 w-5 shrink-0 place-items-center rounded-md border ${on ? "border-ink bg-ink text-paper" : "border-line"}`}>{on && <Check size={12} strokeWidth={3} />}</span>
                      <span className={on ? "text-ink-3 line-through" : ""}>{d}</span>
                    </button>
                  );
                })}
              </section>
            )}

            {tab === "Help" && (
              <section className="space-y-2">
                <Link href={`/chat/assistant?q=${encodeURIComponent(`What do I need for: ${task.title}?`)}`} className="card flex items-center gap-3 p-4 hover:border-ink">
                  <Bot size={18} className="text-accent" />
                  <span className="flex-1 text-[14px] font-semibold">Ask the assistant about this step</span>
                  <ArrowRight size={16} className="text-ink-3" />
                </Link>
                <Link href="/chat" className="card flex items-center gap-3 p-4 hover:border-ink">
                  <MessageCircle size={18} className="text-accent" />
                  <span className="flex-1 text-[14px] font-semibold">Talk to a mentor or the international office</span>
                  <ArrowRight size={16} className="text-ink-3" />
                </Link>
                {task.category === "Accommodation" && (
                  <div className="rounded-[22px] border border-stamp/30 bg-stamp-soft p-4 text-[13.5px] text-ink">
                    <p className="eyebrow mb-2 !text-stamp">Scam red flags · {dest.city}</p>
                    <ul className="space-y-2">
                      {dest.housingAlert.map((a) => (
                        <li key={a} className="flex gap-2">
                          <span className="text-stamp">—</span>
                          {a}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </section>
            )}
          </div>

          <div className="order-8 flex gap-2 pt-2 lg:order-none lg:max-w-md">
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
            <p id="blocked-why" className="order-9 flex items-center gap-1.5 text-[12.5px] text-muted lg:order-none">
              <Lock size={12} className="shrink-0" /> Locked until you finish {missing.map((m) => m.title).join(" and ")}.
            </p>
          )}
        </div>

        <aside className="contents lg:sticky lg:top-6 lg:flex lg:flex-col lg:gap-5">
          {/* Ticket stub: needs / unlocks */}
          <section className="card order-3 overflow-hidden lg:order-none">
            <div className="grid grid-cols-2 divide-x divide-dashed divide-line">
              <div className="p-4">
                <p className="eyebrow mb-2">Needs first</p>
                {needs.length ? (
                  needs.map((x) => (
                    <Link key={x.id} href={`/tasks/${x.id}`} className="mb-1 flex items-center gap-1.5 text-[13px] font-semibold hover:text-accent">
                      {statusOf(statuses, x.id) === "completed" ? <Check size={13} className="text-ok" /> : <Lock size={12} className="text-stamp" />}
                      {x.title}
                    </Link>
                  ))
                ) : (
                  <p className="text-[13px] text-ink-2">Nothing — start now</p>
                )}
              </div>
              <div className="p-4">
                <p className="eyebrow mb-2">Unlocks</p>
                {unlocks.length ? (
                  unlocks.map((x) => (
                    <Link key={x.id} href={`/tasks/${x.id}`} className="mb-1 flex items-center gap-1.5 text-[13px] font-semibold hover:text-accent">
                      <ArrowRight size={13} className="text-accent" />
                      {x.title}
                    </Link>
                  ))
                ) : (
                  <p className="text-[13px] text-ink-3">—</p>
                )}
              </div>
            </div>
            <div className="perf" />
            <dl className="grid grid-cols-3 gap-2 p-4">
              {[
                ["Time", task.estimatedTime],
                ["Cost", task.cost],
                ["Deadline", task.deadline ?? "—"],
              ].map(([k, v]) => (
                <div key={k}>
                  <dt className="eyebrow">{k}</dt>
                  <dd className={`mt-1 text-[12.5px] font-semibold leading-snug ${k === "Deadline" && task.deadline ? "text-stamp" : ""}`}>{v}</dd>
                </div>
              ))}
            </dl>
          </section>

          <div className="order-4 lg:order-none">
            <TaskSources task={task} />
          </div>

          {task.doneForYouAvailable && (
            <section className="card order-10 p-5 lg:order-none" aria-label="Autopilot">
              <p className="eyebrow">Autopilot</p>
              {run ? (
                <>
                  <div className="mt-2 flex items-center justify-between gap-3">
                    <p className="text-[15px] font-semibold">{run.formCode}</p>
                    <RunStatusPill stage={run.stage} />
                  </div>
                  <Link href={`/autopilot/${task.id}`} className="btn-primary mt-4 w-full">
                    {run.stage === "ready_for_review" || run.stage === "needs_input" ? "Review and sign" : "Open the run"}
                  </Link>
                  {["submitted", "in_progress_with_authority", "done"].includes(run.stage) && <SandboxNote className="mt-3" />}
                </>
              ) : st === "completed" ? (
                <p className="mt-2 text-[13.5px] text-ink-2">This step is already done.</p>
              ) : blockedNow ? (
                <div className="mt-2">
                  <p className="flex items-center gap-1.5 text-[15px] font-semibold text-muted">
                    <Lock size={14} /> Unavailable for now
                  </p>
                  <p className="mt-1 text-[13px] text-ink-2">
                    Autopilot can start once you finish{" "}
                    {missing.map((m, i) => (
                      <span key={m.id}>
                        {i > 0 && " and "}
                        <Link href={`/tasks/${m.id}`} className="font-semibold text-accent underline underline-offset-2">
                          {m.title}
                        </Link>
                      </span>
                    ))}
                    .
                  </p>
                </div>
              ) : (
                <>
                  <p className="mt-2 text-[15px] font-semibold">Let Nomad handle it</p>
                  <p className="mt-1 text-[13px] text-ink-2">The agent pre-fills the form, checks your documents and finds an appointment. You review and sign. Nothing is submitted without you.</p>
                  <button
                    className="btn-primary mt-4 w-full"
                    disabled={blockedNow}
                    onClick={() => {
                      if (plan === "compass") startTrial();
                      startRun(task.id);
                      router.push(`/autopilot/${task.id}`);
                    }}
                  >
                    {plan === "compass" ? "Start 14-day trial and begin" : "Let Nomad handle it"}
                  </button>
                  {plan === "compass" && (
                    <Link href="/plans" className="mt-3 block font-mono text-[11px] text-ink-3 underline underline-offset-4">
                      See plans · demo, no payment
                    </Link>
                  )}
                </>
              )}
            </section>
          )}
          {task.deadline && st !== "completed" && (
            <p className="order-11 flex items-center justify-center gap-1.5 pb-2 font-mono text-[11px] text-stamp lg:order-none">
              <Clock3 size={11} /> {task.deadline}
            </p>
          )}
        </aside>
      </div>
    </main>
  );
}
