"use client";

import { Check } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { STAGE_META, STEPS, type RunStage } from "@/lib/autopilot";

/** Prepare, Review, Sign, Submitted, Tracking: a route with stops; the line fills as the run advances. */
export default function Stepper({ stage }: { stage: RunStage }) {
  const cur = STAGE_META[stage].step;
  const reduce = useReducedMotion();
  const pct = Math.min(100, (cur / (STEPS.length - 1)) * 100);
  return (
    <div className="relative" role="group" aria-label="Progress">
      <div className="absolute left-3 right-3 top-3 h-[3px] rounded-full bg-sunk sm:left-4 sm:right-4" aria-hidden>
        <motion.span
          className="block h-full rounded-full bg-gradient-to-r from-[#2330e8] to-[#6a5cff]"
          initial={reduce ? false : { width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 1.1, ease: [0.2, 0.7, 0.2, 1], delay: 0.2 }}
        />
      </div>
      <ol className="relative flex justify-between">
        {STEPS.map((label, i) => {
          const done = i < cur;
          const active = i === cur;
          return (
            <li key={label} className="flex w-14 flex-col items-center gap-2 sm:w-20" aria-current={active ? "step" : undefined}>
              <span
                className={`relative grid h-6 w-6 place-items-center rounded-full text-[11px] font-semibold ${
                  done ? "bg-gradient-to-br from-[#2330e8] to-[#6a5cff] text-white" : active ? "bg-card text-accent shadow-[0_0_0_2px_var(--accent)]" : "bg-sunk text-muted"
                }`}
              >
                {done ? <Check size={12} strokeWidth={3} /> : i + 1}
                {active && !reduce && <motion.i className="absolute inset-0 rounded-full shadow-[0_0_0_2px_var(--accent)]" animate={{ scale: [1, 1.7], opacity: [0.5, 0] }} transition={{ duration: 1.8, repeat: Infinity, ease: "easeOut" }} />}
              </span>
              <span className={`text-center text-[12px] leading-tight ${active ? "font-semibold text-ink" : "text-muted"}`}>{label}</span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
