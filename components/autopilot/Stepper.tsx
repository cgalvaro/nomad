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
            <span className="flex flex-col items-start gap-1.5">
              <span
                className={`grid h-6 w-6 place-items-center rounded-full border font-mono text-[10.5px] ${
                  done ? "border-ink bg-ink text-paper" : active ? "border-accent bg-accent-soft text-accent" : "border-line text-ink-3"
                }`}
              >
                {done ? <Check size={12} strokeWidth={3} /> : i + 1}
              </span>
              <span className={`text-[11.5px] font-semibold ${active ? "text-ink" : "text-ink-3"}`}>{label}</span>
            </span>
            {i < STEPS.length - 1 && <span className={`mx-2 mb-5 h-px flex-1 ${done ? "bg-ink" : "bg-line"}`} aria-hidden />}
          </li>
        );
      })}
    </ol>
  );
}
