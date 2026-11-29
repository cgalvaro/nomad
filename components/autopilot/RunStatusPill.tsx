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
