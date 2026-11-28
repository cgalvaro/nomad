"use client";

import Link from "next/link";
import { useState } from "react";
import { Check, CircleCheck, PencilLine, UserRound } from "lucide-react";
import { BankCard, Documents, Padron, Passport, ResidenceCard, Visa } from "@/components/illustrations";
import { H2, Page, PageHead, fieldCls, useQueryId } from "@/components/b2b/kit";
import { caseHref, useExpertCases } from "@/components/b2b/expert/model";
import RunStatusPill from "@/components/autopilot/RunStatusPill";
import Timeline from "@/components/autopilot/Timeline";
import { useSession } from "@/lib/session";

const docArt = (label: string) => {
  const l = label.toLowerCase();
  if (l.includes("passport") && !l.includes("photo")) return Passport;
  if (l.includes("visa")) return Visa;
  if (l.includes("address")) return Padron;
  if (l.includes("tie") || l.includes("residence")) return ResidenceCard;
  if (l.includes("funds") || l.includes("bank")) return BankCard;
  return Documents;
};

export default function CasePage() {
  const id = useQueryId();
  const { session } = useSession();
  const { cases, decisions, decide, loaded } = useExpertCases();
  const [note, setNote] = useState("");
  const [justDecided, setJustDecided] = useState<{ kind: "approve" | "changes"; example: boolean } | null>(null);
  const cur = cases.find((c) => c.id === id);
  const done = id ? decisions[id] : undefined;
  const nextCase = cases.find((c) => c.id !== id);

  if (!loaded) return <Page />;

  if (!cur) {
    const d = done;
    return (
      <Page narrow>
        <PageHead
          crumbs={[{ label: "Queue", href: "/expert" }, { label: d ? d.title : "Case" }]}
          title={d ? (d.kind === "approve" ? "Approved" : "Sent back with changes") : "That case is not in the queue"}
          lead={
            d
              ? `${d.title} (${d.form}) for ${d.applicant}. ${d.kind === "approve" ? (d.example ? "Example case, nothing changes for a traveller." : "The traveller can now sign.") : d.example ? "Example case." : "It went back to the traveller."}`
              : "It may have been decided already, or the traveller withdrew it."
          }
          actions={
            <>
              {nextCase && (
                <Link href={caseHref(nextCase.id)} className="btn btn-primary">
                  Next case
                </Link>
              )}
              <Link href="/expert" className="btn btn-ghost">
                Back to the queue
              </Link>
            </>
          }
        />
        {justDecided && <CircleCheck className="text-ok" aria-hidden />}
      </Page>
    );
  }

  const go = (kind: "approve" | "changes") => {
    if (kind === "changes" && !note.trim()) return;
    decide(cur, kind, note, session?.userName);
    setJustDecided({ kind, example: cur.example });
    setNote("");
  };

  return (
    <Page>
      <PageHead
        crumbs={[{ label: "Queue", href: "/expert" }, { label: cur.title }]}
        title={cur.title}
        lead={
          <span className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[15px]">
            <span className="font-mono text-[13.5px] text-muted">{cur.form}</span>
            <span>{cur.applicant}</span>
            {!cur.example && cur.stage && <RunStatusPill stage={cur.stage} />}
            {cur.example && <span className="text-muted">Example case</span>}
          </span>
        }
      />

      <div className="grid gap-14 xl:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] xl:gap-16">
        <div className="space-y-12">
          <section>
            <H2>The form</H2>
            <div className="rounded-[24px] bg-gradient-to-br from-accent-soft to-sunk p-3 sm:p-4">
              <dl className="rounded-[18px] bg-card p-5 shadow-[var(--shadow)] sm:p-7">
                {cur.fields.map((f) => (
                  <div key={f.label} className="grid gap-x-6 border-b border-line py-3 last:border-0 sm:grid-cols-[200px_1fr]">
                    <dt className="text-[13.5px] text-muted">{f.label}</dt>
                    <dd className="min-w-0 text-[15.5px] font-medium text-ink">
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
            <p className="mt-2 text-[13px] text-muted">The small icon after each value shows whether it came from the traveller&apos;s profile or was typed in by them.</p>
          </section>

          <section>
            <H2>What the agent did</H2>
            <Timeline entries={cur.timeline} />
          </section>
        </div>

        <div className="space-y-12">
          <section>
            <H2>Documents</H2>
            <ul>
              {cur.docs.map((d) => {
                const Art = docArt(d.label);
                return (
                  <li key={d.label} className="flex items-center gap-3.5 border-b border-line py-3 last:border-0">
                    <Art size={42} className={d.ready ? "" : "opacity-50 grayscale"} />
                    <span className="min-w-0 flex-1">
                      <span className="block text-[14.5px] font-medium text-ink">{d.label}</span>
                      <span className="block text-[13px] text-muted">{d.ready ? "In the traveller's wallet" : "Missing from the wallet, ask the traveller to add it"}</span>
                    </span>
                    {d.ready && <Check size={16} className="shrink-0 text-ok" strokeWidth={2.8} />}
                  </li>
                );
              })}
            </ul>
          </section>

          <section>
            <H2>Appointment and fee</H2>
            <p className="text-[15.5px] font-medium text-ink">{cur.slot ?? (cur.noAppointment ? "No appointment needed" : "No appointment chosen yet")}</p>
            <p className="mt-1 text-[14.5px] text-ink-2">{cur.fee}</p>
          </section>

          <section>
            <label htmlFor="note" className="font-display text-[22px] font-semibold tracking-[-0.03em] text-ink">
              Decision
            </label>
            <textarea id="note" value={note} onChange={(e) => setNote(e.target.value)} rows={3} placeholder="Note for the traveller. Required if you ask for changes." className={`${fieldCls} mt-3`} />
            <div className="mt-4 flex flex-wrap gap-3">
              <button className="btn btn-primary" onClick={() => go("approve")}>
                Approve
              </button>
              <button className="btn btn-ghost" disabled={!note.trim()} onClick={() => go("changes")}>
                Request changes
              </button>
            </div>
            <p className="mt-3 text-[13px] text-muted">Your decision is saved with your name and the time, and appears under Decided.</p>
          </section>
        </div>
      </div>
    </Page>
  );
}
