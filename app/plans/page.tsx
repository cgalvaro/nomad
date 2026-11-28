"use client";

import Link from "next/link";
import { useState } from "react";
import { Check } from "lucide-react";
import { useApp, type Plan, type PlanPayer } from "@/lib/store";
import { Header, Tabs } from "@/components/ui";

type Mode = "Studies" | "With work procedures";

const PLANS: { id: Plan; name: string; what: string; price: Record<Mode, string>; items: string[] }[] = [
  {
    id: "compass",
    name: "Compass",
    what: "See every procedure, in order, with source and date",
    price: { Studies: "Free", "With work procedures": "Free" },
    items: ["Checklist in the right order, with dependencies", "Official source and last-verified date on every step", "Document wallet and deadlines", "Assistant with sources"],
  },
  {
    id: "autopilot",
    name: "Autopilot",
    what: "AI handles the procedures; you approve and sign",
    price: { Studies: "€12.99", "With work procedures": "€19.99" },
    items: ["Everything in Compass", "Forms pre-filled from your profile", "Documents matched to your wallet", "Appointment and fee prepared", "Nothing is submitted without your signature"],
  },
  {
    id: "first-class",
    name: "First Class",
    what: "A person handles it: a mentor who made your exact move, plus an expert",
    price: { Studies: "€24.99", "With work procedures": "€39.99" },
    items: ["Everything in Autopilot", "An expert checks every application before you sign", "A mentor with your passport and your city", "Priority answers"],
  },
];

const PAYERS: { id: PlanPayer; label: string }[] = [
  { id: "self", label: "You" },
  { id: "university", label: "Your university" },
  { id: "employer", label: "Your employer" },
];

export default function Plans() {
  const { plan, planPayer, setPlan, startTrial, trialEndsOn } = useApp();
  const [mode, setMode] = useState<Mode>("Studies");
  const [payer, setPayer] = useState<PlanPayer>(planPayer ?? "self");
  const label = (p: Plan) => PLANS.find((x) => x.id === p)?.name ?? p;

  return (
    <main>
      <Header
        back="/profile"
        eyebrow="Plans"
        title="Start free. Add help when it matters."
        subtitle="Quarterly, cancel anytime. Your university or employer can pay for the person-assisted plan."
      />
      <div className="space-y-6 px-5 pb-12">
        <p className="rounded-xl border border-dashed border-stamp/40 bg-stamp-soft px-4 py-3 font-mono text-[11px] leading-relaxed text-stamp">
          Pilot pricing · no payment is taken in this demo. Switching plan only changes what you see.
        </p>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="sm:w-80">
            <Tabs<Mode> options={["Studies", "With work procedures"]} value={mode} onChange={setMode} />
          </div>
          <p className="font-mono text-[11px] text-ink-3">
            Current plan: <span className="font-semibold text-ink">{label(plan)}</span>
            {planPayer && plan !== "compass" ? ` · paid by ${PAYERS.find((p) => p.id === planPayer)?.label.toLowerCase()}` : ""}
            {trialEndsOn && plan === "autopilot" ? ` · trial until ${trialEndsOn}` : ""}
          </p>
        </div>

        <div className="grid gap-4 lg:grid-cols-3">
          {PLANS.map((p) => {
            const current = plan === p.id;
            return (
              <section key={p.id} className={`card flex flex-col p-5 ${current ? "!border-ink" : ""}`} aria-label={p.name}>
                <div className="flex items-center justify-between">
                  <p className="eyebrow">{p.name}</p>
                  {current && <span className="chip border-ok/25 bg-ok-soft text-ok">Current</span>}
                </div>
                <p className="mt-4 font-mono text-[34px] leading-none tabular-nums">
                  {p.price[mode]}
                  {p.price[mode] !== "Free" && <span className="ml-1.5 font-sans text-[13px] text-ink-3">/ quarter</span>}
                </p>
                <p className="mt-3 text-[14px] font-semibold">{p.what}</p>
                <ul className="mt-4 flex-1 space-y-2 text-[13.5px] text-ink-2">
                  {p.items.map((i) => (
                    <li key={i} className="flex gap-2">
                      <Check size={15} className="mt-0.5 shrink-0 text-ink-3" /> {i}
                    </li>
                  ))}
                </ul>
                <div className="mt-5 space-y-2">
                  {current ? (
                    <p className="font-mono text-[11px] text-ink-3">Your current plan</p>
                  ) : (
                    <button className={p.id === "compass" ? "btn-ghost w-full" : "btn-primary w-full"} onClick={() => setPlan(p.id, p.id === "compass" ? undefined : payer)}>
                      {p.id === "compass" ? "Switch to Compass" : `Switch to ${p.name}`}
                    </button>
                  )}
                  {p.id === "autopilot" && plan === "compass" && (
                    <button className="btn-ghost w-full" onClick={() => startTrial()}>
                      Start 14-day trial
                    </button>
                  )}
                </div>
              </section>
            );
          })}
        </div>

        <section className="card p-5 lg:max-w-3xl">
          <p className="eyebrow">Who pays</p>
          <p className="mt-2 text-[13.5px] text-ink-2">Autopilot and First Class can be paid by you, your university or your employer. Pick who is paying when you switch.</p>
          <div className="mt-3 flex flex-wrap gap-2" role="radiogroup" aria-label="Who pays">
            {PAYERS.map((p) => (
              <button
                key={p.id}
                role="radio"
                aria-checked={payer === p.id}
                onClick={() => {
                  setPayer(p.id);
                  if (plan !== "compass") setPlan(plan, p.id);
                }}
                className={`rounded-full border px-3.5 py-1.5 text-[13px] font-semibold transition ${payer === p.id ? "border-ink bg-ink text-paper" : "border-line text-ink-2 hover:border-ink"}`}
              >
                {p.label}
              </button>
            ))}
          </div>
          <p className="mt-4 border-t border-line pt-4 text-[13.5px] text-ink-2">
            Employers pay <span className="font-mono font-semibold text-ink">€39.99</span> per foreign employee per quarter: permit, renewals and deadlines in one place.{" "}
            <Link href="/employer" className="font-semibold text-accent underline underline-offset-2">
              Employer workspace
            </Link>
          </p>
        </section>
      </div>
    </main>
  );
}
