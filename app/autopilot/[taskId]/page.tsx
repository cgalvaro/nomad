"use client";

import Link from "next/link";
import { use } from "react";
import { useRouter } from "next/navigation";
import { ArrowUpRight, Check, ShieldCheck, UserCheck } from "lucide-react";
import { statusOf, useApp } from "@/lib/store";
import { formatDate, getDestination } from "@/lib/content";
import { docState, feeRequired, formatSlot, getPlaybook, runBlockers, slotsFor, STAGE_META } from "@/lib/autopilot";
import { Header } from "@/components/ui";
import Stepper from "@/components/autopilot/Stepper";
import RunStatusPill, { SandboxNote } from "@/components/autopilot/RunStatusPill";
import FormReview from "@/components/autopilot/FormReview";
import SignaturePanel from "@/components/autopilot/SignaturePanel";
import Timeline from "@/components/autopilot/Timeline";

const EDITABLE = ["draft", "needs_input", "ready_for_review"];

export default function RunPage({ params }: { params: Promise<{ taskId: string }> }) {
  const { taskId } = use(params);
  const router = useRouter();
  const app = useApp();
  const { profile, checklist, statuses, docs, runs, plan, toggleDoc, startRun, startTrial, payFee, unpayFee, updateRunField, pickSlot, requestExpertReview, approveAndSign, advanceRun, cancelRun } = app;
  if (!profile) return null;

  const task = checklist.find((t) => t.id === taskId);
  const run = runs[taskId];
  if (!task && !run)
    return (
      <main>
        <Header back="/autopilot" title="Not in your checklist" subtitle="This procedure does not apply to your profile." />
      </main>
    );
  const dest = getDestination(profile.destinationId);
  const pb = getPlaybook(taskId, task, { city: dest.city, country: dest.country });

  /* No run yet: explain what the agent will do and let the user start it. */
  if (!run) {
    const missing = task ? task.dependsOn.map((d) => checklist.find((t) => t.id === d)).filter((t) => t && statuses[t.id] !== "completed") : [];
    const canStart = !!task?.doneForYouAvailable && missing.length === 0;
    return (
      <main>
        <Header back="/autopilot" eyebrow="Autopilot" title={task?.title ?? taskId} subtitle={`Nomad prepares ${pb.formCode} for you. You review it and sign.`} />
        <div className="space-y-5 px-5 lg:max-w-2xl">
          <section className="card p-5">
            <p className="eyebrow">What the agent does</p>
            <ol className="mt-3 space-y-2.5">
              {pb.steps.map((s, i) => (
                <li key={s} className="flex gap-3 text-[14px]">
                  <span className="font-mono text-[12px] text-accent">{String(i + 1).padStart(2, "0")}</span>
                  {s}
                </li>
              ))}
            </ol>
            <p className="mt-4 text-[13px] text-ink-2">Then it stops. It never submits without your approval and signature.</p>
          </section>
          {!canStart ? (
            <p className="text-[13.5px] text-ink-2">
              {missing.length ? (
                <>
                  Autopilot is unavailable until you finish{" "}
                  {missing.map((m, i) => (
                    <span key={m!.id}>
                      {i > 0 && ", "}
                      <Link href={`/tasks/${m!.id}`} className="font-semibold text-accent underline underline-offset-2">
                        {m!.title}
                      </Link>
                    </span>
                  ))}
                  .
                </>
              ) : (
                "Autopilot is not available for this procedure yet."
              )}
            </p>
          ) : plan === "compass" ? (
            <div className="card flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-[14px] text-ink-2">Autopilot is part of the Autopilot plan. Try it free for 14 days (demo, no payment).</p>
              <button
                className="btn-primary shrink-0"
                onClick={() => {
                  startTrial();
                  startRun(taskId);
                }}
              >
                Start 14-day trial
              </button>
            </div>
          ) : (
            <button className="btn-primary" onClick={() => startRun(taskId)}>
              Let Nomad handle it
            </button>
          )}
        </div>
      </main>
    );
  }

  const blockers = runBlockers(run, pb, docs, checklist);
  const editable = EDITABLE.includes(run.stage);
  const slots = slotsFor(pb);
  const expertBlock = blockers.filter((b) => b.kind === "expert");
  const otherBlockers = blockers.filter((b) => b.kind !== "expert");
  const waitingForExpert = run.needsExpert && run.expert?.decision !== "approved";
  const sent = ["submitted", "in_progress_with_authority", "done"].includes(run.stage);
  const readyDocs = pb.docs.filter((d) => docState(d, docs, checklist).ready).length;
  const canCancel = !sent;
  const hasFee = feeRequired(pb);
  const feePaid = run.feeStatus === "paid";
  const feeState = feePaid ? (run.feeVia === "nomad" ? "Paid with Nomad (sandbox)" : "Paid (you confirmed)") : "Not paid yet";
  const stageNote =
    run.stage === "needs_input"
      ? "Needs you"
      : run.stage === "ready_for_review"
        ? "Review the application and sign"
        : run.stage === "expert_review"
          ? `${run.expert?.name ?? "An expert"} is checking it`
          : STAGE_META[run.stage].label;

  return (
    <main>
      <Header
        back="/autopilot"
        eyebrow={`Autopilot · ${pb.formCode}`}
        title={run.taskTitle}
        subtitle={run.formName}
        right={<RunStatusPill stage={run.stage} />}
      />
      <div className="space-y-6 px-5 pb-10">
        <div className="card p-5 lg:max-w-3xl">
          <Stepper stage={run.stage} />
          <p className="mt-4 text-[13.5px] text-ink-2">{stageNote}</p>
          {sent && <SandboxNote className="mt-1" />}
        </div>

        <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start lg:gap-10">
          <div className="space-y-6">
            {(otherBlockers.length > 0 || expertBlock.length > 0) && editable && (
              <section className="rounded-2xl border border-stamp/30 bg-stamp-soft p-4" aria-label="What needs you">
                <p className="eyebrow !text-stamp">What needs you</p>
                <ul className="mt-2 space-y-1 text-[13.5px] text-ink">
                  {[...expertBlock, ...otherBlockers].map((b, i) => (
                    <li key={i} className="flex gap-2">
                      <span className="text-stamp">—</span>
                      {b.label}
                    </li>
                  ))}
                </ul>
                {expertBlock.length > 0 && otherBlockers.length === 0 && (
                  <button className="btn-primary mt-3" onClick={() => requestExpertReview(taskId)}>
                    Resubmit to expert
                  </button>
                )}
              </section>
            )}

            <section className="card overflow-hidden">
              <div className="flex items-baseline justify-between px-4 pt-4">
                <h2 className="eyebrow">Application form</h2>
                <span className="font-mono text-[10.5px] text-ink-3">{pb.formCode}</span>
              </div>
              <p className="px-4 pb-2 pt-1 text-[12.5px] text-ink-3">{pb.authority}</p>
              <FormReview defs={pb.fields} values={run.fields} editable={editable} onChange={(k, v) => updateRunField(taskId, k, v)} />
              <dl className="divide-y divide-line border-t border-line">
                <div className="grid gap-1 px-4 py-3 sm:grid-cols-[200px_minmax(0,1fr)] sm:gap-4">
                  <dt className="text-[12.5px] text-ink-3">Appointment</dt>
                  <dd className="text-[14px] font-semibold">{pb.appointment ? (run.slot ? `${formatSlot(run.slot)} · ${run.slot.office}` : <span className="font-normal text-stamp">Not chosen yet</span>) : "Not needed"}</dd>
                </div>
                <div className="grid gap-1 px-4 py-3 sm:grid-cols-[200px_minmax(0,1fr)] sm:gap-4">
                  <dt className="text-[12.5px] text-ink-3">Fee</dt>
                  <dd className="text-[14px] font-semibold">
                    {hasFee ? (
                      <>
                        <span className="tnum font-mono text-[13px]">{pb.fee.code}</span> · <span className={feePaid ? "" : "font-normal text-stamp"}>{feeState}</span>
                      </>
                    ) : (
                      "No fee"
                    )}
                  </dd>
                </div>
              </dl>
            </section>

            <section className="card overflow-hidden">
              <div className="flex items-baseline justify-between px-4 pt-4">
                <h2 className="eyebrow">Documents</h2>
                <span className="font-mono text-[11px] text-ink-3">
                  {readyDocs} of {pb.docs.length} ready
                </span>
              </div>
              <ul className="mt-2 divide-y divide-line">
                {pb.docs.map((d) => {
                  const st = docState(d, docs, checklist);
                  return (
                    <li key={d.label} className="flex items-center gap-3 px-4 py-3">
                      <span className={`grid h-5 w-5 shrink-0 place-items-center rounded-full ${st.ready ? "bg-ok-soft text-ok" : "border border-stamp/40 text-stamp"}`}>{st.ready && <Check size={12} strokeWidth={3} />}</span>
                      <span className="min-w-0 flex-1 text-[14px]">{d.label}</span>
                      {st.ready ? (
                        <span className="font-mono text-[10.5px] text-ok">Ready</span>
                      ) : editable ? (
                        <button className="font-mono text-[10.5px] text-accent underline underline-offset-2" onClick={() => toggleDoc(st.walletName)}>
                          Mark as ready
                        </button>
                      ) : (
                        <span className="font-mono text-[10.5px] text-stamp">Missing</span>
                      )}
                    </li>
                  );
                })}
              </ul>
              <p className="border-t border-line px-4 py-3 text-[12px] text-ink-3">
                Manage your files in the{" "}
                <Link href="/documents" className="text-accent underline underline-offset-2">
                  document wallet
                </Link>
                . In this demo nothing is uploaded.
              </p>
            </section>

            {pb.appointment && (
              <section className="card overflow-hidden">
                <div className="px-4 pt-4">
                  <h2 className="eyebrow">Appointment</h2>
                  <p className="mt-1 text-[14px] font-semibold">{pb.appointment.label}</p>
                  <p className="mt-0.5 text-[12px] text-ink-3">Sample slots · the real booking happens on the official system</p>
                </div>
                {run.slot && !editable ? (
                  <p className="px-4 py-4 font-mono text-[13px]">
                    {formatSlot(run.slot)} · {run.slot.office}
                  </p>
                ) : (
                  <ul className="mt-2 grid gap-px bg-line sm:grid-cols-2">
                    {slots.map((s) => {
                      const on = run.slot?.id === s.id;
                      return (
                        <li key={s.id} className="bg-card">
                          <button
                            disabled={!editable}
                            aria-pressed={on}
                            onClick={() => pickSlot(taskId, s)}
                            className={`flex w-full flex-col items-start px-4 py-3 text-left transition ${on ? "bg-accent-soft" : "hover:bg-hover"}`}
                          >
                            <span className={`font-mono text-[13px] ${on ? "text-accent" : ""}`}>{formatSlot(s)}</span>
                            <span className="text-[12px] text-ink-3">{s.office}</span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </section>
            )}

            <section className="card p-4" aria-label="Fee">
              <div className="flex items-baseline justify-between gap-3">
                <h2 className="eyebrow">Fee</h2>
                {hasFee && <span className={`font-mono text-[11px] ${feePaid ? "text-ink-2" : "text-stamp"}`}>{feeState}</span>}
              </div>
              <p className="mt-1 text-[14px] font-semibold">{hasFee ? pb.fee.code : "No fee to pay"}</p>
              <p className="text-[13px] text-ink-2">{pb.fee.label}</p>
              {hasFee && editable && (
                <div className="mt-3 space-y-3 border-t border-line pt-3">
                  <label className="flex items-start gap-2.5 text-[13.5px] text-ink">
                    <input
                      type="checkbox"
                      checked={feePaid && run.feeVia !== "nomad"}
                      disabled={run.feeVia === "nomad"}
                      onChange={(e) => (e.target.checked ? payFee(taskId, "self") : unpayFee(taskId))}
                      className="mt-0.5 h-4 w-4 accent-[var(--accent)]"
                    />
                    <span>
                      I&rsquo;ve paid the fee
                      <span className="block text-[12px] text-ink-3">Pay it yourself on the official site, then tick this.</span>
                    </span>
                  </label>
                  {feePaid && run.feeVia === "nomad" ? (
                    <button className="font-mono text-[11px] text-ink-3 underline underline-offset-2" onClick={() => unpayFee(taskId)}>
                      Undo Nomad payment
                    </button>
                  ) : (
                    !feePaid && (
                      <button className="btn-ghost w-full" onClick={() => payFee(taskId, "nomad")}>
                        Pay with Nomad (sandbox)
                      </button>
                    )
                  )}
                  <p className="font-mono text-[10.5px] text-ink-3">Sandbox · no money moves. You can sign once the fee is settled.</p>
                </div>
              )}
              {task?.officialSourceUrl && (
                <a href={task.officialSourceUrl} target="_blank" rel="noreferrer" className="mt-3 inline-flex items-center gap-1 text-[12.5px] font-semibold text-accent">
                  Official page{task.lastVerified ? ` · verified ${formatDate(task.lastVerified)}` : ""} <ArrowUpRight size={13} />
                </a>
              )}
            </section>
          </div>

          <aside className="mt-6 space-y-6 lg:sticky lg:top-6 lg:mt-0">
            {run.stage === "expert_review" && (
              <section className="card p-5">
                <p className="eyebrow">Expert review</p>
                <p className="mt-2 flex items-start gap-2 text-[14px]">
                  <UserCheck size={17} className="mt-0.5 shrink-0 text-accent" />
                  <span>
                    <span className="font-semibold">{run.expert?.name}</span>
                    <span className="block text-[12.5px] text-ink-3">{run.expert?.role}</span>
                  </span>
                </p>
                <p className="mt-3 text-[13px] text-ink-2">The expert checks the form and documents. You can sign once they approve it.</p>
                <Link href="/expert" className="mt-3 inline-flex items-center gap-1 font-mono text-[11px] text-accent underline underline-offset-2">
                  Open the expert console (demo) <ArrowUpRight size={12} />
                </Link>
              </section>
            )}

            {run.expert?.decision === "approved" && run.stage === "ready_for_review" && (
              <p className="flex items-start gap-2 rounded-2xl border border-ok/25 bg-ok-soft p-4 text-[13.5px] text-ok">
                <ShieldCheck size={17} className="mt-0.5 shrink-0" />
                <span>
                  Checked by {run.expert.name}
                  {run.expert.note ? `: ${run.expert.note}` : "."}
                </span>
              </p>
            )}

            {(run.stage === "ready_for_review" || run.stage === "needs_input") && !run.needsExpert && !run.expert && pb.expertFlag && (
              <section className="card p-4">
                <p className="text-[13.5px] text-ink-2">{pb.note ?? "A mistake here is costly."}</p>
                <button className="btn-ghost mt-3" disabled={otherBlockers.length > 0} onClick={() => requestExpertReview(taskId)}>
                  Ask an expert to check it
                </button>
              </section>
            )}

            {(run.stage === "ready_for_review" || run.stage === "needs_input" || run.stage === "expert_review") && (
              <SignaturePanel
                key={run.stage === "expert_review" ? "x" : "s"}
                expectedName={profile.name}
                blockers={blockers.map((b) => b.label)}
                fee={hasFee ? { code: pb.fee.code!, status: run.feeStatus } : undefined}
                waitingForExpert={run.stage === "expert_review" || (waitingForExpert && blockers.length === 0)}
                onSign={(n) => approveAndSign(taskId, n)}
              />
            )}

            {sent && (
              <section className="card p-5">
                <p className="eyebrow">{run.stage === "done" ? "Done" : "Tracking"}</p>
                {run.signature && (
                  <p className="mt-2 text-[13.5px] text-ink-2">
                    Signed by <span className="font-semibold text-ink">{run.signature.name}</span> on {formatDate(run.signature.at.slice(0, 10))}.
                  </p>
                )}
                {run.stage === "submitted" && <p className="mt-2 text-[13.5px] text-ink-2">Submitted. Next, the authority acknowledges it.</p>}
                {run.stage === "in_progress_with_authority" && <p className="mt-2 text-[13.5px] text-ink-2">With the authority. Waiting for the resolution.</p>}
                {run.stage === "done" && <p className="mt-2 text-[13.5px] text-ink-2">Resolved. This step is marked as done in your checklist ({statusOf(statuses, taskId) === "completed" ? "completed" : "pending"}).</p>}
                {run.stage !== "done" && (
                  <button className="btn-ghost mt-3 w-full" onClick={() => advanceRun(taskId)}>
                    Simulate authority update
                  </button>
                )}
                <SandboxNote className="mt-3" />
              </section>
            )}

            <section className="card p-5">
              <h2 className="eyebrow">Work log</h2>
              <div className="mt-4">
                <Timeline entries={run.timeline} />
              </div>
            </section>

            {canCancel && (
              <button
                className="font-mono text-[11px] text-ink-3 underline underline-offset-2 hover:text-stamp"
                onClick={() => {
                  cancelRun(taskId);
                  router.push("/autopilot");
                }}
              >
                Cancel this run
              </button>
            )}
          </aside>
        </div>
      </div>
    </main>
  );
}
