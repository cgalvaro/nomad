"use client";

import { useState } from "react";
import { Check } from "lucide-react";
import { Page, PageHead } from "@/components/b2b/kit";

interface Guide {
  id: string;
  title: string;
  form: string;
  source: string;
  checks: string[];
  escalate: string;
}

const GUIDES: Guide[] = [
  {
    id: "tie",
    title: "Foreigner ID card (TIE)",
    form: "EX-17",
    source: "Policía Nacional, Extranjería",
    checks: [
      "Name and passport number match the passport page exactly, including the order of surnames.",
      "The application falls within one month of arrival, or the visa explains the later date.",
      "Photo is recent, on a plain background, and the right size.",
      "Proof of address matches the street address typed in the form.",
      "Modelo 790, code 012 is paid and the receipt is in the wallet.",
      "The chosen office covers the traveller's postcode.",
    ],
    escalate: "Escalate to a lawyer if the visa has expired, the passport expires within 6 months, or the traveller changed purpose of stay.",
  },
  {
    id: "extension",
    title: "Study stay extension",
    form: "EX-00",
    source: "Oficina de Extranjería",
    checks: [
      "The current permit is valid, or expired less than 90 days ago.",
      "Enrolment letter covers the whole period requested.",
      "Proof of funds meets the monthly minimum for the months asked.",
      "Health insurance is active for the full new period.",
      "The application is filed before the permit expires, ideally 60 days before.",
    ],
    escalate: "Escalate if the permit has already lapsed, or if the traveller changed university or programme.",
  },
  {
    id: "empadronamiento",
    title: "Empadronamiento",
    form: "Padrón registration",
    source: "Ayuntamiento de Madrid",
    checks: [
      "A rental contract or owner's authorisation proves the traveller lives at the address.",
      "Passport or NIE number is typed with no spaces.",
      "Everyone in the home who must be registered is on the form.",
      "The district office suits the address, or the online route is available.",
    ],
    escalate: "Escalate if the landlord will not authorise registration or the contract is a sublet without consent.",
  },
  {
    id: "visa",
    title: "Student visa",
    form: "National visa, type D",
    source: "Consulate of Spain",
    checks: [
      "Acceptance letter names the right programme and dates.",
      "Criminal record certificate is apostilled and under 3 months old.",
      "Medical certificate follows the consulate's required wording.",
      "Funds evidence is in the traveller's name and in the right currency.",
      "Translations are sworn where the consulate asks for them.",
    ],
    escalate: "Escalate on any refusal history, any gap in the criminal record, or dual nationality.",
  },
];

export default function Guidelines() {
  const [open, setOpen] = useState(GUIDES[0].id);
  const g = GUIDES.find((x) => x.id === open) ?? GUIDES[0];
  return (
    <Page>
      <PageHead crumbs={[{ label: "Queue", href: "/expert" }, { label: "Guidelines" }]} title="Guidelines" lead="What to check on each procedure before you approve, and when to hand a case to a lawyer. Internal working notes for Nomad staff." />
      <div className="grid gap-10 lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-16">
        <nav aria-label="Procedures" className="flex gap-1 overflow-x-auto lg:flex-col lg:overflow-visible">
          {GUIDES.map((x) => (
            <button key={x.id} type="button" onClick={() => setOpen(x.id)} aria-current={open === x.id} className={`shrink-0 rounded-xl px-3.5 py-2.5 text-left text-[14.5px] font-medium transition-colors ${open === x.id ? "bg-accent-soft text-ink" : "text-ink-2 hover:bg-hover"}`}>
              {x.title}
            </button>
          ))}
        </nav>
        <article key={g.id}>
          <h2 className="font-display text-[30px] font-semibold tracking-[-0.04em] text-ink">{g.title}</h2>
          <p className="mt-1 text-[14px] text-muted">
            <span className="font-mono text-[13px]">{g.form}</span>, {g.source}
          </p>
          <h3 className="mt-8 font-display text-[18px] font-semibold tracking-[-0.02em] text-ink">Check before approving</h3>
          <ul className="mt-3 space-y-3">
            {g.checks.map((c) => (
              <li key={c} className="flex gap-3 text-[15px] leading-relaxed text-ink-2">
                <Check size={16} className="mt-1 shrink-0 text-accent" strokeWidth={2.8} aria-hidden />
                {c}
              </li>
            ))}
          </ul>
          <h3 className="mt-8 font-display text-[18px] font-semibold tracking-[-0.02em] text-ink">When to escalate</h3>
          <p className="mt-2 max-w-[62ch] text-[15px] leading-relaxed text-ink-2">{g.escalate}</p>
        </article>
      </div>
    </Page>
  );
}
