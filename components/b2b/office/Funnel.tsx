"use client";

import { useId } from "react";

/** Activation funnel drawn as one tapering shape, with plain labels beside it. */
export function Funnel({ steps, total }: { steps: { label: string; n: number }[]; total: number }) {
  const W = 320;
  const H = 64;
  const gap = 6;
  const gid = useId();
  const widths = steps.map((x) => Math.max(0.1, x.n / Math.max(1, total)) * W);
  return (
    <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
      <svg viewBox={`0 0 ${W} ${steps.length * (H + gap)}`} className="w-full max-w-[320px] shrink-0" role="img" aria-label="Activation funnel">
        <defs>
          <linearGradient id={gid} x1="0" y1="0" x2="1" y2="0">
            <stop style={{ stopColor: "var(--blue)" }} />
            <stop offset="1" style={{ stopColor: "var(--violet)" }} />
          </linearGradient>
        </defs>
        {steps.map((st, i) => {
          const w = widths[i];
          const next = widths[i + 1] ?? w * 0.85;
          const y = i * (H + gap);
          const x0 = (W - w) / 2;
          const x1 = (W - next) / 2;
          return <path key={st.label} d={`M${x0} ${y} H${x0 + w} L${x1 + next} ${y + H} H${x1} Z`} fill={`url(#${gid})`} opacity={1 - i * 0.16} />;
        })}
      </svg>
      <ul className="flex-1 space-y-[34px] sm:space-y-0">
        {steps.map((st, i) => (
          <li key={st.label} className="flex flex-col justify-center sm:h-[70px]">
            <span className="text-[15px] font-medium text-ink">{st.label}</span>
            <span className="tnum text-[14px] text-muted">
              <span className="font-semibold text-ink">{st.n}</span> students, {Math.round((st.n / Math.max(1, total)) * 100)}%
              {i > 0 && ` (${Math.round((st.n / Math.max(1, steps[i - 1].n)) * 100)}% of the step before)`}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
