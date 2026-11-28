"use client";

import Link from "next/link";
import { Bar } from "@/components/b2b/Bar";
import { H2, Page, PageHead } from "@/components/b2b/kit";
import { Funnel } from "@/components/b2b/office/Funnel";
import { PROCS, TIE_WINDOW_DAYS, addDays, fmt, studentHref, useCohort } from "@/components/b2b/office/model";
import { StatusText } from "@/components/ui";

export default function Insights() {
  const c = useCohort();
  if (!c.ready) return <Page />;
  const { n, cohort, activated, planned, first, atRisk } = c;
  const funnel = [
    { label: "Invited", n },
    { label: "Activated", n: activated },
    { label: "Plan generated", n: planned },
    { label: "First procedure done", n: first },
  ];
  const stuckBy = PROCS.map((p, i) => ({ ...p, n: cohort.filter((s) => s.stuck && s.done === i).length })).filter((x) => x.n > 0).sort((a, b) => b.n - a.n);
  const maxStuck = Math.max(1, ...stuckBy.map((x) => x.n));
  const planN = Math.max(1, planned);

  return (
    <Page>
      <PageHead crumbs={[{ label: "Overview", href: "/office" }, { label: "Insights" }]} title="Insights" lead="Where students move and where they stop. Everything here is aggregated from progress, never from documents." />
      <div className="grid gap-16 lg:grid-cols-2 lg:gap-20">
        <section>
          <H2>Activation funnel</H2>
          <p className="mb-5 text-[14.5px] text-ink-2">From invitation to a first procedure done.</p>
          <Funnel steps={funnel} total={n} />
        </section>
        <section>
          <H2>Where students are stuck</H2>
          <p className="mb-5 text-[14.5px] text-ink-2">The procedure each stalled student is waiting on.</p>
          <ul className="space-y-6">
            {stuckBy.map((s) => (
              <li key={s.id}>
                <div className="flex items-baseline justify-between gap-3">
                  <span className="text-[15px] font-medium text-ink">{c.titles(s.id, s.title)}</span>
                  <span className="tnum text-[14px] text-muted">
                    <span className="text-[18px] font-semibold text-ink">{s.n}</span> {s.n === 1 ? "student" : "students"}
                  </span>
                </div>
                <div className="mt-2.5">
                  <Bar value={(s.n / maxStuck) * 100} />
                </div>
              </li>
            ))}
            {stuckBy.length === 0 && <li className="text-[14.5px] text-muted">No student is stuck.</li>}
          </ul>
        </section>
      </div>

      <section className="mt-16">
        <H2>How far students have got, procedure by procedure</H2>
        <p className="mb-6 max-w-[62ch] text-[14.5px] text-ink-2">Share of students with a plan who have completed each procedure.</p>
        <ul className="grid gap-x-16 gap-y-5 md:grid-cols-2">
          {PROCS.map((p, i) => {
            const k = cohort.filter((s) => s.plan && s.done > i).length;
            return (
              <li key={p.id}>
                <div className="flex justify-between text-[14.5px]">
                  <span className="text-ink">{c.titles(p.id, p.title)}</span>
                  <span className="tnum text-muted">{Math.round((k / planN) * 100)}%</span>
                </div>
                <div className="mt-2">
                  <Bar value={(k / planN) * 100} height={7} />
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="mt-16">
        <H2>Students at risk</H2>
        <p className="mb-4 max-w-[62ch] text-[14.5px] text-ink-2">The TIE application must be filed within {TIE_WINDOW_DAYS} days of arrival. Listed here: arrived, TIE not done, 14 days or fewer left.</p>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[560px] text-left text-[15px]">
            <thead className="text-[13.5px] text-muted">
              <tr>
                {["Student", "Arrived", "TIE deadline", "Days left", "In Nomad"].map((h) => (
                  <th key={h} className="whitespace-nowrap pb-3 pr-6 font-medium last:pr-0">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {atRisk.map((s) => (
                <tr key={s.id} className="border-t border-line">
                  <td className="whitespace-nowrap py-3.5 pr-6 font-medium">
                    <Link href={studentHref(s.id)} className="text-ink hover:text-accent">
                      {s.name}
                    </Link>
                  </td>
                  <td className="tnum py-3.5 pr-6 text-ink-2">{fmt(s.arrival)}</td>
                  <td className="tnum py-3.5 pr-6 text-ink-2">{fmt(addDays(s.arrival, TIE_WINDOW_DAYS))}</td>
                  <td className="tnum py-3.5 pr-6 text-ink">{s.tieDaysLeft <= 7 ? <StatusText tone="warn">{s.tieDaysLeft} days</StatusText> : `${s.tieDaysLeft} days`}</td>
                  <td className="py-3.5 text-muted">{s.plan ? `${s.done} of ${PROCS.length} done` : "No plan yet"}</td>
                </tr>
              ))}
              {atRisk.length === 0 && (
                <tr className="border-t border-line">
                  <td className="py-5 text-muted" colSpan={5}>
                    No student at risk.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </Page>
  );
}
