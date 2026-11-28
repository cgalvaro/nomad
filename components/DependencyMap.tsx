"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { Check, Lock } from "lucide-react";
import { isBlocked } from "@/lib/content";
import { statusOf } from "@/lib/store";
import type { Task, TaskStatus } from "@/lib/types";

/**
 * Flow of the plan: each column is a stage; a step only appears after the steps it needs.
 * From 640px up it is a horizontal scroller with edge fades; below that, a stacked list per stage.
 */
export default function DependencyMap({ tasks, statuses }: { tasks: Task[]; statuses: Record<string, TaskStatus> }) {
  const level: Record<string, number> = {};
  for (const t of tasks) level[t.id] = t.dependsOn.length ? Math.max(...t.dependsOn.map((d) => (level[d] ?? 0) + 1)) : 0;
  const maxL = Math.max(0, ...Object.values(level));
  const cols = Array.from({ length: maxL + 1 }, (_, i) => tasks.filter((t) => level[t.id] === i)).filter((c) => c.length);
  const colLabel = (i: number) => (i === 0 ? "Start" : `Then · ${String(i + 1).padStart(2, "0")}`);

  const ref = useRef<HTMLDivElement>(null);
  const [edge, setEdge] = useState({ left: false, right: false });
  const measure = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    setEdge({ left: el.scrollLeft > 4, right: el.scrollLeft + el.clientWidth < el.scrollWidth - 4 });
  }, []);
  useEffect(() => {
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [measure, cols.length]);

  const fade = `linear-gradient(to right, ${edge.left ? "transparent 0, #000 36px" : "#000 0"}, ${edge.right ? "#000 calc(100% - 48px), transparent 100%" : "#000 100%"})`;

  const node = (t: Task) => {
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
  };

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

      {/* Under 640px: stacked list */}
      <div className="divide-y divide-line sm:hidden">
        {cols.map((col, i) => (
          <div key={i} className="p-4">
            <p className="tnum font-mono text-[10px] uppercase tracking-[0.1em] text-faint">{colLabel(i)}</p>
            <div className="mt-2 flex flex-col gap-2">{col.map(node)}</div>
          </div>
        ))}
      </div>

      {/* 640px and up: deliberate horizontal scroller with edge fade */}
      <div
        ref={ref}
        onScroll={measure}
        tabIndex={0}
        role="region"
        aria-label="What unlocks what, scrollable"
        className="hidden overflow-x-auto p-4 outline-none focus-visible:ring-2 focus-visible:ring-accent sm:block"
        style={{ maskImage: fade, WebkitMaskImage: fade }}
      >
        <div className="flex min-w-max items-stretch pr-6">
          {cols.map((col, i) => (
            <div key={i} className="flex items-stretch">
              <div className="flex w-[148px] flex-col gap-2">
                <span className="tnum font-mono text-[10px] uppercase tracking-[0.1em] text-faint">{colLabel(i)}</span>
                {col.map(node)}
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
