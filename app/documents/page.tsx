"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowLeft, Check } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useApp } from "@/lib/store";
import { getPlaybook, STAGE_META } from "@/lib/autopilot";
import { Meter, StatusText, Tabs } from "@/components/ui";
import { ILLUSTRATIONS } from "@/components/illustrations";
import { CountUp } from "@/components/motion";
import { docIllustration } from "@/components/autopilot/helpers";

type F = "All" | "To get" | "Ready";

export default function Documents() {
  const { profile, checklist, docs, toggleDoc, log, runs } = useApp();
  const [f, setF] = useState<F>("All");
  if (!profile) return null;

  // One entry per document, with the steps that need it.
  const map = new Map<string, { title: string; id: string }[]>();
  for (const t of checklist) for (const d of t.documentsNeeded) map.set(d, [...(map.get(d) ?? []), { title: t.title, id: t.id }]);
  const all = [...map.entries()].sort((a, b) => b[1].length - a[1].length);
  const list = all.filter(([d]) => (f === "All" ? true : f === "Ready" ? docs.includes(d) : !docs.includes(d)));
  const ready = all.filter(([d]) => docs.includes(d)).length;
  const pct = all.length ? Math.round((ready / all.length) * 100) : 0;

  // Open Autopilot runs whose playbook asks for this wallet document.
  const openRuns = Object.values(runs).filter((r) => STAGE_META[r.stage].group !== "done");
  const runsNeeding = (doc: string) => openRuns.filter((r) => getPlaybook(r.taskId, checklist.find((t) => t.id === r.taskId)).docs.some((d) => d.test(doc) || d.label === doc));

  return (
    <main className="pb-28 lg:pb-14">
      <div className="mx-auto max-w-6xl px-4 pt-6 sm:px-5 lg:pt-10">
        <Link href="/home" className="inline-flex items-center gap-1.5 text-[13.5px] font-medium text-muted transition hover:text-ink">
          <ArrowLeft size={15} /> Home
        </Link>
        <div className="mt-6 grid items-end gap-8 lg:grid-cols-[minmax(0,1fr)_340px]">
          <div>
            <h1 className="display text-[40px] sm:text-[52px] lg:text-[64px]">Your document wallet.</h1>
            <p className="mt-4 max-w-[56ch] text-[16px] leading-relaxed text-ink-2">Everything your plan asks for, in one place. The ones you need most come first, and Autopilot reads this wallet.</p>
          </div>
          <div>
            <p className="fig text-[52px] leading-none">
              <CountUp to={ready} />
              <span className="text-faint">/{all.length}</span>
            </p>
            <p className="mb-3 mt-1.5 text-[14.5px] text-ink-2">documents ready</p>
            <div className="flex">
              <Meter value={pct} label={`${ready} of ${all.length} documents ready`} />
            </div>
          </div>
        </div>

        <div className="mt-10 max-w-md">
          <Tabs<F> options={["All", "To get", "Ready"]} value={f} onChange={setF} />
        </div>

        <ul className="mt-10 grid gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout" initial={false}>
            {list.map(([d, steps], i) => {
              const on = docs.includes(d);
              const needing = runsNeeding(d);
              const Art = ILLUSTRATIONS[docIllustration(d)];
              return (
                <motion.li key={d} layout initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.94 }} transition={{ duration: 0.45, delay: Math.min(i, 8) * 0.04, ease: [0.2, 0.7, 0.2, 1] }}>
                  <div className={`rounded-[30px] p-5 transition duration-300 ${on ? "bg-card shadow-[var(--shadow-lift)]" : "bg-sunk/70"}`}>
                    <button
                      onClick={() => {
                        toggleDoc(d);
                        log("document_toggle", { ready: !on });
                      }}
                      aria-pressed={on}
                      aria-label={`Mark ${d} as ${on ? "missing" : "ready"}`}
                      className="group relative grid w-full place-items-center rounded-[22px] bg-gradient-to-br from-accent-soft to-transparent py-5"
                    >
                      <motion.span animate={{ scale: on ? 1 : 0.92, opacity: on ? 1 : 0.55 }} transition={{ type: "spring", stiffness: 260, damping: 18 }} className="block transition group-hover:-translate-y-1">
                        <Art size={132} />
                      </motion.span>
                      <AnimatePresence>
                        {on && (
                          <motion.span initial={{ scale: 0, rotate: -40 }} animate={{ scale: 1, rotate: 0 }} exit={{ scale: 0 }} transition={{ type: "spring", stiffness: 420, damping: 16 }} className="absolute right-3 top-3 grid h-8 w-8 place-items-center rounded-full bg-[#3dd68c] text-[#0a0b2e] shadow-[0_8px_18px_-6px_rgba(47,197,127,.7)]">
                            <Check size={16} strokeWidth={3.2} />
                          </motion.span>
                        )}
                      </AnimatePresence>
                    </button>
                    <div className="mt-4 flex items-start justify-between gap-3">
                      <h2 className={`text-[17px] font-semibold leading-snug tracking-[-0.02em] ${on ? "text-ink" : "text-ink-2"}`}>{d}</h2>
                      <StatusText tone={on ? "ok" : "idle"} className="mt-0.5">
                        {on ? "Ready" : "To get"}
                      </StatusText>
                    </div>
                    <p className="mt-2 text-[13.5px] leading-relaxed text-muted">
                      Used for{" "}
                      {steps.map((s, k) => (
                        <span key={s.id}>
                          {k > 0 && (k === steps.length - 1 ? " and " : ", ")}
                          <Link href={`/tasks/${s.id}`} className="text-ink-2 underline decoration-line-2 underline-offset-4 hover:text-accent">
                            {s.title}
                          </Link>
                        </span>
                      ))}
                      .
                    </p>
                    {needing.length > 0 && (
                      <p className="mt-2 text-[13px] text-muted">
                        Autopilot needs it for{" "}
                        {needing.map((r, k) => (
                          <span key={r.taskId}>
                            {k > 0 && ", "}
                            <Link href={`/autopilot/${r.taskId}`} className="font-medium text-accent underline underline-offset-4">
                              {r.formCode}
                            </Link>
                          </span>
                        ))}
                        .
                      </p>
                    )}
                  </div>
                </motion.li>
              );
            })}
          </AnimatePresence>
        </ul>
        {list.length === 0 && <p className="mt-10 text-[16px] text-ink-2">{f === "Ready" ? "Nothing is ready yet. Tap a document when you have it." : "Nothing left to get. Nice."}</p>}
        <p className="mt-12 max-w-[60ch] text-[13.5px] text-muted">Keep digital copies too. Nothing is uploaded: the wallet is a checklist saved on this device.</p>
      </div>
    </main>
  );
}
