"use client";

import { motion, useReducedMotion } from "motion/react";

const PTS = {
  madrid: { x: 170, y: 330, label: "Madrid", note: "Open now" },
  italy: { x: 560, y: 270, label: "Italy", note: "Next" },
  france: { x: 420, y: 90, label: "France", note: "Next" },
};

/** Stylised (not geographic) route map: Madrid first, then Italy and France. Draws itself on scroll. */
export default function RouteMap({ className = "" }: { className?: string }) {
  const reduce = useReducedMotion();
  const a = "M170 330 C 260 230 340 150 420 90";
  const b = "M170 330 C 300 380 470 360 560 270";
  const draw = (delay: number) => ({
    initial: reduce ? false : { pathLength: 0 },
    whileInView: { pathLength: 1 },
    viewport: { once: true, margin: "-10%" },
    transition: { duration: 1.6, delay, ease: [0.3, 0.7, 0.2, 1] as const },
  });
  return (
    <svg viewBox="0 0 700 440" className={className} fill="none" role="img" aria-label="Route from Madrid to Italy and France">
      <defs>
        <radialGradient id="rm-glow">
          <stop stopColor="#6a5cff" stopOpacity=".55" />
          <stop offset="1" stopColor="#6a5cff" stopOpacity="0" />
        </radialGradient>
      </defs>
      {Array.from({ length: 11 }, (_, i) => (
        <path key={`h${i}`} d={`M0 ${i * 44}H700`} stroke="#c3c6f7" strokeOpacity=".07" />
      ))}
      {Array.from({ length: 16 }, (_, i) => (
        <path key={`v${i}`} d={`M${i * 44} 0V440`} stroke="#c3c6f7" strokeOpacity=".07" />
      ))}
      <circle cx={PTS.madrid.x} cy={PTS.madrid.y} r={90} fill="url(#rm-glow)" />
      <motion.path d={a} stroke="#c3c6f7" strokeOpacity=".8" strokeWidth="3" strokeLinecap="round" strokeDasharray="2 12" {...draw(0.3)} />
      <motion.path d={b} stroke="#c3c6f7" strokeOpacity=".8" strokeWidth="3" strokeLinecap="round" strokeDasharray="2 12" {...draw(0.7)} />
      {!reduce && (
        <>
          <g>
            <animateMotion dur="7s" repeatCount="indefinite" rotate="auto" path={a} />
            <path d="M-12 0c0-3 3-4 6-4h14c5 0 9 2 9 4s-4 4-9 4h-14c-3 0-6-1-6-4zM-3 -1l-6-11h4l9 11zM-3 3l-6 11h4l9-11z" fill="#fff" />
          </g>
          <g>
            <animateMotion dur="9s" begin="1.5s" repeatCount="indefinite" rotate="auto" path={b} />
            <path d="M-12 0c0-3 3-4 6-4h14c5 0 9 2 9 4s-4 4-9 4h-14c-3 0-6-1-6-4zM-3 -1l-6-11h4l9 11zM-3 3l-6 11h4l9-11z" fill="#fff" />
          </g>
        </>
      )}
      {Object.entries(PTS).map(([k, p], i) => (
        <motion.g key={k} initial={reduce ? false : { opacity: 0, scale: 0.6 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ delay: 0.2 + i * 0.5, type: "spring", stiffness: 260, damping: 20 }} style={{ transformOrigin: `${p.x}px ${p.y}px` }}>
          {k === "madrid" ? (
            <>
              <circle cx={p.x} cy={p.y} r={18} fill="#3dd68c" opacity=".25" />
              <circle cx={p.x} cy={p.y} r={10} fill="#3dd68c" />
            </>
          ) : (
            <circle cx={p.x} cy={p.y} r={9} fill="#0a0b2e" stroke="#c3c6f7" strokeWidth="3" />
          )}
          <text x={p.x} y={p.y + (k === "france" ? -26 : 38)} textAnchor="middle" fill="#fff" fontSize="22" fontWeight="650" fontFamily="var(--font-inter-tight), sans-serif">
            {p.label}
          </text>
          <text x={p.x} y={p.y + (k === "france" ? -8 : 58)} textAnchor="middle" fill="#c3c6f7" fontSize="14" fontFamily="var(--font-inter), sans-serif">
            {p.note}
          </text>
        </motion.g>
      ))}
    </svg>
  );
}
