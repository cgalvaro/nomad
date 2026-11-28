import { STAGE_META, type RunStage } from "@/lib/autopilot";

const TONE = {
  you: "border-stamp/30 bg-stamp-soft text-stamp",
  nomad: "border-accent/25 bg-accent-soft text-accent",
  authority: "border-line bg-transparent text-ink-2",
  done: "border-ok/25 bg-ok-soft text-ok",
} as const;

export default function RunStatusPill({ stage }: { stage: RunStage }) {
  const m = STAGE_META[stage];
  return (
    <span className={`chip ${TONE[m.group]}`}>
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {m.label}
    </span>
  );
}

/** Discreet honesty label shown on submission states. */
export function SandboxNote({ className = "" }: { className?: string }) {
  return <p className={`font-mono text-[10.5px] text-ink-3 ${className}`}>Sandbox · nothing is sent to any authority</p>;
}
