"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { use, useEffect } from "react";
import { ArrowLeft, ArrowRight, Bot, CalendarCheck, CalendarClock, Check, Clock, Euro, FileText, Lock, MessageCircle, PenLine, ShieldAlert, ShieldCheck } from "lucide-react";
import { getDestination, isBlocked, unlocksOf } from "@/lib/content";
import { statusOf, useApp } from "@/lib/store";
import RunStatusPill from "@/components/autopilot/RunStatusPill";
import { docIllustration, longDate } from "@/components/autopilot/helpers";
import { Lead, StatusBadge, TaskSources } from "@/components/ui";
import { illustrationForTask, illustrationNameForTask } from "@/components/illustrations";
import { FloatingCard, Reveal } from "@/components/motion";
import DocSlot from "@/components/documents/DocSlot";
import UploadZone from "@/components/documents/UploadZone";
import { NO_PROOF_STEPS, proofHint, proofType, removeDocument, useDocuments } from "@/lib/documents";

const AUTOPILOT_DOES = [
  { Icon: FileText, t: "Pre-fills the form" },
  { Icon: ShieldCheck, t: "Checks your documents" },
  { Icon: CalendarCheck, t: "Finds an appointment" },
  { Icon: PenLine, t: "You review and sign" },
];

export default function TaskDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { profile, checklist, statuses, completedOn, setStatus, runs, plan, startRun, startTrial } = useApp();
  const router = useRouter();
  const store = useDocuments();
  const proof = store.get(proofType(id));
  const proofStatus = proof?.status;
  const stNow = statuses[id] ?? "pending";
  // A verified proof ticks the step. The store itself refuses it while earlier steps are open.
  useEffect(() => {
    if (proofStatus === "verified" && stNow !== "completed") setStatus(id, "completed");
  }, [proofStatus, stNow, id, setStatus]);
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
  const facts: [string, string, typeof Clock][] = [
    ["Time", task.estimatedTime, Clock],
    ["Cost", task.cost, Euro],
    ["Deadline", task.deadline ?? "None", CalendarClock],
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
              <dl className="mt-7 max-w-[560px] space-y-3">
                {facts.map(([k, v, Icon]) => (
                  <div key={k} className="flex items-start gap-3">
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-card text-accent shadow-[var(--shadow)]">
                      <Icon size={16} aria-hidden />
                    </span>
                    <div className="min-w-0 pt-0.5">
                      <dt className="text-[12.5px] text-muted">{k}</dt>
                      <dd className="text-[15px] font-semibold leading-snug text-ink">{v}</dd>
                    </div>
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
            <Lead text={task.description} />
            {task.warning && (
              <p className="flex max-w-[60ch] gap-3 rounded-2xl bg-stamp-soft px-4 py-3 text-[14.5px] leading-relaxed text-ink">
                <ShieldAlert size={18} className="mt-0.5 shrink-0 text-stamp" />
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
                    <span className="fig relative z-10 grid h-9 w-9 shrink-0 place-items-center rounded-full bg-gradient-to-br from-blue to-violet text-[15px] !text-white shadow-[0_8px_18px_-8px_rgba(58,54,235,.7)]">{i + 1}</span>
                    <span className="pt-1 text-[16.5px] leading-snug text-ink">{s}</span>
                  </li>
                </Reveal>
              ))}
            </ol>
          </section>

          {task.documentsNeeded.length > 0 && (
            <section className="order-4 lg:order-none" aria-label="Documents">
              <div className="mb-5 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                <h2 className="font-display text-[26px] font-semibold tracking-[-0.035em] text-ink">What to bring</h2>
                <span className="flex items-center gap-1.5 text-[13px] text-muted">
                  <ShieldCheck size={13} className="text-ok" /> Checked and kept in your wallet
                </span>
              </div>
              <ul className="grid gap-x-8 sm:grid-cols-2">
                {task.documentsNeeded.map((d) => (
                  <li key={d}>
                    <DocSlot docType={d} label={d} record={store.get(d)} art={docIllustration(d)} />
                  </li>
                ))}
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

          <section className="order-8 lg:order-none lg:max-w-xl" aria-label="Finish this step">
            {st !== "completed" ? (
              NO_PROOF_STEPS.has(task.id) ? (
                <div className="flex flex-col gap-3 sm:flex-row">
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
                </div>
              ) : (
                <>
                  <h2 className="font-display mb-1 text-[26px] font-semibold tracking-[-0.035em] text-ink">Done with this step?</h2>
                  <p className="mb-5 text-[14.5px] leading-relaxed text-muted">Upload {proofHint(task)}. Nomad ticks the step.</p>
                  <UploadZone
                    docType={proofType(task.id)}
                    label="Your proof"
                    record={proof}
                    disabled={blockedNow}
                    art={illustrationNameForTask(task)}
                    title="Drop your proof here"
                    hint="A photo or a PDF works."
                  />
                  <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2">
                    {st === "pending" && (
                      <button className="btn-ghost" onClick={() => setStatus(task.id, "in_progress")} disabled={blockedNow}>
                        Start
                      </button>
                    )}
                    {blockedNow && first && (
                      <Link href={`/tasks/${first.id}`} className="btn-primary">
                        Go to {first.title} <ArrowRight size={16} />
                      </Link>
                    )}
                    <button
                      className="text-[14px] font-medium text-muted underline underline-offset-4 transition hover:text-ink disabled:opacity-40"
                      onClick={() => setStatus(task.id, "completed")}
                      disabled={blockedNow}
                      aria-describedby={blockedNow ? "blocked-why" : undefined}
                    >
                      Mark as done without proof
                    </button>
                  </div>
                </>
              )
            ) : (
              <>
                {proof ? (
                  <DocSlot docType={proofType(task.id)} label="Your proof" record={proof} art={illustrationNameForTask(task)} />
                ) : (
                  !NO_PROOF_STEPS.has(task.id) && <DocSlot docType={proofType(task.id)} label="Add your proof" art={illustrationNameForTask(task)} hint={`A photo of ${proofHint(task)}, if you want to keep it.`} />
                )}
                <button
                  className="btn-ghost mt-4"
                  onClick={async () => {
                    // The proof goes first, otherwise a verified proof would tick the step again.
                    if (proof) await removeDocument(proof.id);
                    setStatus(task.id, "pending");
                  }}
                >
                  Undo
                </button>
              </>
            )}
          </section>
          {blockedNow && (
            <p id="blocked-why" className="order-9 flex items-center gap-1.5 text-[14px] text-muted lg:order-none">
              <Lock size={13} className="shrink-0" /> Locked until you finish {missing.map((m) => m.title).join(" and ")}.
            </p>
          )}
        </div>

        <aside className="contents lg:sticky lg:top-6 lg:flex lg:flex-col lg:gap-10">
          {task.doneForYouAvailable && (
            <section className="card order-2 p-6 sm:p-7 lg:order-none" aria-label="Autopilot">
              <p className="text-[13px] font-medium text-ink-2">Autopilot</p>
              {run ? (
                <>
                  <h2 className="font-display mt-1.5 text-[28px] font-semibold leading-[1.05] tracking-[-0.04em] text-ink">Nomad is on it.</h2>
                  <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-[14.5px] text-ink-2">
                    <span className="text-ink">{run.formCode}</span>
                    <span>
                      <RunStatusPill stage={run.stage} />
                    </span>
                  </p>
                  <Link href={`/autopilot/${task.id}`} className="btn-primary mt-6 w-full">
                    {run.stage === "ready_for_review" || run.stage === "needs_input" ? "Review and sign" : "Open the run"} <ArrowRight size={16} />
                  </Link>
                </>
              ) : st === "completed" ? (
                <p className="font-display mt-2 text-[22px] font-semibold tracking-[-0.03em] text-ink">This step is already done.</p>
              ) : blockedNow ? (
                <>
                  <h2 className="font-display mt-1.5 flex items-center gap-2 text-[24px] font-semibold tracking-[-0.035em] text-ink">
                    <Lock size={18} /> Not yet
                  </h2>
                  <p className="mt-2 text-[14.5px] leading-relaxed text-ink-2">
                    Autopilot can start once you finish{" "}
                    {missing.map((m, i) => (
                      <span key={m.id}>
                        {i > 0 && " and "}
                        <Link href={`/tasks/${m.id}`} className="font-semibold text-ink underline underline-offset-4">
                          {m.title}
                        </Link>
                      </span>
                    ))}
                    .
                  </p>
                </>
              ) : (
                <>
                  <h2 className="font-display mt-1.5 text-[30px] font-semibold leading-[1.02] tracking-[-0.04em] text-ink">Let Nomad handle it.</h2>
                  <ul className="mt-5 space-y-2.5">
                    {AUTOPILOT_DOES.map(({ Icon, t }) => (
                      <li key={t} className="flex items-center gap-3 text-[14.5px] text-ink">
                        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-accent-soft text-accent">
                          <Icon size={15} />
                        </span>
                        {t}
                      </li>
                    ))}
                  </ul>
                  <p className="mt-4 flex items-center gap-1.5 text-[13px] text-muted">
                    <Lock size={12} /> Nothing is submitted without you
                  </p>
                  <button
                    className="btn-primary mt-2 w-full py-3.5"
                    onClick={() => {
                      if (plan === "compass") startTrial();
                      startRun(task.id);
                      router.push(`/autopilot/${task.id}`);
                    }}
                  >
                    {plan === "compass" ? "Start the 14-day trial and begin" : "Let Nomad handle it"} <ArrowRight size={16} />
                  </button>
                  {plan === "compass" && (
                    <Link href="/plans" className="mt-3 block text-center text-[13.5px] text-ink-2 underline underline-offset-4">
                      See the plans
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
                    <span className={`relative z-10 grid h-[18px] w-[18px] shrink-0 place-items-center rounded-full ring-4 ring-[var(--bg)] ${done ? "bg-mint text-[#0a0b2e]" : "bg-sunk text-muted"}`}>{done ? <Check size={10} strokeWidth={3.4} /> : <Lock size={9} />}</span>
                    <Link href={`/tasks/${x.id}`} className="text-[15px] text-ink-2 hover:text-ink">
                      {x.title}
                    </Link>
                  </li>
                );
              })}
              <li className="relative flex items-center gap-3.5">
                <span className="relative z-10 h-[18px] w-[18px] shrink-0 rounded-full bg-gradient-to-br from-blue to-violet ring-4 ring-[var(--bg)]" />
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
          </div>
        </aside>
      </div>
    </main>
  );
}
