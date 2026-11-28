"use client";

import Link from "next/link";
import { useMemo } from "react";
import Mono from "@/components/b2b/Mono";
import { Page, PageHead } from "@/components/b2b/kit";
import { personHref } from "@/components/b2b/employer/bits";
import { PERMITS, daysUntil, fmt, rel, useEmployees } from "@/components/b2b/employer/model";
import { Reveal } from "@/components/motion";

export default function Renewals() {
  const { emps } = useEmployees();
  const months = useMemo(() => {
    const base = new Date();
    return Array.from({ length: 12 }, (_, i) => {
      const d = new Date(base.getFullYear(), base.getMonth() + i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      return { key, label: d.toLocaleDateString("en-GB", { month: "long" }), year: d.getFullYear(), items: emps.filter((x) => x.renewal.startsWith(key)).sort((a, b) => a.renewal.localeCompare(b.renewal)) };
    });
  }, [emps]);
  const soon = emps.filter((e) => daysUntil(e.renewal) <= 90 && daysUntil(e.renewal) >= -30).sort((a, b) => a.renewal.localeCompare(b.renewal));
  const later = emps.filter((e) => daysUntil(e.renewal) > 365).length;

  return (
    <Page>
      <PageHead crumbs={[{ label: "Overview", href: "/employer" }, { label: "Renewals" }]} title="Renewals" lead="When each permit needs renewing over the next twelve months. Nomad starts the file well before the window closes." />

      {soon.length > 0 && (
        <section className="mb-14">
          <h2 className="font-display text-[22px] font-semibold tracking-[-0.03em] text-ink">Starting now</h2>
          <ul className="mt-4 grid gap-x-10 gap-y-1 md:grid-cols-2">
            {soon.map((e) => (
              <li key={e.id}>
                <Link href={personHref(e.id)} className="-mx-3 flex items-center gap-3.5 rounded-2xl px-3 py-3 transition-colors hover:bg-hover">
                  <Mono name={e.name} size={40} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[15px] font-semibold text-ink">{e.name}</span>
                    <span className="block text-[13.5px] text-muted">{PERMITS[e.permit].label}</span>
                  </span>
                  <span className="text-right text-[13.5px]">
                    <span className="tnum block font-medium text-ink">{fmt(e.renewal)}</span>
                    <span className="block text-muted">{rel(e.renewal)}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="grid grid-cols-2 gap-x-6 gap-y-9 sm:grid-cols-3 lg:grid-cols-4">
        {months.map((m, i) => (
          <Reveal key={m.key} delay={(i % 4) * 0.05}>
            <div className="min-h-[96px]">
              <p className="flex items-baseline justify-between border-t-2 border-line pt-3 text-[15px] font-semibold text-ink" style={m.items.length ? { borderColor: "var(--accent)" } : undefined}>
                {m.label}
                <span className="text-[12.5px] font-normal text-faint">{m.year}</span>
              </p>
              {m.items.length === 0 ? (
                <p className="mt-2 text-[14px] text-faint">No renewals</p>
              ) : (
                <ul className="mt-3 space-y-2.5">
                  {m.items.map((x) => (
                    <li key={x.id}>
                      <Link href={personHref(x.id)} className="flex items-center gap-2.5 text-[14px] font-medium text-ink hover:text-accent">
                        <Mono name={x.name} size={28} />
                        <span>
                          {x.name.split(" ")[0]}
                          <span className="tnum block text-[12.5px] font-normal text-muted">
                            {new Date(x.renewal + "T12:00:00").getDate()} {m.label}
                          </span>
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </Reveal>
        ))}
      </div>
      {later > 0 && (
        <p className="mt-10 text-[14px] text-muted">
          {later} {later === 1 ? "permit renews" : "permits renew"} more than a year from now, so they are not on this calendar yet.
        </p>
      )}
    </Page>
  );
}
