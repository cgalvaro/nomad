"use client";

import Link from "next/link";
import { useState } from "react";
import { Check } from "lucide-react";
import Mono from "@/components/b2b/Mono";
import { H2, Page, PageHead, useQueryId } from "@/components/b2b/kit";
import { PROCS, STATUS_TONE, TIE_INDEX, TIE_WINDOW_DAYS, addDays, fmt, longDate, useCohort } from "@/components/b2b/office/model";
import { StatusText } from "@/components/ui";

export default function StudentPage() {
  const id = useQueryId();
  const c = useCohort();
  const [nudged, setNudged] = useState(false);
  if (!c.ready) return <Page />;
  const s = c.cohort.find((x) => x.id === id);
  if (!s)
    return (
      <Page narrow>
        <PageHead crumbs={[{ label: "Students", href: "/office/students" }, { label: "Not found" }]} title="We could not find that student" actions={<Link href="/office/students" className="btn btn-primary">Back to students</Link>} />
      </Page>
    );
  const first = s.name.split(" ")[0];
  const tieDone = s.done > TIE_INDEX;
  const deadline = addDays(s.arrival, TIE_WINDOW_DAYS);

  return (
    <Page>
      <PageHead
        crumbs={[{ label: "Overview", href: "/office" }, { label: "Students", href: "/office/students" }, { label: s.name }]}
        title={
          <span className="flex items-center gap-4">
            <Mono name={s.name} size={64} />
            <span>
              {s.name}
              <span className="mt-1 block text-[16px] font-normal tracking-normal text-muted">
                {s.programme}, from {s.country}
              </span>
            </span>
          </span>
        }
        lead={<StatusText tone={STATUS_TONE[s.status]}>{s.status}</StatusText>}
      />
      <div className="grid gap-14 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:gap-20">
        <section>
          <H2>Their plan in Madrid</H2>
          {!s.plan ? (
            <p className="text-[15.5px] leading-relaxed text-ink-2">{s.activated ? `${first} activated Nomad but has not generated a plan yet.` : `${first} has not activated Nomad. A reminder with the invite code is the best next step.`}</p>
          ) : (
            <ol>
              {PROCS.map((p, i) => {
                const done = i < s.done;
                const now = i === s.done;
                const last = i === PROCS.length - 1;
                return (
                  <li key={p.id} className="relative flex gap-4 pb-6 last:pb-0">
                    {!last && <span className={`absolute left-[10px] top-6 h-full w-0.5 ${done ? "bg-gradient-to-b from-[#7b68ee] to-[#b3a5ff]" : "bg-line"}`} aria-hidden />}
                    <span className={`relative z-10 mt-0.5 grid h-[22px] w-[22px] shrink-0 place-items-center rounded-full ${done ? "bg-gradient-to-br from-[#7b68ee] to-[#a592ff] text-white" : now ? "bg-card shadow-[inset_0_0_0_3px_var(--accent)]" : "bg-sunk"}`} aria-hidden>
                      {done && <Check size={12} strokeWidth={3.4} />}
                    </span>
                    <div>
                      <p className={`text-[16px] ${now ? "font-semibold text-ink" : done ? "text-ink-2" : "text-muted"}`}>{c.titles(p.id, p.title)}</p>
                      {now && <p className="text-[13.5px] text-muted">{s.stuck ? `Stuck here. ${first} has not moved on this step.` : `${first} is working on this one.`}</p>}
                      {i === TIE_INDEX && !done && <p className="text-[13.5px] text-muted">Must be filed by {longDate(deadline)}.</p>}
                    </div>
                  </li>
                );
              })}
            </ol>
          )}
        </section>

        <section className="space-y-10">
          <div>
            <H2>The TIE window</H2>
            <p className="fig text-[44px] leading-none">{tieDone ? "Done" : s.tieDaysLeft < 0 ? `${-s.tieDaysLeft} days late` : `${s.tieDaysLeft} days left`}</p>
            <p className="mt-3 text-[15px] leading-relaxed text-ink-2">
              {first} arrived on {longDate(s.arrival)}. The TIE application must be filed within {TIE_WINDOW_DAYS} days, so by {longDate(deadline)}.
            </p>
          </div>
          <dl className="text-[15px]">
            {[
              ["Student ID", s.id],
              ["Origin", s.country],
              ["Arrival", fmt(s.arrival)],
              ["Procedures done", `${s.done} of ${PROCS.length}`],
              ["Current step", c.current(s)],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4 border-t border-line py-3">
                <dt className="text-muted">{k}</dt>
                <dd className="tnum text-right font-medium text-ink">{v}</dd>
              </div>
            ))}
          </dl>
          <div>
            <button type="button" className="btn btn-primary" disabled={nudged} onClick={() => setNudged(true)}>
              {nudged ? "Reminder queued" : `Send ${first} a reminder`}
            </button>
            <p className="mt-3 text-[13.5px] leading-relaxed text-muted">The office sees progress, never documents. This is a demo, so no message is sent.</p>
          </div>
        </section>
      </div>
    </Page>
  );
}
