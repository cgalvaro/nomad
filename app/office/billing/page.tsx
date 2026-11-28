"use client";

import { useState } from "react";
import { H2, Page, PageHead } from "@/components/b2b/kit";
import { useCohort } from "@/components/b2b/office/model";
import { eur } from "@/lib/b2b";

export default function OfficeBilling() {
  const c = useCohort();
  const [size, setSize] = useState<number | null>(null);
  const n = size ?? (c.ready ? c.n : 42);
  return (
    <Page>
      <PageHead crumbs={[{ label: "Overview", href: "/office" }, { label: "Plan and billing" }]} title="Plan and billing" lead="A free pilot this semester. After it, about €1 per student per month, billed yearly." />
      <div className="grid gap-16 lg:grid-cols-2 lg:gap-20">
        <section>
          <p className="font-display text-[34px] font-semibold tracking-[-0.04em] text-ink">Free pilot this semester</p>
          <p className="mt-3 max-w-[48ch] text-[15.5px] leading-relaxed text-ink-2">Students keep the free Compass plan, and the office can also cover Autopilot or First Class for them. You only pay once you decide to continue.</p>
          <dl className="mt-8 text-[15px]">
            {[
              ["This cohort", `${c.ready ? c.n : 42} students`],
              ["During the pilot", eur(0)],
              ["After the pilot (estimate)", `${n} × €1 × 12 = ${eur(n * 12)} a year`],
            ].map(([k, v]) => (
              <div key={k} className="flex flex-wrap justify-between gap-x-4 gap-y-1 border-t border-line py-3.5">
                <dt className="text-muted">{k}</dt>
                <dd className="tnum font-medium text-ink">{v}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-3 text-[13.5px] text-muted">This is an illustrative estimate from the demo cohort. Final terms are agreed with each university.</p>
        </section>
        <section>
          <H2>Try another intake size</H2>
          <p className="fig text-[56px] leading-none">{eur(n * 12)}</p>
          <p className="mt-2 text-[14.5px] text-muted">a year for {n} students</p>
          <input type="range" min={10} max={500} step={5} value={n} onChange={(e) => setSize(Number(e.target.value))} aria-label="Number of students" className="mt-6 w-full accent-[var(--accent)]" />
          <div className="mt-1 flex justify-between text-[13px] text-faint">
            <span>10</span>
            <span>500</span>
          </div>
        </section>
      </div>
    </Page>
  );
}
