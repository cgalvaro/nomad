"use client";

import Link from "next/link";
import { useState } from "react";
import { Check } from "lucide-react";
import { useApp } from "@/lib/store";
import { getPlaybook, STAGE_META } from "@/lib/autopilot";
import { Header, Meter, Tabs } from "@/components/ui";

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
  const runsNeeding = (doc: string) =>
    openRuns.filter((r) => getPlaybook(r.taskId, checklist.find((t) => t.id === r.taskId)).docs.some((d) => d.test(doc) || d.label === doc));

  return (
    <main>
      <Header
        back="/home"
        eyebrow="Document wallet"
        title="What to carry"
        subtitle="Every document your plan asks for, merged. Documents used in several steps come first. Autopilot reads this wallet."
      />
      <div className="space-y-5 px-4 sm:px-5 lg:max-w-3xl">
        <div className="flex items-center gap-4">
          <p className="tnum font-display text-[32px] font-semibold leading-none tracking-[-0.03em] text-ink">
            {ready}
            <span className="text-faint">/{all.length}</span>
          </p>
          <div className="min-w-0 flex-1">
            <div className="flex">
              <Meter value={pct} label={`${ready} of ${all.length} documents ready`} />
            </div>
            <p className="eyebrow mt-2">ready in your wallet</p>
          </div>
        </div>
        <Tabs<F> options={["All", "To get", "Ready"]} value={f} onChange={setF} />
        <ul className="card divide-y divide-line overflow-hidden">
          {list.map(([d, steps]) => {
            const on = docs.includes(d);
            const needing = runsNeeding(d);
            return (
              <li key={d} className="flex items-start gap-3 px-4 py-3.5">
                <button
                  onClick={() => {
                    toggleDoc(d);
                    log("document_toggle", { ready: !on });
                  }}
                  aria-pressed={on}
                  aria-label={`Mark ${d} as ${on ? "missing" : "ready"}`}
                  className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-md border transition ${on ? "border-accent bg-accent text-accent-fg" : "border-line-2 hover:border-faint"}`}
                >
                  {on && <Check size={12} strokeWidth={3} />}
                </button>
                <div className="min-w-0 flex-1">
                  <p className={`text-[14.5px] font-semibold ${on ? "text-muted" : "text-ink"}`}>{d}</p>
                  <p className="mt-1.5 flex flex-wrap gap-1.5">
                    {steps.map((s) => (
                      <Link key={s.id} href={`/tasks/${s.id}`} className="chip border-line normal-case tracking-normal text-ink-2 transition hover:border-line-2 hover:text-ink">
                        {s.title}
                      </Link>
                    ))}
                  </p>
                  {needing.length > 0 && (
                    <p className="mt-2 flex flex-wrap items-center gap-1.5 text-[12px] text-muted">
                      Needed by Autopilot:
                      {needing.map((r) => (
                        <Link key={r.taskId} href={`/autopilot/${r.taskId}`} className="chip border-accent/25 bg-accent-soft normal-case tracking-normal text-accent">
                          {r.formCode}
                        </Link>
                      ))}
                    </p>
                  )}
                </div>
                {steps.length > 1 && <span className="tnum shrink-0 font-mono text-[11px] text-muted">×{steps.length}</span>}
              </li>
            );
          })}
          {list.length === 0 && <li className="px-4 py-8 text-center text-[13px] text-muted">Nothing here.</li>}
        </ul>
        <p className="text-[12.5px] text-muted">Keep digital copies too. Nothing is uploaded: the wallet is a checklist saved on this device.</p>
      </div>
    </main>
  );
}
