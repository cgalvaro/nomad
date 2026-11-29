"use client";

import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { Bar } from "@/components/b2b/Bar";
import { Avatar } from "@/components/mentor/bits";
import { dayMonth, relDay, type Mentee, type SessionRec } from "@/lib/mentor-space";

export const menteeHref = (id: string) => `/mentor/mentees/view?id=${encodeURIComponent(id)}`;

export const moveLine = (m: Mentee) => `${m.passport} to ${m.city}, ${m.university}`;

/** A mentee as a row: face, move, progress and next deadline. */
export function MenteeRow({ m, now }: { m: Mentee; now: Date }) {
  const pct = Math.round((m.done / m.total) * 100);
  return (
    <Link href={menteeHref(m.id)} className="group -mx-3 grid items-center gap-x-5 gap-y-2 rounded-2xl px-3 py-4 transition-colors hover:bg-hover md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_minmax(0,1.1fr)_20px]">
      <span className="flex min-w-0 items-center gap-4">
        <Avatar idx={m.face} size={52} />
        <span className="min-w-0">
          <span className="block truncate text-[16px] font-semibold text-ink">{m.name}</span>
          <span className="block truncate text-[13.5px] text-muted">{moveLine(m)}</span>
        </span>
      </span>
      <span className="min-w-0">
        <span className="mb-1.5 flex items-baseline justify-between gap-3 text-[13.5px]">
          <span className="truncate text-ink-2">{m.stage}</span>
          <span className="tnum shrink-0 text-muted">
            {m.done} of {m.total}
          </span>
        </span>
        <Bar value={pct} tone="mint" height={8} />
      </span>
      <span className="min-w-0 text-[14px] leading-snug">
        {m.until ? (
          <span className="text-muted">Finished {dayMonth(m.until)}</span>
        ) : m.deadline ? (
          <>
            <span className="block truncate text-ink">{m.deadline.label}</span>
            <span className="block text-muted">
              {dayMonth(m.deadline.date)}, {relDay(m.deadline.date, now)}
            </span>
          </>
        ) : (
          <span className="text-muted">No deadline set</span>
        )}
      </span>
      <ChevronRight size={17} className="hidden text-faint transition-transform group-hover:translate-x-0.5 md:block" aria-hidden />
    </Link>
  );
}

/** A call: date block, who, topic. */
export function SessionRow({ s, name, face, now, right, hideTopic }: { s: SessionRec; name: string; face: number; now: Date; right?: React.ReactNode; hideTopic?: boolean }) {
  const d = new Date(Number(s.date.slice(0, 4)), Number(s.date.slice(5, 7)) - 1, Number(s.date.slice(8, 10)));
  return (
    <div className="flex items-center gap-4 py-2.5">
      <span className="grid w-12 shrink-0 place-items-center rounded-2xl bg-sunk py-1.5 text-center leading-none" aria-hidden>
        <span className="tnum text-[19px] font-semibold text-ink">{d.getDate()}</span>
        <span className="mt-0.5 text-[11.5px] text-muted">{d.toLocaleString("en-GB", { month: "short" })}</span>
      </span>
      <Avatar idx={face} size={36} />
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[15px] font-semibold text-ink">{name}</span>
        <span className="block truncate text-[13.5px] text-muted">
          {hideTopic ? "" : `${s.topic}, `}{s.minutes} min{s.status === "scheduled" ? `, ${relDay(s.date, now)}` : ""}
        </span>
      </span>
      {right}
    </div>
  );
}
