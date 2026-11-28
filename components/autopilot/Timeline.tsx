import type { RunEntry } from "@/lib/autopilot";

const WHO = { agent: "Nomad agent", you: "You", expert: "Expert" } as const;

function stamp(ts: string) {
  const d = new Date(ts);
  const time = d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
  if (d.toDateString() === new Date().toDateString()) return `Today ${time}`;
  const opts: Intl.DateTimeFormatOptions = d.getFullYear() === new Date().getFullYear() ? { day: "numeric", month: "short" } : { day: "numeric", month: "short", year: "numeric" };
  return `${d.toLocaleDateString("en-GB", opts)}, ${time}`;
}

/** Calm work log: one line per action, who did it, when. */
export default function Timeline({ entries }: { entries: RunEntry[] }) {
  return (
    <ol className="relative space-y-4">
      <span className="absolute bottom-1 left-[3px] top-1 w-px bg-line" aria-hidden />
      {entries.map((e, i) => (
        <li key={i} className="relative pl-5">
          <span className={`absolute left-0 top-[7px] h-[7px] w-[7px] rounded-full ${e.actor === "agent" ? "bg-line-2" : e.actor === "you" ? "bg-ink" : "bg-accent"}`} aria-hidden />
          <p className="text-[13.5px] leading-snug text-ink">{e.text}</p>
          <p className="mt-0.5 font-mono text-[10.5px] text-ink-3">
            {WHO[e.actor]} · {stamp(e.ts)}
          </p>
        </li>
      ))}
    </ol>
  );
}
