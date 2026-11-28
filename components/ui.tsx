"use client";

import Link from "next/link";
import { ArrowLeft, ArrowUpRight, Check, CircleAlert, Info, Lock } from "lucide-react";
import { formatDate } from "@/lib/content";
import type { Task, TaskStatus } from "@/lib/types";

/** Nomad mark: a small route glyph (origin dot, path, destination ring) in a rounded square. */
export function NomadMark({ size = 24 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden className="shrink-0">
      <rect width="32" height="32" rx="8" className="fill-btn" />
      <path d="M9 22V10l14 12V10" className="stroke-btn-text" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Wordmark({ size = 20 }: { size?: number }) {
  return (
    <span className="inline-flex items-center gap-2">
      <NomadMark size={size + 4} />
      <span className="font-display font-semibold tracking-[-0.04em] text-ink" style={{ fontSize: size }}>
        Nomad
      </span>
    </span>
  );
}

export function StatusBadge({ status, blocked }: { status: TaskStatus; blocked?: boolean }) {
  if (status === "completed")
    return (
      <span className="chip border-line bg-transparent text-ink-2">
        <Check size={11} strokeWidth={2.6} className="text-ink" />
        Done
      </span>
    );
  if (status === "in_progress")
    return (
      <span className="chip border-accent/25 bg-accent-soft text-accent">
        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-accent" />
        In progress
      </span>
    );
  if (blocked)
    return (
      <span className="chip border-line bg-sunk text-muted">
        <Lock size={10} strokeWidth={2.5} />
        Blocked
      </span>
    );
  return <span className="chip border-line bg-transparent text-muted">To do</span>;
}

/** Itinerary marker: numbered stop on the route. */
export function StepMarker({ status, n }: { status: TaskStatus; n: number }) {
  if (status === "completed")
    return (
      <span className="relative z-10 grid h-7 w-7 shrink-0 place-items-center rounded-full bg-ink text-paper" aria-hidden>
        <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
          <path d="M2.5 6.2 5 8.5 9.5 3.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
    );
  if (status === "in_progress")
    return (
      <span className="tnum relative z-10 grid h-7 w-7 shrink-0 place-items-center rounded-full border-[1.5px] border-accent bg-card font-mono text-[11px] font-medium text-accent" aria-hidden>
        {String(n).padStart(2, "0")}
      </span>
    );
  return (
    <span className="tnum relative z-10 grid h-7 w-7 shrink-0 place-items-center rounded-full border border-line-2 bg-card font-mono text-[11px] text-muted" aria-hidden>
      {String(n).padStart(2, "0")}
    </span>
  );
}

/** Segmented progress: one segment per step. `dark` is for use on an ink-coloured surface. */
export function Segments({ total, done, inProgress = 0, dark }: { total: number; done: number; inProgress?: number; dark?: boolean }) {
  return (
    <div className="flex gap-1" role="progressbar" aria-valuenow={done} aria-valuemin={0} aria-valuemax={total} aria-label={`${done} of ${total} steps done`}>
      {Array.from({ length: total }, (_, i) => (
        <span
          key={i}
          className={`h-1.5 flex-1 rounded-full ${
            i < done ? (dark ? "bg-paper" : "bg-accent") : i < done + inProgress ? (dark ? "bg-paper/60" : "bg-accent/45") : dark ? "bg-paper/20" : "bg-sunk shadow-[inset_0_0_0_1px_var(--line)]"
          }`}
        />
      ))}
    </div>
  );
}

/** Continuous meter (0-100). */
export function Meter({ value, label }: { value: number; label?: string }) {
  const v = Math.max(0, Math.min(100, value));
  return (
    <span className="meter" role="progressbar" aria-valuenow={v} aria-valuemin={0} aria-valuemax={100} aria-label={label ?? `${v}%`}>
      <i style={{ width: `${v}%` }} />
    </span>
  );
}

/** Rounded hairline pill: muted text, bold ink for the key part via <b>. */
export function Pill({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <span className={`pill ${className}`}>{children}</span>;
}

/** Official source shown as a verification row. On every task and every assistant answer. */
export function SourceBadge({
  name,
  url,
  lastVerified,
  status,
  compact,
}: {
  name: string;
  url: string | null;
  lastVerified: string | null;
  status: "verified" | "todo" | string;
  compact?: boolean;
}) {
  const verified = status === "verified" && !!url;
  const Inner = (
    <>
      <span className={`grid shrink-0 place-items-center rounded-lg ${compact ? "h-7 w-7" : "h-8 w-8"} ${verified ? "bg-sunk text-ink-2" : "bg-stamp-soft text-stamp"}`}>
        {verified ? <Check size={compact ? 14 : 16} strokeWidth={2.4} /> : <CircleAlert size={compact ? 15 : 17} />}
      </span>
      <span className="min-w-0 flex-1">
        <span className={`eyebrow block !tracking-[0.06em] ${verified ? "!text-muted" : "!text-stamp"}`}>
          {verified ? `Official source · verified ${lastVerified ? formatDate(lastVerified) : ""}` : "Source pending · to verify"}
        </span>
        <span className="block truncate text-[13px] font-medium text-ink">{name}</span>
      </span>
      {url && <ArrowUpRight size={15} className="shrink-0 text-muted" />}
    </>
  );
  const cls = `flex items-center gap-3 rounded-xl border bg-card ${verified ? "border-line" : "border-dashed border-stamp/40"} ${compact ? "p-2" : "p-2.5"}`;
  return url ? (
    <a href={url} target="_blank" rel="noreferrer" className={`${cls} transition hover:border-line-2 hover:bg-hover`}>
      {Inner}
    </a>
  ) : (
    <div className={cls}>{Inner}</div>
  );
}

export function TaskSources({ task }: { task: Task }) {
  return (
    <div className="space-y-2">
      <SourceBadge name={task.officialSourceName} url={task.officialSourceUrl} lastVerified={task.lastVerified} status={task.verificationStatus} />
      {task.extraSources?.map((s) => (
        <SourceBadge key={s.url} name={s.name} url={s.url} lastVerified={s.lastVerified} status="verified" />
      ))}
      {task.todo && <p className="px-1 font-mono text-[11px] leading-relaxed text-stamp">{task.todo}</p>}
    </div>
  );
}

export function Header({ eyebrow, title, subtitle, back, right }: { eyebrow?: string; title: React.ReactNode; subtitle?: string; back?: string; right?: React.ReactNode }) {
  return (
    <header className="px-4 pb-4 pt-6 sm:px-5 lg:pb-8 lg:pt-10">
      <div className="mb-4 flex min-h-9 items-center justify-between gap-3">
        {back ? (
          <Link href={back} className="grid h-9 w-9 place-items-center rounded-[10px] border border-line-2 bg-card text-ink transition hover:bg-hover" aria-label="Back">
            <ArrowLeft size={16} />
          </Link>
        ) : (
          <span className="eyebrow">{eyebrow}</span>
        )}
        {right}
      </div>
      {back && eyebrow && <p className="eyebrow mb-2">{eyebrow}</p>}
      <h1 className="display text-[30px] sm:text-[36px] lg:text-[44px]">{title}</h1>
      {subtitle && <p className="mt-2.5 max-w-[60ch] text-[14.5px] leading-relaxed text-ink-2 lg:text-[15.5px]">{subtitle}</p>}
    </header>
  );
}

export function Tabs<T extends string>({ options, value, onChange }: { options: T[]; value: T; onChange: (v: T) => void }) {
  return (
    <div className="flex gap-0.5 overflow-x-auto rounded-xl border border-line bg-sunk p-1" role="tablist">
      {options.map((o) => (
        <button
          key={o}
          role="tab"
          aria-selected={o === value}
          onClick={() => onChange(o)}
          className={`flex-1 whitespace-nowrap rounded-lg px-3.5 py-1.5 text-[13px] font-semibold transition ${
            o === value ? "bg-card text-ink shadow-[0_1px_2px_rgba(16,17,22,.08),0_0_0_1px_var(--line)]" : "text-muted hover:text-ink"
          }`}
        >
          {o}
        </button>
      ))}
    </div>
  );
}

/** Kept for compatibility with older imports. */
export const FilterChips = Tabs;

export function Section({ title, aside, children }: { title: string; aside?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section>
      <div className="mb-3 flex items-baseline justify-between gap-3 px-1">
        <h2 className="eyebrow">{title}</h2>
        {aside}
      </div>
      {children}
    </section>
  );
}

/** Neutral info note for demo / pilot disclaimers. Amber (stamp) is reserved for real risk and deadlines. */
export function Note({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <p className={`note ${className}`}>
      <Info size={14} strokeWidth={1.9} aria-hidden />
      <span>{children}</span>
    </p>
  );
}
