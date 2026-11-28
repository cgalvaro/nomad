"use client";

import { useEffect, useState } from "react";
import { Check, CircleCheck, PencilLine, UserRound } from "lucide-react";
import PublicHeader from "@/components/b2b/PublicHeader";
import { StatusText } from "@/components/ui";
import { B2BHero } from "@/components/b2b/Hero";
import { ApprovedStamp, BankCard, Documents, Padron, Passport, ResidenceCard, Visa } from "@/components/illustrations";
import { getDestination } from "@/lib/content";
import { useApp } from "@/lib/store";
import { docState, feeRequired, formatSlot, getPlaybook } from "@/lib/autopilot";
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
  noAppointment?: boolean;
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
    fee: "Modelo 790, código 012",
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

interface Decision {
  caseId: string;
  kind: "approve" | "changes";
  note: string;
  at: string;
  title: string;
  form: string;
  applicant: string;
  example: boolean;
}
const DECISIONS_KEY = "nomad-expert-decisions";

export default function ExpertConsole() {
  const { profile, runs, docs, checklist, expertApprove, expertRequestChanges } = useApp();
  const dest = profile ? getDestination(profile.destinationId) : null;
  const place = dest ? { city: dest.city, country: dest.country } : undefined;
  const live = Object.values(runs).filter((r) => (r.stage === "expert_review" || r.stage === "ready_for_review") && r.expert?.decision !== "approved");
  const liveCases: Case[] = live.map((r) => {
    const task = checklist.find((t) => t.id === r.taskId);
    const pb = getPlaybook(r.taskId, task, place);
    return {
      id: r.taskId,
      title: r.taskTitle,
      form: r.formCode,
      applicant: r.applicant,
      status: r.stage === "expert_review" ? "Waiting for review" : "Ready for signature",
      example: false,
      fields: pb.fields.map((d) => ({ label: d.label, value: r.fields[d.key]?.value || "—", source: r.fields[d.key]?.source === "profile" ? "From profile" : "Entered by user" })),
      docs: pb.docs.map((d) => ({ label: d.label, ready: docState(d, docs, checklist).ready })),
      slot: r.slot ? `${formatSlot(r.slot)}, ${r.slot.office}` : undefined,
      noAppointment: !pb.appointment,
      fee: feeRequired(pb) ? `${pb.fee.code}, ${r.feeStatus === "paid" ? "paid" : "not paid yet"}` : "No fee",
      timeline: r.timeline,
      stage: r.stage,
    };
  });
  const [decisions, setDecisions] = useState<Record<string, Decision>>({});
  const [loaded, setLoaded] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  useEffect(() => {
    try {
      const raw = localStorage.getItem(DECISIONS_KEY);
      if (raw) setDecisions(JSON.parse(raw));
    } catch {}
    setLoaded(true);
  }, []);
  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(DECISIONS_KEY, JSON.stringify(decisions));
    } catch {}
  }, [decisions, loaded]);
  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(null), 6000);
    return () => clearTimeout(id);
  }, [toast]);
  const examples = EXAMPLES.filter((e) => !decisions[e.id]);
  const cases = [...liveCases, ...examples];
  const decided = Object.values(decisions).sort((a, b) => b.at.localeCompare(a.at));
  const todayKey = new Date().toDateString();
  const decidedToday = decided.filter((d) => new Date(d.at).toDateString() === todayKey).length;
  const [sel, setSel] = useState<string | null>(null);
  const [note, setNote] = useState("");
  const cur = cases.find((c) => c.id === sel) ?? cases[0];

  const decide = (kind: "approve" | "changes") => {
    if (!cur) return;
    if (kind === "changes" && !note.trim()) return;
    const d: Decision = { caseId: cur.id, kind, note: note.trim(), at: new Date().toISOString(), title: cur.title, form: cur.form, applicant: cur.applicant, example: cur.example };
    setDecisions((x) => ({ ...x, [cur.id]: d }));
    if (!cur.example) {
      if (kind === "approve") expertApprove(cur.id, d.note || undefined);
      else expertRequestChanges(cur.id, d.note);
    }
    setToast(kind === "approve" ? `Approved ${cur.title} (${cur.form}). ${cur.example ? "Example case, nothing changes for a student." : "The student can now sign."}` : `Changes requested on ${cur.title} (${cur.form}). ${cur.example ? "Example case." : "It went back to the student."}`);
    setNote("");
    setSel(null);
  };

  const docArt = (label: string) => {
    const l = label.toLowerCase();
    if (l.includes("passport") && !l.includes("photo")) return Passport;
    if (l.includes("visa")) return Visa;
    if (l.includes("address")) return Padron;
    if (l.includes("tie") || l.includes("residence")) return ResidenceCard;
    if (l.includes("funds") || l.includes("bank")) return BankCard;
    return Documents;
  };

  return (
    <main className="min-h-screen bg-paper">
      <PublicHeader current="expert" />
      <B2BHero
        eyebrow="Expert console"
        title="Agents do the work. You sign off."
        lead="Review what the agent prepared, check the form and the documents, then approve or ask for changes. Cases come from the same browser as the student app."
        art={<ApprovedStamp size={260} />}
        kpis={[
          { label: "Cases waiting", to: cases.length, note: `${liveCases.length} from live students, ${examples.length} ${examples.length === 1 ? "example" : "examples"}` },
          { label: "Decided today", to: decidedToday, note: decided.length > decidedToday ? `${decided.length} in total` : undefined },
          { label: "Live cases", to: liveCases.length },
        ]}
        disclosure="This is a sandbox. Nothing is sent to any authority, and the student still has to sign."
      />

      <div className="mx-auto max-w-6xl px-4 py-14 lg:px-8 lg:py-20">
        <div className="grid gap-14 lg:grid-cols-[300px_minmax(0,1fr)] lg:gap-20">
          <section aria-label="Queue" className="lg:row-span-2">
            <h2 className="font-display text-[24px] font-semibold tracking-[-0.035em] text-ink">Queue</h2>
            {cases.length === 0 ? (
              <p className="mt-3 text-[15px] text-ink-2">The queue is empty.</p>
            ) : (
              <ul className="mt-3">
                {cases.map((c) => {
                  const on = cur?.id === c.id;
                  return (
                    <li key={c.id} className="border-b border-line last:border-0">
                      <button onClick={() => setSel(c.id)} aria-current={on} className={`-mx-3 w-[calc(100%+1.5rem)] rounded-2xl px-3 py-3.5 text-left transition ${on ? "bg-accent-soft" : "hover:bg-hover"}`}>
                        <span className="block text-[15.5px] font-semibold text-ink">{c.title}</span>
                        <span className="mt-0.5 block text-[13.5px] text-muted">
                          {c.applicant}, form {c.form}
                        </span>
                        <span className="mt-1 block text-[13.5px] text-ink-2">{c.example ? `${c.status} (example)` : c.status}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
            {liveCases.length === 0 && (
              <p className="mt-3 text-[13.5px] leading-relaxed text-muted">
                No live cases yet. Start a procedure in Autopilot with First Class and it shows up here.
                {examples.length > 0 ? ` ${examples.length === 1 ? "The case above is an example." : `The ${examples.length} cases above are examples.`}` : " The example cases are all decided."}
              </p>
            )}

            {decided.length > 0 && (
              <div className="mt-12">
                <h2 className="font-display text-[24px] font-semibold tracking-[-0.035em] text-ink">Decided</h2>
                <ul className="mt-3">
                  {decided.map((d) => (
                    <li key={d.caseId} className="border-b border-line py-3.5 last:border-0">
                      <span className="flex items-center justify-between gap-2">
                        <span className="truncate text-[15px] font-semibold text-ink">{d.title}</span>
                        <StatusText tone={d.kind === "approve" ? "ok" : "warn"}>{d.kind === "approve" ? "Approved" : "Changes asked"}</StatusText>
                      </span>
                      <span className="mt-0.5 block text-[13.5px] text-muted">
                        {d.applicant}{d.example ? " (example)" : ""}, {new Date(d.at).toLocaleString("en-GB", { weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" })}
                      </span>
                      {d.note && <span className="mt-1 block text-[14px] text-ink-2">&ldquo;{d.note}&rdquo;</span>}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </section>

          {toast && (
            <p role="status" className="flex items-start gap-2.5 text-[15px] leading-snug text-ink">
              <CircleCheck size={18} className="mt-0.5 shrink-0 text-ok" /> {toast}
            </p>
          )}
          {cur && (
            <section className="space-y-14" aria-label="Case">
              <div>
                <div className="flex flex-wrap items-end justify-between gap-3">
                  <div>
                    <p className="text-[14px] text-muted">Form {cur.form}</p>
                    <h2 className="font-display mt-1 text-[34px] font-semibold leading-tight tracking-[-0.04em] text-ink sm:text-[42px]">{cur.title}</h2>
                    <p className="text-[15px] text-ink-2">{cur.applicant}</p>
                  </div>
                  {!cur.example && cur.stage && <RunStatusPill stage={cur.stage} />}
                </div>

                {/* the form, as one document-like sheet */}
                <div className="mt-8 rounded-[28px] bg-gradient-to-br from-accent-soft to-sunk p-3 sm:p-5">
                  <dl className="rounded-[20px] bg-card p-6 shadow-[var(--shadow)] sm:p-8">
                    {cur.fields.map((f) => (
                      <div key={f.label} className="grid gap-x-6 border-b border-line py-3.5 last:border-0 sm:grid-cols-[210px_1fr]">
                        <dt className="text-[14px] text-muted">{f.label}</dt>
                        <dd className="min-w-0 text-[16px] font-medium text-ink">
                          {f.value}
                          <span className="ml-2 inline-flex items-center gap-1 align-middle text-[12.5px] font-normal text-muted" title={f.source}>
                            {f.source === "From profile" ? <UserRound size={12} aria-hidden /> : <PencilLine size={12} aria-hidden />}
                            <span className="sr-only">{f.source}</span>
                          </span>
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>
                <p className="mt-2 text-[13px] text-muted">The small icon after each value shows whether it came from the student&apos;s profile or was typed in by them.</p>
              </div>

              <div className="grid gap-12 sm:grid-cols-2">
                <div>
                  <h3 className="font-display text-[22px] font-semibold tracking-[-0.03em] text-ink">Documents</h3>
                  <ul className="mt-3">
                    {cur.docs.map((d) => {
                      const Art = docArt(d.label);
                      return (
                        <li key={d.label} className="flex items-center gap-3.5 border-b border-line py-3 last:border-0">
                          <Art size={44} className={d.ready ? "" : "opacity-50 grayscale"} />
                          <span className="min-w-0 flex-1">
                            <span className="block text-[15px] font-medium text-ink">{d.label}</span>
                            <span className="block text-[13.5px] text-muted">{d.ready ? "In the student's wallet" : "Missing from the wallet, ask the student to add it"}</span>
                          </span>
                          {d.ready && <Check size={16} className="shrink-0 text-ok" strokeWidth={2.8} />}
                        </li>
                      );
                    })}
                  </ul>
                </div>
                <div>
                  <h3 className="font-display text-[22px] font-semibold tracking-[-0.03em] text-ink">Appointment and fee</h3>
                  <p className="mt-3 text-[16px] font-medium text-ink">{cur.slot ?? (cur.noAppointment ? "No appointment needed" : "No appointment chosen yet")}</p>
                  <p className="mt-1 text-[15px] text-ink-2">{cur.fee}</p>
                </div>
              </div>

              <div>
                <h3 className="font-display text-[22px] font-semibold tracking-[-0.03em] text-ink">What the agent did</h3>
                <div className="mt-4">
                  <Timeline entries={cur.timeline} />
                </div>
              </div>

              <div>
                <label htmlFor="note" className="font-display text-[22px] font-semibold tracking-[-0.03em] text-ink">
                  Note for the student
                </label>
                <textarea
                  id="note"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  rows={3}
                  placeholder="Required if you ask for changes"
                  className="field-soft mt-3 w-full px-4 py-3 text-[15px] outline-none focus-visible:shadow-[0_0_0_2px_var(--accent)]"
                />
                <div className="mt-4 flex flex-wrap gap-3">
                  <button className="btn-primary" onClick={() => decide("approve")}>
                    Approve
                  </button>
                  <button className="btn-ghost" disabled={!note.trim()} onClick={() => decide("changes")}>
                    Request changes
                  </button>
                </div>
              </div>
            </section>
          )}
        </div>
      </div>
    </main>
  );
}
