"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Check } from "lucide-react";
import { animate } from "motion/react";
import { useApp, type Plan, type PlanPayer } from "@/lib/store";
import { formatDate } from "@/lib/content";
import { Reveal, RevealGroup, useReducedMotion } from "@/components/motion";
import { Note, Tabs } from "@/components/ui";

type Mode = "Studies" | "With work procedures";

const PLANS: { id: Plan; name: string; what: string; price: Record<Mode, number>; items: string[] }[] = [
  {
    id: "compass",
    name: "Compass",
    what: "See every procedure, in order, with source and date",
    price: { Studies: 0, "With work procedures": 0 },
    items: ["Checklist in the right order, with dependencies", "Official source and last-verified date on every step", "Document wallet and deadlines", "Assistant with sources"],
  },
  {
    id: "autopilot",
    name: "Autopilot",
    what: "AI handles the procedures, you approve and sign",
    price: { Studies: 12.99, "With work procedures": 19.99 },
    items: ["Everything in Compass", "Forms pre-filled from your profile", "Documents matched to your wallet", "Appointment and fee prepared", "Nothing is submitted without your signature"],
  },
  {
    id: "first-class",
    name: "First Class",
    what: "A person handles it: a mentor who made your exact move, plus an expert",
    price: { Studies: 24.99, "With work procedures": 39.99 },
    items: ["Everything in Autopilot", "An expert checks every application before you sign", "A mentor with your passport and your city", "Priority answers"],
  },
];

const PAYERS: { id: PlanPayer; label: string }[] = [
  { id: "self", label: "You" },
  { id: "university", label: "Your university" },
  { id: "employer", label: "Your employer" },
];

/** Price that counts from its previous value to the new one when the toggle changes. */
function Price({ value, className = "" }: { value: number; className?: string }) {
  const reduce = useReducedMotion();
  const [v, setV] = useState(value);
  const prev = useRef(value);
  useEffect(() => {
    if (reduce) {
      setV(value);
      prev.current = value;
      return;
    }
    const c = animate(prev.current, value, { duration: 0.7, ease: [0.2, 0.7, 0.2, 1], onUpdate: setV });
    prev.current = value;
    return () => c.stop();
  }, [value, reduce]);
  if (value === 0) return <span className={className}>Free</span>;
  return <span className={`tnum ${className}`}>€{v.toFixed(2)}</span>;
}

export default function Plans() {
  const { plan, planPayer, setPlan, startTrial, trialEndsOn } = useApp();
  const [mode, setMode] = useState<Mode>("Studies");
  const [payer, setPayer] = useState<PlanPayer>(planPayer ?? "self");
  const label = (p: Plan) => PLANS.find((x) => x.id === p)?.name ?? p;
  const payerLabel = PAYERS.find((p) => p.id === planPayer)?.label.toLowerCase();

  const action = (p: (typeof PLANS)[number], dark: boolean) => {
    const current = plan === p.id;
    if (current) return <p className={`text-[14px] font-medium ${dark ? "text-white/80" : "text-muted"}`}>This is your current plan</p>;
    const cls = dark ? "btn-light w-full" : p.id === "compass" ? "btn-ghost w-full" : "btn-primary w-full";
    return (
      <>
        <button className={cls} onClick={() => setPlan(p.id, p.id === "compass" ? undefined : payer)}>
          Switch to {p.name}
        </button>
        {p.id === "autopilot" && plan === "compass" && (
          <button className="mt-2 w-full rounded-full py-2.5 text-[14px] font-semibold text-white/90 transition hover:bg-white/10" onClick={() => startTrial()}>
            Or start a 14-day trial
          </button>
        )}
      </>
    );
  };

  return (
    <main className="pb-14">
      <header className="px-4 pb-8 pt-8 text-center sm:px-5 lg:pt-14">
        <p className="eyebrow">Plans</p>
        <h1 className="display mx-auto mt-2 max-w-[18ch] text-[40px] sm:text-[56px] lg:text-[72px]">Start free. Add help when it matters.</h1>
        <p className="mx-auto mt-4 max-w-[52ch] text-[16px] leading-relaxed text-ink-2">Quarterly, cancel anytime. Your university or employer can pay for the plans with a person on your side.</p>
      </header>

      <div className="mx-auto max-w-6xl space-y-10 px-4 sm:px-5">
        <div className="flex flex-col items-center gap-3">
          <div className="w-full max-w-sm">
            <Tabs<Mode> options={["Studies", "With work procedures"]} value={mode} onChange={setMode} />
          </div>
          <p className="text-center text-[14px] text-muted">
            You are on <span className="font-semibold text-ink">{label(plan)}</span>
            {planPayer && plan !== "compass" ? `, paid by ${payerLabel}` : ""}
            {trialEndsOn && plan === "autopilot" ? `, trial until ${formatDate(trialEndsOn)}` : ""}.
          </p>
        </div>

        <RevealGroup className="grid items-stretch gap-5 lg:grid-cols-[1fr_1.12fr_1fr] lg:items-center" stagger={0.1} y={28}>
          {PLANS.map((p) => {
            const feature = p.id === "autopilot";
            if (feature)
              return (
                <Reveal key={p.id} className="order-first lg:order-none">
                  <section className="spotlight navy flex flex-col p-7 shadow-[0_40px_80px_-30px_rgba(35,48,232,0.7)] sm:p-9 lg:py-12" aria-label={p.name}>
                    <p className="text-[15px] font-semibold text-white/90">
                      {p.name}
                      <span className="ml-2 text-[13px] font-normal text-white/70">Most people start here</span>
                    </p>
                    <p className="font-display mt-4 text-[56px] font-semibold leading-none tracking-[-0.045em] text-white">
                      <Price value={p.price[mode]} />
                      <span className="ml-2 font-sans text-[15px] font-normal tracking-normal text-white/70">a quarter</span>
                    </p>
                    <p className="mt-4 text-[16px] font-medium leading-snug text-white">{p.what}</p>
                    <ul className="mt-6 flex-1 space-y-3 text-[14.5px] text-white/85">
                      {p.items.map((i) => (
                        <li key={i} className="flex gap-3">
                          <Check size={16} className="mt-1 shrink-0 text-[#7ff0bd]" strokeWidth={2.6} /> {i}
                        </li>
                      ))}
                    </ul>
                    <div className="mt-8">{action(p, true)}</div>
                  </section>
                </Reveal>
              );
            return (
              <Reveal key={p.id}>
                <section className="flex h-full flex-col rounded-[28px] bg-sunk/70 p-7" aria-label={p.name}>
                  <p className="text-[15px] font-semibold text-ink">{p.name}</p>
                  <p className="fig mt-3 text-[40px] leading-none">
                    <Price value={p.price[mode]} />
                    {p.price[mode] !== 0 && <span className="ml-1.5 font-sans text-[14px] font-normal tracking-normal text-muted">a quarter</span>}
                  </p>
                  <p className="mt-3 text-[14.5px] font-medium leading-snug text-ink">{p.what}</p>
                  <ul className="mt-5 flex-1 space-y-2.5 text-[14px] text-ink-2">
                    {p.items.map((i) => (
                      <li key={i} className="flex gap-2.5">
                        <Check size={15} className="mt-0.5 shrink-0 text-accent" strokeWidth={2.6} /> {i}
                      </li>
                    ))}
                  </ul>
                  <div className="mt-7">{action(p, false)}</div>
                </section>
              </Reveal>
            );
          })}
        </RevealGroup>

        <Reveal>
          <section className="mx-auto max-w-3xl pt-4">
            <h2 className="font-display text-[26px] font-semibold tracking-[-0.035em] text-ink">Who pays</h2>
            <p className="mt-2 text-[15px] leading-relaxed text-ink-2">Autopilot and First Class can be paid by you, your university or your employer. Pick who is paying when you switch.</p>
            <div className="mt-4 max-w-md">
              <Tabs<string>
                options={PAYERS.map((p) => p.label)}
                value={PAYERS.find((p) => p.id === payer)?.label ?? "You"}
                onChange={(l) => {
                  const next = PAYERS.find((p) => p.label === l)?.id ?? "self";
                  setPayer(next);
                  if (plan !== "compass") setPlan(plan, next);
                }}
              />
            </div>
            <p className="mt-6 text-[15px] leading-relaxed text-ink-2">
              Employers pay <span className="tnum font-semibold text-ink">€39.99</span> per foreign employee per quarter: permit, renewals and deadlines in one place.{" "}
              <Link href="/employer" className="font-semibold text-accent underline underline-offset-[3px]">
                Employer workspace
              </Link>
            </p>
            <Note className="mt-8">This is pilot pricing. No payment is taken in this demo, and switching plan only changes what you see.</Note>
          </section>
        </Reveal>
      </div>
    </main>
  );
}
