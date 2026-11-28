"use client";

import Link from "next/link";
import { ChevronRight } from "lucide-react";
import Mono from "@/components/b2b/Mono";
import { StageLine } from "@/components/b2b/kit";
import { StatusText } from "@/components/ui";
import { PERMITS, RISK_LABEL, RISK_TONE, fmtShort, rel, riskOf, type Employee } from "./model";

export const personHref = (id: string) => `/employer/people/view?id=${encodeURIComponent(id)}`;

/** One person's move: avatar, permit, progress line, next deadline. Whole row is a link to their file. */
export function PersonRow({ e, showStatus = true }: { e: Employee; showStatus?: boolean }) {
  const p = PERMITS[e.permit];
  const r = riskOf(e);
  const step = p.steps[Math.min(e.stage, p.steps.length - 1)].label;
  return (
    <Link href={personHref(e.id)} className="group -mx-3 grid items-center gap-x-5 gap-y-2 rounded-2xl px-3 py-4 transition-colors hover:bg-hover md:grid-cols-[minmax(0,1.1fr)_minmax(0,1.3fr)_150px_28px]">
      <span className="flex min-w-0 items-center gap-3.5">
        <Mono name={e.name} size={44} />
        <span className="min-w-0">
          <span className="block truncate text-[15.5px] font-semibold text-ink">{e.name}</span>
          <span className="block truncate text-[13.5px] text-muted">
            {e.role}, {e.nationality}
          </span>
        </span>
      </span>
      <span className="min-w-0">
        <StageLine total={p.steps.length} stage={e.stage} />
        <span className="mt-2 block truncate text-[13.5px] text-ink-2">
          {p.label}: {step}
        </span>
      </span>
      <span className="text-[13.5px]">
        <span className="block font-medium text-ink">Next {fmtShort(e.nextDate)}</span>
        <span className="block text-muted">{rel(e.nextDate)}</span>
        {showStatus && (
          <span className="mt-1 block" title={r.reason}>
            <StatusText tone={RISK_TONE[r.level]}>{RISK_LABEL[r.level]}</StatusText>
          </span>
        )}
      </span>
      <ChevronRight size={18} className="hidden text-faint transition-transform group-hover:translate-x-0.5 md:block" aria-hidden />
    </Link>
  );
}
