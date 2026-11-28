"use client";

import { ArrowRight } from "lucide-react";
import { cityCode, getDestination, originCode, progressOf, shortDate } from "@/lib/content";
import { statusOf } from "@/lib/store";
import type { Purpose, Task, TaskStatus, UserProfile } from "@/lib/types";
import { Segments } from "./ui";

const ORIGIN: Record<string, string> = { Mexican: "MEX", Colombian: "COL", Indian: "IND", Chinese: "CHN", American: "USA", Brazilian: "BRA", Moroccan: "MAR", Spanish: "ESP", Italian: "ITA", German: "DEU", French: "FRA" };
const PURPOSE: Record<Purpose, string> = { study: "Study", internship: "Internship", work: "Work" };

/** "Nomad pass": identity card for the move. Mono codes, hairlines, one accent. */
export default function BoardingPass({ profile, checklist, statuses }: { profile: UserProfile; checklist: Task[]; statuses: Record<string, TaskStatus> }) {
  const dest = getDestination(profile.destinationId);
  const prog = progressOf(checklist, statuses);
  const inProg = checklist.filter((t) => t.phase !== "return" && statusOf(statuses, t.id) === "in_progress").length;
  const status = prog.pct >= 70 ? "Under control" : prog.pct >= 30 ? "On track" : "Getting started";

  return (
    <section className="rise card overflow-hidden" aria-label="Your move">
      <div className="p-5">
        <div className="flex items-center justify-between gap-3">
          <span className="eyebrow">Nomad pass</span>
          <span className="chip border-line bg-sunk text-ink-2">{status}</span>
        </div>

        <div className="mt-5 flex items-end justify-between gap-3">
          <div className="min-w-0">
            <p className="eyebrow !text-faint">From</p>
            <p className="font-mono text-[36px] font-medium leading-none tracking-[-0.02em] text-ink sm:text-[44px]">{ORIGIN[profile.nationalityLabel] ?? originCode(profile.nationalityLabel)}</p>
            <p className="mt-1.5 truncate text-xs text-muted">{profile.nationalityLabel === "Spanish" ? "Spain" : profile.nationalityLabel}</p>
          </div>
          <div className="mb-8 flex flex-1 items-center gap-2 text-faint" aria-hidden>
            <span className="h-px flex-1 bg-line-2" />
            <ArrowRight size={16} className="text-accent" />
          </div>
          <div className="min-w-0 text-right">
            <p className="eyebrow !text-faint">To</p>
            <p className="font-mono text-[36px] font-medium leading-none tracking-[-0.02em] text-ink sm:text-[44px]">{cityCode[dest.id] ?? dest.city.slice(0, 3).toUpperCase()}</p>
            <p className="mt-1.5 truncate text-xs text-muted">
              {dest.city}, {dest.country}
            </p>
          </div>
        </div>

        <dl className="mt-6 grid grid-cols-3 gap-3 border-t border-line pt-4">
          {[
            ["Name", profile.name.split(" ")[0]],
            ["Arrival", shortDate(profile.arrivalDate)],
            ["Purpose", PURPOSE[profile.purpose]],
          ].map(([k, v]) => (
            <div key={k} className="min-w-0">
              <dt className="eyebrow !text-faint">{k}</dt>
              <dd className="tnum mt-0.5 truncate text-sm font-semibold text-ink">{v}</dd>
            </div>
          ))}
        </dl>
      </div>
      <div className="flex items-center gap-4 border-t border-line bg-bg-2 p-5 py-4">
        <p className="tnum font-display text-[34px] font-semibold leading-none tracking-[-0.04em] text-ink">
          {prog.pct}
          <span className="text-xl text-muted">%</span>
        </p>
        <div className="min-w-0 flex-1">
          <div className="mb-2 flex justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.1em] text-muted">
            <span>Overall progress</span>
            <span className="tnum">
              {prog.done}/{prog.total} steps
            </span>
          </div>
          <Segments total={prog.total} done={prog.done} inProgress={inProg} />
        </div>
      </div>
    </section>
  );
}
