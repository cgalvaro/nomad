"use client";

import Link from "next/link";
import { useState } from "react";
import { Check } from "lucide-react";
import { useApp } from "@/lib/store";
import { docState, formatSlot, getPlaybook } from "@/lib/autopilot";
import RunStatusPill from "@/components/autopilot/RunStatusPill";
import Timeline from "@/components/autopilot/Timeline";

interface Case {
  id: string;
  title: string;
  form: string;
  applicant: string;
  status: string;
  example: boolean;
  fields: { label: string; value: string; source: string }[];
  docs: { label: string; ready: boolean }[];
  slot?: string;
  fee: string;
  timeline: { ts: string; actor: "agent" | "you" | "expert"; text: string }[];
  stage?: Parameters<typeof RunStatusPill>[0]["stage"];
}

const t0 = "2027-01-20T09:00:00.000Z";
const EXAMPLES: Case[] = [
  {
    id: "ex-1",
    title: "Foreigner ID card (TIE)",
    form: "EX-17",
    applicant: "Example applicant A",
    status: "Waiting for review",
    example: true,
    fields: [
      { label: "Full name", value: "Example Applicant A", source: "From profile" },
      { label: "Passport number", value: "X0000001", source: "From profile" },
      { label: "Nationality", value: "Mexican", source: "From profile" },
      { label: "Street address in Madrid", value: "Calle de Ejemplo 1, 28015", source: "Entered by user" },
    ],
    docs: [
      { label: "Valid passport", ready: true },
      { label: "Passport-size photo", ready: true },
      { label: "Student visa (copy)", ready: true },
      { label: "Proof of address", ready: false },
    ],
    slot: "Comisaría de Policía Nacional – Aluche",
    fee: "Modelo 790 · 012",
    timeline: [
      { ts: t0, actor: "agent", text: "Pre-filled 9 of 12 fields of EX-17 from the profile." },
      { ts: t0, actor: "agent", text: "Checked the wallet: 3 of 4 documents ready." },
    ],
  },
  {
    id: "ex-2",
    title: "Study stay extension",
    form: "EX-00",
    applicant: "Example applicant B",
    status: "Flagged: permit expires soon",
    example: true,
    fields: [
      { label: "Full name", value: "Example Applicant B", source: "From profile" },
      { label: "Passport number", value: "X0000002", source: "From profile" },
      { label: "Institution", value: "Example University", source: "From profile" },
      { label: "Planned stay", value: "2 more semesters", source: "From profile" },
    ],
    docs: [
      { label: "Valid passport", ready: true },
      { label: "Current TIE / residence card", ready: true },
      { label: "Enrolment letter", ready: true },
      { label: "Proof of funds", ready: true },
    ],
    fee: "Modelo 790",
    timeline: [{ ts: t0, actor: "agent", text: "Flagged for expert review: the current permit expires in less than 60 days." }],
  },
];

function nameKey(s: string) {
  return s;
}

export default function ExpertConsole() {
  const { runs, docs, checklist, expertApprove, expertRequestChanges } = useApp();
  const live = Object.values(runs).filter((r) => r.stage === "expert_review" || r.stage === "ready_for_review");
  const liveCases: Case[] = live.map((r) => {
    const task = checklist.find((t) => t.id === r.taskId);
    const pb = getPlaybook(r.taskId, task);
    return {
      id: r.taskId,
      title: r.taskTitle,
      form: r.formCode,
      applicant: r.applicant,
      status: r.stage === "expert_review" ? "Waiting for review" : "Ready for signature",
      example: false,
      fields: pb.fields.map((d) => ({ label: d.label, value: r.fields[d.key]?.value || "—", source: r.fields[d.key]?.source === "profile" ? "From profile" : "Entered by user" })),
      docs: pb.docs.map((d) => ({ label: d.label, ready: docState(d, docs, checklist).ready })),
      slot: r.slot ? `${formatSlot(r.slot)} · ${r.slot.office}` : undefined,
      fee: pb.fee.code ?? pb.fee.label,
      timeline: r.timeline,
      stage: r.stage,
    };
  });
  const [exDecisions, setExDecisions] = useState<Record<string, string>>({});
  const cases = [...liveCases, ...EXAMPLES.filter((e) => !exDecisions[e.id])];
  const [sel, setSel] = useState<string | null>(null);
  const [note, setNote] = useState("");
  const cur = cases.find((c) => c.id === sel) ?? cases[0];

  const decide = (kind: "approve" | "changes") => {
    if (!cur) return;
    if (kind === "changes" && !note.trim()) return;
    if (cur.example) setExDecisions({ ...exDecisions, [cur.id]: kind });
    else if (kind === "approve") expertApprove(cur.id, note.trim() || undefined);
    else expertRequestChanges(cur.id, note.trim());
    setNote("");
    setSel(null);
  };

  return (
    <main className="min-h-screen bg-bg-2">
      <header className="sticky top-0 z-10 border-b border-line bg-paper/90 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-5">
          <p className="text-[15px] font-semibold tracking-tight">
            Nomad <span className="font-normal text-ink-3">· Expert console</span>
          </p>
          <Link href="/" className="font-mono text-[11px] text-ink-3 hover:text-ink">
            Back to Nomad
          </Link>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-5 py-8">
        <h1 className="display text-[32px] lg:text-[44px]">Agents do the work. You sign off.</h1>
        <p className="mt-2 max-w-[60ch] text-[14.5px] text-ink-2">
          Review what the agent prepared, check the form and documents, then approve or ask for changes. Cases come from the same browser as the student app (demo).
        </p>

        <div className="mt-8 grid gap-6 lg:grid-cols-[320px_minmax(0,1fr)]">
          <section aria-label="Queue">
            <h2 className="eyebrow mb-3">Queue · {cases.length}</h2>
            {cases.length === 0 ? (
              <p className="card p-4 text-[13.5px] text-ink-2">Queue is empty.</p>
            ) : (
              <ul className="card divide-y divide-line overflow-hidden">
                {cases.map((c) => (
                  <li key={c.id}>
                    <button onClick={() => setSel(c.id)} aria-current={cur?.id === c.id} className={`w-full px-4 py-3.5 text-left transition ${cur?.id === c.id ? "bg-accent-soft" : "hover:bg-hover"}`}>
                      <span className="flex items-center justify-between gap-2">
                        <span className="truncate text-[14px] font-semibold">{c.title}</span>
                        {c.example && <span className="chip shrink-0 border-line text-ink-3">Example</span>}
                      </span>
                      <span className="mt-0.5 block font-mono text-[10.5px] text-ink-3">
                        {c.form} · {c.applicant}
                      </span>
                      <span className="mt-0.5 block text-[12px] text-ink-2">{c.status}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
            {liveCases.length === 0 && <p className="mt-3 text-[12px] text-ink-3">No live cases yet. Start a procedure in Autopilot with First Class and it shows up here. The two cases above are examples.</p>}
          </section>

          {cur && (
            <section className="space-y-5" aria-label="Case">
              <div className="card p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="eyebrow">{cur.form}</p>
                    <h2 className="mt-1 text-[22px] font-semibold tracking-tight">{cur.title}</h2>
                    <p className="text-[13px] text-ink-3">{cur.applicant}</p>
                  </div>
                  {cur.example ? <span className="chip border-line text-ink-3">Example</span> : cur.stage && <RunStatusPill stage={cur.stage} />}
                </div>
                <dl className="mt-4 divide-y divide-line border-t border-line">
                  {cur.fields.map((f) => (
                    <div key={f.label} className="grid grid-cols-[1fr_auto] gap-x-4 py-2.5 sm:grid-cols-[200px_1fr_auto]">
                      <dt className="text-[12.5px] text-ink-3">{f.label}</dt>
                      <dd className="min-w-0 truncate text-[14px] font-semibold sm:col-start-2">{nameKey(f.value)}</dd>
                      <span className="font-mono text-[10.5px] text-ink-3">{f.source}</span>
                    </div>
                  ))}
                </dl>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div className="card p-5">
                  <h3 className="eyebrow">Documents</h3>
                  <ul className="mt-3 space-y-2">
                    {cur.docs.map((d) => (
                      <li key={d.label} className="flex items-center gap-2 text-[13.5px]">
                        <span className={`grid h-4 w-4 place-items-center rounded-full ${d.ready ? "bg-ok-soft text-ok" : "border border-stamp/40"}`}>{d.ready && <Check size={10} strokeWidth={3} />}</span>
                        <span className={d.ready ? "" : "text-stamp"}>{d.label}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="card p-5">
                  <h3 className="eyebrow">Appointment and fee</h3>
                  <p className="mt-3 text-[13.5px]">{cur.slot ?? "No appointment chosen"}</p>
                  <p className="mt-2 font-mono text-[12px] text-ink-2">{cur.fee}</p>
                </div>
              </div>

              <div className="card p-5">
                <h3 className="eyebrow">Agent work log</h3>
                <div className="mt-4">
                  <Timeline entries={cur.timeline} />
                </div>
              </div>

              <div className="card p-5">
                <label htmlFor="note" className="eyebrow">
                  Note for the student
                </label>
                <textarea
                  id="note"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  rows={3}
                  placeholder="Required if you ask for changes"
                  className="mt-2 w-full rounded-lg border border-line bg-card px-3 py-2 text-[14px] outline-none focus-visible:border-accent"
                />
                <div className="mt-3 flex flex-wrap gap-2">
                  <button className="btn-primary" onClick={() => decide("approve")}>
                    Approve
                  </button>
                  <button className="btn-ghost" disabled={!note.trim()} onClick={() => decide("changes")}>
                    Request changes
                  </button>
                </div>
                <p className="mt-3 font-mono text-[10.5px] text-ink-3">Sandbox · nothing is sent to any authority. The student still has to sign.</p>
              </div>
            </section>
          )}
        </div>
      </div>
    </main>
  );
}
