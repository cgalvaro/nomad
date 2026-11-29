"use client";

import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { FaceAvatar } from "@/components/illustrations";
import type { IllProps } from "@/components/illustrations";
import { codeMatrix, eur, type MonthStatement } from "@/lib/mentor-space";

/** Three faces on a dashed route ending in the mint destination dot: this year's students guiding next year's. */
export function MentorArt({ size = 280 }: IllProps) {
  const s = size / 280;
  return (
    <span className="relative block" style={{ width: size, height: size * 0.82 }} aria-hidden>
      <svg viewBox="0 0 280 230" width={size} height={size * 0.82} fill="none" className="absolute inset-0">
        <path d="M52 168C70 82 138 52 196 78s58 52 36 96" stroke="#fff" strokeOpacity=".55" strokeWidth="3" strokeLinecap="round" strokeDasharray="2 10" />
        <circle cx="232" cy="176" r="9" fill="#3dd68c" />
        <circle cx="232" cy="176" r="17" fill="#3dd68c" fillOpacity=".25" />
      </svg>
      <span className="absolute rounded-full bg-white p-1 shadow-[0_18px_30px_-12px_rgba(0,0,0,.45)]" style={{ left: 22 * s, top: 130 * s }}>
        <FaceAvatar idx={1} size={78 * s} />
      </span>
      <span className="absolute rounded-full bg-white p-1 shadow-[0_18px_30px_-12px_rgba(0,0,0,.45)]" style={{ left: 98 * s, top: 18 * s }}>
        <FaceAvatar idx={9} size={96 * s} />
      </span>
      <span className="absolute rounded-full bg-white p-1 shadow-[0_18px_30px_-12px_rgba(0,0,0,.45)]" style={{ left: 176 * s, top: 70 * s }}>
        <FaceAvatar idx={19} size={64 * s} />
      </span>
    </span>
  );
}

export function Avatar({ idx, size = 48 }: { idx: number; size?: number }) {
  return <FaceAvatar idx={idx} size={size} className="shrink-0" />;
}

/** Plain status: a small dot and a sentence-case word. */
export function Dot({ tone = "idle", children }: { tone?: "idle" | "ok" | "accent" | "warn"; children: React.ReactNode }) {
  return <span className="status-text" data-tone={tone}><i aria-hidden />{children}</span>;
}

/** Soft section card without borders. */
export function Soft({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`rounded-[28px] bg-card p-5 shadow-[var(--shadow)] sm:p-7 ${className}`}>{children}</div>;
}

export function Empty({ title, body, action }: { title: string; body?: string; action?: React.ReactNode }) {
  return (
    <div className="py-12 text-center">
      <p className="font-display text-[20px] font-semibold tracking-[-0.02em] text-ink">{title}</p>
      {body && <p className="mx-auto mt-2 max-w-[44ch] text-[15px] leading-relaxed text-muted">{body}</p>}
      {action && <div className="mt-5 flex justify-center">{action}</div>}
    </div>
  );
}

/** A drawing that looks like a QR code, in ink on paper. It is generated from the code and does not scan. */
export function CodeDrawing({ seed, size = 168 }: { seed: string; size?: number }) {
  const n = 25;
  const m = codeMatrix(seed, n);
  const cells: React.ReactNode[] = [];
  m.forEach((row, r) => row.forEach((on, c) => on && cells.push(<rect key={`${r}-${c}`} x={c + 2} y={r + 2} width={1.02} height={1.02} />)));
  return (
    <svg width={size} height={size} viewBox={`0 0 ${n + 4} ${n + 4}`} role="img" aria-label="Your campus poster code" className="rounded-2xl bg-white shadow-[var(--shadow)]">
      <g fill="#13155e" shapeRendering="crispEdges">
        {cells}
      </g>
      <rect x={n / 2 - 1.5 + 2} y={n / 2 - 1.5 + 2} width={4} height={4} rx={1.2} fill="#fff" />
      <circle cx={n / 2 + 2 + 0.5} cy={n / 2 + 2 + 0.5} r={1.25} fill="#3dd68c" />
    </svg>
  );
}

const SRC = [
  { id: "mentees", label: "Mentees", color: "#2fc57f" },
  { id: "sessions", label: "Sessions", color: "#6a5cff" },
  { id: "referrals", label: "Referrals", color: "#ff9a5c" },
] as const;

/** Stacked monthly bars by source. Lighter bars are not yet paid. Clean SVG, no chart library. */
export function EarningsChart({ months, selected, onSelect }: { months: MonthStatement[]; selected?: string; onSelect?: (key: string) => void }) {
  const reduce = useReducedMotion();
  const [hover, setHover] = useState<string | null>(null);
  const W = 640;
  const H = 260;
  const pad = { l: 44, r: 8, t: 14, b: 34 };
  const maxV = Math.max(10, ...months.map((m) => m.total));
  const step = maxV <= 60 ? 10 : maxV <= 150 ? 25 : maxV <= 300 ? 50 : 100;
  const top = Math.ceil(maxV / step) * step;
  const iw = W - pad.l - pad.r;
  const ih = H - pad.t - pad.b;
  const bw = Math.min(54, (iw / months.length) * 0.56);
  const y = (v: number) => pad.t + ih - (v / top) * ih;
  const ticks = Array.from({ length: top / step + 1 }, (_, i) => i * step);
  return (
    <div>
      <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full" role="img" aria-label={`Earnings per month: ${months.map((m) => `${m.label} ${eur(m.total)}`).join(", ")}`}>
        {ticks.map((t) => (
          <g key={t}>
            <line x1={pad.l} x2={W - pad.r} y1={y(t)} y2={y(t)} stroke="var(--line)" strokeWidth={1} />
            <text x={pad.l - 10} y={y(t) + 4} textAnchor="end" fontSize={11.5} fill="var(--muted)" className="tnum">
              {eur(t)}
            </text>
          </g>
        ))}
        {months.map((m, i) => {
          const cx = pad.l + (iw / months.length) * (i + 0.5);
          const x = cx - bw / 2;
          let acc = 0;
          const faded = m.status === "pending";
          const sel = selected === m.key || hover === m.key;
          return (
            <g key={m.key} onMouseEnter={() => setHover(m.key)} onMouseLeave={() => setHover(null)} onClick={() => onSelect?.(m.key)} style={{ cursor: onSelect ? "pointer" : "default" }}>
              <title>{`${m.label}: ${eur(m.total)} (${m.status === "paid" ? "paid" : "pending"})`}</title>
              <rect x={cx - (iw / months.length) / 2} y={pad.t} width={iw / months.length} height={ih} fill={sel ? "var(--accent-soft)" : "transparent"} rx={14} />
              <motion.g
                style={{ transformBox: "fill-box", transformOrigin: "bottom" }}
                initial={reduce ? false : { scaleY: 0 }}
                whileInView={{ scaleY: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8, delay: i * 0.06, ease: [0.2, 0.7, 0.2, 1] }}
              >
                {SRC.map((s) => {
                  const v = m.bySource[s.id];
                  if (v <= 0) return null;
                  const y0 = y(acc);
                  acc += v;
                  const y1 = y(acc);
                  return <rect key={s.id} x={x} y={y1} width={bw} height={Math.max(0, y0 - y1 - 1.5)} rx={4} fill={s.color} opacity={faded ? 0.5 : 1} />;
                })}
              </motion.g>
              <text x={cx} y={H - 10} textAnchor="middle" fontSize={12.5} fontWeight={sel ? 700 : 500} fill={sel ? "var(--ink)" : "var(--muted)"}>
                {m.label.slice(0, 3)}
              </text>
              {m.total > 0 && (
                <text x={cx} y={y(m.total) - 7} textAnchor="middle" fontSize={12} fontWeight={600} fill="var(--ink)" className="tnum">
                  {eur(m.total)}
                </text>
              )}
            </g>
          );
        })}
      </svg>
      <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-[13.5px] text-ink-2">
        {SRC.map((s) => (
          <span key={s.id} className="inline-flex items-center gap-2">
            <i className="h-2.5 w-2.5 rounded-full" style={{ background: s.color }} aria-hidden />
            {s.label}
          </span>
        ))}
        <span className="text-muted">Lighter bars are not paid yet.</span>
      </div>
    </div>
  );
}
