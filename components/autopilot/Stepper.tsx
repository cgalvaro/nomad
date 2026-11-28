import { Check } from "lucide-react";
import { STAGE_META, STEPS, type RunStage } from "@/lib/autopilot";

/** Prepare → Review → Sign → Submitted → Tracking. */
export default function Stepper({ stage }: { stage: RunStage }) {
  const cur = STAGE_META[stage].step;
  return (
    <ol className="flex items-center" aria-label="Progress">
      {STEPS.map((label, i) => {
        const done = i < cur;
        const active = i === cur;
        return (
          <li key={label} className="flex min-w-0 flex-1 items-center last:flex-none" aria-current={active ? "step" : undefined}>
            <span className="flex shrink-0 flex-col items-start gap-1.5">
              <span
                className={`grid h-6 w-6 min-w-6 shrink-0 place-items-center rounded-full border font-mono text-[10.5px] leading-none ${
                  done ? "border-ink bg-ink text-paper" : active ? "border-accent bg-accent-soft text-accent ring-2 ring-accent/20" : "border-line-2 text-ink-3"
                }`}
              >
                {done ? <Check size={12} strokeWidth={3} /> : i + 1}
              </span>
              <span className={`text-[11px] font-semibold sm:text-[11.5px] ${active ? "text-ink" : "text-ink-3"}`}>{label}</span>
            </span>
            {i < STEPS.length - 1 && <span className={`mx-1.5 mb-5 h-px min-w-2 flex-1 sm:mx-2 ${done ? "bg-ink" : "bg-line"}`} aria-hidden />}
          </li>
        );
      })}
    </ol>
  );
}
