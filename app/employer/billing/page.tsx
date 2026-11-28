"use client";

import { useMemo } from "react";
import { Download } from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { H2, Page, PageHead } from "@/components/b2b/kit";
import { PERMITS, PRICE_CENTS, useEmployees } from "@/components/b2b/employer/model";
import { downloadText, eur } from "@/lib/b2b";
import { useSession } from "@/lib/session";

export default function Billing() {
  const { emps } = useEmployees();
  const { session } = useSession();
  const n = emps.length;
  const total = (n * PRICE_CENTS) / 100;
  const period = useMemo(() => {
    const d = new Date();
    const q = Math.floor(d.getMonth() / 3);
    return { label: `Q${q + 1} ${d.getFullYear()}`, no: `NMD-${d.getFullYear()}-Q${q + 1}-0042` };
  }, []);
  const company = session?.orgName ?? "Lumen Labs Madrid";

  const text = () =>
    [`Invoice preview ${period.no}`, `Billed to: ${company}`, `Period: ${period.label}`, "", ...emps.map((e) => `${e.name}, ${PERMITS[e.permit].label}: ${eur(PRICE_CENTS / 100)}`), "", `Total: ${eur(total)}`, "", "Demo invoice. No payment is taken."].join("\n");

  return (
    <Page>
      <PageHead crumbs={[{ label: "Overview", href: "/employer" }, { label: "Billing" }]} title="Billing" lead="One price: €39.99 per foreign employee per quarter. It includes permit preparation, renewals and deadline tracking, and you can cancel anytime." />
      <div className="grid gap-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:gap-20">
        <section>
          <p className="text-[14px] text-muted">This quarter</p>
          <p className="fig mt-1 text-[56px] leading-none sm:text-[72px]">{eur(total)}</p>
          <p className="mt-4 font-display text-[22px] font-semibold tracking-[-0.03em] text-ink">
            {n} {n === 1 ? "employee" : "employees"} × €39.99
          </p>
          <p className="mt-3 max-w-[44ch] text-[15px] leading-relaxed text-ink-2">The total follows the people in your workspace. Add a hire or remove someone and it updates straight away.</p>
          <dl className="mt-8 text-[15px]">
            {[
              ["Per employee, per quarter", eur(PRICE_CENTS / 100)],
              ["Per employee, per year", eur((PRICE_CENTS * 4) / 100)],
              ["Whole team, per year", eur((n * PRICE_CENTS * 4) / 100)],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4 border-t border-line py-3.5">
                <dt className="text-muted">{k}</dt>
                <dd className="tnum font-medium text-ink">{v}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section>
          <H2
            aside={
              <button type="button" className="btn btn-ghost" onClick={() => downloadText(`nomad-invoice-${period.no}.txt`, text(), "text/plain;charset=utf-8")}>
                <Download size={15} /> Download
              </button>
            }
          >
            Invoice preview
          </H2>
          <article className="rounded-[20px] bg-white p-7 text-[#13155e] shadow-[var(--shadow-lift)] sm:p-9" aria-label="Invoice preview">
            <div className="flex items-start justify-between gap-4">
              <Logo size={18} variant="navy" />
              <div className="text-right text-[13px] text-[#6c6f93]">
                <p className="font-semibold text-[#13155e]">Invoice {period.no}</p>
                <p>{period.label}</p>
              </div>
            </div>
            <p className="mt-8 text-[13px] text-[#6c6f93]">Billed to</p>
            <p className="text-[15px] font-semibold">{company}</p>
            <table className="mt-7 w-full text-left text-[14px]">
              <thead className="text-[12.5px] text-[#6c6f93]">
                <tr>
                  <th className="pb-2 font-medium">Employee</th>
                  <th className="pb-2 font-medium">Route</th>
                  <th className="pb-2 text-right font-medium">Amount</th>
                </tr>
              </thead>
              <tbody>
                {emps.map((e) => (
                  <tr key={e.id} className="border-t border-[#13155e]/10">
                    <td className="py-2.5 pr-3 font-medium">{e.name}</td>
                    <td className="py-2.5 pr-3 text-[#484b80]">{PERMITS[e.permit].label}</td>
                    <td className="tnum py-2.5 text-right">{eur(PRICE_CENTS / 100)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="mt-2 flex items-baseline justify-between border-t-2 border-[#13155e] pt-4">
              <span className="text-[14px] font-semibold">Total for the quarter</span>
              <span className="tnum font-display text-[28px] font-semibold tracking-[-0.03em]">{eur(total)}</span>
            </div>
          </article>
          <p className="mt-3 text-[13.5px] text-muted">This is a demo, so no invoice is issued and no payment is taken.</p>
        </section>
      </div>
    </Page>
  );
}
