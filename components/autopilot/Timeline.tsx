"use client";

import { motion, useReducedMotion } from "motion/react";
import type { RunEntry } from "@/lib/autopilot";

const WHO = { agent: "Nomad", you: "You", expert: "Expert" } as const;

function stamp(ts: string) {
  const d = new Date(ts);
  const time = d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
  if (d.toDateString() === new Date().toDateString()) return `today at ${time}`;
  const month = d.toLocaleDateString("en-GB", { month: "long" });
  return `${d.getDate()} ${month} at ${time}`;
}

/** Work log: one line per action, revealed one after another. */
export default function Timeline({ entries }: { entries: RunEntry[] }) {
  const reduce = useReducedMotion();
  return (
    <ol className="relative space-y-5">
      <span className="absolute bottom-1 left-[4px] top-2 w-px bg-line-2/60" aria-hidden />
      {entries.map((e, i) => (
        <motion.li
          key={i}
          initial={reduce ? false : { opacity: 0, x: -8 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: Math.min(i, 12) * 0.09, duration: 0.45, ease: [0.2, 0.7, 0.2, 1] }}
          className="relative pl-6"
        >
          <span className={`absolute left-0 top-[7px] h-[9px] w-[9px] rounded-full ${e.actor === "agent" ? "bg-gradient-to-br from-[#2330e8] to-[#6a5cff]" : e.actor === "you" ? "bg-ink" : "bg-[#3dd68c]"}`} aria-hidden />
          <p className="text-[14px] leading-snug text-ink">{e.text}</p>
          <p className="mt-0.5 text-[12.5px] text-muted">
            {WHO[e.actor]}, {stamp(e.ts)}
          </p>
        </motion.li>
      ))}
    </ol>
  );
}
