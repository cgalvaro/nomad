"use client";

import Link from "next/link";
import { useState } from "react";
import { Check, CircleAlert, Lock } from "lucide-react";
import { getDestination, formatDate, isBlocked, phaseLabel, progressOf, purposeLabel } from "@/lib/content";
import { statusOf, useApp } from "@/lib/store";
import { STAGE_META } from "@/lib/autopilot";
import { Header, Meter, Tabs } from "@/components/ui";
import DependencyMap from "@/components/DependencyMap";
import type { Phase } from "@/lib/types";

type F = "All" | "To do" | "Done" | "Autopilot";

export default function Tasks() {
  const { profile, checklist, statuses, runs, highlighted } = useApp();
  const [f, setF] = useState<F>("All");
  if (!profile) return null;
  const dest = getDestination(profile.destinationId);
  const phases: Phase[] = ["before", "arrival", "settle", "return"];
  const prog = progressOf(checklist, statuses);
  const later = checklist.filter((t) => t.phase === "return").length;
  const title = (id: string) => checklist.find((c) => c.id === id)?.title ?? id;

  const keep = (id: string) => {
    const st = statusOf(statuses, id);
    return f === "All" ? true : f === "Done" ? st === "completed" : f === "To do" ? st !== "completed" : !!runs[id];
  };

  return (
    <main>
      <Header
        eyebrow={`${dest.city} · ${profile.nationalityLabel} · ${purposeLabel[profile.purpose]}`}
        title="Your plan"
        subtitle="Built for your passport and reason for moving, in dependency order: some steps unlock others."
      />
      <div className="space-y-6 px-4 sm:px-5">
        <div className="flex items-center gap-4">
          <p className="tnum font-display text-[32px] font-semibold leading-none tracking-[-0.03em] text-ink">
            {prog.done}
            <span className="text-faint">/{prog.total}</span>
          </p>
          <div className="min-w-0 flex-1">
            <div className="flex">
              <Meter value={prog.pct} label={`${prog.pct}% done`} />
            </div>
            <p className="mt-2 text-[13px] text-ink-2">
              {prog.done} of {prog.total} done
              {later > 0 && <span className="text-faint"> · +{later} for when you leave</span>}
            </p>
          </div>
        </div>

        <DependencyMap tasks={checklist.filter((t) => t.phase !== "return")} statuses={statuses} />

        <Tabs<F> options={["All", "To do", "Done", "Autopilot"]} value={f} onChange={setF} />

        <div className="space-y-8 lg:grid lg:grid-cols-2 lg:items-start lg:gap-x-8 lg:gap-y-8 lg:space-y-0">
          {phases.map((ph) => {
            const list = checklist.filter((t) => t.phase === ph && keep(t.id));
            if (!list.length) return null;
            return (
              <section key={ph} id={ph} className="scroll-mt-6">
                <div className="mb-2.5 flex items-baseline justify-between gap-3 px-1">
                  <h2 className="eyebrow">{phaseLabel[ph]}</h2>
                  <span className="tnum font-mono text-[10.5px] text-faint">{list.length}</span>
                </div>
                <ul className="card divide-y divide-line overflow-hidden">
                  {list.map((t) => {
                    const st = statusOf(statuses, t.id);
                    const blocked = st === "pending" && isBlocked(t, statuses);
                    const run = Object.values(runs).find((r) => r.taskId === t.id);
                    const label = st === "completed" ? "Done" : st === "in_progress" ? "In progress" : blocked ? "Blocked" : "To do";
                    const waiting = t.dependsOn.filter((d) => statuses[d] !== "completed");
                    return (
                      <li key={t.id}>
                        <Link href={`/tasks/${t.id}`} className="group flex items-start gap-3 px-4 py-3.5 transition hover:bg-hover">
                          <span
                            className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full border ${
                              st === "completed" ? "border-accent bg-accent text-accent-fg" : st === "in_progress" ? "border-accent text-accent" : blocked ? "border-dashed border-line-2 text-faint" : "border-line-2"
                            }`}
                            aria-hidden
                          >
                            {st === "completed" ? <Check size={12} strokeWidth={3} /> : st === "in_progress" ? <span className="h-1.5 w-1.5 rounded-full bg-accent" /> : blocked ? <Lock size={10} /> : null}
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="flex items-baseline justify-between gap-3">
                              <span className={`block text-[14.5px] font-semibold ${st === "completed" ? "text-muted" : "text-ink"}`}>{t.title}</span>
                              <span className={`shrink-0 text-[11.5px] font-medium ${st === "in_progress" ? "text-accent" : st === "completed" ? "text-ink-2" : "text-muted"}`}>{label}</span>
                            </span>
                            {t.localName && <span className="block text-[12px] text-muted">{t.localName}</span>}
                            {blocked && waiting.length > 0 && <span className="mt-1 block text-[12px] text-muted">Needs {waiting.map(title).join(" + ")} first</span>}
                            {highlighted.includes(t.id) && <span className="mt-1 block font-mono text-[10.5px] uppercase tracking-wider text-stamp">Flagged by your assistant</span>}
                            <span className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[11.5px]">
                              {t.verificationStatus === "verified" ? (
                                <span className="text-faint">
                                  Verified <span className="tnum font-mono">{formatDate(t.lastVerified)}</span>
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 text-stamp">
                                  <CircleAlert size={13} /> Source to confirm
                                </span>
                              )}
                              {t.deadline && <span className="chip border-stamp/30 bg-stamp-soft text-stamp">Deadline</span>}
                              {run && <span className="chip border-accent/25 bg-accent-soft text-accent">Autopilot · {STAGE_META[run.stage].label}</span>}
                            </span>
                          </span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </section>
            );
          })}
        </div>
        {checklist.every((t) => !keep(t.id)) && <p className="card p-5 text-[14px] text-ink-2">Nothing here yet.</p>}
      </div>
    </main>
  );
}
