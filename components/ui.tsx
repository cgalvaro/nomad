"use client";

import Link from "next/link";
import { useId } from "react";
import { motion } from "motion/react";
import { ArrowLeft, ArrowUpRight, Check, ChevronDown, Info, Lock } from "lucide-react";
import { formatDate } from "@/lib/content";
import type { Task, TaskStatus } from "@/lib/types";
import { Logo, LogoMark } from "./brand/Logo";

/** Nomad mark (squircle + route "n"). Kept under its old name. */
export function NomadMark({ size = 24 }: { size?: number }) {
  return <LogoMark size={size} />;
}

/** Mark + lowercase wordmark. `size` is the text size. */
export function Wordmark({ size = 20 }: { size?: number }) {
  return <Logo size={size} />;
}

export type StatusTone = "neutral" | "accent" | "ok" | "warn" | "idle";

/**
 * The one way to show a status: sentence-case plain text with a tiny coloured dot (or empty ring for "idle").
 * Never a tinted pill, never uppercase or mono. Use it for "Needs you", "Ready for your OK", "Booked", "In progress"...
 */
export function StatusText({ tone = "neutral", children, className = "" }: { tone?: StatusTone; children: React.ReactNode; className?: string }) {
  return (
    <span className={`status-text ${className}`} data-tone={tone}>
      <i aria-hidden />
      {children}
    </span>
  );
}

export function StatusBadge({ status, blocked }: { status: TaskStatus; blocked?: boolean }) {
  if (status === "completed")
    return (
      <StatusText tone="ok">
        Done
      </StatusText>
    );
  if (status === "in_progress") return <StatusText tone="accent">In progress</StatusText>;
  if (blocked)
    return (
      <span className="status-text">
        <Lock size={11} strokeWidth={2.3} aria-hidden className="text-faint" />
        Blocked
      </span>
    );
  return <StatusText tone="idle">To do</StatusText>;
}

/** Itinerary marker: numbered stop on the route. */
export function StepMarker({ status, n }: { status: TaskStatus; n: number }) {
  if (status === "completed")
    return (
      <span className="relative z-10 grid h-8 w-8 shrink-0 place-items-center rounded-full bg-gradient-to-br from-blue to-violet text-white shadow-[0_6px_14px_-6px_rgba(58,54,235,.7)]" aria-hidden>
        <Check size={14} strokeWidth={3} />
      </span>
    );
  if (status === "in_progress")
    return (
      <span className="tnum relative z-10 grid h-8 w-8 shrink-0 place-items-center rounded-full bg-accent-soft text-[12px] font-semibold text-accent shadow-[inset_0_0_0_2px_var(--accent)]" aria-hidden>
        {n}
      </span>
    );
  return (
    <span className="tnum relative z-10 grid h-8 w-8 shrink-0 place-items-center rounded-full bg-sunk text-[12px] font-semibold text-muted" aria-hidden>
      {n}
    </span>
  );
}

/** Segmented progress: one segment per step. `dark` is for use on a navy surface. */
export function Segments({ total, done, inProgress = 0, dark }: { total: number; done: number; inProgress?: number; dark?: boolean }) {
  return (
    <div className="flex gap-1.5" role="progressbar" aria-valuenow={done} aria-valuemin={0} aria-valuemax={total} aria-label={`${done} of ${total} steps done`}>
      {Array.from({ length: total }, (_, i) => (
        <span
          key={i}
          className={`h-1.5 flex-1 rounded-full ${
            i < done ? "bg-gradient-to-r from-blue to-violet" : i < done + inProgress ? "bg-accent/45" : dark ? "bg-white/15" : "bg-sunk"
          }`}
        />
      ))}
    </div>
  );
}

/** Continuous meter (0-100), fills in on mount. */
export function Meter({ value, label }: { value: number; label?: string }) {
  const v = Math.max(0, Math.min(100, value));
  return (
    <span className="meter" role="progressbar" aria-valuenow={v} aria-valuemin={0} aria-valuemax={100} aria-label={label ?? `${v}%`}>
      <motion.i initial={{ width: 0 }} animate={{ width: `${v}%` }} transition={{ duration: 0.9, ease: [0.2, 0.7, 0.2, 1] }} />
    </span>
  );
}

/** Soft rounded label on a white surface: muted text, bold ink for the key part via <b>. */
export function Pill({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <span className={`pill ${className}`}>{children}</span>;
}

/**
 * Official source as a small seal: check + "Official" + verification date, then the source name.
 * On every task and every assistant answer. Never drop the date.
 */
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
      <span className={`grid h-5 w-5 shrink-0 place-items-center rounded-full ${verified ? "bg-ok-soft text-ok" : "bg-card text-muted"}`}>
        {verified ? <Check size={11} strokeWidth={3} /> : <Info size={11} />}
      </span>
      <span className="shrink-0 font-semibold text-ink-2">{verified ? `Official · ${lastVerified ? formatDate(lastVerified) : "date unknown"}` : "Source pending"}</span>
      <span className={`min-w-0 truncate text-muted ${compact ? "max-w-[18ch]" : "max-w-[34ch]"}`}>{name}</span>
      {url && <ArrowUpRight size={13} className="shrink-0 text-muted" />}
    </>
  );
  const cls = "inline-flex max-w-full items-center gap-2 rounded-full bg-sunk py-1 pl-1 pr-3 text-[12.5px]";
  const title = verified ? `Official source: ${name}, verified ${lastVerified ? formatDate(lastVerified) : ""}` : `Source pending, to be verified: ${name}`;
  return url ? (
    <a href={url} target="_blank" rel="noreferrer" title={title} className={`${cls} transition hover:bg-hover hover:shadow-[inset_0_0_0_1.5px_var(--line-2)]`}>
      {Inner}
    </a>
  ) : (
    <span title={title} className={cls}>
      {Inner}
    </span>
  );
}

/** Folded detail: "More details" disclosure for secondary text. Keeps the info, hides the wall. */
export function More({ children, label = "More details", className = "" }: { children: React.ReactNode; label?: string; className?: string }) {
  return (
    <details className={`more group ${className}`}>
      <summary className="inline-flex cursor-pointer list-none items-center gap-1.5 text-[13.5px] font-semibold text-accent [&::-webkit-details-marker]:hidden">
        <ChevronDown size={15} className="transition group-open:rotate-180" aria-hidden />
        <span className="group-open:hidden">{label}</span>
        <span className="hidden group-open:inline">Less</span>
      </summary>
      <div className="mt-3 text-[14.5px] leading-relaxed text-ink-2">{children}</div>
    </details>
  );
}

/** First sentence up front, the rest folded under "More details". Nothing is dropped. */
export function Lead({ text, className = "" }: { text: string; className?: string }) {
  const m = text.match(/^(.+?[.!?])\s+(?=[A-Z(])/);
  const head = m ? m[1] : text;
  const rest = m ? text.slice(m[0].length) : "";
  return (
    <div className={className}>
      <p className="max-w-[58ch] text-[17px] leading-relaxed text-ink">{head}</p>
      {rest && <More className="mt-2">{rest}</More>}
    </div>
  );
}

/** Progress ring (0-100) with an optional centre label. */
export function Ring({ value, size = 64, stroke = 7, children, label }: { value: number; size?: number; stroke?: number; children?: React.ReactNode; label?: string }) {
  const gid = useId();
  const v = Math.max(0, Math.min(100, value));
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  return (
    <span className="relative inline-grid shrink-0 place-items-center" style={{ width: size, height: size }} role="progressbar" aria-valuenow={v} aria-valuemin={0} aria-valuemax={100} aria-label={label ?? `${v}%`}>
      <svg width={size} height={size} className="-rotate-90" aria-hidden>
        <defs>
          <linearGradient id={`rg${gid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="var(--blue)" />
            <stop offset="1" stopColor="var(--violet)" />
          </linearGradient>
        </defs>
        <circle cx={size / 2} cy={size / 2} r={r} stroke="var(--sunk)" strokeWidth={stroke} fill="none" />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={`url(#rg${gid})`}
          strokeWidth={stroke}
          strokeLinecap="round"
          fill="none"
          strokeDasharray={c}
          initial={{ strokeDashoffset: c }}
          animate={{ strokeDashoffset: c * (1 - v / 100) }}
          transition={{ duration: 1, ease: [0.2, 0.7, 0.2, 1] }}
        />
      </svg>
      {children && <span className="absolute inset-0 grid place-items-center">{children}</span>}
    </span>
  );
}

/** Big number + short label. For scannable stat rows. */
export function Stat({ value, label, tone }: { value: React.ReactNode; label: React.ReactNode; tone?: "ok" | "warn" | "accent" }) {
  const c = tone === "ok" ? "!text-ok" : tone === "warn" ? "!text-stamp" : tone === "accent" ? "!text-accent" : "";
  return (
    <div className="min-w-0">
      <p className={`fig text-[30px] leading-none sm:text-[36px] ${c}`}>{value}</p>
      <p className="mt-1.5 text-[13px] leading-snug text-muted">{label}</p>
    </div>
  );
}

export function TaskSources({ task }: { task: Task }) {
  return (
    <div className="flex flex-wrap gap-2">
      <SourceBadge name={task.officialSourceName} url={task.officialSourceUrl} lastVerified={task.lastVerified} status={task.verificationStatus} />
      {task.extraSources?.map((s) => (
        <SourceBadge key={s.url} name={s.name} url={s.url} lastVerified={s.lastVerified} status="verified" />
      ))}
      {task.todo && <p className="w-full px-1 text-[12.5px] leading-relaxed text-muted">{task.todo}</p>}
    </div>
  );
}

export function Header({ eyebrow, title, subtitle, back, right }: { eyebrow?: string; title: React.ReactNode; subtitle?: string; back?: string; right?: React.ReactNode }) {
  return (
    <header className="px-4 pb-4 pt-6 sm:px-5 lg:pb-8 lg:pt-10">
      <div className="mb-4 flex min-h-10 items-center justify-between gap-3">
        {back ? (
          <Link href={back} className="grid h-10 w-10 place-items-center rounded-full bg-card text-ink shadow-[var(--shadow)] transition hover:-translate-x-0.5" aria-label="Back">
            <ArrowLeft size={17} />
          </Link>
        ) : (
          <span className="eyebrow">{eyebrow}</span>
        )}
        {right}
      </div>
      {back && eyebrow && <p className="eyebrow mb-2">{eyebrow}</p>}
      <h1 className="display text-[34px] sm:text-[42px] lg:text-[52px]">{title}</h1>
      {subtitle && <p className="mt-3 max-w-[60ch] text-[15px] leading-relaxed text-ink-2 lg:text-[16px]">{subtitle}</p>}
    </header>
  );
}

export function Tabs<T extends string>({ options, value, onChange }: { options: T[]; value: T; onChange: (v: T) => void }) {
  const gid = useId();
  return (
    <div className="flex gap-0.5 overflow-x-auto rounded-full bg-sunk p-1" role="tablist">
      {options.map((o) => (
        <button
          key={o}
          role="tab"
          aria-selected={o === value}
          onClick={() => onChange(o)}
          className={`relative flex-1 whitespace-nowrap rounded-full px-4 py-2 text-[13px] font-semibold transition ${o === value ? "text-ink" : "text-muted hover:text-ink"}`}
        >
          {o === value && <motion.span layoutId={`tab-${gid}`} className="absolute inset-0 rounded-full bg-card shadow-[var(--shadow)]" transition={{ type: "spring", stiffness: 420, damping: 36 }} />}
          <span className="relative">{o}</span>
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
        <h2 className="font-display text-[19px] font-semibold tracking-[-0.03em] text-ink">{title}</h2>
        {aside}
      </div>
      {children}
    </section>
  );
}

/** Quiet note: a plain muted sentence with a small icon. No box, no tint. */
export function Note({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <p className={`note ${className}`}>
      <Info size={14} strokeWidth={1.9} aria-hidden />
      <span>{children}</span>
    </p>
  );
}

/**
 * A list of plain rows separated by whitespace (no dash bullets, no boxes).
 * `<RowList items={[{ title, body, right }]} />`
 */
export function RowList({ items }: { items: { key?: string; title: React.ReactNode; body?: React.ReactNode; left?: React.ReactNode; right?: React.ReactNode }[] }) {
  return (
    <ul className="space-y-4">
      {items.map((it, i) => (
        <li key={it.key ?? i} className="flex items-center gap-3.5">
          {it.left}
          <div className="min-w-0 flex-1">
            <p className="text-[15px] font-medium text-ink">{it.title}</p>
            {it.body && <p className="mt-0.5 text-[13.5px] leading-snug text-muted">{it.body}</p>}
          </div>
          {it.right}
        </li>
      ))}
    </ul>
  );
}
