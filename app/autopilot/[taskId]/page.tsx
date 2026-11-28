"use client";

import Link from "next/link";
import { use, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, ArrowUpRight, Check, ShieldCheck } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { statusOf, useApp } from "@/lib/store";
import { getDestination } from "@/lib/content";
import { docState, feeRequired, getPlaybook, runBlockers, slotsFor, STAGE_META, type ChosenSlot } from "@/lib/autopilot";
import { StatusText } from "@/components/ui";
import { IllustrationTile } from "@/components/illustrations";
import { Reveal } from "@/components/motion";
import Stepper from "@/components/autopilot/Stepper";
import RunStatusPill, { SandboxNote } from "@/components/autopilot/RunStatusPill";
import FormReview from "@/components/autopilot/FormReview";
import SignaturePanel from "@/components/autopilot/SignaturePanel";
import Timeline from "@/components/autopilot/Timeline";
import { dayNum, docIllustration, longDate, monthShort, thingsCount, weekdayShort } from "@/components/autopilot/helpers";

const EDITABLE = ["draft", "needs_input", "ready_for_review"];

function jump(id: string, focusId?: string) {
  const el = document.getElementById(id);
  if (!el) return;
  el.scrollIntoView({ behavior: "smooth", block: "center" });
  if (focusId) window.setTimeout(() => document.getElementById(focusId)?.focus({ preventScroll: true }), 450);
}

/** The agent's work, checking off one step at a time. */
function AgentWork({ steps, closing }: { steps: string[]; closing: string }) {
  const reduce = useReducedMotion();
  const [n, setN] = useState(0);
  useEffect(() => {
    if (reduce) {
      setN(steps.length + 1);
      return;
    }
    if (n > steps.length) return;
    const t = window.setTimeout(() => setN((x) => x + 1), n === 0 ? 500 : 750);
    return () => window.clearTimeout(t);
  }, [n, reduce, steps.length]);
  const all = [...steps, closing];
  return (
    <ol className="space-y-3.5">
      {all.map((s, i) => {
        const done = i < n;
        const active = i === n;
        return (
          <li key={s} className={`flex items-start gap-3.5 transition-opacity duration-500 ${i > n ? "opacity-40" : ""}`}>
            <span className="relative mt-0.5 grid h-6 w-6 shrink-0 place-items-center">
              <AnimatePresence mode="wait" initial={false}>
                {done ? (
                  <motion.span key="d" initial={{ scale: 0.3, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring", stiffness: 420, damping: 18 }} className="grid h-6 w-6 place-items-center rounded-full bg-gradient-to-br from-blue to-violet text-white">
                    <Check size={13} strokeWidth={3} />
                  </motion.span>
                ) : active ? (
                  <motion.span key="a" className="h-5 w-5 rounded-full border-2 border-accent border-t-transparent" animate={reduce ? undefined : { rotate: 360 }} transition={{ duration: 0.9, repeat: Infinity, ease: "linear" }} />
                ) : (
                  <span key="p" className="h-5 w-5 rounded-full bg-sunk" />
                )}
              </AnimatePresence>
            </span>
            <span className={`text-[15px] leading-snug ${done ? "text-ink" : active ? "font-medium text-ink" : "text-muted"}`}>{s}</span>
          </li>
        );
      })}
    </ol>
  );
}

/** Appointment slots as a day strip plus times. */
function SlotPicker({ slots, value, disabled, onPick }: { slots: ChosenSlot[]; value: ChosenSlot | null; disabled: boolean; onPick: (s: ChosenSlot) => void }) {
  const days = useMemo(() => [...new Set(slots.map((s) => s.date))], [slots]);
  const [day, setDay] = useState(value?.date ?? days[0]);
  const times = slots.filter((s) => s.date === day);
  return (
    <div>
      <div className="-mx-5 flex gap-2.5 overflow-x-auto px-5 pb-1 sm:mx-0 sm:px-0" role="tablist" aria-label="Day">
        {days.map((d) => {
          const on = d === day;
          return (
            <button
              key={d}
              role="tab"
              aria-selected={on}
              onClick={() => setDay(d)}
              className={`relative flex h-[84px] w-[66px] shrink-0 flex-col items-center justify-center rounded-[22px] transition ${on ? "text-white" : "bg-sunk text-ink hover:bg-hover"}`}
            >
              {on && <motion.span layoutId="slot-day" className="absolute inset-0 rounded-[22px] bg-gradient-to-br from-blue to-violet shadow-[0_12px_24px_-10px_rgba(58,54,235,.7)]" transition={{ type: "spring", stiffness: 420, damping: 34 }} />}
              <span className={`relative text-[12.5px] ${on ? "text-white/80" : "text-muted"}`}>{weekdayShort(d)}</span>
              <span className="fig relative text-[26px] leading-none" style={on ? { color: "#fff" } : undefined}>
                {dayNum(d)}
              </span>
              <span className={`relative text-[12.5px] ${on ? "text-white/80" : "text-muted"}`}>{monthShort(d)}</span>
            </button>
          );
        })}
      </div>
      <p className="mb-3 mt-6 text-[14px] text-muted">{day ? longDate(day) : ""}</p>
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
        {times.map((s) => {
          const on = value?.id === s.id;
          return (
            <button
              key={s.id}
              disabled={disabled}
              aria-pressed={on}
              onClick={() => onPick(s)}
              className={`rounded-2xl px-4 py-3 text-left transition ${on ? "bg-ink text-paper shadow-[var(--shadow-lift)]" : "bg-sunk text-ink hover:bg-hover"} disabled:opacity-50`}
            >
              <span className="fig block text-[20px] leading-tight" style={on ? { color: "var(--bg)" } : undefined}>
                {s.time}
              </span>
              <span className={`mt-0.5 block truncate text-[12.5px] ${on ? "opacity-70" : "text-muted"}`}>{s.office.replace(/^Comisar[ií]a de Polic[ií]a Nacional . /, "")}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function Avatar({ name, size = 44 }: { name: string; size?: number }) {
  const ini = name
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("");
  return (
    <span className="grid shrink-0 place-items-center rounded-full bg-gradient-to-br from-blue to-violet font-semibold text-white" style={{ width: size, height: size, fontSize: size * 0.36 }} aria-hidden>
      {ini}
    </span>
  );
}

export default function RunPage({ params }: { params: Promise<{ taskId: string }> }) {
  const { taskId } = use(params);
  const router = useRouter();
  const app = useApp();
  const { profile, checklist, statuses, docs, runs, plan, toggleDoc, startRun, startTrial, payFee, unpayFee, updateRunField, pickSlot, requestExpertReview, approveAndSign, advanceRun, cancelRun } = app;
  if (!profile) return null;

  const task = checklist.find((t) => t.id === taskId);
  const run = runs[taskId];
  const back = (
    <Link href="/autopilot" className="inline-flex items-center gap-1.5 text-[13.5px] font-medium text-muted transition hover:text-ink">
      <ArrowLeft size={15} /> Autopilot
    </Link>
  );
  if (!task && !run)
    return (
      <main className="px-5 pt-8">
        {back}
        <h1 className="display mt-6 text-[34px]">Not in your checklist</h1>
        <p className="mt-3 text-ink-2">This procedure does not apply to your profile.</p>
      </main>
    );
  const dest = getDestination(profile.destinationId);
  const pb = getPlaybook(taskId, task, { city: dest.city, country: dest.country });

  /* No run yet: explain what the agent will do and let the user start it. */
  if (!run) {
    const missing = task ? task.dependsOn.map((d) => checklist.find((t) => t.id === d)).filter((t) => t && statuses[t.id] !== "completed") : [];
    const canStart = !!task?.doneForYouAvailable && missing.length === 0;
    return (
      <main className="px-5 pb-28 pt-6 lg:pb-12 lg:pt-10">
        <div className="mx-auto max-w-3xl">
          {back}
          <div className="mt-6 flex items-center gap-5">
            <IllustrationTile task={taskId} size={96} />
            <div>
              <p className="eyebrow">Autopilot</p>
              <h1 className="display text-[32px] sm:text-[44px]">{task?.title ?? taskId}</h1>
            </div>
          </div>
          <p className="mt-5 max-w-[56ch] text-[16px] leading-relaxed text-ink-2">
            Nomad prepares {pb.formCode} for you. You review it and sign.
          </p>
          <h2 className="font-display mb-5 mt-10 text-[22px] font-semibold tracking-[-0.03em] text-ink">What the agent does</h2>
          <ol className="space-y-5">
            {pb.steps.map((s, i) => (
              <Reveal key={s}>
                <li className="flex items-start gap-4 text-[15.5px]">
                  <span className="fig w-8 shrink-0 text-[22px] leading-tight text-accent">{i + 1}</span>
                  <span className="pt-0.5">{s}</span>
                </li>
              </Reveal>
            ))}
          </ol>
          <p className="mt-6 text-[14.5px] text-muted">Then it stops. It never submits without your approval and signature.</p>
          <div className="mt-8">
            {!canStart ? (
              <p className="text-[14.5px] text-ink-2">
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
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                <button
                  className="btn-primary"
                  onClick={() => {
                    startTrial();
                    startRun(taskId);
                  }}
                >
                  Start the 14-day trial
                </button>
                <p className="text-[14px] text-muted">Autopilot is part of the Autopilot plan. This is a demo, so no payment is taken.</p>
              </div>
            ) : (
              <button className="btn-primary" onClick={() => startRun(taskId)}>
                Let Nomad handle it <ArrowRight size={16} />
              </button>
            )}
          </div>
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
  const m = STAGE_META[run.stage];
  const leftForYou = editable ? [...expertBlock, ...otherBlockers] : [];
  const target = (b: (typeof blockers)[number]) => (b.kind === "field" ? { id: `field-${b.key}`, focus: `f-${b.key}` } : b.kind === "document" ? { id: "run-documents" } : b.kind === "slot" ? { id: "run-appointment" } : null);

  return (
    <main className="pb-56 lg:pb-14">
      {/* hero */}
      <div className="px-5 pt-6 lg:pt-10">
        <div className="mx-auto max-w-6xl">
          {back}
          <div className="mt-6 flex flex-col gap-6 sm:flex-row sm:items-center sm:gap-8">
            <motion.div initial={{ scale: 0.85, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring", stiffness: 160, damping: 18 }}>
              <IllustrationTile task={taskId} size={120} className="!rounded-[34%]" />
            </motion.div>
            <div className="min-w-0 flex-1">
              <RunStatusPill stage={run.stage} />
              <h1 className="display mt-2 text-[34px] sm:text-[46px] lg:text-[54px]">{run.taskTitle}</h1>
              <p className="mt-2 max-w-[60ch] text-[15px] text-muted">
                {run.formName}, {pb.formCode}
              </p>
            </div>
          </div>
          <div className="mt-8 max-w-2xl">
            <Stepper stage={run.stage} />
          </div>
        </div>
      </div>

      <div className="mx-auto mt-12 max-w-6xl px-5 lg:grid lg:grid-cols-[minmax(0,1fr)_400px] lg:items-start lg:gap-14">
        <div className="space-y-14">
          {/* the agent at work */}
          <section aria-label="What Nomad did">
            <h2 className="font-display mb-5 text-[24px] font-semibold tracking-[-0.035em] text-ink">What Nomad did for you</h2>
            <AgentWork steps={pb.steps} closing={sent ? "You approved it and Nomad submitted it" : "Stopped here, waiting for your OK"} />
          </section>

          {/* what is left, inline pointers (no box) */}
          {leftForYou.length > 0 && (
            <section aria-label="Left for you">
              <h2 className="font-display text-[24px] font-semibold tracking-[-0.035em] text-ink">{thingsCount(leftForYou.length)} left for you</h2>
              <ul className="mt-3 divide-y divide-line/60">
                {leftForYou.map((b, i) => {
                  const tg = target(b);
                  return (
                    <li key={i}>
                      {tg ? (
                        <button className="group flex w-full items-center justify-between gap-3 py-3 text-left text-[15.5px] text-ink" onClick={() => jump(tg.id, tg.focus)}>
                          {b.label}
                          <ArrowRight size={16} className="shrink-0 text-faint transition group-hover:translate-x-1 group-hover:text-accent" />
                        </button>
                      ) : (
                        <p className="py-3 text-[15.5px] text-ink">{b.label}</p>
                      )}
                    </li>
                  );
                })}
              </ul>
              {expertBlock.length > 0 && otherBlockers.length === 0 && (
                <button className="btn-primary mt-4" onClick={() => requestExpertReview(taskId)}>
                  Send it back to the expert
                </button>
              )}
            </section>
          )}

          {/* the form as a document */}
          <section aria-label="Application form">
            <div className="mb-5 flex items-baseline justify-between gap-4">
              <h2 className="font-display text-[24px] font-semibold tracking-[-0.035em] text-ink">Your application</h2>
              <p className="text-[13.5px] text-muted">Highlighted: filled from your profile</p>
            </div>
            <FormReview
              defs={pb.fields}
              values={run.fields}
              editable={editable}
              onChange={(k, v) => updateRunField(taskId, k, v)}
              formCode={pb.formCode}
              formName={run.formName}
              authority={pb.authority}
              signedBy={run.signature?.name}
              stamped={sent}
            />
          </section>

          {/* documents */}
          <section id="run-documents" className="scroll-mt-28" aria-label="Documents">
            <div className="mb-5 flex items-baseline justify-between gap-4">
              <h2 className="font-display text-[24px] font-semibold tracking-[-0.035em] text-ink">Documents</h2>
              <p className="tnum text-[14px] text-muted">
                {readyDocs} of {pb.docs.length} ready
              </p>
            </div>
            <ul className="space-y-3">
              {pb.docs.map((d) => {
                const st = docState(d, docs, checklist);
                return (
                  <li key={d.label} className="flex items-center gap-4">
                    <span className="relative">
                      <IllustrationTile name={docIllustration(d.label)} size={56} className={st.ready ? "" : "opacity-60"} />
                      <AnimatePresence>
                        {st.ready && (
                          <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} transition={{ type: "spring", stiffness: 500, damping: 20 }} className="absolute -bottom-1 -right-1 grid h-5 w-5 place-items-center rounded-full bg-mint text-[#0a0b2e] ring-2 ring-[var(--bg)]">
                            <Check size={11} strokeWidth={3.4} />
                          </motion.span>
                        )}
                      </AnimatePresence>
                    </span>
                    <span className="min-w-0 flex-1 text-[15.5px] font-medium text-ink">{d.label}</span>
                    {st.ready ? (
                      <StatusText tone="ok">Ready</StatusText>
                    ) : editable ? (
                      <button className="text-[14px] font-semibold text-accent underline-offset-4 hover:underline" onClick={() => toggleDoc(st.walletName)}>
                        Mark as ready
                      </button>
                    ) : (
                      <StatusText tone="warn">Missing</StatusText>
                    )}
                  </li>
                );
              })}
            </ul>
            <p className="mt-5 text-[13.5px] text-muted">
              Manage your files in the{" "}
              <Link href="/documents" className="text-accent underline underline-offset-4">
                document wallet
              </Link>
              . In this demo nothing is uploaded.
            </p>
          </section>

          {/* appointment */}
          {pb.appointment && (
            <section id="run-appointment" className="scroll-mt-28" aria-label="Appointment">
              <h2 className="font-display text-[24px] font-semibold tracking-[-0.035em] text-ink">Pick your appointment</h2>
              <p className="mb-6 mt-1.5 max-w-[56ch] text-[14.5px] text-muted">
                {pb.appointment.label}. These are sample slots; the real booking happens on the official system.
              </p>
              {run.slot && !editable ? (
                <p className="text-[17px] font-medium text-ink">
                  {longDate(run.slot.date)} at {run.slot.time}, {run.slot.office}
                </p>
              ) : (
                <>
                  <SlotPicker slots={slots} value={run.slot} disabled={!editable} onPick={(s) => pickSlot(taskId, s)} />
                  <AnimatePresence>
                    {run.slot && (
                      <motion.p initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-6 text-[15.5px] text-ink">
                        You are booked for <b>{longDate(run.slot.date)}</b> at <b>{run.slot.time}</b>, {run.slot.office}.
                      </motion.p>
                    )}
                  </AnimatePresence>
                </>
              )}
            </section>
          )}

          {/* fee */}
          <section aria-label="Fee">
            <div className="mb-4 flex items-baseline justify-between gap-4">
              <h2 className="font-display text-[24px] font-semibold tracking-[-0.035em] text-ink">Fee</h2>
              {hasFee && <StatusText tone={feePaid ? "ok" : "warn"}>{feePaid ? (run.feeVia === "nomad" ? "Paid with Nomad (sandbox)" : "Paid, you confirmed") : "Not paid yet"}</StatusText>}
            </div>
            <div className="field-soft p-5 sm:p-6">
              <p className="text-[16px] font-semibold text-ink">{hasFee ? pb.fee.code : "No fee to pay"}</p>
              <p className="mt-1 text-[14.5px] leading-relaxed text-ink-2">{pb.fee.label}</p>
              {hasFee && editable && (
                <div className="mt-5 space-y-4">
                  <label className="flex cursor-pointer items-start gap-3 text-[15px] text-ink">
                    <input
                      type="checkbox"
                      checked={feePaid && run.feeVia !== "nomad"}
                      disabled={run.feeVia === "nomad"}
                      onChange={(e) => (e.target.checked ? payFee(taskId, "self") : unpayFee(taskId))}
                      className="peer sr-only"
                    />
                    <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-md bg-card text-transparent shadow-[var(--shadow)] transition peer-checked:bg-gradient-to-br peer-checked:from-blue peer-checked:to-violet peer-checked:text-white peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-accent">
                      <Check size={13} strokeWidth={3.2} />
                    </span>
                    <span>
                      I&rsquo;ve paid the fee
                      <span className="block text-[13.5px] text-muted">Pay it yourself on the official site, then tick this.</span>
                    </span>
                  </label>
                  {feePaid && run.feeVia === "nomad" ? (
                    <button className="text-[14px] font-medium text-muted underline underline-offset-4 hover:text-ink" onClick={() => unpayFee(taskId)}>
                      Undo the Nomad payment
                    </button>
                  ) : (
                    !feePaid && (
                      <button className="btn-ghost !bg-card" onClick={() => payFee(taskId, "nomad")}>
                        Pay with Nomad (sandbox)
                      </button>
                    )
                  )}
                  <p className="text-[13px] text-muted">No money moves in the sandbox. You can sign once the fee is settled.</p>
                </div>
              )}
              {task?.officialSourceUrl && (
                <a href={task.officialSourceUrl} target="_blank" rel="noreferrer" className="mt-5 inline-flex items-center gap-1 text-[14px] font-semibold text-accent">
                  Official page <ArrowUpRight size={14} />
                </a>
              )}
            </div>
          </section>
        </div>

        <aside className="mt-14 space-y-10 lg:sticky lg:top-6 lg:mt-0">
          {run.stage === "expert_review" && (
            <section>
              <h2 className="font-display text-[22px] font-semibold tracking-[-0.03em] text-ink">With an expert</h2>
              <div className="mt-4 flex items-center gap-3.5">
                <Avatar name={run.expert?.name ?? "Expert"} />
                <div>
                  <p className="text-[15.5px] font-semibold text-ink">{run.expert?.name}</p>
                  <p className="text-[13.5px] text-muted">{run.expert?.role}</p>
                </div>
              </div>
              <p className="mt-4 text-[14.5px] leading-relaxed text-ink-2">The expert checks the form and documents. You can sign once they approve it.</p>
              <Link href="/expert" className="mt-3 inline-flex items-center gap-1 text-[14px] font-semibold text-accent">
                Open the expert console (demo) <ArrowUpRight size={14} />
              </Link>
            </section>
          )}

          {run.expert?.decision === "approved" && run.stage === "ready_for_review" && (
            <p className="flex items-start gap-3 text-[14.5px] leading-relaxed text-ink">
              <ShieldCheck size={20} className="mt-0.5 shrink-0 text-accent" />
              <span>
                Checked by {run.expert.name}
                {run.expert.note ? `: ${run.expert.note}` : "."}
              </span>
            </p>
          )}

          {(run.stage === "ready_for_review" || run.stage === "needs_input") && !run.needsExpert && !run.expert && pb.expertFlag && (
            <section>
              <p className="text-[14.5px] leading-relaxed text-ink-2">{pb.note ?? "A mistake here is costly."}</p>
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
            <motion.section initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.3 }}>
              <p className="text-[13px] font-medium text-muted">{run.stage === "done" ? "Done" : "Signed and on its way"}</p>
              <h2 className="font-display mt-1 text-[26px] font-semibold leading-[1.05] tracking-[-0.04em] text-ink">
                {run.stage === "done" ? "Resolved." : run.stage === "submitted" ? "Submitted." : "With the authority."}
              </h2>
              {run.signature && (
                <p className="mt-3 text-[14.5px] leading-relaxed text-ink-2">
                  Signed by <span className="font-semibold text-ink">{run.signature.name}</span> on {longDate(run.signature.at.slice(0, 10))}.
                </p>
              )}
              {run.stage === "submitted" && <p className="mt-2 text-[14.5px] text-ink-2">Next, the authority acknowledges it.</p>}
              {run.stage === "in_progress_with_authority" && <p className="mt-2 text-[14.5px] text-ink-2">Waiting for the resolution.</p>}
              {run.stage === "done" && <p className="mt-2 text-[14.5px] text-ink-2">This step is marked as done in your checklist ({statusOf(statuses, taskId) === "completed" ? "completed" : "pending"}).</p>}
              {run.stage !== "done" && (
                <div className="mt-6 rounded-[24px] bg-sunk p-5">
                  <h3 className="text-[16px] font-semibold tracking-[-0.02em] text-ink">Tracking</h3>
                  <p className="mt-1 text-[14px] leading-relaxed text-ink-2">
                    This is a demo control. Normally the authority&apos;s reply arrives by itself. Press it to see the next stage:{" "}
                    {run.stage === "submitted" ? "With the authority" : "Done, and your checklist updates"}.
                  </p>
                  <button className="btn-primary mt-4 w-full" onClick={() => advanceRun(taskId)}>
                    Simulate an update from the authority
                  </button>
                </div>
              )}
              <p className="mt-4 text-[12.5px] text-muted">Sandbox: nothing is sent to any authority.</p>
            </motion.section>
          )}

          <section>
            <h2 className="font-display mb-5 text-[22px] font-semibold tracking-[-0.03em] text-ink">Work log</h2>
            <Timeline entries={run.timeline} />
            {sent && <SandboxNote className="mt-4" />}
          </section>

          {canCancel && (
            <button
              className="text-[14px] font-medium text-muted underline underline-offset-4 hover:text-ink"
              onClick={() => {
                cancelRun(taskId);
                router.push("/autopilot");
              }}
            >
              Cancel this run
            </button>
          )}
          <p className="sr-only">{m.label}</p>
        </aside>
      </div>
    </main>
  );
}
