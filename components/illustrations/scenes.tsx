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

  const far = blocks(7, -20, 1640, 40, 120, 26, 60, [[100, 200], [1320, 1500]]);
  const mid = blocks(11, -20, 1640, 50, 130, 34, 78, [[830, 1260]]);
  const near = blocks(23, -20, 1640, 50, 110, 40, 90, [[385, 545], [625, 775]]);
  const stars = Array.from({ length: 46 }, (_, i) => {
    const r = rng(i + 3);
    return { x: r() * 1600, y: r() * 330, r: 0.7 + r() * 1.4, o: 0.3 + r() * 0.6 };
  });
  const lights = blocks(31, 0, 1600, 0, 1, 40, 60).map((b, i) => ({ x: b.x, i }));
  /* The route stays in the top band of the sky, above the hero headline, so the plane never crosses text. */
  const route = "M-40 150 C 300 40 700 120 1000 70 S 1450 110 1680 30";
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
        <linearGradient id={`${id}farfill`} gradientUnits="userSpaceOnUse" x1="0" y1="470" x2="0" y2="830">
          <stop stopColor="#8a80f0" />
          <stop offset="1" stopColor="#c5c0fb" />
        </linearGradient>
        <linearGradient id={`${id}midfill`} gradientUnits="userSpaceOnUse" x1="0" y1="450" x2="0" y2="870">
          <stop stopColor="#3f3bd0" />
          <stop offset="1" stopColor="#8379ee" />
        </linearGradient>
        <linearGradient id={`${id}nearfill`} gradientUnits="userSpaceOnUse" x1="0" y1="690" x2="0" y2="910">
          <stop stopColor="#1c1e82" />
          <stop offset="1" stopColor="#0a0b2e" />
        </linearGradient>
        <linearGradient id={`${id}midhaze`} x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#a79df8" stopOpacity="0" />
          <stop offset="1" stopColor="#c3c6f7" stopOpacity=".55" />
        </linearGradient>
        <pattern id={`${id}win`} width="9" height="13" patternUnits="userSpaceOnUse">
          <rect x="2.5" y="4" width="3" height="5" rx=".6" fill="#fff" opacity=".2" />
        </pattern>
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
            <g transform="translate(1000 70) rotate(-8) scale(1)">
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

      {/* skyline layers: far (hazy) -> mid -> near (darkest), each one with its own parallax */}
      <motion.g style={{ y: yFar }}>
        <Roofs list={far} base={800} fill={p("farfill")} opacity={0.7} seed={3} />
        <SanFrancisco x={150} base={800} fill={p("farfill")} />
        <CuatroTorres x={1336} base={810} fill={p("farfill")} />
        <rect y={600} width="1600" height="240" fill={p("haze")} />
      </motion.g>

      <motion.g style={{ y: yMid }}>
        <Roofs list={mid} base={860} fill={p("midfill")} opacity={0.95} seed={5} win={p("win")} />
        <rect x={900} y={800} width={370} height={100} fill={p("midfill")} />
        <EdificioEspana x={850} base={862} fill={p("midfill")} win={p("win")} />
        <TorreDeMadrid x={958} base={862} fill={p("midfill")} win={p("win")} />
        <PalacioReal x={1050} base={862} fill={p("midfill")} win={p("win")} />
        <rect y={640} width="1600" height="260" fill={p("midhaze")} />
      </motion.g>

      <motion.g style={{ y: yNear }}>
        <Roofs list={near} base={910} fill={p("nearfill")} opacity={1} seed={9} win={p("win")} />
        <PuertaDeAlcala x={400} base={910} fill={p("nearfill")} />
        <Metropolis x={640} base={910} fill={p("nearfill")} win={p("win")} />
        {lights.map((l, i) => (
          <rect key={i} x={l.x + 8} y={846 + (i % 4) * 15} width={4} height={6} rx={1} fill={i % 3 === 0 ? "#7ff0bd" : "#ffe9a8"} opacity={0.35 + (i % 5) * 0.1} />
        ))}
        <rect y={890} width="1600" height="40" fill="#0a0b2e" />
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


/* ---------- Madrid landmarks (silhouettes) ---------- */

type LM = { x: number; base: number; fill: string; win?: string };

/** Generic rooftops with a few Madrid-ish roof types (flat parapet, mansard, pediment, chimneys, setback). */
function Roofs({ list, base, fill, opacity, seed, win }: { list: { x: number; w: number; h: number }[]; base: number; fill: string; opacity: number; seed: number; win?: string }) {
  const rand = rng(seed);
  return (
    <g fill={fill} opacity={opacity}>
      {list.map((b, i) => {
        const top = base - b.h;
        const kind = Math.floor(rand() * 5);
        return (
          <g key={i}>
            <rect x={b.x} y={top} width={b.w} height={b.h + 80} />
            {kind === 0 && <rect x={b.x - 2} y={top - 4} width={b.w + 4} height={4} />}
            {kind === 1 && <path d={`M${b.x - 2} ${top} L${b.x + 6} ${top - 14} L${b.x + b.w - 6} ${top - 14} L${b.x + b.w + 2} ${top}Z`} />}
            {kind === 2 && <path d={`M${b.x + 2} ${top} L${b.x + b.w / 2} ${top - 12} L${b.x + b.w - 2} ${top}Z`} />}
            {kind === 3 && (
              <>
                <rect x={b.x + 6} y={top - 10} width={4} height={10} />
                <rect x={b.x + b.w - 12} y={top - 7} width={4} height={7} />
              </>
            )}
            {kind === 4 && <rect x={b.x + b.w * 0.25} y={top - 12} width={b.w * 0.5} height={12} />}
            {win && b.h > 60 && <rect x={b.x + 3} y={top + 8} width={b.w - 6} height={b.h - 12} fill={win} />}
          </g>
        );
      })}
    </g>
  );
}

/** Cúpula de San Francisco el Grande with its two bell towers. */
function SanFrancisco({ x, base, fill }: { x: number; base: number; fill: string }) {
  return (
    <g fill={fill} opacity={0.75}>
      <rect x={x - 32} y={base - 100} width={64} height={110} />
      <path d={`M${x - 34} ${base - 100} C${x - 34} ${base - 160} ${x - 12} ${base - 190} ${x} ${base - 190} C${x + 12} ${base - 190} ${x + 34} ${base - 160} ${x + 34} ${base - 100}Z`} />
      <rect x={x - 3} y={base - 214} width={6} height={26} />
      <path d={`M${x - 8} ${base - 205}h16v3h-16z`} />
      <rect x={x - 64} y={base - 112} width={14} height={122} />
      <path d={`M${x - 66} ${base - 112} L${x - 57} ${base - 134} L${x - 48} ${base - 112}Z`} />
      <rect x={x + 50} y={base - 112} width={14} height={122} />
      <path d={`M${x + 48} ${base - 112} L${x + 57} ${base - 134} L${x + 66} ${base - 112}Z`} />
    </g>
  );
}

/** Cuatro Torres Business Area: four slender glass towers, the furthest and hazier landmark. */
function CuatroTorres({ x, base, fill }: { x: number; base: number; fill: string }) {
  const T = [
    { dx: 0, w: 32, h: 300, top: "slant" },
    { dx: 40, w: 30, h: 262, top: "round" },
    { dx: 80, w: 34, h: 320, top: "spire" },
    { dx: 122, w: 30, h: 248, top: "step" },
  ] as const;
  return (
    <g fill={fill} opacity={0.82}>
      {T.map((t, i) => {
        const x0 = x + t.dx;
        const y0 = base - t.h;
        return (
          <g key={i}>
            {t.top === "slant" && <path d={`M${x0} ${base} V${y0 + 14} L${x0 + t.w} ${y0} V${base}Z`} />}
            {t.top === "round" && <path d={`M${x0} ${base} V${y0 + 14} Q${x0 + t.w / 2} ${y0 - 8} ${x0 + t.w} ${y0 + 14} V${base}Z`} />}
            {t.top === "spire" && (
              <>
                <path d={`M${x0} ${base} V${y0 + 6} H${x0 + t.w} V${base}Z`} />
                <rect x={x0 + t.w / 2 - 1.2} y={y0 - 26} width={2.4} height={28} />
              </>
            )}
            {t.top === "step" && <path d={`M${x0} ${base} V${y0 + 12} H${x0 + t.w * 0.7} L${x0 + t.w} ${y0} V${base}Z`} />}
            <rect x={x0 + 3} y={y0 + 18} width={2.5} height={t.h - 20} fill="#fff" opacity=".16" />
          </g>
        );
      })}
    </g>
  );
}

/** Edificio España: stepped baroque tower with corner turrets. */
function EdificioEspana({ x, base, fill, win }: LM) {
  return (
    <g fill={fill}>
      <rect x={x - 22} y={base - 96} width={104} height={110} />
      <rect x={x - 26} y={base - 100} width={112} height={5} />
      <rect x={x - 20} y={base - 140} width={16} height={46} />
      <path d={`M${x - 22} ${base - 140} Q${x - 12} ${base - 160} ${x - 2} ${base - 140}Z`} />
      <rect x={x + 56} y={base - 140} width={16} height={46} />
      <path d={`M${x + 54} ${base - 140} Q${x + 64} ${base - 160} ${x + 74} ${base - 140}Z`} />
      <rect x={x + 10} y={base - 250} width={42} height={160} />
      <rect x={x + 6} y={base - 254} width={50} height={5} />
      <rect x={x + 14} y={base - 318} width={34} height={66} />
      <rect x={x + 11} y={base - 321} width={40} height={4} />
      <rect x={x + 19} y={base - 362} width={24} height={46} />
      <rect x={x + 16} y={base - 365} width={30} height={4} />
      <path d={`M${x + 22} ${base - 365} Q${x + 31} ${base - 392} ${x + 40} ${base - 365}Z`} />
      <rect x={x + 30} y={base - 410} width={2} height={26} />
      {win && (
        <>
          <rect x={x - 18} y={base - 90} width={96} height={96} fill={win} />
          <rect x={x + 13} y={base - 240} width={36} height={146} fill={win} />
        </>
      )}
    </g>
  );
}

/** Torre de Madrid: slim residential tower with a crowned top. */
function TorreDeMadrid({ x, base, fill, win }: LM) {
  return (
    <g fill={fill}>
      <rect x={x} y={base - 360} width={34} height={372} />
      <rect x={x - 4} y={base - 366} width={42} height={7} />
      <rect x={x + 5} y={base - 392} width={24} height={30} />
      <rect x={x + 2} y={base - 396} width={30} height={5} />
      <path d={`M${x + 6} ${base - 396} L${x + 17} ${base - 424} L${x + 28} ${base - 396}Z`} />
      <rect x={x + 16} y={base - 446} width={2} height={24} />
      {win && <rect x={x + 3} y={base - 352} width={28} height={346} fill={win} />}
      <rect x={x + 3} y={base - 352} width={2} height={346} fill="#fff" opacity=".14" />
    </g>
  );
}

/** Palacio Real: long classical facade, balustrade, central pediment and corner pavilions. */
function PalacioReal({ x, base, fill, win }: LM) {
  return (
    <g fill={fill}>
      <rect x={x} y={base - 66} width={200} height={76} />
      <rect x={x - 3} y={base - 72} width={206} height={7} />
      {Array.from({ length: 24 }, (_, i) => (
        <rect key={i} x={x + 2 + i * 8.3} y={base - 82} width={3} height={10} />
      ))}
      <rect x={x} y={base - 84} width={200} height={3} />
      <rect x={x + 66} y={base - 100} width={68} height={38} />
      <path d={`M${x + 60} ${base - 100} L${x + 100} ${base - 124} L${x + 140} ${base - 100}Z`} />
      <rect x={x} y={base - 100} width={28} height={40} />
      <path d={`M${x - 4} ${base - 100} L${x + 14} ${base - 122} L${x + 32} ${base - 100}Z`} />
      <rect x={x + 172} y={base - 100} width={28} height={40} />
      <path d={`M${x + 168} ${base - 100} L${x + 186} ${base - 122} L${x + 204} ${base - 100}Z`} />
      {win && <rect x={x + 4} y={base - 60} width={192} height={64} fill={win} />}
    </g>
  );
}

/** Puerta de Alcalá: neoclassical triumphal gate (near layer, darkest). */
function PuertaDeAlcala({ x, base, fill }: { x: number; base: number; fill: string }) {
  const dark = "#0a0b2e";
  return (
    <g fill={fill}>
      <rect x={x} y={base - 96} width={130} height={106} />
      <rect x={x - 6} y={base - 104} width={142} height={9} />
      <rect x={x + 6} y={base - 122} width={118} height={19} />
      <rect x={x + 44} y={base - 136} width={42} height={16} />
      <path d={`M${x + 40} ${base - 136} L${x + 65} ${base - 152} L${x + 90} ${base - 136}Z`} />
      <circle cx={x + 20} cy={base - 128} r={6} />
      <circle cx={x + 110} cy={base - 128} r={6} />
      <g fill={dark}>
        <path d={`M${x + 50} ${base} V${base - 52} a15 15 0 0 1 30 0 V${base}Z`} />
        <path d={`M${x + 26} ${base} V${base - 34} a8 8 0 0 1 16 0 V${base}Z`} />
        <path d={`M${x + 88} ${base} V${base - 34} a8 8 0 0 1 16 0 V${base}Z`} />
        <rect x={x + 8} y={base - 28} width={10} height={28} />
        <rect x={x + 112} y={base - 28} width={10} height={28} />
      </g>
    </g>
  );
}

/** Edificio Metrópolis: mansard roof, rotunda and the winged Victory on the dome. */
function Metropolis({ x, base, fill, win }: LM) {
  return (
    <g fill={fill}>
      <rect x={x} y={base - 100} width={130} height={110} />
      <path d={`M${x - 6} ${base - 100} L${x + 8} ${base - 126} L${x + 122} ${base - 126} L${x + 136} ${base - 100}Z`} />
      <rect x={x + 44} y={base - 168} width={42} height={44} />
      <rect x={x + 40} y={base - 174} width={50} height={7} />
      <path d={`M${x + 46} ${base - 174} C${x + 46} ${base - 206} ${x + 56} ${base - 218} ${x + 65} ${base - 218} C${x + 74} ${base - 218} ${x + 84} ${base - 206} ${x + 84} ${base - 174}Z`} />
      <rect x={x + 61} y={base - 238} width={8} height={22} />
      <path d={`M${x + 61} ${base - 238} L${x + 65} ${base - 246} L${x + 69} ${base - 238}Z`} />
      <circle cx={x + 65} cy={base - 256} r={4} />
      <path d={`M${x + 65} ${base - 252} l-11 -18 q11 5 11 14 q0 -9 11 -14z`} />
      <rect x={x + 63.5} y={base - 252} width={3} height={14} />
      {win && <rect x={x + 3} y={base - 92} width={124} height={96} fill={win} />}
      <g fill="#fff" opacity=".15">
        {[0, 1, 2, 3].map((i) => (
          <rect key={i} x={x + 51 + i * 9} y={base - 166} width={2} height={40} />
        ))}
      </g>
    </g>
  );
}
