"use client";

import { useEffect, useState } from "react";
import { animate, motion, useReducedMotion } from "motion/react";
import { Logo } from "@/components/brand/Logo";

const P0 = [40, 232];
const C = [300, -30];
const P1 = [560, 226];
const PLANE = "M-12 0c0-3 3-4 6-4h14c5 0 9 2 9 4s-4 4-9 4h-14c-3 0-6-1-6-4zM-3 -1l-6-11h4l9 11zM-3 3l-6 11h4l9-11z";

function at(t: number) {
  const u = 1 - t;
  const x = u * u * P0[0] + 2 * u * t * C[0] + t * t * P1[0];
  const y = u * u * P0[1] + 2 * u * t * C[1] + t * t * P1[1];
  const dx = 2 * u * (C[0] - P0[0]) + 2 * t * (P1[0] - C[0]);
  const dy = 2 * u * (C[1] - P0[1]) + 2 * t * (P1[1] - C[1]);
  return { x, y, a: (Math.atan2(dy, dx) * 180) / Math.PI };
}

/** "Building your plan" screen: the plane flies the dashed route and lands, then calls `onDone`. */
export default function BuildingPlan({ city, onDone }: { city: string; onDone: () => void }) {
  const reduce = useReducedMotion();
  const [t, setT] = useState(0);
  const [landed, setLanded] = useState(false);
  useEffect(() => {
    const c = animate(0, 1, {
      duration: reduce ? 0.6 : 3.4,
      ease: [0.45, 0.1, 0.35, 1],
      onUpdate: setT,
      onComplete: () => {
        setLanded(true);
        setTimeout(onDone, reduce ? 200 : 900);
      },
    });
    return () => c.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const p = at(t);
  const lines = ["Reading your passport", `Matching the procedures for ${city}`, "Ordering them by deadline", "Plan ready"];
  const active = landed ? 3 : Math.min(2, Math.floor(t * 3));
  return (
    <main className="navy fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden px-5" style={{ background: "radial-gradient(70% 55% at 50% 0%, rgba(106,92,255,.5) 0%, transparent 60%), linear-gradient(180deg, #1a1d7a 0%, #0f1148 55%, #0a0b2e 100%)" }} role="status" aria-live="polite">
      <div className="absolute left-5 top-6 sm:left-8">
        <Logo size={20} variant="white" />
      </div>
      <svg viewBox="0 0 600 300" className="w-full max-w-[640px]" fill="none" aria-hidden>
        <path d={`M${P0[0]} ${P0[1]} Q${C[0]} ${C[1]} ${P1[0]} ${P1[1]}`} stroke="#c3c6f7" strokeOpacity=".7" strokeWidth="3" strokeDasharray="2 12" strokeLinecap="round" />
        <path d="M20 244H580" stroke="#c3c6f7" strokeOpacity=".25" strokeWidth="2" strokeLinecap="round" />
        <circle cx={P0[0]} cy={P0[1] + 12} r="6" fill="#c3c6f7" opacity=".6" />
        <motion.circle cx={P1[0]} cy={P1[1] + 12} r="9" fill="#3dd68c" animate={landed ? { scale: [1, 1.6, 1] } : undefined} style={{ transformOrigin: `${P1[0]}px ${P1[1] + 12}px` }} />
        <circle cx={P1[0]} cy={P1[1] + 12} r="18" fill="#3dd68c" opacity={landed ? 0.3 : 0.15} />
        <g transform={`translate(${p.x} ${p.y}) rotate(${p.a}) scale(${1.6 - t * 0.35})`}>
          <path d={PLANE} fill="#fff" />
        </g>
      </svg>
      <h1 className="display mt-8 text-center text-[34px] text-white sm:text-[48px]">{landed ? "Your plan is ready." : "Building your plan…"}</h1>
      <ul className="mt-6 space-y-2 text-center text-[16px]">
        {lines.map((l, i) => (
          <motion.li key={l} initial={{ opacity: 0 }} animate={{ opacity: i <= active ? (i === active ? 1 : 0.5) : 0 }} transition={{ duration: 0.4 }} className="text-[#dcdcfb]">
            {l}
          </motion.li>
        ))}
      </ul>
    </main>
  );
}
