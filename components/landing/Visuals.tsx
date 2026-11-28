"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Check } from "lucide-react";
import { FaceAvatar } from "@/components/illustrations/faces";
import { ApprovedStamp, Documents } from "@/components/illustrations";
import { Meter } from "@/components/ui";
import { CITIES, MAP_H, MAP_W, WorldDots, project } from "./WorldMap";

const offices = ["madrid", "london", "ny", "singapore", "dubai", "sydney"];
const moves: [string, string, number][] = [
  ["mexico", "madrid", 0], ["mumbai", "london", 1], ["bogota", "ny", 2], ["tokyo", "singapore", 3], ["cairo", "dubai", 4], ["saopaulo", "madrid", 5], ["lagos", "london", 6], ["seoul", "sydney", 7],
];

function curve(a: string, b: string) {
  const p = project(CITIES[a][0], CITIES[a][1]);
  const q = project(CITIES[b][0], CITIES[b][1]);
  const d = Math.hypot(q.x - p.x, q.y - p.y);
  return { p, q, d: `M${p.x} ${p.y} Q${(p.x + q.x) / 2} ${(p.y + q.y) / 2 - d * 0.25} ${q.x} ${q.y}` };
}

/** Teams moving between offices: faces ride the routes, offices are squares. */
export function TeamsMap({ className = "" }: { className?: string }) {
  const reduce = useReducedMotion();
  return (
    <svg viewBox={`0 0 ${MAP_W} ${MAP_H}`} className={className} fill="none" role="img" aria-label="Employees moving between company offices around the world">
      <WorldDots />
      {moves.map(([a, b], i) => (
        <path key={a + b} d={curve(a, b).d} stroke="#c3c6f7" strokeOpacity=".5" strokeWidth="1.3" strokeDasharray="2 6" strokeLinecap="round" />
      ))}
      {!reduce &&
        moves.map(([a, b, f], i) => (
          <g key={`f${a}`}>
            <animateMotion dur={`${10 + (i % 4) * 2}s`} begin={`${i * 0.9}s`} repeatCount="indefinite" path={curve(a, b).d} />
            <circle r="13" fill="#fff" opacity=".9" />
            <foreignObject x="-11" y="-11" width="22" height="22">
              <FaceAvatar idx={f * 2 + 1} size={22} className="rounded-full" />
            </foreignObject>
          </g>
        ))}
      {offices.map((k) => {
        const p = project(CITIES[k][0], CITIES[k][1]);
        return (
          <g key={k}>
            <rect x={p.x - 6} y={p.y - 6} width="12" height="12" rx="3" fill="#6a5cff" stroke="#fff" strokeWidth="1.6" />
            <text x={p.x + 10} y={p.y + 4} fill="#fff" fontSize="11" fontWeight="600" fontFamily="var(--font-inter-tight), sans-serif">
              {CITIES[k][2]}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

const CASE_STEPS = ["Passport and contract matched", "Form EX-03 prepared from the file", "Fee 790-012 calculated", "Sources checked, dated 28 Nov"];

/** The expert console in miniature: the AI prepares, the expert validates, the stamp lands. */
export function ExpertConsole({ className = "" }: { className?: string }) {
  const reduce = useReducedMotion();
  const [n, setN] = useState(reduce ? 5 : 0);
  useEffect(() => {
    if (reduce) return;
    const t = setTimeout(() => setN((v) => (v >= 5 ? 0 : v + 1)), n === 5 ? 4200 : n === 0 ? 900 : 1000);
    return () => clearTimeout(t);
  }, [n, reduce]);
  return (
    <div className={`light w-full max-w-[420px] rounded-[28px] bg-white p-5 text-[#13155e] shadow-[0_50px_90px_-30px_rgba(0,0,0,.65)] sm:p-6 ${className}`}>
      <div className="flex items-center gap-3">
        <Documents size={56} />
        <div className="min-w-0">
          <p className="font-display text-[18px] font-semibold tracking-[-0.02em]">Work permit, A. Okafor</p>
          <p className="text-[13px] text-[#6c6f93]">Prepared by Nomad, waiting for you</p>
        </div>
      </div>
      <ul className="mt-5 space-y-2.5">
        {CASE_STEPS.map((s, i) => (
          <li key={s} className="flex items-center gap-3 text-[14.5px]">
            <span className={`grid h-5 w-5 place-items-center rounded-full transition-colors duration-300 ${n > i ? "bg-[#3dd68c] text-[#0a0b2e]" : "bg-[#eeeef9]"}`}>
              <AnimatePresence>{n > i && <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }}><Check size={12} strokeWidth={3.5} /></motion.span>}</AnimatePresence>
            </span>
            <span className={n > i ? "" : "text-[#8b8dac]"}>{s}</span>
          </li>
        ))}
      </ul>
      <div className="relative mt-6 flex h-[72px] items-center justify-between">
        <span className="rounded-full bg-gradient-to-r from-[#2330e8] to-[#6a5cff] px-6 py-3 text-[14px] font-semibold text-white">Validate and sign off</span>
        <AnimatePresence>
          {n >= 5 && (
            <motion.span initial={{ scale: 2.2, opacity: 0, rotate: -18 }} animate={{ scale: 1, opacity: 1, rotate: -8 }} exit={{ opacity: 0 }} transition={{ type: "spring", stiffness: 300, damping: 16 }} className="absolute right-0 top-1/2 -translate-y-1/2">
              <ApprovedStamp size={92} />
            </motion.span>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

const COHORT = [
  { name: "Camila R.", from: "Colombia", pct: 100, note: "Ready to travel", face: 1 },
  { name: "Arjun P.", from: "India", pct: 68, note: "Waiting for a signed letter", face: 16 },
  { name: "Wei L.", from: "China", pct: 42, note: "Stuck on the criminal record", face: 17 },
  { name: "Amara O.", from: "Nigeria", pct: 85, note: "Appointment booked", face: 7 },
];

/** Admitted students and where each one stands. Example data. */
export function CohortList() {
  return (
    <div className="light w-full max-w-[460px] rounded-[28px] bg-white p-5 text-[#13155e] shadow-[0_50px_90px_-30px_rgba(0,0,0,.65)] sm:p-6">
      <p className="font-display text-[18px] font-semibold tracking-[-0.02em]">Admitted this semester</p>
      <ul className="mt-3 divide-y divide-[#13155e]/[.07]">
        {COHORT.map((c, i) => (
          <motion.li key={c.name} initial={{ opacity: 0, x: 16 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ delay: 0.1 + i * 0.1 }} className="flex items-center gap-3.5 py-3.5">
            <FaceAvatar idx={c.face} size={44} />
            <div className="min-w-0 flex-1">
              <p className="text-[15px] font-semibold">{c.name} <span className="font-normal text-[#6c6f93]">from {c.from}</span></p>
              <p className="text-[13px] text-[#6c6f93]">{c.note}</p>
              <div className="mt-2 flex">
                <Meter value={c.pct} label={`${c.name} ${c.pct}%`} />
              </div>
            </div>
          </motion.li>
        ))}
      </ul>
      <p className="pt-2 text-[12.5px] text-[#8b8dac]">Example cohort, not real students.</p>
    </div>
  );
}
