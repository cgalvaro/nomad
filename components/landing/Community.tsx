"use client";

import { motion, useReducedMotion } from "motion/react";
import { Reveal } from "@/components/motion";
import { FaceAvatar } from "@/components/illustrations/faces";
import { CITIES, MAP_H, MAP_W, WorldDots, pct, project } from "./WorldMap";

/** [city, face index, dx %, dy %, width % of map, optional caption] */
const CROWD: [string, number, number, number, number, string?][] = [
  ["madrid", 0, -2.2, -3, 6.4, "From Mexico City, now in Madrid"],
  ["madrid", 1, 2.4, 6, 5.2],
  ["madrid", 12, -5.5, 8, 4.2],
  ["london", 2, -1, -9, 5.4],
  ["london", 9, 4, -3, 4.2],
  ["ny", 3, -2, -2, 5.8],
  ["ny", 14, 3.2, 6, 4.4],
  ["mexico", 4, -1, 0, 6.2],
  ["bogota", 5, 1, 0, 5.6, "Bogota to Berlin, 2025"],
  ["saopaulo", 6, 0, 0, 6],
  ["lagos", 7, -1, 0, 5.6],
  ["joburg", 8, 0, 0, 5.4],
  ["cairo", 13, 0, -3, 5],
  ["istanbul", 10, -2.5, -5, 4.6],
  ["dubai", 15, 0, 0, 5.4],
  ["mumbai", 16, 0, 0, 6],
  ["beijing", 17, -1, -1, 5.8],
  ["tokyo", 18, 1, 0, 5.4, "Tokyo, first job abroad"],
  ["singapore", 19, 0, 0, 5.6],
  ["sydney", 20, 0, 0, 6],
  ["seoul", 11, -2.4, 4, 4.4],
  ["toronto", 21, -3.2, -5, 4.4],
];

/** A crowd of illustrated faces pinned on a dotted world map. */
export default function Community({ headline = "This year's nomads guide the next.", body }: { headline?: string; body?: string }) {
  const reduce = useReducedMotion();
  return (
    <section id="community" className="section-navy navy overflow-hidden scroll-mt-16">
      <div className="mx-auto max-w-[1200px] px-5 py-24 sm:px-8 sm:py-32">
        <Reveal>
          <h2 className="display max-w-[16ch] text-[40px] sm:text-[64px]">{headline}</h2>
          <p className="mt-5 max-w-[54ch] text-[17px] leading-relaxed text-ink-2">
            {body ?? "A mentor is someone who already made your exact move: same passport, same destination. They answer the questions no official page does, and when you land, you become one."}
          </p>
        </Reveal>
        <div className="relative mt-14" style={{ aspectRatio: `${MAP_W} / ${MAP_H}` }}>
          <svg viewBox={`0 0 ${MAP_W} ${MAP_H}`} className="absolute inset-0 h-full w-full" aria-hidden>
            <WorldDots opacity={0.28} />
            {Object.values(CITIES).map(([lo, la], i) => {
              const p = project(lo, la);
              return <circle key={i} cx={p.x} cy={p.y} r="2" fill="#3dd68c" opacity=".8" />;
            })}
          </svg>
          {CROWD.map(([city, face, dx, dy, w, caption], i) => {
            const pos = pct(CITIES[city][0], CITIES[city][1]);
            return (
              <motion.div
                key={i}
                className="absolute"
                style={{ left: `calc(${pos.left} + ${dx}%)`, top: `calc(${pos.top} + ${dy}%)`, width: `${w}%`, translate: "-50% -50%" }}
                initial={reduce ? false : { opacity: 0, scale: 0.3, y: 10 }}
                whileInView={{ opacity: 1, scale: 1, y: 0 }}
                viewport={{ once: true, margin: "0px 0px -10% 0px" }}
                transition={{ type: "spring", stiffness: 240, damping: 18, delay: 0.1 + i * 0.07 }}
              >
                <motion.div animate={reduce ? undefined : { y: [0, -5, 0] }} transition={{ duration: 4 + (i % 5) * 0.7, repeat: Infinity, ease: "easeInOut", delay: i * 0.3 }} whileHover={{ scale: 1.18 }} className="relative">
                  <FaceAvatar idx={face} size="100%" className="aspect-square h-auto w-full rounded-full shadow-[0_8px_20px_-6px_rgba(0,0,0,.55)] ring-2 ring-white/80" />
                  {caption && <span className="absolute left-1/2 top-full z-10 mt-1.5 hidden -translate-x-1/2 whitespace-nowrap rounded-full bg-white px-3 py-1 text-[12px] font-medium text-[#13155e] shadow-lg md:block">{caption}</span>}
                </motion.div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
