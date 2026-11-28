"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { animate, motion, useReducedMotion } from "motion/react";
import { Check } from "lucide-react";
import { Reveal } from "@/components/motion";

type Mode = "study" | "work";
const PLANS = [
  { id: "compass", name: "Compass", price: { study: 0, work: 0 } },
  { id: "autopilot", name: "Autopilot", price: { study: 12.99, work: 19.99 }, best: true },
  { id: "first", name: "First Class", price: { study: 24.99, work: 39.99 } },
];
const ROWS: { label: string; has: [boolean, boolean, boolean] }[] = [
  { label: "Every procedure in order, with its official source", has: [true, true, true] },
  { label: "Deadlines and reminders in one place", has: [true, true, true] },
  { label: "Forms, fees and appointments prepared for you", has: [false, true, true] },
  { label: "Submitted only after your OK", has: [false, true, true] },
  { label: "A mentor who made your exact move", has: [false, false, true] },
  { label: "An expert reviews each procedure", has: [false, false, true] },
];

function Price({ value }: { value: number }) {
  const reduce = useReducedMotion();
  const [v, setV] = useState(value);
  const prev = useRef(value);
  useEffect(() => {
    if (reduce) {
      setV(value);
      return;
    }
    const c = animate(prev.current, value, { duration: 0.6, ease: [0.2, 0.7, 0.2, 1], onUpdate: setV });
    prev.current = value;
    return () => c.stop();
  }, [value, reduce]);
  return <span className="tnum">{value === 0 && v < 0.005 ? "Free" : `€${v.toFixed(2)}`}</span>;
}

/** One comparison, a smooth Studying / Working toggle, the recommended plan lifted on a gradient panel. */
export default function Pricing({ cta = "/signup?space=traveller" }: { cta?: string }) {
  const [mode, setMode] = useState<Mode>("study");
  const reduce = useReducedMotion();
  return (
    <section id="plans" className="section-light scroll-mt-16">
      <div className="mx-auto max-w-[1000px] px-5 py-24 sm:px-8 sm:py-32">
        <Reveal className="text-center">
          <h2 className="display mx-auto max-w-[16ch] text-[40px] sm:text-[60px]">Start free. Pay for the help you use.</h2>
          <div role="tablist" aria-label="Your situation" className="relative mx-auto mt-9 inline-flex rounded-full bg-sunk p-1">
            {(["study", "work"] as Mode[]).map((m) => (
              <button key={m} role="tab" aria-selected={mode === m} onClick={() => setMode(m)} className={`relative rounded-full px-6 py-2.5 text-[14.5px] font-semibold transition-colors ${mode === m ? "text-ink" : "text-muted hover:text-ink"}`}>
                {mode === m && <motion.span layoutId="price-mode" transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 400, damping: 34 }} className="absolute inset-0 rounded-full bg-surface shadow-[var(--shadow)]" />}
                <span className="relative">{m === "study" ? "Studying" : "Working"}</span>
              </button>
            ))}
          </div>
          <p className="mt-3 text-[13.5px] text-muted">Per quarter, billed every three months, cancel anytime.</p>
        </Reveal>

        <Reveal className="relative mt-14">
          <div aria-hidden className="pointer-events-none absolute inset-0 grid grid-cols-[1.25fr_1fr_1fr_1fr] gap-x-1 sm:grid-cols-[1.6fr_1fr_1fr_1fr] sm:gap-x-3">
            <div />
            <div />
            <motion.div initial={reduce ? false : { opacity: 0, scaleY: 0.9 }} whileInView={{ opacity: 1, scaleY: 1 }} viewport={{ once: true }} transition={{ duration: 0.7, ease: [0.2, 0.7, 0.2, 1] }} className="-my-5 rounded-[26px] bg-gradient-to-b from-blue to-violet shadow-[0_40px_70px_-30px_rgba(58,54,235,.85)]" />
            <div />
          </div>
          <div className="relative grid grid-cols-[1.25fr_1fr_1fr_1fr] items-end gap-x-1 sm:grid-cols-[1.6fr_1fr_1fr_1fr] sm:gap-x-3">
            <div />
            {PLANS.map((p) => (
              <div key={p.id} className={`relative px-1 pb-5 text-center sm:px-2 ${p.best ? "text-white" : "text-ink"}`}>
                <p className={`font-display text-[14px] font-semibold tracking-[-0.02em] sm:text-[22px] ${p.best ? "text-white" : "text-ink"}`}>{p.name}</p>
                <p className={`fig mt-1 text-[19px] sm:text-[34px] ${p.best ? "!text-white" : ""}`}>
                  <Price value={p.price[mode]} />
                </p>
                <p className={`h-4 text-[11.5px] ${p.best ? "text-white/80" : "text-muted"}`}>{p.best ? "Most chosen" : p.price[mode] ? "per quarter" : "always"}</p>
              </div>
            ))}

            {ROWS.map((r, i) => (
              <div key={r.label} className="contents">
                <p className={`py-3.5 pr-2 text-[12.5px] leading-snug text-ink-2 sm:text-[15px] ${i === 0 ? "" : "shadow-[inset_0_1px_0_var(--line)]"}`}>{r.label}</p>
                {r.has.map((h, j) => (
                  <div key={j} className={`relative grid place-items-center py-3.5 ${i === 0 ? "" : j === 1 ? "shadow-[inset_0_1px_0_rgba(255,255,255,.2)]" : "shadow-[inset_0_1px_0_var(--line)]"}`}>
                    {h ? <Check size={18} strokeWidth={2.6} className={j === 1 ? "text-white" : "text-ok"} aria-label="Included" /> : <span className="h-px w-3 bg-faint/50" aria-label="Not included" />}
                  </div>
                ))}
              </div>
            ))}

            <div />
            {PLANS.map((p) => (
              <div key={p.id} className="relative px-1 pt-5 text-center sm:px-2">
                <Link href={cta} className={`${p.best ? "btn-light" : "btn-ghost"} w-full !px-2 !py-2.5 text-[13px] sm:!px-5 sm:text-[14px]`}>
                  {p.price[mode] === 0 ? "Start free" : "Choose"}
                </Link>
              </div>
            ))}
          </div>
        </Reveal>

        <Reveal className="mx-auto mt-16 max-w-[56ch] space-y-2 text-center text-[15px] leading-relaxed text-ink-2">
          <p>Your university or employer can pay for you. Ask for an invite code before you start.</p>
          <p className="text-muted">
            Hiring from abroad? Companies pay <span className="tnum font-semibold text-ink-2">€39.99</span> per foreign employee per quarter.{" "}
            <Link href="/business" className="font-semibold text-accent underline-offset-4 hover:underline">
              See the company plan
            </Link>
          </p>
        </Reveal>
      </div>
    </section>
  );
}
