"use client";

import Link from "next/link";
import { ArrowRight, Check, Lock } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { isBlocked, phaseLabel, unlocksOf } from "@/lib/content";
import { statusOf } from "@/lib/store";
import { STAGE_META, type AutopilotRun } from "@/lib/autopilot";
import { StatusBadge } from "@/components/ui";
import { IllustrationTile } from "@/components/illustrations";
import { Reveal } from "@/components/motion";
import type { Phase, Task, TaskStatus } from "@/lib/types";

const PHASES: Phase[] = ["before", "arrival", "settle", "return"];
const PHASE_NOTE: Record<Phase, string> = {
  before: "Sorted from home, before the flight",
  arrival: "What to do as soon as you land",
  settle: "Making the city yours",
  return: "For when you go back",
};

/**
 * The plan as a route. Phases are stops on a path, each procedure hangs off the path with its illustration,
 * and what unlocks what is written on the procedure itself ("Opens after...", "Unlocks...").
 */
export default function DependencyMap({
  tasks,
  all,
  statuses,
  runs,
  highlighted = [],
}: {
  /** Procedures to show (already filtered). */
  tasks: Task[];
  /** The whole checklist, to resolve names and dependencies. */
  all: Task[];
  statuses: Record<string, TaskStatus>;
  runs: Record<string, AutopilotRun>;
  highlighted?: string[];
}) {
  const reduce = useReducedMotion();
  const name = (id: string) => all.find((t) => t.id === id)?.title ?? id;
  let stop = 0;

  return (
    <div aria-label="Your route">
      {PHASES.map((ph) => {
        const list = tasks.filter((t) => t.phase === ph);
        if (!list.length) return null;
        stop++;
        const inPhase = all.filter((t) => t.phase === ph);
        const done = inPhase.filter((t) => statusOf(statuses, t.id) === "completed").length;
        const frac = inPhase.length ? done / inPhase.length : 0;
        const complete = frac === 1;
        return (
          <section key={ph} id={ph} className="relative scroll-mt-6 pb-12 pl-14 last:pb-0 sm:pl-16">
            {/* the path */}
            <span className="absolute bottom-0 left-[16.5px] top-0 w-[3px] rounded-full bg-sunk" aria-hidden />
            <motion.span
              className="absolute left-[16.5px] top-0 h-full w-[3px] origin-top rounded-full bg-gradient-to-b from-[#2330e8] to-[#6a5cff]"
              initial={reduce ? false : { scaleY: 0 }}
              whileInView={{ scaleY: frac }}
              viewport={{ once: true }}
              transition={{ duration: 1.1, ease: [0.2, 0.7, 0.2, 1] }}
              style={reduce ? { scaleY: frac } : undefined}
              aria-hidden
            />
            {/* the stop */}
            <span
              className={`absolute left-0 top-0 grid h-9 w-9 place-items-center rounded-full text-[14px] font-semibold ring-[6px] ring-[var(--bg)] ${
                complete ? "bg-gradient-to-br from-[#2330e8] to-[#6a5cff] text-white" : "bg-card text-ink shadow-[var(--shadow)]"
              }`}
              aria-hidden
            >
              {complete ? <Check size={16} strokeWidth={3} /> : stop}
            </span>

            <Reveal>
              <h2 className="display text-[28px] sm:text-[34px]">{phaseLabel[ph]}</h2>
              <p className="mt-1.5 text-[14.5px] text-muted">
                {PHASE_NOTE[ph]}. {done} of {inPhase.length} done.
              </p>
            </Reveal>

            <ul className="mt-5 space-y-1">
              {list.map((t) => {
                const st = statusOf(statuses, t.id);
                const blocked = st === "pending" && isBlocked(t, statuses);
                const waiting = t.dependsOn.filter((d) => statuses[d] !== "completed");
                const unlocks = unlocksOf(t, all);
                const run = runs[t.id];
                return (
                  <li key={t.id} className="relative">
                    <span
                      className={`absolute -left-[43px] top-1/2 h-[11px] w-[11px] -translate-y-1/2 rounded-full ring-[5px] ring-[var(--bg)] sm:-left-[51px] ${
                        st === "completed" ? "bg-[#3dd68c]" : st === "in_progress" ? "bg-[#6a5cff] shadow-[0_0_0_3px_rgba(106,92,255,.25)]" : "bg-sunk shadow-[inset_0_0_0_1.5px_var(--faint)]"
                      }`}
                      aria-hidden
                    />
                    <Reveal y={16}>
                      <Link href={`/tasks/${t.id}`} className="group -mx-3 flex items-center gap-4 rounded-[26px] px-3 py-3 transition hover:bg-card hover:shadow-[var(--shadow)] sm:gap-5">
                        <IllustrationTile task={t} size={76} className={`transition duration-300 group-hover:scale-105 ${blocked ? "opacity-50 saturate-50" : st === "completed" ? "opacity-80" : ""}`} />
                        <span className="min-w-0 flex-1">
                          <span className="flex items-center justify-between gap-3">
                            <span className={`block text-[17px] font-semibold leading-snug tracking-[-0.02em] ${st === "completed" ? "text-muted" : "text-ink"}`}>{t.title}</span>
                            <span className="hidden shrink-0 sm:block">
                              <StatusBadge status={st} blocked={blocked} />
                            </span>
                          </span>
                          {t.localName && <span className="block truncate text-[13.5px] text-muted">{t.localName}</span>}
                          <span className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] text-muted">
                            <span className="sm:hidden">
                              <StatusBadge status={st} blocked={blocked} />
                            </span>
                            {blocked && waiting.length > 0 ? (
                              <span className="inline-flex items-center gap-1.5">
                                <Lock size={12} /> Opens after {waiting.map(name).join(" and ")}
                              </span>
                            ) : (
                              st !== "completed" &&
                              unlocks.length > 0 && (
                                <span className="inline-flex items-center gap-1.5">
                                  <ArrowRight size={12} /> Unlocks {unlocks.map((u) => u.title).slice(0, 2).join(" and ")}
                                </span>
                              )
                            )}
                            {t.deadline && st !== "completed" && <span>Has a deadline</span>}
                            {run && <span>Autopilot: {STAGE_META[run.stage].label.toLowerCase()}</span>}
                            {highlighted.includes(t.id) && <span className="text-accent">Your assistant flagged this</span>}
                          </span>
                        </span>
                      </Link>
                    </Reveal>
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
