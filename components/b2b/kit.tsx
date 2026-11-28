"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import type { ReactNode } from "react";
import { ChevronRight } from "lucide-react";
import { CountUp, Reveal } from "@/components/motion";

/** Reads `?id=` (detail pages use a query because the demo records are created at runtime, which a static export can't pre-render). */
export function useQueryId(): string | null {
  return useSearchParams().get("id");
}

/** Standard page container inside a space shell. */
export function Page({ children, narrow }: { children?: ReactNode; narrow?: boolean }) {
  return <div className={`mx-auto w-full min-w-0 px-4 py-8 lg:px-10 lg:py-12 ${narrow ? "max-w-3xl" : "max-w-6xl"}`}>{children}</div>;
}

export interface Crumb {
  label: string;
  href?: string;
}

/** Breadcrumbs, title, lead, optional actions and art. Tells the visitor where they are and how to go back. */
export function PageHead({ crumbs, title, lead, actions, art }: { crumbs?: Crumb[]; title: ReactNode; lead?: ReactNode; actions?: ReactNode; art?: ReactNode }) {
  return (
    <header className="mb-10 flex flex-wrap items-end justify-between gap-6">
      <div className="min-w-0 max-w-[62ch]">
        {crumbs && crumbs.length > 0 && (
          <nav aria-label="Breadcrumb" className="mb-3 flex flex-wrap items-center gap-1 text-[13.5px] text-muted">
            {crumbs.map((c, i) => (
              <span key={c.label} className="flex items-center gap-1">
                {c.href ? (
                  <Link href={c.href} className="transition-colors hover:text-ink">
                    {c.label}
                  </Link>
                ) : (
                  <span className="text-ink-2">{c.label}</span>
                )}
                {i < crumbs.length - 1 && <ChevronRight size={13} aria-hidden />}
              </span>
            ))}
          </nav>
        )}
        <h1 className="display text-[34px] sm:text-[44px]">{title}</h1>
        {lead && <p className="mt-3 text-[16px] leading-relaxed text-ink-2">{lead}</p>}
        {actions && <div className="mt-5 flex flex-wrap gap-3">{actions}</div>}
      </div>
      {art && <div className="hidden shrink-0 md:block">{art}</div>}
    </header>
  );
}

export interface StatProps {
  label: string;
  to: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  note?: string;
}

/** Big counting figure with a caption, no box. */
export function Stats({ items }: { items: StatProps[] }) {
  return (
    <div className={`grid grid-cols-2 gap-x-6 gap-y-8 ${items.length >= 4 ? "lg:grid-cols-4" : "lg:grid-cols-3"}`}>
      {items.map((k) => (
        <Reveal key={k.label}>
          <p className="fig text-[40px] leading-none sm:text-[52px]">
            <CountUp to={k.to} decimals={k.decimals} prefix={k.prefix} suffix={k.suffix} />
          </p>
          <p className="mt-2.5 text-[14.5px] font-medium text-ink">{k.label}</p>
          {k.note && <p className="mt-0.5 text-[13px] text-muted">{k.note}</p>}
        </Reveal>
      ))}
    </div>
  );
}

/** Row of dots joined by a line; filled up to `stage`. A visual progress line for multi-step processes. */
export function StageLine({ total, stage, className = "" }: { total: number; stage: number; className?: string }) {
  return (
    <span className={`flex items-center ${className}`} role="img" aria-label={`Step ${Math.min(stage + 1, total)} of ${total}`}>
      {Array.from({ length: total }, (_, i) => {
        const done = i < stage;
        const now = i === stage;
        return (
          <span key={i} className="flex flex-1 items-center last:flex-none">
            <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${done ? "bg-gradient-to-br from-blue to-violet" : now ? "bg-card shadow-[0_0_0_2.5px_var(--accent)]" : "bg-sunk"}`} />
            {i < total - 1 && <span className={`h-0.5 flex-1 rounded-full ${done ? "bg-gradient-to-r from-blue to-violet" : "bg-sunk"}`} />}
          </span>
        );
      })}
    </span>
  );
}

/** Soft surface, no border. */
export function Surface({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-[24px] bg-card p-6 shadow-[var(--shadow)] sm:p-8 ${className}`}>{children}</div>;
}

export function H2({ children, aside }: { children: ReactNode; aside?: ReactNode }) {
  return (
    <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
      <h2 className="font-display text-[22px] font-semibold tracking-[-0.03em] text-ink sm:text-[24px]">{children}</h2>
      {aside}
    </div>
  );
}

export function TextLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} className="inline-flex items-center gap-1 text-[14px] font-semibold text-accent transition-opacity hover:opacity-80">
      {children}
      <ChevronRight size={14} aria-hidden />
    </Link>
  );
}

export const fieldCls = "field-soft w-full px-4 py-3 text-[15px] outline-none focus:shadow-[0_0_0_2px_var(--accent)]";
