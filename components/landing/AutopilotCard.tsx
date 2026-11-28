"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react";
import { Check } from "lucide-react";
import { ResidenceCard, ApprovedStamp } from "@/components/illustrations";

const STEPS: React.ReactNode[] = [
  "Found a slot",
  <>
    Filled form <span className="font-mono text-[13px]">EX-17</span>
  </>,
  <>
    Prepared fee <span className="font-mono text-[13px]">790-012</span>
  </>,
  "Booked, waiting for your OK",
];

/** Product card: the Autopilot steps check themselves off, then wait for "Approve & sign". Always renders in the light palette. */
export default function AutopilotCard({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.35 });
  const reduce = useReducedMotion();
  const [done, setDone] = useState(reduce ? 4 : 0);
  const [signed, setSigned] = useState(false);

  useEffect(() => {
    if (reduce || !inView) return;
    if (signed) {
      const t = setTimeout(() => {
        setSigned(false);
        setDone(0);
      }, 4200);
      return () => clearTimeout(t);
    }
    if (done < 4) {
      const t = setTimeout(() => setDone((d) => d + 1), done === 0 ? 900 : 1050);
      return () => clearTimeout(t);
    }
  }, [done, inView, reduce, signed]);

  const ready = done >= 4;

  return (
    <div ref={ref} className={`light relative w-full max-w-[420px] rounded-[28px] bg-surface p-6 text-text shadow-[0_40px_80px_-30px_rgba(8,9,60,0.7),0_2px_6px_rgba(8,9,60,0.12)] ${className}`}>
      <div className="flex items-center gap-4">
        <span className="grid h-16 w-16 shrink-0 place-items-center rounded-[22px] bg-gradient-to-br from-accent-soft to-sunk">
          <ResidenceCard size={58} />
        </span>
        <div className="min-w-0">
          <p className="text-[13px] text-muted">Autopilot is working on</p>
          <p className="font-display text-[22px] font-semibold leading-tight tracking-[-0.03em] text-ink">Your residence card</p>
        </div>
      </div>

      <ul className="mt-6 space-y-3.5">
        {STEPS.map((label, i) => {
          const checked = i < done && i < 3;
          const waiting = i === 3 && ready && !signed;
          const finished = i === 3 && signed;
          const active = i === done && done < 3;
          return (
            <li key={i} className="flex items-center gap-3.5">
              <span className="relative grid h-7 w-7 shrink-0 place-items-center">
                <span className={`absolute inset-0 rounded-full transition-colors duration-300 ${checked || finished ? "bg-gradient-to-br from-[#2330e8] to-[#6a5cff]" : waiting ? "bg-accent-soft" : "bg-sunk"}`} />
                {active && !reduce && <motion.span className="absolute inset-0 rounded-full bg-accent/25" animate={{ scale: [1, 1.5], opacity: [0.7, 0] }} transition={{ duration: 1, repeat: Infinity }} />}
                <AnimatePresence>
                  {(checked || finished) && (
                    <motion.span initial={{ scale: 0, rotate: -40 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: "spring", stiffness: 500, damping: 24 }} className="relative text-white">
                      <Check size={14} strokeWidth={3.2} />
                    </motion.span>
                  )}
                </AnimatePresence>
                {waiting && !reduce && <motion.span className="absolute inset-[7px] rounded-full bg-[#6a5cff]" animate={{ opacity: [1, 0.35, 1] }} transition={{ duration: 1.4, repeat: Infinity }} />}
                {waiting && reduce && <span className="absolute inset-[7px] rounded-full bg-[#6a5cff]" />}
              </span>
              <span className={`text-[15px] transition-colors duration-300 ${checked || waiting || finished ? "font-medium text-ink" : "text-faint"}`}>{label}</span>
            </li>
          );
        })}
      </ul>

      <div className="relative mt-7">
        <motion.button
          type="button"
          disabled={!ready || signed}
          onClick={() => setSigned(true)}
          animate={ready && !signed && !reduce ? { boxShadow: ["0 10px 24px -10px rgba(58,54,235,.6)", "0 14px 34px -6px rgba(106,92,255,.95)", "0 10px 24px -10px rgba(58,54,235,.6)"] } : undefined}
          transition={{ duration: 1.8, repeat: Infinity }}
          className="btn-primary w-full !py-3.5 text-[15px] disabled:!opacity-100"
          style={{ opacity: ready ? 1 : 0.45 }}
        >
          {signed ? "Signed" : "Approve & sign"}
        </motion.button>
        <AnimatePresence>
          {signed && (
            <motion.div initial={{ scale: 2.2, opacity: 0, rotate: -20 }} animate={{ scale: 1, opacity: 1, rotate: -8 }} exit={{ opacity: 0 }} transition={{ type: "spring", stiffness: 300, damping: 18 }} className="pointer-events-none absolute -top-24 right-0">
              <ApprovedStamp size={120} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      <p className="mt-3 text-center text-[12.5px] text-muted">{signed ? "Demo only. Nothing is sent to any authority." : "Nothing is submitted until you approve."}</p>
    </div>
  );
}
