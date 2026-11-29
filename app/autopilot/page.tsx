"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Clock, Lock } from "lucide-react";
import { useApp } from "@/lib/store";
import { isBlocked } from "@/lib/content";
import { STAGE_META, type AutopilotRun, type StageGroup } from "@/lib/autopilot";
import { StatusText, type StatusTone } from "@/components/ui";
import { IllustrationTile, PlaneRoute } from "@/components/illustrations";
import { CountUp, FloatingCard, Reveal, RevealGroup } from "@/components/motion";
import { dayMonth } from "@/components/autopilot/helpers";

const GROUPS: { id: StageGroup; title: string; tone: StatusTone }[] = [
  { id: "you", title: "Waiting for you", tone: "warn" },
  { id: "nomad", title: "Nomad is on it", tone: "accent" },
  { id: "authority", title: "With the authority", tone: "accent" },
  { id: "done", title: "Finished", tone: "ok" },
];

function nextAction(r: AutopilotRun): string {
  switch (r.stage) {
    case "needs_input":
      return r.expert?.decision === "changes" ? "The expert asked for changes" : "A few details are missing";
    case "ready_for_review":
      return "Ready for you to review and sign";
    case "expert_review":
      return `${r.expert?.name ?? "An expert"} is checking it`;
    case "submitted":
      return "Waiting for the authority to acknowledge it";
    case "in_progress_with_authority":
      return "The authority is processing it";
    case "done":
      return "Completed";
    default:
      return "Nomad is preparing it";
  }
}

export default function AutopilotQueue() {
  const router = useRouter();
  const { profile, checklist, statuses, runs, plan, planPayer, trialEndsOn, startRun, startTrial, setPlan } = useApp();
  if (!profile) return null;

  const list = Object.values(runs).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  const available = checklist.filter((t) => t.doneForYouAvailable && !runs[t.id] && statuses[t.id] !== "completed");
  const hours = (ids: string[]) => ids.reduce((n, id) => n + (checklist.find((t) => t.id === id)?.hoursSavedEstimate ?? 0), 0);
  const saved = hours(list.map((r) => r.taskId));
  const paid = plan !== "compass";

  const start = (id: string) => {
    if (!paid) startTrial();
    startRun(id);
    router.push(`/autopilot/${id}`);
  };

  return (
    <main className="pb-28 lg:pb-12">
      <div className="px-4 pt-5 sm:px-5 lg:pt-8">
        <section className="spotlight navy px-6 pb-8 pt-6 sm:px-10 sm:pb-10 sm:pt-8">
          <Link href="/home" className="inline-flex items-center gap-1.5 text-[13.5px] font-medium text-lavender transition hover:text-white">
            <ArrowRight size={14} className="rotate-180" /> Home
          </Link>
          <div className="mt-6 grid items-center gap-6 sm:grid-cols-[1fr_auto]">
            <div>
              <h1 className="display text-[36px] !text-white sm:text-[48px] lg:text-[56px]">Nomad handles the paperwork.</h1>
              <ol className="mt-5 flex flex-wrap items-center gap-2 text-[13.5px] font-medium text-white/90" aria-label="How Autopilot works">
                {["Nomad prepares", "You review", "You sign"].map((t, i) => (
                  <li key={t} className="inline-flex items-center gap-2">
                    {i > 0 && <ArrowRight size={13} className="text-lavender" aria-hidden />}
                    <span className="rounded-full bg-white/10 px-3 py-1.5">{t}</span>
                  </li>
                ))}
              </ol>
              <div className="mt-6 flex flex-wrap items-end gap-x-10 gap-y-4">
                <div>
                  <p className="fig text-[40px] leading-none !text-white">
                    <CountUp to={list.length} />
                  </p>
                  <p className="mt-1.5 text-[13.5px] text-lavender">{list.length === 1 ? "procedure started" : "procedures started"}</p>
                </div>
                <div>
                  <p className="fig text-[40px] leading-none !text-white">
                    about <CountUp to={saved} /> h
                  </p>
                  <p className="mt-1.5 text-[13.5px] text-lavender">saved (estimate)</p>
                </div>
              </div>
            </div>
            <FloatingCard className="hidden sm:block" amplitude={10}>
              <PlaneRoute size={210} />
            </FloatingCard>
          </div>
        </section>
      </div>

      <div className="mx-auto mt-10 max-w-4xl space-y-12 px-5 lg:mt-14">
        {!paid ? (
          <Reveal>
            <section className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="max-w-[52ch]">
                <h2 className="font-display text-[22px] font-semibold tracking-[-0.03em] text-ink">You are on Compass.</h2>
                <p className="mt-1.5 text-[15px] text-ink-2">Try Autopilot free for 14 days.</p>
              </div>
              <div className="flex shrink-0 gap-2.5">
                <button className="btn-primary" onClick={() => startTrial()}>
                  Start 14-day trial
                </button>
                <Link href="/plans" className="btn-ghost">
                  Plans
                </Link>
              </div>
            </section>
          </Reveal>
        ) : (
          <p className="text-[14px] text-muted">
            You are on {plan === "first-class" ? "First Class" : "Autopilot"}
            {planPayer && planPayer !== "self" ? `, paid by your ${planPayer}` : ""}
            {trialEndsOn ? `, free trial until ${dayMonth(trialEndsOn)}` : ""}.{" "}
            <Link href="/plans" className="font-medium text-accent underline underline-offset-4">
              Change plan
            </Link>
            {plan === "autopilot" && (
              <>
                {" "}
                <button className="font-medium text-accent underline underline-offset-4" onClick={() => setPlan("first-class")}>
                  Add an expert with First Class
                </button>
              </>
            )}
          </p>
        )}

        {list.length === 0 && <p className="text-[15px] text-ink-2">Nothing running yet. Pick one below.</p>}

        {GROUPS.map((g) => {
          const items = list.filter((r) => STAGE_META[r.stage].group === g.id);
          if (!items.length) return null;
          return (
            <section key={g.id}>
              <Reveal>
                <h2 className="font-display mb-5 text-[24px] font-semibold tracking-[-0.035em] text-ink">{g.title}</h2>
              </Reveal>
              <RevealGroup className="space-y-2" stagger={0.07} y={14}>
                {items.map((r) => (
                  <Reveal key={r.taskId}>
                    <Link href={`/autopilot/${r.taskId}`} className="group -mx-3 flex items-center gap-4 rounded-[24px] px-3 py-3 transition hover:bg-card hover:shadow-[var(--shadow)] sm:gap-5">
                      <IllustrationTile task={r.taskId} size={72} />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[17px] font-semibold tracking-[-0.02em] text-ink">{r.taskTitle}</p>
                        <p className="mt-0.5 truncate text-[14px] text-muted">{nextAction(r)}</p>
                        <StatusText tone={g.tone} className="mt-1.5 sm:hidden">
                          {STAGE_META[r.stage].label}
                        </StatusText>
                      </div>
                      <StatusText tone={g.tone} className="hidden sm:inline-flex">
                        {STAGE_META[r.stage].label}
                      </StatusText>
                      <ArrowRight size={18} className="shrink-0 text-faint transition group-hover:translate-x-1 group-hover:text-ink" />
                    </Link>
                  </Reveal>
                ))}
              </RevealGroup>
            </section>
          );
        })}

        {available.length > 0 && (
          <section>
            <Reveal>
              <h2 className="font-display mb-5 text-[24px] font-semibold tracking-[-0.035em] text-ink">Nomad can prepare</h2>
              
            </Reveal>
            <RevealGroup className="space-y-2" stagger={0.06} y={14}>
              {available.map((t) => {
                const blocked = isBlocked(t, statuses);
                return (
                  <Reveal key={t.id}>
                    <div className="-mx-3 flex items-center gap-4 rounded-[24px] px-3 py-3 sm:gap-5">
                      <IllustrationTile task={t} size={64} className={blocked ? "opacity-50" : ""} />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[16px] font-semibold tracking-[-0.02em] text-ink">{t.title}</p>
                        <p className="mt-0.5 flex items-center gap-2 text-[13.5px] text-muted">
                          <span className="truncate">{t.localName ?? t.category}</span>
                          {t.hoursSavedEstimate ? (
                            <span className="chip shrink-0 !py-0.5" title="Time saved, our estimate">
                              <Clock size={12} /> ~{t.hoursSavedEstimate} h
                            </span>
                          ) : null}
                        </p>
                      </div>
                      {blocked ? (
                        <Link href={`/tasks/${t.id}`} className="inline-flex shrink-0 items-center gap-1.5 text-[13px] text-muted hover:text-ink">
                          <Lock size={12} /> After earlier steps
                        </Link>
                      ) : (
                        <button className="btn-ghost shrink-0" onClick={() => start(t.id)}>
                          {paid ? "Let Nomad handle it" : "Try it"}
                        </button>
                      )}
                    </div>
                  </Reveal>
                );
              })}
            </RevealGroup>
          </section>
        )}
      </div>
    </main>
  );
}
