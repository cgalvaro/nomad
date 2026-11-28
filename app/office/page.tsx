"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { University } from "@/components/illustrations";
import Mono from "@/components/b2b/Mono";
import { H2, Page, PageHead, Stats, TextLink } from "@/components/b2b/kit";
import { Funnel } from "@/components/b2b/office/Funnel";
import { INTAKE, PROCS, TIE_WINDOW_DAYS, longDate, studentHref, useCohort } from "@/components/b2b/office/model";
import { Reveal } from "@/components/motion";
import { StatusText } from "@/components/ui";
import { useSession } from "@/lib/session";

export default function OfficeOverview() {
  const c = useCohort();
  const { session } = useSession();
  if (!c.ready) return <Page />;
  const { n, activated, planned, first, atRisk, median } = c;
  const funnel = [
    { label: "Invited", n },
    { label: "Activated", n: activated },
    { label: "Plan generated", n: planned },
    { label: "First procedure done", n: first },
  ];
  const quiet = c.cohort.filter((s) => !s.activated).length;

  return (
    <Page>
      <PageHead
        title={`Good to see you, ${session?.userName.split(" ")[0] ?? "there"}`}
        lead={`${INTAKE} at ${session?.orgName ?? "your university"}. See which incoming non-EU students have activated Nomad, where their procedures stall and who is about to miss the TIE window, without reading anyone's documents.`}
        art={<University size={200} />}
      />
      <Stats
        items={[
          { label: "Students invited", to: n, note: "Current intake" },
          { label: "Activated Nomad", to: Math.round((activated / n) * 100), suffix: "%", note: `${activated} of ${n} students` },
          { label: "Median procedures done", to: median, suffix: ` of ${PROCS.length}`, note: "Among students with a plan" },
          { label: "At risk of missing the TIE", to: atRisk.length, note: "Window closing" },
        ]}
      />

      <div className="mt-16 grid gap-14 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-20">
        <section>
          <H2 aside={<TextLink href="/office/insights">All insights</TextLink>}>From invitation to a first procedure</H2>
          <Funnel steps={funnel} total={n} />
        </section>

        <section>
          <H2 aside={<TextLink href="/office/students">All students</TextLink>}>Students who need a nudge</H2>
          <p className="mb-3 text-[14.5px] leading-relaxed text-ink-2">
            The TIE must be filed within {TIE_WINDOW_DAYS} days of arrival. These students arrived, have not done it, and have 14 days or fewer left.
          </p>
          {atRisk.length === 0 && <p className="text-[15px] text-muted">No student is at risk.</p>}
          <ul>
            {atRisk.slice(0, 5).map((s, i) => (
              <Reveal key={s.id} delay={i * 0.04}>
                <li>
                  <Link href={studentHref(s.id)} className="group -mx-3 flex items-center gap-3.5 rounded-2xl px-3 py-3 transition-colors hover:bg-hover">
                    <Mono name={s.name} size={40} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[15px] font-semibold text-ink">{s.name}</span>
                      <span className="block text-[13.5px] text-muted">
                        {s.country}, {s.plan ? `${s.done} of ${PROCS.length} done` : "no plan yet"}
                      </span>
                    </span>
                    {s.tieDaysLeft <= 7 ? <StatusText tone="warn">{s.tieDaysLeft} days left</StatusText> : <span className="tnum text-[13.5px] text-ink-2">{s.tieDaysLeft} days left</span>}
                    <ArrowRight size={15} className="text-faint transition-transform group-hover:translate-x-0.5" aria-hidden />
                  </Link>
                </li>
              </Reveal>
            ))}
          </ul>
        </section>
      </div>

      <section className="mt-16 grid gap-6 sm:grid-cols-3">
        {[
          { href: "/office/invitations", title: "Invite more students", body: `${quiet} of ${n} have not activated yet. Share the code ahead of arrival.` },
          { href: "/office/insights", title: "See where they stall", body: "The procedure each stalled student is waiting on, step by step." },
          { href: "/office/billing", title: "Plan and billing", body: "A free pilot this semester, then about €1 per student per month." },
        ].map((x) => (
          <Reveal key={x.href}>
            <Link href={x.href} className="card card-lift block h-full p-6">
              <h3 className="font-display text-[19px] font-semibold tracking-[-0.03em] text-ink">{x.title}</h3>
              <p className="mt-2 text-[14.5px] leading-relaxed text-ink-2">{x.body}</p>
            </Link>
          </Reveal>
        ))}
      </section>
      <p className="mt-14 max-w-[72ch] text-[13px] leading-relaxed text-muted">This is a demo cohort of {n} fictional students, generated the same way on every load, as of {longDate(c.asOf)}. Every figure is computed from it and none is a measured result.</p>
    </Page>
  );
}
