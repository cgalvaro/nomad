"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { useApp } from "@/lib/store";
import { formatDate, isBlocked } from "@/lib/content";
import { STAGE_META, type AutopilotRun, type StageGroup } from "@/lib/autopilot";
import { Header } from "@/components/ui";
import RunStatusPill from "@/components/autopilot/RunStatusPill";

const GROUPS: { id: StageGroup; title: string; empty: string }[] = [
  { id: "you", title: "Needs you", empty: "Nothing waiting for you." },
  { id: "nomad", title: "Nomad is handling", empty: "Nothing in preparation." },
  { id: "authority", title: "With the authority", empty: "Nothing submitted yet." },
  { id: "done", title: "Done", empty: "No finished procedures yet." },
];

function nextAction(r: AutopilotRun): string {
  switch (r.stage) {
    case "needs_input":
      return r.expert?.decision === "changes" ? "Expert asked for changes" : "Complete the missing items";
    case "ready_for_review":
      return "Review and sign";
    case "expert_review":
      return `${r.expert?.name ?? "Expert"} is checking it`;
    case "submitted":
      return "Waiting for the authority";
    case "in_progress_with_authority":
      return "Authority is processing it";
    case "done":
      return "Completed";
    default:
      return "Preparing";
  }
}

export default function AutopilotQueue() {
  const router = useRouter();
  const { profile, checklist, statuses, runs, plan, planPayer, trialEndsOn, startRun, startTrial, setPlan } = useApp();
  if (!profile) return null;

  const list = Object.values(runs).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  const available = checklist.filter((t) => t.doneForYouAvailable && !runs[t.id] && statuses[t.id] !== "completed");
  const hours = (ids: string[]) => ids.reduce((n, id) => n + (checklist.find((t) => t.id === id)?.hoursSavedEstimate ?? 0), 0);
  const doneHours = hours(list.filter((r) => r.stage === "done").map((r) => r.taskId));
  const activeHours = hours(list.filter((r) => r.stage !== "done").map((r) => r.taskId));
  const paid = plan !== "compass";

  const start = (id: string) => {
    if (!paid) startTrial();
    startRun(id);
    router.push(`/autopilot/${id}`);
  };

  return (
    <main>
      <Header
        back="/home"
        eyebrow="Autopilot"
        title="Nomad handles the paperwork"
        subtitle="The agent prepares each procedure end to end. Nothing is submitted until you approve and sign."
      />
      <div className="space-y-8 px-5 pb-10 lg:max-w-4xl">
        {!paid ? (
          <section className="card flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="eyebrow">Compass plan</p>
              <p className="mt-1 text-[15px] font-semibold">You see every step. Autopilot does them with you.</p>
              <p className="mt-1 text-[13px] text-ink-2">Try Autopilot free for 14 days, or compare plans. Demo: no payment is taken.</p>
            </div>
            <div className="flex shrink-0 gap-2">
              <button className="btn-primary" onClick={() => startTrial()}>
                Start 14-day trial
              </button>
              <Link href="/plans" className="btn-ghost">
                Plans
              </Link>
            </div>
          </section>
        ) : (
          <p className="font-mono text-[11px] text-ink-3">
            Plan: {plan === "first-class" ? "First Class" : "Autopilot"}
            {planPayer && planPayer !== "self" ? ` · paid by your ${planPayer}` : ""}
            {trialEndsOn ? ` · trial until ${formatDate(trialEndsOn)}` : ""} ·{" "}
            <Link href="/plans" className="text-accent underline underline-offset-2">
              change
            </Link>
            {plan === "autopilot" && (
              <>
                {" "}
                ·{" "}
                <button className="text-accent underline underline-offset-2" onClick={() => setPlan("first-class")}>
                  add an expert (First Class)
                </button>
              </>
            )}
          </p>
        )}

        <div className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line">
          <div className="bg-card p-4">
            <p className="font-mono text-[28px] leading-none tabular-nums">{list.length}</p>
            <p className="eyebrow mt-2">Procedures started</p>
          </div>
          <div className="bg-card p-4">
            <p className="font-mono text-[28px] leading-none tabular-nums">~{doneHours + activeHours} h</p>
            <p className="eyebrow mt-2">Time saved · estimate</p>
            <p className="mt-1 text-[11.5px] text-ink-3">Based on our per-procedure estimate, not measured.</p>
          </div>
        </div>

        {list.length === 0 ? (
          <p className="text-[14px] text-ink-2">No procedure is running yet. Pick one below and Nomad starts preparing it.</p>
        ) : (
          GROUPS.map((g) => {
            const items = list.filter((r) => STAGE_META[r.stage].group === g.id);
            if (!items.length) return null;
            return (
              <section key={g.id}>
                <h2 className="eyebrow mb-3 px-1">
                  {g.title} <span className="font-mono text-ink-3">· {items.length}</span>
                </h2>
                <ul className="card divide-y divide-line overflow-hidden">
                  {items.map((r) => (
                    <li key={r.taskId}>
                      <Link href={`/autopilot/${r.taskId}`} className="flex items-center gap-4 px-4 py-4 transition hover:bg-hover">
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-[15px] font-semibold">{r.taskTitle}</p>
                          <p className="mt-0.5 truncate font-mono text-[11px] text-ink-3">
                            {r.formCode} · {nextAction(r)}
                          </p>
                        </div>
                        <RunStatusPill stage={r.stage} />
                        <ArrowRight size={15} className="hidden shrink-0 text-ink-3 sm:block" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            );
          })
        )}

        {available.length > 0 && (
          <section>
            <h2 className="eyebrow mb-3 px-1">Nomad can prepare</h2>
            <ul className="card divide-y divide-line overflow-hidden">
              {available.map((t) => (
                <li key={t.id} className="flex items-center gap-4 px-4 py-3.5">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[14.5px] font-semibold">{t.title}</p>
                    <p className="truncate font-mono text-[11px] text-ink-3">
                      {t.localName ?? t.category}
                      {t.hoursSavedEstimate ? ` · ~${t.hoursSavedEstimate} h saved (estimate)` : ""}
                    </p>
                  </div>
                  {isBlocked(t, statuses) ? (
                    <Link href={`/tasks/${t.id}`} className="shrink-0 text-[12px] text-muted">
                      Needs earlier steps first
                    </Link>
                  ) : (
                    <button className="btn-ghost shrink-0" onClick={() => start(t.id)}>
                      {paid ? "Let Nomad handle it" : "Try it"}
                    </button>
                  )}
                </li>
              ))}
            </ul>
          </section>
        )}
        <p className="font-mono text-[10.5px] text-ink-3">Sandbox · nothing is sent to any authority</p>
      </div>
    </main>
  );
}
