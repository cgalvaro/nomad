import { STAGE_META, type RunStage } from "@/lib/autopilot";
import { StatusText, type StatusTone } from "@/components/ui";

const TONE: Record<"you" | "nomad" | "authority" | "done", StatusTone> = {
  you: "warn",
  nomad: "accent",
  authority: "accent",
  done: "ok",
};

/** Run status as plain text with a tiny dot (kept under its old name). */
export default function RunStatusPill({ stage, className = "" }: { stage: RunStage; className?: string }) {
  const m = STAGE_META[stage];
  return (
    <StatusText tone={TONE[m.group]} className={className}>
      {m.label}
    </StatusText>
  );
}

/** Quiet honesty line shown on submission states. */
export function SandboxNote({ className = "" }: { className?: string }) {
  return <p className={`text-[12.5px] text-muted ${className}`}>Sandbox: nothing is sent to any authority.</p>;
}
