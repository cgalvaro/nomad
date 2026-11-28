"use client";

import Link from "next/link";
import { Check, Lock } from "lucide-react";
import { isBlocked } from "@/lib/content";
import { statusOf } from "@/lib/store";
import type { Task, TaskStatus } from "@/lib/types";

/**
 * Flow of the plan: each column is a stage; a step only appears after the steps it needs.
 * Read left to right. Hairline connectors; accent marks what is done.
 */
export default function DependencyMap({ tasks, statuses }: { tasks: Task[]; statuses: Record<string, TaskStatus> }) {
  const level: Record<string, number> = {};
  for (const t of tasks) level[t.id] = t.dependsOn.length ? Math.max(...t.dependsOn.map((d) => (level[d] ?? 0) + 1)) : 0;
  const maxL = Math.max(0, ...Object.values(level));
  const cols = Array.from({ length: maxL + 1 }, (_, i) => tasks.filter((t) => level[t.id] === i)).filter((c) => c.length);

  return (
    <section className="card overflow-hidden" aria-label="What unlocks what">
      <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-3">
        <h2 className="eyebrow">What unlocks what</h2>
        <span className="flex items-center gap-3 font-mono text-[10px] uppercase tracking-wider text-muted">
          <span className="flex items-center gap-1.5">
            <i className="h-2 w-2 rounded-full bg-accent" /> done
          </span>
          <span className="flex items-center gap-1.5">
            <i className="h-2 w-2 rounded-full border border-dashed border-faint" /> locked
          </span>
        </span>
      </div>
      <div className="overflow-x-auto p-4">
        <div className="flex min-w-max items-stretch">
          {cols.map((col, i) => (
            <div key={i} className="flex items-stretch">
              <div className="flex w-[148px] flex-col gap-2">
                <span className="tnum font-mono text-[10px] uppercase tracking-[0.1em] text-faint">{i === 0 ? "Start" : `Then · ${String(i + 1).padStart(2, "0")}`}</span>
                {col.map((t) => {
                  const s = statusOf(statuses, t.id);
                  const locked = s === "pending" && isBlocked(t, statuses);
                  const cls =
                    s === "completed"
                      ? "border-accent/30 bg-accent-soft text-ink"
                      : s === "in_progress"
                        ? "border-accent bg-card text-ink"
                        : locked
                          ? "border-dashed border-line-2 bg-transparent text-muted"
                          : "border-line bg-card text-ink hover:border-line-2";
                  return (
                    <Link key={t.id} href={`/tasks/${t.id}`} className={`flex items-start gap-2 rounded-xl border p-2.5 text-[12.5px] font-medium leading-snug transition ${cls}`}>
                      <span className="mt-0.5 shrink-0" aria-hidden>
                        {s === "completed" ? <Check size={13} className="text-accent" strokeWidth={2.6} /> : locked ? <Lock size={12} className="text-faint" /> : <span className="mt-[3px] block h-2 w-2 rounded-full border border-line-2" />}
                      </span>
                      <span>{t.title}</span>
                    </Link>
                  );
                })}
              </div>
              {i < cols.length - 1 && (
                <div className="flex w-8 items-center" aria-hidden>
                  <span className="h-px w-full bg-line-2" />
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
