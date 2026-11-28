"use client";

import Link from "next/link";
import { ArrowRight, UserPlus } from "lucide-react";
import { Company } from "@/components/illustrations";
import { Page, PageHead, Stats, TextLink, H2 } from "@/components/b2b/kit";
import { PersonRow, personHref } from "@/components/b2b/employer/bits";
import { PRICE_CENTS, actionsFor, daysUntil, fmt, riskOf, useEmployees } from "@/components/b2b/employer/model";
import Mono from "@/components/b2b/Mono";
import { StatusText } from "@/components/ui";
import { Reveal } from "@/components/motion";
import { useSession } from "@/lib/session";

export default function EmployerOverview() {
  const { emps, ready } = useEmployees();
  const { session } = useSession();
  const first = session?.userName.split(" ")[0] ?? "there";
  const n = emps.length;
  const attention = emps.map((e) => ({ e, a: actionsFor(e) })).filter((x) => x.a.length > 0).sort((a, b) => Number(b.a.some((i) => i.tone === "warn")) - Number(a.a.some((i) => i.tone === "warn")));
  const high = emps.filter((e) => riskOf(e).level === "high").length;
  const renewals = emps.filter((e) => daysUntil(e.renewal) <= 90).sort((a, b) => a.renewal.localeCompare(b.renewal));
  const moves = [...emps].sort((a, b) => a.nextDate.localeCompare(b.nextDate)).slice(0, 5);

  return (
    <Page>
      <PageHead
        title={`Welcome back, ${first}`}
        lead="Every foreign employee, where their permit stands and what is waiting for you. Nomad prepares each file and HR signs it. Nothing reaches an authority without your approval."
        art={<Company size={190} />}
        actions={
          <Link href="/employer/hire" className="btn btn-primary">
            <UserPlus size={16} /> Add a hire
          </Link>
        }
      />

      <Stats
        items={[
          { label: "Foreign employees", to: n, note: "In your workspace" },
          { label: "Need attention now", to: high, note: "Deadline or renewal close" },
          { label: "Renewals in 90 days", to: renewals.length },
          { label: "Per quarter", to: (n * PRICE_CENTS) / 100, decimals: 2, prefix: "€", note: "At €39.99 per employee" },
        ]}
      />

      <div className="mt-16 grid gap-14 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:gap-16">
        <section>
          <H2 aside={<TextLink href="/employer/people">Everyone</TextLink>}>The team&apos;s moves</H2>
          <div>{ready && moves.map((e) => <PersonRow key={e.id} e={e} />)}</div>
        </section>

        <div className="space-y-14">
          <section>
            <H2>Waiting for you</H2>
            {attention.length === 0 && <p className="text-[15px] text-ink-2">Nothing is waiting. Nomad will tell you when it is.</p>}
            <ul className="space-y-1">
              {attention.slice(0, 5).map(({ e, a }, i) => (
                <Reveal key={e.id} delay={i * 0.04}>
                  <li>
                    <Link href={personHref(e.id)} className="group -mx-3 flex items-start gap-3 rounded-2xl px-3 py-3 transition-colors hover:bg-hover">
                      <Mono name={e.name} size={36} />
                      <span className="min-w-0 flex-1">
                        <span className="block text-[14.5px] font-semibold text-ink">{e.name}</span>
                        {a.slice(0, 2).map((x) => (
                          <span key={x.text} className="mt-0.5 block text-[13.5px] text-ink-2">
                            <StatusText tone={x.tone}>{x.text}</StatusText>
                          </span>
                        ))}
                      </span>
                      <ArrowRight size={16} className="mt-1 text-faint transition-transform group-hover:translate-x-0.5" aria-hidden />
                    </Link>
                  </li>
                </Reveal>
              ))}
            </ul>
          </section>

          <section>
            <H2 aside={<TextLink href="/employer/renewals">Calendar</TextLink>}>Renewals coming up</H2>
            {renewals.length === 0 ? (
              <p className="text-[15px] text-ink-2">No renewal in the next 90 days.</p>
            ) : (
              <ul className="space-y-3">
                {renewals.slice(0, 4).map((e) => (
                  <li key={e.id} className="flex items-center justify-between gap-3 text-[14.5px]">
                    <Link href={personHref(e.id)} className="font-medium text-ink hover:text-accent">
                      {e.name}
                    </Link>
                    <span className="tnum text-muted">{fmt(e.renewal)}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section>
            <p className="text-[14px] text-muted">The cost of getting it wrong</p>
            <p className="fig mt-1 text-[28px] leading-tight">€10,001 to €100,000</p>
            <p className="mt-2 text-[14px] leading-relaxed text-ink-2">per worker employed without the right authorisation.</p>
            <div className="mt-2">
              <TextLink href="/employer/compliance">How this works</TextLink>
            </div>
          </section>
        </div>
      </div>
      <p className="mt-16 text-[13px] text-muted">Lumen Labs Madrid and its employees are fictional. Changes you make are saved in this browser only.</p>
    </Page>
  );
}
