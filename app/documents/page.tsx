"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { useApp } from "@/lib/store";
import { walletOf } from "@/lib/content";
import { getPlaybook, STAGE_META } from "@/lib/autopilot";
import { useDocuments } from "@/lib/documents";
import { Meter, StatusText, Tabs } from "@/components/ui";
import { IllustrationTile } from "@/components/illustrations";
import { CountUp, Reveal } from "@/components/motion";
import { docIllustration } from "@/components/autopilot/helpers";
import DocSlot from "@/components/documents/DocSlot";

type F = "All" | "To upload" | "Uploaded" | "Needs attention";

export default function Documents() {
  const { profile, checklist, statuses, runs } = useApp();
  const store = useDocuments();
  const [f, setF] = useState<F>("All");

  const byType = useMemo(() => new Map(store.docs.map((d) => [d.docType, d])), [store.docs]);
  const { all } = walletOf(checklist, []);

  const sections = useMemo(() => {
    const list = checklist
      .filter((t) => t.documentsNeeded.length > 0)
      .map((t) => {
        const docs = t.documentsNeeded.filter((d) => (f === "All" ? true : f === "To upload" ? !byType.has(d) : f === "Uploaded" ? byType.has(d) && byType.get(d)!.status !== "needs_attention" : byType.get(d)?.status === "needs_attention"));
        const missing = t.documentsNeeded.filter((d) => !byType.has(d)).length;
        return { task: t, docs, total: t.documentsNeeded.length, have: t.documentsNeeded.length - missing, open: statuses[t.id] !== "completed" && missing > 0 };
      })
      .filter((s) => s.docs.length > 0);
    // Steps you still have to do and that still miss files come first.
    return [...list.filter((s) => s.open), ...list.filter((s) => !s.open)];
  }, [checklist, byType, f, statuses]);

  if (!profile) return null;

  const uploaded = all.filter(([d]) => byType.has(d)).length;
  const attention = all.filter(([d]) => byType.get(d)?.status === "needs_attention").length;
  const pct = all.length ? Math.round((uploaded / all.length) * 100) : 0;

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
            <p className="mt-4 max-w-[56ch] text-[16px] leading-relaxed text-ink-2">Upload each document once. Nomad checks it, and Autopilot uses it for every procedure that asks for it.</p>
          </div>
          <div>
            <p className="fig text-[52px] leading-none">
              <CountUp to={uploaded} />
              <span className="text-faint">/{all.length}</span>
            </p>
            <p className="mb-3 mt-1.5 text-[14.5px] text-ink-2">
              documents uploaded{attention > 0 ? `, ${attention} ${attention === 1 ? "needs" : "need"} attention` : ""}
            </p>
            <div className="flex">
              <Meter value={pct} label={`${uploaded} of ${all.length} documents uploaded`} />
            </div>
          </div>
        </div>

        <div className="mt-10 max-w-xl">
          <Tabs<F> options={["All", "To upload", "Uploaded", "Needs attention"]} value={f} onChange={setF} />
        </div>

        {!store.ready ? (
          <p className="mt-12 text-[15px] text-muted">Opening your documents...</p>
        ) : (
          <div className="mt-12 space-y-16">
            {sections.map((s) => (
              <Reveal key={s.task.id} y={18}>
                <section aria-label={s.task.title}>
                  <div className="mb-5 flex items-center gap-4">
                    <IllustrationTile task={s.task} size={56} />
                    <div className="min-w-0 flex-1">
                      <h2 className="font-display text-[22px] font-semibold leading-tight tracking-[-0.03em] text-ink">
                        <Link href={`/tasks/${s.task.id}`} className="transition hover:text-accent">
                          {s.task.title}
                        </Link>
                      </h2>
                      <p className="mt-0.5 text-[13.5px] text-muted">
                        {s.have} of {s.total} uploaded
                        {statuses[s.task.id] === "completed" ? ", step done" : ""}
                      </p>
                    </div>
                    {s.open && <StatusText tone="warn">Files missing</StatusText>}
                  </div>
                  <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                    {s.docs.map((d) => {
                      const needing = runsNeeding(d);
                      return (
                        <li key={d}>
                          <DocSlot docType={d} label={d} record={byType.get(d)} art={docIllustration(d)} layout="card">
                            {needing.length > 0 && (
                              <p className="mt-3 text-[13px] text-muted">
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
                          </DocSlot>
                        </li>
                      );
                    })}
                  </ul>
                </section>
              </Reveal>
            ))}
            {sections.length === 0 && (
              <p className="text-[16px] text-ink-2">{f === "Needs attention" ? "Nothing needs attention. Nice." : f === "To upload" ? "Nothing left to upload. Nice." : "Nothing here yet. Drop a file on any document above."}</p>
            )}
          </div>
        )}
        <p className="mt-16 max-w-[60ch] text-[13.5px] text-muted">In this demo your files stay in this browser. Nothing is sent anywhere, and the automatic check is a simulation.</p>
      </div>
    </main>
  );
}
