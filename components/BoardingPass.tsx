"use client";

import { useRef } from "react";
import { motion, useReducedMotion } from "motion/react";
import { cityCode, getDestination, originCode, progressOf } from "@/lib/content";
import { statusOf } from "@/lib/store";
import type { Purpose, Task, TaskStatus, UserProfile } from "@/lib/types";
import { CountUp } from "./motion";

const ORIGIN: Record<string, string> = { Mexican: "MEX", Colombian: "COL", Indian: "IND", Chinese: "CHN", American: "USA", Brazilian: "BRA", Moroccan: "MAR", Spanish: "ESP", Italian: "ITA", German: "DEU", French: "FRA" };
const PURPOSE: Record<Purpose, string> = { study: "Study", internship: "Internship", work: "Work" };

function arrivalLabel(iso: string) {
  return new Date(iso + "T12:00:00").toLocaleDateString("en-GB", { day: "numeric", month: "long" });
}

/** The Nomad move pass: a gradient object with the route, a pointer-following holographic sheen and the progress at the foot. */
export default function BoardingPass({ profile, checklist, statuses }: { profile: UserProfile; checklist: Task[]; statuses: Record<string, TaskStatus> }) {
  const dest = getDestination(profile.destinationId);
  const prog = progressOf(checklist, statuses);
  const inProg = checklist.filter((t) => t.phase !== "return" && statusOf(statuses, t.id) === "in_progress").length;
  const status = prog.pct >= 70 ? "Under control" : prog.pct >= 30 ? "On track" : "Getting started";
  const reduce = useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const from = ORIGIN[profile.nationalityLabel] ?? originCode(profile.nationalityLabel);
  const to = cityCode[dest.id] ?? dest.city.slice(0, 3).toUpperCase();

  const onMove = (e: React.PointerEvent) => {
    const el = ref.current;
    if (!el || reduce) return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    el.style.setProperty("--mx", `${x * 100}%`);
    el.style.setProperty("--my", `${y * 100}%`);
    el.style.setProperty("--rx", `${(0.5 - y) * 6}deg`);
    el.style.setProperty("--ry", `${(x - 0.5) * 8}deg`);
  };
  const onLeave = () => {
    const el = ref.current;
    if (!el) return;
    el.style.setProperty("--rx", "0deg");
    el.style.setProperty("--ry", "0deg");
  };

  return (
    <section
      ref={ref}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      aria-label="Your Nomad pass"
      className="group relative isolate overflow-hidden rounded-[32px] text-white shadow-[0_30px_60px_-24px_rgba(35,48,232,0.7)] transition-transform duration-300 ease-out [transform:perspective(1000px)_rotateX(var(--rx,0deg))_rotateY(var(--ry,0deg))]"
      style={{ background: "radial-gradient(120% 100% at 100% 0%, #8f83ff 0%, transparent 55%), linear-gradient(145deg, #2330e8 0%, #4a3fe0 45%, #1a1d7a 100%)" }}
    >
      {/* soft light bloom + holographic sheen that follows the pointer */}
      <span aria-hidden className="pointer-events-none absolute -right-16 -top-24 -z-10 h-72 w-72 rounded-full bg-white/15 blur-3xl" />
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 opacity-0 mix-blend-soft-light transition-opacity duration-300 group-hover:opacity-100"
        style={{
          background:
            "radial-gradient(420px circle at var(--mx,50%) var(--my,30%), rgba(255,255,255,0.55), transparent 55%), linear-gradient(115deg, transparent 25%, rgba(127,240,189,0.35) 40%, rgba(195,198,247,0.5) 50%, rgba(255,160,220,0.3) 60%, transparent 75%)",
        }}
      />
      {/* perforation notches */}
      <span aria-hidden className="absolute -left-3 bottom-[88px] h-6 w-6 rounded-full bg-[var(--bg)]" />
      <span aria-hidden className="absolute -right-3 bottom-[88px] h-6 w-6 rounded-full bg-[var(--bg)]" />

      <div className="p-6 pb-7 sm:p-7 sm:pb-8">
        <div className="flex items-center justify-between gap-3">
          <p className="text-[14px] font-semibold tracking-[-0.01em] text-white/90">Nomad move pass</p>
          <p className="text-[13px] text-white/75">{status}</p>
        </div>

        <div className="mt-8 flex items-end justify-between gap-3">
          <div className="min-w-0">
            <p className="font-display text-[44px] font-semibold leading-none tracking-[-0.04em] sm:text-[56px]">{from}</p>
            <p className="mt-2 truncate text-[13px] text-white/75">{profile.nationalityLabel === "Spanish" ? "Spain" : profile.nationalityLabel}</p>
          </div>

          <div className="relative mb-9 h-10 min-w-0 flex-1" aria-hidden>
            <svg viewBox="0 0 200 40" preserveAspectRatio="none" className="absolute inset-0 h-full w-full overflow-visible">
              <path d="M2 30 Q100 -14 198 30" stroke="#fff" strokeOpacity=".7" strokeWidth="1.6" strokeLinecap="round" strokeDasharray="1 7" fill="none" vectorEffect="non-scaling-stroke" />
            </svg>
            <motion.svg
              viewBox="0 0 24 24"
              className="absolute left-0 top-0 h-5 w-5 text-white drop-shadow"
              initial={false}
              animate={reduce ? { left: "50%", top: "-4px", rotate: 90 } : { left: ["2%", "50%", "92%"], top: ["62%", "-6%", "62%"], rotate: [60, 90, 120] }}
              transition={reduce ? { duration: 0 } : { duration: 5.5, repeat: Infinity, ease: "easeInOut", repeatDelay: 1.2 }}
              style={{ marginLeft: -10 }}
            >
              <path fill="currentColor" d="M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5z" />
            </motion.svg>
          </div>

          <div className="min-w-0 text-right">
            <p className="font-display text-[44px] font-semibold leading-none tracking-[-0.04em] sm:text-[56px]">{to}</p>
            <p className="mt-2 truncate text-[13px] text-white/75">
              {dest.city}, {dest.country}
            </p>
          </div>
        </div>

        <dl className="mt-8 grid grid-cols-3 gap-4">
          {[
            ["Traveller", profile.name.split(" ")[0]],
            ["Arriving", arrivalLabel(profile.arrivalDate)],
            ["For", PURPOSE[profile.purpose]],
          ].map(([k, v]) => (
            <div key={k} className="min-w-0">
              <dt className="text-[12.5px] text-white/65">{k}</dt>
              <dd className="mt-0.5 truncate text-[15px] font-semibold">{v}</dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="flex items-center gap-5 border-t border-dashed border-white/25 bg-[#0f1148]/45 px-6 py-5 sm:px-7">
        <p className="font-display text-[40px] font-semibold leading-none tracking-[-0.04em]">
          <CountUp to={prog.pct} />
          <span className="text-[22px] text-white/65">%</span>
        </p>
        <div className="min-w-0 flex-1">
          <div className="flex gap-1" role="progressbar" aria-valuenow={prog.done} aria-valuemin={0} aria-valuemax={prog.total} aria-label={`${prog.done} of ${prog.total} steps done`}>
            {Array.from({ length: prog.total }, (_, i) => (
              <motion.span
                key={i}
                initial={{ scaleX: 0.3, opacity: 0 }}
                animate={{ scaleX: 1, opacity: 1 }}
                transition={{ delay: 0.25 + i * 0.03, duration: 0.4 }}
                className={`h-1.5 flex-1 origin-left rounded-full ${i < prog.done ? "bg-[#7ff0bd]" : i < prog.done + inProg ? "bg-white/55" : "bg-white/20"}`}
              />
            ))}
          </div>
          <p className="mt-2 text-[12.5px] text-white/70">
            {prog.done} of {prog.total} steps done
          </p>
        </div>
      </div>
    </section>
  );
}
