"use client";

import { motion, useReducedMotion } from "motion/react";

/** Horizontal bar that fills in when scrolled into view. `value` is 0..100. */
export function Bar({ value, tone = "accent", height = 10 }: { value: number; tone?: "accent" | "warm" | "mint"; height?: number }) {
  const reduce = useReducedMotion();
  const bg = tone === "warm" ? "linear-gradient(90deg,var(--stamp),var(--violet))" : tone === "mint" ? "linear-gradient(90deg,var(--mint),var(--lavender))" : "linear-gradient(90deg,var(--blue),var(--violet))";
  const v = Math.max(0, Math.min(100, value));
  return (
    <span className="block w-full overflow-hidden rounded-full bg-sunk" style={{ height }} role="presentation">
      <motion.span
        className="block h-full rounded-full"
        style={{ background: bg }}
        initial={reduce ? false : { width: 0 }}
        whileInView={{ width: `${v}%` }}
        animate={reduce ? { width: `${v}%` } : undefined}
        viewport={{ once: true, margin: "0px 0px -10% 0px" }}
        transition={{ duration: 0.9, ease: [0.2, 0.7, 0.2, 1] }}
      />
    </span>
  );
}
