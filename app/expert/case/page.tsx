"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { CircleCheck, PencilLine, UserRound } from "lucide-react";
import { BankCard, Documents, Padron, Passport, ResidenceCard, Visa } from "@/components/illustrations";
import { H2, Page, PageHead, fieldCls, useQueryId } from "@/components/b2b/kit";
import { caseHref, useExpertCases } from "@/components/b2b/expert/model";
import Conversation from "@/components/b2b/expert/Conversation";
import RunStatusPill from "@/components/autopilot/RunStatusPill";
import Timeline from "@/components/autopilot/Timeline";
import { useSession } from "@/lib/session";
import { useApp } from "@/lib/store";
import { getDestination } from "@/lib/content";
import { docState, getPlaybook } from "@/lib/autopilot";
import { ensureExampleDocs, formatSize, matchRecord, useDocuments, type DocRecord } from "@/lib/documents";
import DocViewer from "@/components/documents/DocViewer";
import { DocStatusText, DocThumb } from "@/components/documents/parts";
import { StatusText } from "@/components/ui";

const docArt = (label: string) => {
  const l = label.toLowerCase();
  if (l.includes("passport") && !l.includes("photo")) return Passport;
  if (l.includes("visa")) return Visa;
  if (l.includes("address")) return Padron;
  if (l.includes("tie") || l.includes("residence")) return ResidenceCard;
  if (l.includes("funds") || l.includes("bank")) return BankCard;
  return Documents;
};

/** One document of the applicant: preview, status, and the expert's two answers. */
function ExpertDoc({ label, rec, ready, onGood, onAsk }: { label: string; rec?: DocRecord; ready: boolean; onGood: () => void; onAsk: (reason: string) => void }) {
  const Art = docArt(label);
  const [open, setOpen] = useState(false);
  const [asking, setAsking] = useState(false);
  const [reason, setReason] = useState("");
  return (
    <li className="border-b border-line py-4 last:border-0">
      <div className="flex items-center gap-3.5">
        {rec ? (
          <button onClick={() => setOpen(true)} aria-label={`Open ${label}`} className="shrink-0">
            <DocThumb doc={rec} size={56} />
          </button>
        ) : (
          <Art size={48} className={ready ? "" : "opacity-50 grayscale"} />
        )}
        <span className="min-w-0 flex-1">
          <span className="block text-[14.5px] font-medium text-ink">{label}</span>
          {rec ? (
            <>
              <span className="block truncate text-[13px] text-muted">
                {rec.fileName}, {formatSize(rec.size)}
              </span>
              <span className="mt-0.5 block">
                <DocStatusText doc={rec} />
              </span>
            </>
          ) : (
            <span className="block text-[13px] text-muted">{ready ? "In the wallet, no file attached" : "Not uploaded yet, ask the traveller to add it"}</span>
          )}
        </span>
      </div>
      {rec?.status === "needs_attention" && rec.reason && <p className="mt-2 pl-[70px] text-[13.5px] text-ink-2">{rec.reason}</p>}
      {rec && rec.status !== "uploaded" && rec.status !== "checking" && (
        <div className="mt-2.5 pl-[70px]">
          {asking ? (
            <div>
              <label className="text-[13px] text-muted" htmlFor={`why-${label}`}>
                What is wrong with it? The traveller sees this.
              </label>
              <input id={`why-${label}`} value={reason} onChange={(e) => setReason(e.target.value)} className={`${fieldCls} mt-1.5`} placeholder="For example: the photo is cut off at the edges" autoFocus />
              <div className="mt-2.5 flex flex-wrap items-center gap-4 text-[13.5px]">
                <button
                  className="font-semibold text-accent underline-offset-4 hover:underline disabled:opacity-40"
                  disabled={!reason.trim()}
                  onClick={() => {
                    onAsk(reason.trim());
                    setAsking(false);
                    setReason("");
                  }}
                >
                  Send it back
                </button>
                <button className="text-muted hover:text-ink" onClick={() => setAsking(false)}>
                  Cancel
                </button>
                <span className="text-[12.5px] text-muted">This sends the whole case back to the traveller.</span>
              </div>
            </div>
          ) : (
            <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-[13.5px] font-semibold">
              <button className="text-accent underline-offset-4 hover:underline" onClick={() => setOpen(true)}>
                Open
              </button>
              {!(rec.status === "verified" && rec.reviewedBy) && (
                <button className="text-accent underline-offset-4 hover:underline" onClick={onGood}>
                  Looks good
                </button>
              )}
              <button className="text-muted underline-offset-4 hover:text-ink hover:underline" onClick={() => setAsking(true)}>
                Ask for a new one
              </button>
            </div>
          )}
        </div>
      )}
      <DocViewer doc={open ? (rec ?? null) : null} title={label} onClose={() => setOpen(false)} />
    </li>
  );
}

export default function CasePage() {
  const id = useQueryId();
  const { session } = useSession();
  const { cases, decisions, decide, loaded } = useExpertCases();
  const [note, setNote] = useState("");
  const [justDecided, setJustDecided] = useState<{ kind: "approve" | "changes"; example: boolean } | null>(null);
  const cur = cases.find((c) => c.id === id);
  const done = id ? decisions[id] : undefined;
  const nextCase = cases.find((c) => c.id !== id);

  /* The applicant's files: a live case reads this browser's wallet; the example cases carry generated specimens. */
  const { profile, checklist, docs: walletDocs } = useApp();
  const store = useDocuments(cur?.example ? `example:${cur.id}` : undefined);
  useEffect(() => {
    if (cur?.example) void ensureExampleDocs(cur.id, cur.docs.map((d) => d.label), cur.docs.map((d) => d.ready));
  }, [cur?.id, cur?.example]); // eslint-disable-line react-hooks/exhaustive-deps
  const entries = (() => {
    if (!cur) return [];
    if (cur.example) return cur.docs.map((d) => ({ label: d.label, rec: store.get(d.label), ready: d.ready, type: d.label }));
    const dest = profile ? getDestination(profile.destinationId) : null;
    const pb = getPlaybook(cur.id, checklist.find((t) => t.id === cur.id), dest ? { city: dest.city, country: dest.country } : undefined);
    return pb.docs.map((d) => {
      const st = docState(d, walletDocs, checklist);
      const rec = matchRecord(d, store.docs);
      return { label: d.label, rec, ready: st.ready, type: rec?.docType ?? st.walletName };
    });
  })();
  const by = session?.userName ?? "Expert";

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
              {entries.map((e) => (
                <ExpertDoc
                  key={e.label}
                  label={e.label}
                  rec={e.rec}
                  ready={e.ready}
                  onGood={() => e.rec && store.review(e.rec.id, "ok", "", by)}
                  onAsk={(reason) => {
                    if (!e.rec) return;
                    store.review(e.rec.id, "ask", `${by} asked for a new one: ${reason}`, by);
                    decide(cur, "changes", `New file needed for ${e.label}: ${reason}`, by);
                    setJustDecided({ kind: "changes", example: cur.example });
                  }}
                />
              ))}
            </ul>
            {entries.some((e) => e.rec?.specimen) && <p className="mt-3 text-[13px] text-muted">Some files are generated demo specimens, marked as such on the image.</p>}
          </section>

          <Conversation
            cur={cur}
            docs={entries.map((e) => ({ label: e.label, hasFile: !!e.rec }))}
            onAskDocument={(label, reason) => {
              const rec = entries.find((e) => e.label === label)?.rec;
              if (rec) store.review(rec.id, "ask", `${by} asked for a new one: ${reason}`, by);
            }}
          />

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
