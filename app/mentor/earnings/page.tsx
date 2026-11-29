"use client";

import { useState } from "react";
import { Download, Landmark } from "lucide-react";
import { H2, Page, PageHead, Stats } from "@/components/b2b/kit";
import { Dot, EarningsChart } from "@/components/mentor/bits";
import { RATES, dayMonth, eur, monthName, useMentorSpace, type MonthStatement } from "@/lib/mentor-space";

function csv(s: MonthStatement, name: string) {
  const rows = [["Statement", s.reference], ["Payee", name], ["Period", s.label], [], ["Description", "Quantity", "Rate (EUR)", "Amount (EUR)"], ...s.lines.map((l) => [l.label, l.qty, l.rate, l.amount]), ["Total", "", "", s.total]];
  return rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n");
}

export default function Earnings() {
  const { model: m, session, now } = useMentorSpace();
  const [pick, setPick] = useState<string | null>(null);
  if (!m || !session) return <Page />;
  const e = m.earnings;
  const stmt = e.months.find((x) => x.key === pick) ?? e.paidMonths[e.paidMonths.length - 1] ?? e.current;
  const history = e.months.filter((x) => x.total > 0).slice().reverse();
  const ways = [
    ...(m.offers.mentoring
      ? [
          { id: "mentees", title: "Active First Class mentees", rate: `${eur(RATES.perMenteeMonth)} per mentee, each month`, why: "While a student you guide has First Class, you are their mentor on the file." },
          { id: "sessions", title: "Completed sessions", rate: `${eur(RATES.perSession)} per session, up to ${RATES.maxPaidSessionsPerMenteeMonth} a month per mentee`, why: "Every call you log counts, so the limit keeps it fair for every mentee." },
        ]
      : []),
    ...(m.offers.ambassador
      ? [
          { id: "activations", title: "Students who activate", rate: `${eur(RATES.perActivation)} per referred student`, why: "Paid when the student you referred starts their first procedure." },
          { id: "subscriptions", title: "Referrals who subscribe", rate: `${eur(RATES.perSubscription)} per referred student`, why: "Paid on top when that student takes a paid plan." },
        ]
      : []),
  ];
  const cur = e.current;

  return (
    <Page>
      <PageHead title="Earnings" lead="What you earn, and why. Every figure below is counted from your mentees, your sessions and your referrals." />

      <Stats
        items={[
          { label: `Earned in ${monthName(now)} so far`, to: cur.total, prefix: "€" },
          { label: "Pending", to: e.pendingTotal, prefix: "€", note: e.nextPayout ? `Next payout on ${dayMonth(e.nextPayout.date)}` : "Nothing to pay yet" },
          { label: "Paid in the last six months", to: e.paidTotal, prefix: "€", note: `${e.paidMonths.length} ${e.paidMonths.length === 1 ? "payout" : "payouts"}` },
        ]}
      />

      <section className="mt-16" aria-label="Month by month">
        <H2>Month by month</H2>
        <EarningsChart months={e.months} selected={stmt.key} onSelect={setPick} />
      </section>

      <section className="mt-16" aria-label="How you earn">
        <H2>How you earn</H2>
        <div className="divide-y divide-[var(--line)]">
          {ways.map((w) => {
            const line = cur.lines.find((l) => l.id === w.id);
            return (
              <div key={w.id} className="grid gap-x-8 gap-y-1 py-5 sm:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_120px] sm:items-baseline">
                <div>
                  <p className="text-[16px] font-semibold text-ink">{w.title}</p>
                  <p className="mt-1 max-w-[48ch] text-[14.5px] leading-relaxed text-ink-2">{w.why}</p>
                </div>
                <p className="text-[14.5px] text-ink-2">{w.rate}</p>
                <p className="tnum text-[14.5px] text-muted sm:text-right">
                  {line ? `${line.qty} in ${monthName(now)}: ` : `None in ${monthName(now)}`}
                  {line && <span className="font-semibold text-ink">{eur(line.amount)}</span>}
                </p>
              </div>
            );
          })}
        </div>
        <p className="mt-4 text-[13.5px] text-muted">Example rates for the pilot, not final.</p>
      </section>

      <section className="mt-16 grid gap-14 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]" aria-label="Statement and payouts">
        <div className="min-w-0">
          <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="font-display text-[22px] font-semibold tracking-[-0.03em] text-ink sm:text-[24px]">Statement</h2>
            <label className="text-[14px] text-muted">
              <span className="sr-only">Month</span>
              <select value={stmt.key} onChange={(ev) => setPick(ev.target.value)} className="field-soft px-3.5 py-2 text-[14px] text-ink outline-none">
                {e.months.slice().reverse().map((x) => (
                  <option key={x.key} value={x.key}>
                    {x.label}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <article className="rounded-[20px] bg-card p-6 shadow-[var(--shadow-lift)] sm:p-8" aria-label={`Statement for ${stmt.label}`}>
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="font-display text-[22px] font-semibold tracking-[-0.03em] text-ink">Statement for {stmt.label}</p>
                <p className="mt-1 text-[13.5px] text-muted">
                  Reference <span className="font-mono text-ink-2">{stmt.reference}</span>
                </p>
              </div>
              <Dot tone={stmt.status === "paid" ? "ok" : "accent"}>{stmt.status === "paid" ? `Paid on ${dayMonth(stmt.payoutDate)}` : stmt.open ? `Accruing, pays on ${dayMonth(stmt.payoutDate)}` : `Pays on ${dayMonth(stmt.payoutDate)}`}</Dot>
            </div>
            <p className="mt-5 text-[14px] text-ink-2">
              Paid to <span className="font-semibold text-ink">{session.userName}</span>
            </p>
            {stmt.lines.length === 0 ? (
              <p className="mt-6 text-[15px] text-muted">No earnings in this month.</p>
            ) : (
              <table className="mt-6 w-full text-left text-[14.5px]">
                <thead className="text-[13px] text-muted">
                  <tr>
                    <th className="pb-2 font-medium">Description</th>
                    <th className="pb-2 text-right font-medium">Qty</th>
                    <th className="hidden pb-2 text-right font-medium sm:table-cell">Rate</th>
                    <th className="pb-2 text-right font-medium">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--line)]">
                  {stmt.lines.map((l) => (
                    <tr key={l.id}>
                      <td className="py-2.5 pr-3 text-ink">
                        {l.label}
                        {l.note && <span className="block text-[12.5px] text-muted">{l.note}</span>}
                      </td>
                      <td className="tnum py-2.5 text-right text-ink-2">{l.qty}</td>
                      <td className="tnum hidden py-2.5 text-right text-ink-2 sm:table-cell">{eur(l.rate)}</td>
                      <td className="tnum py-2.5 text-right font-semibold text-ink">{eur(l.amount)}</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr>
                    <td colSpan={2} className="pt-4 text-[15px] font-semibold text-ink">
                      Total
                    </td>
                    <td className="hidden sm:table-cell" />
                    <td className="tnum pt-4 text-right font-display text-[22px] font-semibold text-ink">{eur(stmt.total)}</td>
                  </tr>
                </tfoot>
              </table>
            )}
          </article>
          <button
            type="button"
            onClick={() => {
              const url = URL.createObjectURL(new Blob([csv(stmt, session.userName)], { type: "text/csv" }));
              const a = document.createElement("a");
              a.href = url;
              a.download = `nomad-statement-${stmt.key}.csv`;
              a.click();
              URL.revokeObjectURL(url);
            }}
            className="mt-4 inline-flex items-center gap-2 text-[14px] font-semibold text-accent transition hover:opacity-80"
          >
            <Download size={15} /> Download as CSV
          </button>
        </div>

        <div className="min-w-0 space-y-12">
          <section aria-label="Payout method">
            <H2>Payout method</H2>
            <div className="flex items-center gap-4">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-sunk text-ink-2">
                <Landmark size={22} strokeWidth={1.8} />
              </span>
              <div className="min-w-0">
                <p className="text-[15.5px] font-semibold text-ink">Bank transfer</p>
                <p className="font-mono text-[14px] text-ink-2">ES•• •••• •••• •••• •••• 4310</p>
              </div>
            </div>
            <p className="mt-3 text-[13.5px] text-muted">Demo account, no money moves.</p>
            {e.nextPayout && (
              <p className="mt-5 text-[15px] leading-relaxed text-ink-2">
                Next payout on <span className="font-semibold text-ink">{dayMonth(e.nextPayout.date)}</span>: {eur(e.nextPayout.amount)} for {e.nextPayout.label}.
              </p>
            )}
          </section>

          <section aria-label="Payout history">
            <H2>Payouts</H2>
            {history.length === 0 ? (
              <p className="text-[15px] text-muted">Your first payout appears here.</p>
            ) : (
              <div className="divide-y divide-[var(--line)]">
                {history.map((x) => (
                  <button key={x.key} type="button" onClick={() => setPick(x.key)} className="grid w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 py-3 text-left transition-colors hover:bg-hover sm:-mx-3 sm:rounded-xl sm:px-3">
                    <span>
                      <span className="block text-[15px] font-semibold text-ink">{x.label}</span>
                      <span className="block text-[13px] text-muted">
                        {x.status === "paid" ? `Paid on ${dayMonth(x.payoutDate)}` : `Scheduled for ${dayMonth(x.payoutDate)}`}
                      </span>
                    </span>
                    <span className="tnum text-[15.5px] font-semibold text-ink">{eur(x.total)}</span>
                  </button>
                ))}
              </div>
            )}
          </section>
        </div>
      </section>
    </Page>
  );
}
