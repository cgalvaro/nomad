"use client";

import { useId } from "react";
import { motion, useReducedMotion } from "motion/react";

/** Equirectangular projection into a 1000 x 380 box (latitudes 83 to -53). */
export function project(lon: number, lat: number) {
  return { x: (lon + 180) * (1000 / 360), y: (83 - lat) * (1000 / 360) };
}
export const MAP_W = 1000;
export const MAP_H = 380;
/** Position in percent of the map box. */
export const pct = (lon: number, lat: number) => {
  const p = project(lon, lat);
  return { left: `${(p.x / MAP_W) * 100}%`, top: `${(p.y / MAP_H) * 100}%` };
};

export const CITIES: Record<string, [number, number, string]> = {
  madrid: [-3.7, 40.4, "Madrid"],
  london: [-0.1, 51.5, "London"],
  istanbul: [29, 41, "Istanbul"],
  cairo: [31, 30, "Cairo"],
  lagos: [3.4, 6.5, "Lagos"],
  joburg: [28, -26, "Johannesburg"],
  dubai: [55.3, 25.2, "Dubai"],
  mumbai: [72.8, 19, "Mumbai"],
  beijing: [116, 40, "Beijing"],
  seoul: [127, 37.5, "Seoul"],
  tokyo: [139.7, 35.7, "Tokyo"],
  singapore: [103.8, 1.3, "Singapore"],
  sydney: [151, -33.9, "Sydney"],
  ny: [-74, 40.7, "New York"],
  toronto: [-79, 43.6, "Toronto"],
  mexico: [-99, 19.4, "Mexico City"],
  bogota: [-74, 4.7, "Bogota"],
  saopaulo: [-46.6, -23.5, "Sao Paulo"],
};

const LAND: [number, number][][] = [
  [[-168, 66], [-160, 71], [-140, 70], [-125, 70], [-95, 72], [-80, 73], [-62, 66], [-55, 52], [-66, 45], [-70, 42], [-76, 35], [-81, 30], [-80, 25], [-84, 30], [-90, 29], [-97, 26], [-97, 20], [-90, 21], [-87, 21], [-88, 16], [-83, 10], [-78, 8], [-80, 7], [-86, 12], [-92, 15], [-105, 20], [-110, 24], [-115, 30], [-118, 34], [-124, 40], [-125, 48], [-135, 58], [-150, 60], [-165, 60]],
  [[-55, 60], [-44, 60], [-20, 70], [-20, 82], [-60, 82], [-70, 76]],
  [[-78, 8], [-72, 12], [-62, 10], [-52, 5], [-50, 0], [-35, -6], [-39, -14], [-41, -22], [-48, -26], [-58, -35], [-65, -42], [-68, -52], [-72, -53], [-75, -48], [-73, -38], [-71, -28], [-70, -18], [-76, -14], [-81, -5], [-80, 0]],
  [[-10, 36], [-9, 43], [-2, 44], [-4, 48], [2, 51], [8, 54], [10, 58], [5, 62], [14, 68], [25, 71], [40, 68], [60, 70], [80, 73], [105, 77], [130, 72], [160, 70], [180, 68], [180, 65], [170, 60], [160, 55], [156, 51], [142, 52], [140, 45], [132, 43], [127, 40], [122, 40], [121, 31], [119, 25], [110, 21], [106, 18], [109, 12], [104, 9], [100, 13], [100, 5], [104, 1], [98, 8], [94, 17], [90, 22], [80, 15], [77, 8], [73, 18], [68, 23], [57, 25], [56, 27], [50, 30], [48, 29], [52, 24], [56, 24], [59, 22], [52, 16], [43, 13], [39, 21], [35, 28], [34, 31], [36, 36], [27, 37], [26, 40], [23, 38], [20, 40], [19, 42], [13, 45], [16, 41], [18, 40], [16, 38], [12, 38], [8, 44], [3, 43], [-1, 37], [-6, 36]],
  [[-17, 21], [-10, 30], [-6, 36], [10, 37], [11, 33], [20, 31], [32, 31], [34, 27], [39, 20], [43, 12], [51, 12], [48, 5], [40, -3], [40, -15], [35, -24], [32, -29], [26, -34], [18, -34], [14, -22], [12, -6], [9, 4], [-2, 5], [-8, 4], [-14, 10], [-17, 15]],
  [[114, -22], [122, -18], [131, -12], [137, -12], [142, -11], [146, -19], [153, -26], [150, -37], [141, -38], [132, -32], [115, -34]],
  [[-5, 50], [1, 51], [2, 53], [-2, 57], [-5, 58], [-6, 55], [-3, 53]],
  [[130, 32], [135, 34], [141, 37], [142, 43], [140, 41], [136, 36]],
  [[109, 1], [117, 7], [119, 1], [116, -4], [110, -3]],
  [[95, 5], [104, -2], [106, -6], [100, -1]],
];

const poly = (pts: [number, number][]) => "M" + pts.map(([lo, la]) => {
  const p = project(lo, la);
  return `${p.x.toFixed(1)} ${p.y.toFixed(1)}`;
}).join("L") + "Z";

/** Dotted land masses. Place inside an svg with viewBox "0 0 1000 380". */
export function WorldDots({ dot = "#c3c6f7", opacity = 0.34 }: { dot?: string; opacity?: number }) {
  const id = useId().replace(/:/g, "");
  return (
    <g>
      <defs>
        <pattern id={`${id}p`} width="7" height="7" patternUnits="userSpaceOnUse">
          <circle cx="3.5" cy="3.5" r="1.45" fill={dot} />
        </pattern>
        <clipPath id={`${id}c`}>
          {LAND.map((l, i) => (
            <path key={i} d={poly(l)} />
          ))}
        </clipPath>
      </defs>
      <rect width={MAP_W} height={MAP_H} fill={`url(#${id}p)`} clipPath={`url(#${id}c)`} opacity={opacity} />
    </g>
  );
}

const arc = (a: string, b: string, lift = 0.26) => {
  const p = project(CITIES[a][0], CITIES[a][1]);
  const q = project(CITIES[b][0], CITIES[b][1]);
  const d = Math.hypot(q.x - p.x, q.y - p.y);
  return `M${p.x.toFixed(1)} ${p.y.toFixed(1)} Q${((p.x + q.x) / 2).toFixed(1)} ${(((p.y + q.y) / 2) - d * lift).toFixed(1)} ${q.x.toFixed(1)} ${q.y.toFixed(1)}`;
};

export const ROUTES: [string, string][] = [
  ["mexico", "madrid"], ["saopaulo", "madrid"], ["ny", "london"], ["toronto", "istanbul"], ["lagos", "london"], ["joburg", "dubai"],
  ["cairo", "mumbai"], ["dubai", "singapore"], ["mumbai", "madrid"], ["beijing", "istanbul"], ["tokyo", "sydney"], ["singapore", "sydney"],
  ["bogota", "ny"], ["mexico", "toronto"], ["seoul", "dubai"], ["sydney", "joburg"], ["bogota", "madrid"], ["london", "tokyo"],
];

const PLANE = "M-12 0c0-3 3-4 6-4h14c5 0 9 2 9 4s-4 4-9 4h-14c-3 0-6-1-6-4zM-3 -1l-6-11h4l9 11zM-3 3l-6 11h4l9-11z";

/** Many dashed routes with planes criss-crossing the dotted world. Reduced-motion safe. */
export default function WorldRoutes({ className = "", routes = ROUTES, planes = 10, labels = ["madrid", "tokyo", "mexico", "joburg"] }: { className?: string; routes?: [string, string][]; planes?: number; labels?: string[] }) {
  const reduce = useReducedMotion();
  const used = new Set(routes.flat());
  return (
    <svg viewBox={`0 0 ${MAP_W} ${MAP_H}`} className={className} fill="none" role="img" aria-label="Planes flying between cities all over the world">
      <WorldDots />
      {routes.map(([a, b], i) => (
        <motion.path
          key={a + b}
          d={arc(a, b)}
          stroke="#c3c6f7"
          strokeWidth="1.3"
          strokeLinecap="round"
          strokeDasharray="2 6"
          initial={reduce ? { opacity: 0.55 } : { opacity: 0 }}
          animate={{ opacity: 0.6 }}
          transition={{ delay: 0.3 + i * 0.12, duration: 0.8 }}
        >
          {!reduce && <animate attributeName="stroke-dashoffset" from="0" to="-16" dur={`${2.4 + (i % 4) * 0.4}s`} repeatCount="indefinite" />}
        </motion.path>
      ))}
      {!reduce &&
        routes.slice(0, planes).map(([a, b], i) => (
          <g key={`p${a}${b}`} transform="scale(.62)">
            <g>
              <animateMotion dur={`${9 + (i % 5) * 2}s`} begin={`${(i * 1.3) % 6}s`} repeatCount="indefinite" rotate="auto" path={arc(a, b).replace(/-?\d+(\.\d+)?/g, (n) => (parseFloat(n) / 0.62).toFixed(1))} />
              <path d={PLANE} fill="#fff" />
            </g>
          </g>
        ))}
      {[...used].map((k, i) => {
        const p = project(CITIES[k][0], CITIES[k][1]);
        const big = k === "madrid";
        return (
          <g key={k}>
            <circle cx={p.x} cy={p.y} r={big ? 3.6 : 2.6} fill={big ? "#3dd68c" : "#fff"}>
              {!reduce && <animate attributeName="opacity" values="1;.55;1" dur={`${3 + (i % 3)}s`} repeatCount="indefinite" />}
            </circle>
            {!reduce && (
              <circle cx={p.x} cy={p.y} r="3" stroke={big ? "#3dd68c" : "#c3c6f7"} strokeWidth="1">
                <animate attributeName="r" values="3;12" dur="3.2s" begin={`${(i * 0.7) % 3}s`} repeatCount="indefinite" />
                <animate attributeName="opacity" values=".7;0" dur="3.2s" begin={`${(i * 0.7) % 3}s`} repeatCount="indefinite" />
              </circle>
            )}
            {labels.includes(k) && (
              <text x={p.x + 7} y={p.y - 7} fill="#fff" fontSize="11" fontWeight="600" fontFamily="var(--font-inter-tight), sans-serif">
                {CITIES[k][2]}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}
