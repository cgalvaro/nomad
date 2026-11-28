"use client";

import type { ReactNode } from "react";
import { CountUp, FloatingCard, Reveal, RevealGroup } from "@/components/motion";

export interface Kpi {
  label: string;
  /** Numeric part, animated with CountUp. */
  to: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  /** One quiet line under the figure. */
  note?: string;
}

/**
 * Shared hero for the partner pages: deep navy panel, big headline, an illustration, KPIs as large counting numbers
 * and the demo disclosure as one quiet sentence at the foot.
 */
export function B2BHero({
  eyebrow,
  title,
  lead,
  art,
  kpis,
  disclosure,
  actions,
}: {
  eyebrow: string;
  title: ReactNode;
  lead: ReactNode;
  art: ReactNode;
  kpis: Kpi[];
  disclosure?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <section className="section-navy navy relative isolate overflow-hidden">
      <div aria-hidden className="pointer-events-none absolute -left-24 top-40 -z-10 h-80 w-80 rounded-full bg-[#2330e8]/30 blur-3xl" />
      <div className="mx-auto max-w-6xl px-4 pb-12 pt-12 lg:px-8 lg:pb-16 lg:pt-20">
        <div className="grid items-center gap-8 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
          <Reveal y={16}>
            <p className="text-[14px] font-medium text-muted">{eyebrow}</p>
            <h1 className="display mt-3 text-[38px] sm:text-[52px] lg:text-[64px]">{title}</h1>
            <p className="mt-5 max-w-[56ch] text-[16px] leading-relaxed text-ink-2 lg:text-[17px]">{lead}</p>
            {actions && <div className="mt-7 flex flex-wrap gap-3">{actions}</div>}
          </Reveal>
          <FloatingCard className="hidden justify-self-center lg:block" amplitude={6} duration={7}>
            {art}
          </FloatingCard>
        </div>

        <RevealGroup className={`mt-12 grid grid-cols-2 gap-x-6 gap-y-10 lg:mt-16 ${kpis.length >= 4 ? "lg:grid-cols-4" : "lg:grid-cols-3"}`} stagger={0.08} y={18}>
          {kpis.map((k) => (
            <Reveal key={k.label}>
              <p className="fig text-[44px] leading-none sm:text-[56px] lg:text-[64px]">
                <CountUp to={k.to} decimals={k.decimals} prefix={k.prefix} suffix={k.suffix} />
              </p>
              <p className="mt-3 text-[15px] font-medium text-ink">{k.label}</p>
              {k.note && <p className="mt-0.5 text-[13.5px] text-muted">{k.note}</p>}
            </Reveal>
          ))}
        </RevealGroup>

        {disclosure && <p className="mt-12 max-w-[72ch] text-[13.5px] leading-relaxed text-muted">{disclosure}</p>}
      </div>
    </section>
  );
}

/** Section wrapper for the partner pages: sentence-case heading, optional lead and aside. */
export function B2BSection({ title, lead, aside, children }: { title: string; lead?: ReactNode; aside?: ReactNode; children: ReactNode }) {
  return (
    <Reveal>
      <section>
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="font-display text-[26px] font-semibold tracking-[-0.035em] text-ink sm:text-[30px]">{title}</h2>
            {lead && <p className="mt-1.5 max-w-[66ch] text-[15px] leading-relaxed text-ink-2">{lead}</p>}
          </div>
          {aside}
        </div>
        {children}
      </section>
    </Reveal>
  );
}
