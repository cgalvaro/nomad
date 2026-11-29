"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { Bell, Check, FileCheck2, PenLine, Send } from "lucide-react";
import Mono from "@/components/b2b/Mono";
import { H2, Page, PageHead, useQueryId } from "@/components/b2b/kit";
import { PERMITS, RISK_LABEL, RISK_TONE, docsOf, fmt, inDays, preparedOf, rel, riskOf, signedOf, useEmployees } from "@/components/b2b/employer/model";
import { StatusText } from "@/components/ui";
import { useSession } from "@/lib/session";
import { demoFile, readRequests, uploadDocument, useDocuments, writeRequest } from "@/lib/documents";
import DocSlot from "@/components/documents/DocSlot";
import { Spinner } from "@/components/documents/parts";
import { docIllustration } from "@/components/autopilot/helpers";

/** How long the demo employee takes to answer a request. */
const ANSWER_MS = 6000;

export default function PersonPage() {
  const id = useQueryId();
  const router = useRouter();
  const { session } = useSession();
  const { emps, ready, patch, remove } = useEmployees();
  const [toast, setToast] = useState("");
  const e = emps.find((x) => x.id === id);
  // The employee's files are kept under their own owner, apart from any traveller account.
  const owner = e ? `employee:${e.id}` : null;
  const store = useDocuments(owner);
  const [reqs, setReqs] = useState<Record<string, string>>({});
  const arriving = useRef(new Set<string>());
  useEffect(() => setReqs(readRequests()), []);

  const flash = useCallback((t: string) => {
    setToast(t);
    window.setTimeout(() => setToast(""), 4000);
  }, []);

  /** The simulated employee answers a request with a demo file a few seconds later, even if HR left the page and came back. */
  const empId = e?.id;
  const empName = e?.name;
  const missingKey = e ? docsOf(e).filter((d) => !d.received).map((d) => d.label).join("|") : "";
  useEffect(() => {
    if (!owner || !empName) return;
    const timers: number[] = [];
    for (const label of missingKey ? missingKey.split("|") : []) {
      const asked = reqs[`${owner}|${label}`];
      if (!asked || store.get(label) || arriving.current.has(label)) continue;
      const wait = Math.max(0, new Date(asked).getTime() + ANSWER_MS - Date.now());
      timers.push(
        window.setTimeout(async () => {
          if (arriving.current.has(label)) return;
          arriving.current.add(label);
          const f = await demoFile(label, empName);
          if (f) await uploadDocument(label, f, owner);
          writeRequest(owner, label, false);
          setReqs(readRequests());
          arriving.current.delete(label);
          flash(`${empName.split(" ")[0]} sent ${label.toLowerCase()}.`);
        }, wait),
      );
    }
    return () => timers.forEach((t) => window.clearTimeout(t));
  }, [owner, empName, missingKey, reqs, store, flash]);

  // A verified file counts as received.
  useEffect(() => {
    if (!e || !empId) return;
    for (const d of docsOf(e)) if (!d.received && store.get(d.label)?.status === "verified") patch(empId, (x) => ({ ...x, docs: { ...x.docs, [d.label]: true } }));
  }, [store.docs]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!ready) return <Page />;
  if (!e)
    return (
      <Page narrow>
        <PageHead crumbs={[{ label: "People", href: "/employer/people" }, { label: "Not found" }]} title="We could not find that person" lead="They may have been removed from this workspace." actions={<Link href="/employer/people" className="btn btn-primary">Back to people</Link>} />
      </Page>
    );

  const permit = PERMITS[e.permit];
  const r = riskOf(e);
  const docs = docsOf(e);
  const missing = docs.filter((d) => !d.received);
  const signed = signedOf(e);
  const prepared = preparedOf(e);
  const first = e.name.split(" ")[0];

  const sign = () => {
    patch(e.id, (x) => ({ ...x, hrSigned: { by: session?.userName ?? "HR", at: new Date().toISOString() }, stage: Math.max(x.stage, Math.min(3, permit.steps.length - 1)), nextDate: inDays(14) }));
    flash("Signed. Nomad will submit the file once you confirm the final check, and keep the deadline.");
  };

  return (
    <Page>
      <PageHead
        crumbs={[{ label: "Overview", href: "/employer" }, { label: "People", href: "/employer/people" }, { label: e.name }]}
        title={
          <span className="flex items-center gap-4">
            <Mono name={e.name} size={64} />
            <span>
              {e.name}
              <span className="mt-1 block text-[16px] font-normal tracking-normal text-muted">
                {e.role}, {e.nationality}
              </span>
            </span>
          </span>
        }
        lead={
          <>
            <StatusText tone={RISK_TONE[r.level]}>{RISK_LABEL[r.level]}</StatusText>
            <span className="ml-3 text-muted">{r.reason}</span>
          </>
        }
      />
      {e.note && <p className="-mt-4 mb-10 max-w-[62ch] text-[15.5px] leading-relaxed text-ink">{e.note}</p>}
      {toast && (
        <p role="status" className="mb-8 flex items-start gap-2 text-[15px] text-ink">
          <Check size={18} className="mt-0.5 shrink-0 text-ok" /> {toast}
        </p>
      )}

      <div className="grid gap-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:gap-16">
        {/* left: the permit timeline */}
        <section>
          <H2>{permit.label}</H2>
          <ol>
            {permit.steps.map((s, i) => {
              const done = i < e.stage;
              const now = i === e.stage;
              const last = i === permit.steps.length - 1;
              return (
                <li key={s.label} className="relative flex gap-4 pb-7 last:pb-0">
                  {!last && <span className={`absolute left-[10px] top-6 h-full w-0.5 ${done ? "bg-gradient-to-b from-blue to-violet" : "bg-line"}`} aria-hidden />}
                  <span className={`relative z-10 mt-0.5 grid h-[22px] w-[22px] shrink-0 place-items-center rounded-full ${done ? "bg-gradient-to-br from-blue to-violet text-white" : now ? "bg-card shadow-[inset_0_0_0_3px_var(--accent)]" : "bg-sunk"}`} aria-hidden>
                    {done && <Check size={12} strokeWidth={3.4} />}
                  </span>
                  <div>
                    <p className={`text-[16px] ${now ? "font-semibold text-ink" : done ? "text-ink-2" : "text-muted"}`}>{s.label}</p>
                    {now && (
                      <p className="text-[13.5px] font-medium text-accent">
                        Due {fmt(e.nextDate)}, {rel(e.nextDate)}
                      </p>
                    )}
                    <p className="mt-0.5 text-[14px] leading-snug text-muted">{s.detail}</p>
                  </div>
                </li>
              );
            })}
          </ol>
          {e.stage < permit.steps.length - 1 && (
            <button type="button" className="mt-6 text-[13.5px] text-muted underline underline-offset-4 hover:text-ink" onClick={() => patch(e.id, (x) => ({ ...x, stage: x.stage + 1, nextDate: inDays(12) }))}>
              Demo: move {first} to the next step
            </button>
          )}
          <dl className="mt-10 text-[15px]">
            {[
              ["Next deadline", fmt(e.nextDate)],
              ["Permit renewal", `${fmt(e.renewal)} (${rel(e.renewal)})`],
              ...(e.start ? [["Start date", fmt(e.start)]] : []),
              ["Route", permit.label],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4 border-t border-line py-3">
                <dt className="text-muted">{k}</dt>
                <dd className="tnum text-right font-medium text-ink">{v}</dd>
              </div>
            ))}
          </dl>
        </section>

        {/* right: documents, prepared, HR signs */}
        <div className="space-y-14">
          <section>
            <H2>Documents from {first}</H2>
            <p className="-mt-3 mb-4 max-w-[52ch] text-[14px] text-muted">Ask {first} to upload a document, or upload it yourself. In this demo {first} answers a few seconds after you ask.</p>
            <ul>
              {docs.map((d) => {
                const rec = store.get(d.label);
                const asked = reqs[`${owner}|${d.label}`];
                return (
                  <li key={d.label} className="border-b border-line py-1 last:border-0">
                    <DocSlot
                      docType={d.label}
                      label={d.label}
                      owner={owner ?? undefined}
                      record={rec}
                      art={docIllustration(d.label)}
                      hint={
                        d.received ? (
                          "Received, no file attached"
                        ) : asked ? (
                          <span className="inline-flex items-center gap-1.5">
                            <Spinner size={12} /> Asked {first} to upload it
                          </span>
                        ) : e.reminded?.[d.label] ? (
                          `Reminder sent on ${fmt(e.reminded[d.label])}`
                        ) : (
                          "Not received yet"
                        )
                      }
                    />
                    {!rec && !d.received && (
                      <div className="-mt-1 flex flex-wrap items-center gap-x-5 gap-y-1 pb-3 pl-[56px] text-[13.5px] font-semibold">
                        {asked ? (
                          <button
                            type="button"
                            className="inline-flex items-center gap-1 text-accent hover:opacity-80"
                            onClick={() => {
                              patch(e.id, (x) => ({ ...x, reminded: { ...x.reminded, [d.label]: inDays(0) } }));
                              flash(`Reminder sent to ${first}.`);
                            }}
                          >
                            <Bell size={14} /> Remind
                          </button>
                        ) : (
                          owner && (
                            <button
                              type="button"
                              className="inline-flex items-center gap-1 text-accent hover:opacity-80"
                              onClick={() => {
                                writeRequest(owner, d.label, true);
                                setReqs(readRequests());
                                flash(`Sent a request to ${first}.`);
                              }}
                            >
                              <Send size={14} /> Ask {first} to upload it
                            </button>
                          )
                        )}
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>

          <section>
            <H2>What Nomad prepared</H2>
            <ul className="space-y-3.5">
              {prepared.map((p) => (
                <li key={p.label} className="flex gap-3">
                  <span className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full ${p.done ? "bg-ok-soft text-ok" : "bg-sunk text-faint"}`} aria-hidden>
                    {p.done ? <Check size={12} strokeWidth={3} /> : <span className="h-1.5 w-1.5 rounded-full bg-current" />}
                  </span>
                  <span>
                    <span className={`block text-[15px] ${p.done ? "font-medium text-ink" : "text-muted"}`}>{p.label}</span>
                    <span className="block text-[13.5px] text-muted">{p.done ? p.detail : "Comes next. " + p.detail}</span>
                  </span>
                </li>
              ))}
            </ul>
          </section>

          <section>
            <div className="spotlight p-7 sm:p-9">
              <div className="flex items-center gap-3">
                <FileCheck2 size={22} className="text-[#c3c6f7]" />
                <h2 className="font-display text-[22px] font-semibold tracking-[-0.03em] text-white">HR signs</h2>
              </div>
              {signed ? (
                <p className="mt-3 text-[15px] leading-relaxed text-[#c3c6f7]">
                  The employer part of the file is signed{signed.by && signed.by !== "HR" ? ` by ${signed.by}` : ""}
                  {signed.at ? ` on ${fmt(signed.at.slice(0, 10))}` : ""}. Nomad keeps the deadline and tells you when the authority answers.
                </p>
              ) : missing.length > 0 ? (
                <p className="mt-3 text-[15px] leading-relaxed text-[#c3c6f7]">
                  The file cannot be signed yet. {first} still owes {missing.length === 1 ? missing[0].label.toLowerCase() : `${missing.length} documents`}. Send a reminder above and this unlocks as soon as everything is in.
                </p>
              ) : (
                <>
                  <p className="mt-3 text-[15px] leading-relaxed text-[#c3c6f7]">Every document is in and the form is pre-filled. Review it, then sign the employer declaration. Nomad submits nothing until you do.</p>
                  <button type="button" onClick={sign} className="btn btn-light mt-5">
                    <PenLine size={16} /> Sign as {session?.userName.split(" ")[0] ?? "HR"}
                  </button>
                </>
              )}
              <p className="mt-4 text-[12.5px] text-[#9a9dc9]">This is a demo, so nothing is sent to any authority.</p>
            </div>
          </section>

          <button type="button" onClick={() => { remove(e.id); router.push("/employer/people"); }} className="text-[13.5px] text-muted underline underline-offset-4 hover:text-ink">
            Remove {first} from the workspace
          </button>
        </div>
      </div>
    </Page>
  );
}
