"use client";

import { useId } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";

/** Deterministic pseudo-random so server and client render the same scene. */
function rng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function blocks(seed: number, from: number, to: number, minH: number, maxH: number, minW: number, maxW: number, skip: [number, number][] = []) {
  const rand = rng(seed);
  const out: { x: number; w: number; h: number }[] = [];
  let x = from;
  while (x < to) {
    const w = minW + rand() * (maxW - minW);
    const h = minH + rand() * (maxH - minH);
    if (!skip.some(([a, b]) => x + w > a && x < b)) out.push({ x, w, h });
    x += w + rand() * 4;
  }
  return out;
}

function PlaneShape() {
  return (
    <g>
      <ellipse cx={0} cy={34} rx={34} ry={5} fill="#0a0b2e" opacity=".25" />
      <path d="M-40 0c0-9 7-12 18-12h50c16 0 28 7 28 12s-12 12-28 12h-50c-11 0-18-3-18-12z" fill="#ffffff" />
      <path d="M-10 -2l-20-36h14l30 36z" fill="#d9dcff" />
      <path d="M-10 6l-20 36h14l30-36z" fill="#b9bdf5" />
      <path d="M-40 0l-10-20h11l12 15z" fill="#c3c6f7" />
      <rect x={18} y={-5} width={22} height={6} rx={3} fill="#6a5cff" opacity=".75" />
    </g>
  );
}

/**
 * Full-bleed dusk scene: sky gradient, stars, clouds, dashed flight route with an animated plane and a layered Madrid skyline.
 * Place it absolutely behind content (`absolute inset-0 h-full w-full`). Parallax follows window scroll.
 */
export function HeroScene({ className = "", plane = true, parallax = true }: { className?: string; plane?: boolean; parallax?: boolean }) {
  const reduce = useReducedMotion();
  const id = useId().replace(/:/g, "");
  const { scrollY } = useScroll();
  const on = parallax && !reduce;
  const yClouds = useTransform(scrollY, [0, 900], [0, on ? -90 : 0]);
  const yFar = useTransform(scrollY, [0, 900], [0, on ? -30 : 0]);
  const yMid = useTransform(scrollY, [0, 900], [0, on ? 10 : 0]);
  const yNear = useTransform(scrollY, [0, 900], [0, on ? 60 : 0]);
  const yRoute = useTransform(scrollY, [0, 900], [0, on ? -50 : 0]);

  const far = blocks(7, -20, 1640, 90, 210, 30, 70);
  const mid = blocks(11, -20, 1640, 130, 260, 36, 84, [[1130, 1260]]);
  const near = blocks(23, -20, 1640, 70, 170, 44, 100, [[300, 420], [500, 640], [1100, 1420]]);
  const stars = Array.from({ length: 46 }, (_, i) => {
    const r = rng(i + 3);
    return { x: r() * 1600, y: r() * 330, r: 0.7 + r() * 1.4, o: 0.3 + r() * 0.6 };
  });
  const lights = blocks(31, 0, 1600, 0, 1, 40, 60).map((b, i) => ({ x: b.x, i }));
  const route = "M-40 600 C 260 280 760 560 1020 270 S 1480 150 1680 90";
  const p = (n: string) => `url(#${id}${n})`;

  return (
    <svg className={className} viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice" fill="none" aria-hidden>
      <defs>
        <linearGradient id={`${id}sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0a0b2e" />
          <stop offset=".3" stopColor="#1b1d83" />
          <stop offset=".58" stopColor="#5a4ee6" />
          <stop offset=".8" stopColor="#a79df8" />
          <stop offset="1" stopColor="#dcd9fb" />
        </linearGradient>
        <radialGradient id={`${id}sun`} cx=".5" cy=".5" r=".5">
          <stop stopColor="#fff" stopOpacity=".95" />
          <stop offset=".25" stopColor="#e9e4ff" stopOpacity=".6" />
          <stop offset="1" stopColor="#c3c6f7" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${id}cloud`} x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#ffffff" stopOpacity=".95" />
          <stop offset="1" stopColor="#c3c6f7" stopOpacity=".55" />
        </linearGradient>
        <linearGradient id={`${id}near`} x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#1a1c78" />
          <stop offset="1" stopColor="#0a0b2e" />
        </linearGradient>
        <linearGradient id={`${id}haze`} x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#c3c6f7" stopOpacity="0" />
          <stop offset="1" stopColor="#c3c6f7" stopOpacity=".5" />
        </linearGradient>
        <filter id={`${id}blur`} x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="14" /></filter>
        <path id={`${id}route`} d={route} />
      </defs>

      <rect width="1600" height="900" fill={p("sky")} />
      {stars.map((s, i) => (
        <circle key={i} cx={s.x} cy={s.y} r={s.r} fill="#fff" opacity={s.o} />
      ))}
      <circle cx={1090} cy={690} r={360} fill={p("sun")} />
      <circle cx={1090} cy={690} r={70} fill="#fff" opacity=".9" filter={`url(#${id}blur)`} />

      {/* clouds */}
      <motion.g style={{ y: yClouds }}>
        <g>
          <motion.g animate={reduce ? undefined : { x: [0, 60, 0] }} transition={{ duration: 40, repeat: Infinity, ease: "easeInOut" }}>
            <CloudG id={id} x={220} y={300} s={1.2} o={0.55} />
            <CloudG id={id} x={1280} y={210} s={0.9} o={0.45} />
          </motion.g>
          <motion.g animate={reduce ? undefined : { x: [0, -50, 0] }} transition={{ duration: 52, repeat: Infinity, ease: "easeInOut" }}>
            <CloudG id={id} x={720} y={420} s={1.5} o={0.5} />
            <CloudG id={id} x={1480} y={470} s={1.1} o={0.5} />
          </motion.g>
        </g>
      </motion.g>

      {/* route */}
      {plane && (
        <motion.g style={{ y: yRoute }}>
          <path d={route} stroke="#fff" strokeOpacity=".7" strokeWidth="4" strokeLinecap="round" strokeDasharray="3 16">
            {!reduce && <animate attributeName="stroke-dashoffset" from="0" to="-190" dur="9s" repeatCount="indefinite" />}
          </path>
          {reduce ? (
            <g transform="translate(1020 270) rotate(-30) scale(1)">
              <PlaneShape />
            </g>
          ) : (
            <g>
              <animateMotion dur="16s" repeatCount="indefinite" rotate="auto" keyPoints="0;1" keyTimes="0;1" calcMode="linear">
                <mpath href={`#${id}route`} />
              </animateMotion>
              <PlaneShape />
            </g>
          )}
        </motion.g>
      )}

      {/* skyline layers */}
      <motion.g style={{ y: yFar }}>
        {far.map((b, i) => (
          <rect key={i} x={b.x} y={780 - b.h} width={b.w} height={b.h + 130} rx={2} fill="#7468ef" opacity=".5" />
        ))}
        <rect y={560} width="1600" height="260" fill={p("haze")} />
      </motion.g>

      <motion.g style={{ y: yMid }}>
        {mid.map((b, i) => (
          <rect key={i} x={b.x} y={830 - b.h} width={b.w} height={b.h + 90} fill="#3b3bc4" opacity=".85" />
        ))}
        {/* Torres Kio: two leaning towers */}
        <g fill="#2a2cab">
          <path d="M1136 830L1150 430L1196 452L1184 830z" />
          <path d="M1262 830L1250 430L1204 452L1216 830z" />
          <path d="M1150 430L1196 452L1204 452L1250 430L1228 424L1200 436L1172 424z" fill="#4a46d8" />
        </g>
        {/* Torre Picasso */}
        <rect x={1320} y={470} width={50} height={380} fill="#2a2cab" />
        <rect x={1320} y={470} width={14} height={380} fill="#4a46d8" opacity=".6" />
      </motion.g>

      <motion.g style={{ y: yNear }}>
        {near.map((b, i) => (
          <rect key={i} x={b.x} y={900 - b.h} width={b.w} height={b.h + 40} fill={p("near")} />
        ))}
        {/* Puerta de Alcala */}
        <g fill="#13155e">
          <rect x={300} y={700} width={120} height={200} />
          <rect x={290} y={690} width={140} height={14} />
          <path d="M330 900v-72a30 30 0 0 1 60 0v72z" fill="#0a0b2e" />
        </g>
        {/* Edificio Metropolis dome */}
        <g fill="#13155e">
          <rect x={500} y={690} width={140} height={210} />
          <path d="M520 690a50 50 0 0 1 100 0z" />
          <rect x={565} y={610} width={10} height={30} />
          <circle cx={570} cy={604} r={8} fill="#3dd68c" />
        </g>
        {/* windows */}
        {lights.map((l, i) => (
          <rect key={i} x={l.x + 8} y={820 + (i % 4) * 16} width={5} height={7} rx={1} fill={i % 3 === 0 ? "#7ff0bd" : "#ffe9a8"} opacity={0.4 + (i % 5) * 0.12} />
        ))}
        <rect y={880} width="1600" height="40" fill="#0a0b2e" />
      </motion.g>
    </svg>
  );
}

/** Cloud that resolves its gradient from the scene-scoped id. */
function CloudG({ id, x, y, s, o }: { id: string; x: number; y: number; s: number; o: number }) {
  const f = `url(#${id}cloud)`;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
      <ellipse cx={0} cy={0} rx={120} ry={26} fill={f} />
      <ellipse cx={-40} cy={-18} rx={54} ry={30} fill={f} />
      <ellipse cx={30} cy={-28} rx={62} ry={36} fill={f} />
      <ellipse cx={80} cy={-8} rx={44} ry={24} fill={f} />
    </g>
  );
}

