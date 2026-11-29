"use client";

import Link from "next/link";
import { Bar } from "@/components/b2b/Bar";
import Mono from "@/components/b2b/Mono";
import { H2, Page, PageHead } from "@/components/b2b/kit";
import { personHref } from "@/components/b2b/employer/bits";
import { FINE_MAX, FINE_MIN, PRICE_CENTS, RISK_LABEL, RISK_TONE, riskOf, useEmployees } from "@/components/b2b/employer/model";
import { AlertTriangle, CalendarClock, Scale, Users } from "lucide-react";
import { More, StatusText } from "@/components/ui";
import { Reveal } from "@/components/motion";
import { eur } from "@/lib/b2b";

const money = (n: number) => `€${n.toLocaleString("en-GB")}`;

export default function Compliance() {
  const { emps } = useEmployees();
  const n = Math.max(emps.length, 1);
  const quarter = (n * PRICE_CENTS) / 100;
  const ranked = emps.map((e) => ({ e, r: riskOf(e) })).sort((a, b) => ["high", "medium", "low"].indexOf(a.r.level) - ["high", "medium", "low"].indexOf(b.r.level));
  const exposed = ranked.filter((x) => x.r.level !== "low");
  const quarters = Math.round(FINE_MIN / quarter);

  return (
    <Page>
      <PageHead crumbs={[{ label: "Overview", href: "/employer" }, { label: "Compliance" }]} title="What irregular employment costs" lead="If an authorisation lapses while they work for you, the fine lands on the company." />

      <Reveal>
        <section className="max-w-3xl">
          <p className="fig text-[44px] leading-none sm:text-[72px]">
            {money(FINE_MIN)} to {money(FINE_MAX)}
          </p>
          <p className="mt-4 text-[18px] leading-relaxed text-ink">per worker, for employing a foreign national without the authorisation to work.</p>
          <div className="mt-5 flex flex-wrap gap-2">
            <span className="chip">
              <Users size={13} /> Counted per person
            </span>
            <span className="chip">
              <AlertTriangle size={13} className="text-stamp" /> Very serious infringement
            </span>
            <span className="chip">
              <CalendarClock size={13} /> Riskiest: study-to-work gap, renewals
            </span>
          </div>
          <More className="mt-4">
            Spanish immigration law treats this as a very serious infringement, and the fine is counted per person, not per company. Three people whose permits quietly lapsed is not one problem, it is three. The risk is highest at the moments nobody is watching: the gap between a student stay ending and the work permit starting, and the renewal window.
          </More>
          <p className="mt-4 flex max-w-[62ch] items-start gap-2 rounded-2xl bg-sunk px-3 py-2 text-[12.5px] leading-relaxed text-muted">
            <Scale size={13} className="mt-0.5 shrink-0" />
            <span>
              <b className="font-semibold text-ink-2">Source: Ley Orgánica 4/2000</b>, art. 54.1.d and art. 55. Check the current text with your legal counsel.
            </span>
          </p>
        </section>
      </Reveal>

      <div className="mt-16 grid gap-14 lg:grid-cols-2 lg:gap-20">
        <Reveal>
          <section>
            <H2>Set against what Nomad costs you</H2>
            <p className="text-[15.5px] leading-relaxed text-ink-2">
              For your {emps.length} {emps.length === 1 ? "employee" : "employees"}, Nomad is {eur(quarter)} a quarter. The lowest fine for a single worker, {money(FINE_MIN)}, equals roughly {quarters} quarters of Nomad for the whole team.
            </p>
            <div className="mt-6 space-y-5">
              <div>
                <div className="mb-2 flex justify-between text-[14px]">
                  <span className="text-ink">One fine, lowest end</span>
                  <span className="tnum font-semibold text-ink">{money(FINE_MIN)}</span>
                </div>
                <Bar value={100} tone="warm" />
              </div>
              <div>
                <div className="mb-2 flex justify-between text-[14px]">
                  <span className="text-ink">Nomad for the team, one year</span>
                  <span className="tnum font-semibold text-ink">{eur(quarter * 4)}</span>
                </div>
                <Bar value={Math.max(2, ((quarter * 4) / FINE_MIN) * 100)} />
              </div>
            </div>
          </section>
        </Reveal>

        <Reveal>
          <section>
            <H2>Where your exposure is today</H2>
            {exposed.length === 0 ? (
              <p className="text-[15.5px] text-ink-2">Nobody is at risk or on watch. Nomad keeps checking.</p>
            ) : (
              <>
                <p className="text-[15.5px] leading-relaxed text-ink-2">
                  {exposed.length} {exposed.length === 1 ? "person has" : "people have"} a deadline or renewal close. If those files lapsed, the range would be {money(exposed.length * FINE_MIN)} to {money(exposed.length * FINE_MAX)}. This is an illustration, not a prediction.
                </p>
                <ul className="mt-4">
                  {exposed.map(({ e, r }) => (
                    <li key={e.id}>
                      <Link href={personHref(e.id)} className="-mx-3 flex items-center gap-3 rounded-2xl px-3 py-2.5 transition-colors hover:bg-hover">
                        <Mono name={e.name} size={34} />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-[14.5px] font-semibold text-ink">{e.name}</span>
                          <span className="block text-[13px] text-muted">{r.reason}</span>
                        </span>
                        <StatusText tone={RISK_TONE[r.level]}>{RISK_LABEL[r.level]}</StatusText>
                      </Link>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </section>
        </Reveal>
      </div>

      <section className="mt-16 max-w-3xl">
        <H2>How Nomad keeps you out of it</H2>
        <ol className="space-y-5 text-[15.5px] leading-relaxed text-ink-2">
          <li>
            <b className="font-semibold text-ink">It watches every date.</b> The permit end, the renewal window and each step of a pending file are on one calendar, with reminders before they bite.
          </li>
          <li>
            <b className="font-semibold text-ink">It prepares, you decide.</b> Nomad pre-fills the file and chases the documents. HR signs the employer part. Nothing is filed without that signature.
          </li>
          <li>
            <b className="font-semibold text-ink">It leaves a trail.</b> Every document, reminder and signature is recorded, so you can show what was done and when.
          </li>
        </ol>
        <p className="mt-8 text-[13.5px] text-muted">Nomad is not a law firm. This page explains the general rule and is not legal advice.</p>
      </section>
    </Page>
  );
}
