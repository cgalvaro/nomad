"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { readSession } from "./session";
import { buildChecklist, getDestination, isBlocked, personas } from "./content";
import { clearAllDocuments, subscribeDocuments, verifiedNames } from "./documents";
import type { Task, TaskStatus, UserProfile } from "./types";
import { ASSIGNED_EXPERT, docState, feeRequired, getPlaybook, prefill, runBlockers } from "./autopilot";
import type { Actor, AutopilotRun, ChosenSlot, FeeVia } from "./autopilot";

export type Plan = "compass" | "autopilot" | "first-class";
export type PlanPayer = "self" | "university" | "employer";
export type { AutopilotRun } from "./autopilot";

export interface AppEvent {
  type: string;
  ts: string;
  data?: Record<string, unknown>;
}

export interface ChatMsg {
  role: "user" | "assistant";
  text: string;
  sources?: { taskId: string; name: string; url: string | null; lastVerified: string | null; verificationStatus: string }[];
  covered?: boolean;
  offline?: boolean;
  missingTaskIds?: string[];
  feedback?: "up" | "down";
  ts?: string;
}

interface State {
  profile: UserProfile | null;
  statuses: Record<string, TaskStatus>;
  completedOn: Record<string, string>;
  events: AppEvent[];
  assistant: ChatMsg[];
  highlighted: string[];
  satisfaction?: number;
  /** Wallet documents that count as ready: verified uploads plus the ones the traveller will bring in person. Kept in sync by the provider. */
  docs: string[];
  /** Documents the traveller will bring as originals to the appointment instead of uploading. */
  inPerson: string[];
  plan: Plan;
  planPayer?: PlanPayer;
  trialEndsOn?: string;
  runs: Record<string, AutopilotRun>;
}

const KEY = "nomad-v1";
const OLD_KEY = "arrival-demo-v1";
/** Each account keeps its own traveller data under its own key. */
const keyFor = (email?: string | null) => (email ? `${KEY}:${email}` : KEY);
const empty: State = { profile: null, statuses: {}, completedOn: {}, events: [], assistant: [], highlighted: [], docs: [], inPerson: [], plan: "compass", runs: {} };

const nowIso = () => new Date().toISOString();
const entry = (actor: Actor, text: string) => ({ ts: nowIso(), actor, text });
const ev = (type: string, data?: Record<string, unknown>) => ({ type, ts: nowIso(), data });

const placeOf = (p: UserProfile | null) => {
  const d = p ? getDestination(p.destinationId) : null;
  return d ? { city: d.city, country: d.country } : undefined;
};

/** Recompute pre-review stages (needs_input / ready_for_review / hand-off to expert) from fields, documents and slot. */
function settle(run: AutopilotRun, s: Pick<State, "profile" | "docs">): AutopilotRun {
  if (!["draft", "needs_input", "ready_for_review", "expert_review"].includes(run.stage)) return run;
  const cl = s.profile ? buildChecklist(s.profile.destinationId, s.profile.nationality, s.profile.purpose) : [];
  const task = cl.find((t) => t.id === run.taskId);
  const pb = getPlaybook(run.taskId, task, placeOf(s.profile));
  /* Keep the work log truthful: add a new entry whenever the wallet count changes. */
  const ready = pb.docs.filter((d) => docState(d, s.docs, cl).ready).length;
  const lastDocLog = [...run.timeline].reverse().find((e) => /documents ready/i.test(e.text));
  const lastCount = lastDocLog?.text.match(/(\d+) of \d+ documents/)?.[1];
  if (lastCount !== undefined && Number(lastCount) !== ready) {
    run = { ...run, timeline: [...run.timeline, entry("agent", `Document wallet updated: ${ready} of ${pb.docs.length} documents ready.`)] };
  }
  const blockers = runBlockers(run, pb, s.docs, cl);
  if (run.stage === "expert_review") {
    // A document that stops being valid (for instance the expert asked for a new one) sends the run back to the traveller.
    const bad = blockers.find((b) => b.kind === "document");
    if (!bad) return run;
    return { ...run, stage: "needs_input", timeline: [...run.timeline, entry("agent", `Sent back to you: ${bad.label} needs a new file.`)], updatedAt: nowIso() };
  }
  let stage: AutopilotRun["stage"] = blockers.length ? "needs_input" : "ready_for_review";
  let timeline = run.timeline;
  if (stage === "ready_for_review" && run.needsExpert && run.expert?.decision === "pending") {
    stage = "expert_review";
    timeline = [...timeline, entry("agent", `Everything is filled in. Sent to ${run.expert.name} for expert review.`)];
  }
  if (stage === run.stage && timeline === run.timeline) return run;
  return { ...run, stage, timeline, updatedAt: nowIso() };
}

function withStatus(s: State, taskId: string, st: TaskStatus): State {
  return {
    ...s,
    statuses: { ...s.statuses, [taskId]: st },
    completedOn: st === "completed" ? { ...s.completedOn, [taskId]: nowIso().slice(0, 10) } : s.completedOn,
    highlighted: s.highlighted.filter((h) => h !== taskId),
    events: [...s.events, ev("task_status", { taskId, status: st })],
  };
}

function patchRun(s: State, taskId: string, fn: (r: AutopilotRun) => AutopilotRun, event?: [string, Record<string, unknown>?]): State {
  const r = s.runs[taskId];
  if (!r) return s;
  const next = settle(fn(r), s);
  return {
    ...s,
    runs: { ...s.runs, [taskId]: { ...next, updatedAt: nowIso() } },
    events: event ? [...s.events.slice(-499), ev(event[0], { taskId, ...(event[1] ?? {}) })] : s.events,
  };
}

interface Ctx extends State {
  ready: boolean;
  checklist: Task[];
  startPersona: (id: string) => void;
  startCustom: (p: UserProfile) => void;
  setStatus: (taskId: string, s: TaskStatus) => void;
  log: (type: string, data?: Record<string, unknown>) => void;
  addAssistant: (m: ChatMsg) => void;
  setHighlighted: (ids: string[]) => void;
  rate: (n: number) => void;
  reset: () => void;
  /** Points the store at an account's data: load the demo traveller, start clean, or restore what that account saved. */
  switchAccount: (email: string, mode: "valentina" | "fresh" | "restore") => void;
  /** Marks (or unmarks) a document as "I'll bring the original in person". Uploads are handled by the document store. */
  toggleDoc: (doc: string) => void;
  setFeedback: (index: number, f: "up" | "down") => void;
  clearAssistant: () => void;
  setPlan: (plan: Plan, payer?: PlanPayer) => void;
  startTrial: () => void;
  startRun: (taskId: string) => void;
  payFee: (taskId: string, via: FeeVia) => void;
  unpayFee: (taskId: string) => void;
  updateRunField: (taskId: string, key: string, value: string) => void;
  pickSlot: (taskId: string, slot: ChosenSlot) => void;
  requestExpertReview: (taskId: string) => void;
  expertApprove: (taskId: string, note?: string) => void;
  expertRequestChanges: (taskId: string, note: string) => void;
  approveAndSign: (taskId: string, signatureName: string) => void;
  advanceRun: (taskId: string) => void;
  cancelRun: (taskId: string) => void;
}

const AppCtx = createContext<Ctx | null>(null);

const AUTHORITY_ACK_MS = 20_000;
const AUTHORITY_DONE_MS = 60_000;

/** Moves a submitted run to its next stage with the authority. Returns null when there is nothing to advance. */
function advanceState(s: State, taskId: string): State | null {
  const r = s.runs[taskId];
  if (!r) return null;
  if (r.stage === "submitted") {
    const next: AutopilotRun = { ...r, stage: "in_progress_with_authority", updatedAt: nowIso(), timeline: [...r.timeline, entry("agent", "The authority acknowledged the application.")] };
    return { ...s, runs: { ...s.runs, [taskId]: next }, events: [...s.events, ev("autopilot_advance", { taskId, stage: next.stage })] };
  }
  if (r.stage === "in_progress_with_authority") {
    const next: AutopilotRun = { ...r, stage: "done", updatedAt: nowIso(), timeline: [...r.timeline, entry("agent", "The authority resolved the procedure. Marked as done in your checklist.")] };
    return withStatus({ ...s, runs: { ...s.runs, [taskId]: next } }, taskId, "completed");
  }
  return null;
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<State>(empty);
  const [ready, setReady] = useState(false);
  const keyRef = useRef(KEY);
  /** Names of the verified uploads of the signed-in account (from the document store). */
  const verifiedRef = useRef<string[]>([]);
  const [owner, setOwner] = useState<string | null>(null);

  useEffect(() => {
    try {
      const email = readSession()?.email;
      keyRef.current = keyFor(email);
      setOwner(email ?? "guest");
      const raw = email ? localStorage.getItem(keyRef.current) : null;
      if (raw) setState({ ...empty, ...JSON.parse(raw) });
    } catch {}
    setReady(true);
  }, []);

  /** The wallet follows the document store: a document is ready once an upload of it has been verified. */
  const applyVerified = useCallback((names: string[]) => {
    verifiedRef.current = names;
    setState((s) => {
      const docs = Array.from(new Set([...names, ...(s.inPerson ?? [])]));
      const same = docs.length === (s.docs ?? []).length && docs.every((d) => (s.docs ?? []).includes(d));
      if (same) return s;
      const next = { ...s, docs };
      const runs: Record<string, AutopilotRun> = {};
      for (const [k, r] of Object.entries(s.runs ?? {})) runs[k] = settle(r, next);
      return { ...next, runs };
    });
  }, []);
  useEffect(() => {
    if (!ready || !owner) return;
    return subscribeDocuments(owner, (list) => applyVerified(verifiedNames(list)));
  }, [ready, owner, applyVerified]);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(keyRef.current, JSON.stringify(state));
    } catch {}
  }, [state, ready]);

  const log = useCallback((type: string, data?: Record<string, unknown>) => {
    setState((s) => ({ ...s, events: [...s.events.slice(-499), { type, ts: new Date().toISOString(), data }] }));
  }, []);

  const startPersona = useCallback((id: string) => {
    const p = personas.find((x) => x.id === id);
    if (!p) return;
    setState({
      ...empty,
      docs: [...verifiedRef.current],
      profile: {
        personaId: p.id,
        name: p.name,
        age: p.age,
        nationality: p.nationality,
        nationalityLabel: p.nationalityLabel,
        passport: p.passport,
        phone: p.phone,
        email: p.email,
        destinationId: p.destinationId,
        purpose: p.purpose,
        institution: p.institution,
        arrivalDate: p.arrivalDate,
        duration: p.duration,
        neighbourhood: p.neighbourhood,
        accommodation: p.accommodation,
      },
      statuses: { ...p.initialStatus },
      completedOn: { ...(p.completedOn ?? {}) },
      events: [{ type: "onboarding_completed", ts: new Date().toISOString(), data: { persona: p.id } }],
    });
  }, []);

  const switchAccount = useCallback(
    (email: string, mode: "valentina" | "fresh" | "restore") => {
      keyRef.current = keyFor(email);
      verifiedRef.current = [];
      setOwner(email);
      if (mode === "valentina") return startPersona("valentina");
      let next: State = empty;
      if (mode === "restore") {
        try {
          const raw = localStorage.getItem(keyRef.current);
          if (raw) next = { ...empty, ...JSON.parse(raw) };
        } catch {}
      }
      setState(next);
    },
    [startPersona],
  );

  const startCustom = useCallback((profile: UserProfile) => {
    setState({ ...empty, docs: [...verifiedRef.current], profile, events: [{ type: "onboarding_completed", ts: new Date().toISOString(), data: { destination: profile.destinationId } }] });
  }, []);

  const setStatus = useCallback((taskId: string, st: TaskStatus) => {
    setState((s) => {
      if ((st === "completed" || st === "in_progress") && s.profile) {
        const cl = buildChecklist(s.profile.destinationId, s.profile.nationality, s.profile.purpose);
        const t = cl.find((x) => x.id === taskId);
        if (t && isBlocked(t, s.statuses)) return s;
      }
      return {
      ...s,
      statuses: { ...s.statuses, [taskId]: st },
      completedOn: st === "completed" ? { ...s.completedOn, [taskId]: new Date().toISOString().slice(0, 10) } : s.completedOn,
      highlighted: s.highlighted.filter((h) => h !== taskId),
      events: [...s.events, { type: "task_status", ts: new Date().toISOString(), data: { taskId, status: st } }],
      };
    });
  }, []);

  const addAssistant = useCallback((m: ChatMsg) => setState((s) => ({ ...s, assistant: [...s.assistant.slice(-60), m] })), []);
  const setHighlighted = useCallback((ids: string[]) => setState((s) => ({ ...s, highlighted: ids })), []);
  const rate = useCallback((n: number) => setState((s) => ({ ...s, satisfaction: n, events: [...s.events, { type: "satisfaction", ts: new Date().toISOString(), data: { score: n } }] })), []);
  const reset = useCallback(() => {
    try {
      const keys: string[] = [];
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && ((k.startsWith("nomad-") && !["nomad-theme", "nomad-session", "nomad-accounts"].includes(k)) || k === OLD_KEY)) keys.push(k);
      }
      keys.forEach((k) => localStorage.removeItem(k));
    } catch {}
    verifiedRef.current = [];
    void clearAllDocuments();
    setState(empty);
  }, []);

  const checklist = useMemo(
    () => (state.profile ? buildChecklist(state.profile.destinationId, state.profile.nationality, state.profile.purpose) : []),
    [state.profile],
  );

  const toggleDoc = useCallback(
    (doc: string) =>
      setState((s) => {
        const inPerson = (s.inPerson ?? []).includes(doc) ? s.inPerson.filter((d) => d !== doc) : [...(s.inPerson ?? []), doc];
        const docs = Array.from(new Set([...verifiedRef.current, ...inPerson]));
        const runs: Record<string, AutopilotRun> = {};
        for (const [k, r] of Object.entries(s.runs)) runs[k] = settle(r, { profile: s.profile, docs });
        return { ...s, inPerson, docs, runs, events: [...s.events, ev("document_in_person", { doc, on: inPerson.includes(doc) })] };
      }),
    [],
  );

  const setPlan = useCallback((plan: Plan, payer?: PlanPayer) => {
    setState((s) => ({ ...s, plan, planPayer: plan === "compass" ? undefined : (payer ?? s.planPayer ?? "self"), events: [...s.events, ev("plan_change", { plan, payer: payer ?? null })] }));
  }, []);

  const startTrial = useCallback(() => {
    setState((s) => {
      const end = new Date();
      end.setDate(end.getDate() + 14);
      return { ...s, plan: "autopilot", planPayer: "self", trialEndsOn: end.toISOString().slice(0, 10), events: [...s.events, ev("trial_started", { plan: "autopilot" })] };
    });
  }, []);

  const startRun = useCallback((taskId: string) => {
    setState((s) => {
      if (s.runs[taskId] || !s.profile) return s;
      const cl = buildChecklist(s.profile.destinationId, s.profile.nationality, s.profile.purpose);
      const task = cl.find((t) => t.id === taskId);
      if (task && isBlocked(task, s.statuses)) return s;
      const pb = getPlaybook(taskId, task, placeOf(s.profile));
      const fields = prefill(pb, s.profile);
      const filled = Object.values(fields).filter((x) => x.value).length;
      const docReady = pb.docs.filter((d) => s.docs.some((w) => d.test(w) || w === d.label)).length;
      const needsExpert = s.plan === "first-class";
      const run: AutopilotRun = {
        taskId,
        taskTitle: task?.title ?? taskId,
        formCode: pb.formCode,
        formName: pb.formName,
        applicant: s.profile.name,
        stage: "draft",
        createdAt: nowIso(),
        updatedAt: nowIso(),
        fields,
        slot: null,
        feeStatus: "to_pay",
        needsExpert,
        expert: needsExpert ? { ...ASSIGNED_EXPERT, decision: "pending" } : undefined,
        timeline: [
          entry("agent", `Read your profile and the official requirements${task?.officialSourceName ? ` (${task.officialSourceName})` : ""}.`),
          entry("agent", `Pre-filled ${filled} of ${pb.fields.length} fields of ${pb.formCode} from your profile.`),
          entry("agent", `Checked your document wallet: ${docReady} of ${pb.docs.length} documents ready.`),
          entry("agent", pb.appointment ? "Found appointment slots for you to choose from." : "No appointment needed for this procedure."),
          entry("agent", `Fee identified: ${pb.fee.code ?? pb.fee.label}.`),
        ],
      };
      const settled = settle(run, s);
      const base = { ...s, runs: { ...s.runs, [taskId]: settled }, events: [...s.events, ev("autopilot_run_started", { taskId })] };
      return (s.statuses[taskId] ?? "pending") === "pending" ? withStatus(base, taskId, "in_progress") : base;
    });
  }, []);

  const updateRunField = useCallback((taskId: string, key: string, value: string) => {
    setState((s) => {
      const r = s.runs[taskId];
      if (!r || !["draft", "needs_input", "ready_for_review", "expert_review"].includes(r.stage)) return s;
      return patchRun(s, taskId, (x) => ({ ...x, fields: { ...x.fields, [key]: { value, source: "you" } } }));
    });
  }, []);

  const pickSlot = useCallback((taskId: string, slot: ChosenSlot) => {
    setState((s) => patchRun(s, taskId, (x) => ({ ...x, slot, timeline: [...x.timeline, entry("you", `Picked appointment: ${slot.date} ${slot.time}, ${slot.office}.`)] }), ["autopilot_slot", { slot: slot.id }]));
  }, []);

  const requestExpertReview = useCallback((taskId: string) => {
    setState((s) => {
      const r = s.runs[taskId];
      if (!r || !["needs_input", "ready_for_review", "expert_review"].includes(r.stage)) return s;
      const cl = s.profile ? buildChecklist(s.profile.destinationId, s.profile.nationality, s.profile.purpose) : [];
      const open = runBlockers(r, getPlaybook(taskId, cl.find((t) => t.id === taskId), placeOf(s.profile)), s.docs, cl).filter((b) => b.kind !== "expert");
      if (open.length) return s;
      const expert = { ...(r.expert ?? ASSIGNED_EXPERT), decision: "pending" as const, note: undefined, decidedAt: undefined };
      const next: AutopilotRun = {
        ...r,
        stage: "expert_review",
        expert,
        updatedAt: nowIso(),
        timeline: [...r.timeline, entry("you", "Asked an expert to check the application."), entry("agent", `Sent to ${expert.name} for expert review.`)],
      };
      return { ...s, runs: { ...s.runs, [taskId]: next }, events: [...s.events, ev("autopilot_expert_requested", { taskId })] };
    });
  }, []);

  const expertApprove = useCallback((taskId: string, note?: string) => {
    setState((s) =>
      patchRun(
        s,
        taskId,
        (x) => ({
          ...x,
          stage: x.stage === "expert_review" ? "ready_for_review" : x.stage,
          expert: { ...(x.expert ?? ASSIGNED_EXPERT), decision: "approved", note, decidedAt: nowIso() },
          timeline: [...x.timeline, entry("expert", note ? `Checked and approved. Note: ${note}` : "Checked and approved. Ready for your signature.")],
        }),
        ["autopilot_expert_approved"],
      ),
    );
  }, []);

  const expertRequestChanges = useCallback((taskId: string, note: string) => {
    setState((s) =>
      patchRun(
        s,
        taskId,
        (x) => ({
          ...x,
          stage: "needs_input",
          expert: { ...(x.expert ?? ASSIGNED_EXPERT), decision: "changes", note, decidedAt: nowIso() },
          timeline: [...x.timeline, entry("expert", `Asked for changes. Note: ${note}`)],
        }),
        ["autopilot_expert_changes"],
      ),
    );
  }, []);

  const approveAndSign = useCallback((taskId: string, signatureName: string) => {
    setState((s) => {
      const r = s.runs[taskId];
      const name = signatureName.trim();
      if (!r || r.stage !== "ready_for_review" || name.length < 2) return s;
      if (r.needsExpert && r.expert?.decision !== "approved") return s;
      const cl = s.profile ? buildChecklist(s.profile.destinationId, s.profile.nationality, s.profile.purpose) : [];
      const pb = getPlaybook(taskId, cl.find((t) => t.id === taskId), placeOf(s.profile));
      if (feeRequired(pb) && r.feeStatus !== "paid") return s;
      const signed: AutopilotRun = {
        ...r,
        stage: "submitted",
        signature: { name, at: nowIso() },
        updatedAt: nowIso(),
        timeline: [
          ...r.timeline,
          entry("you", `Approved and signed as "${name}".`),
          entry("agent", `Submitted ${r.formCode} on your behalf.`),
        ],
      };
      return { ...s, runs: { ...s.runs, [taskId]: signed }, events: [...s.events, ev("autopilot_signed", { taskId })] };
    });
  }, []);

  const payFee = useCallback((taskId: string, via: FeeVia) => {
    setState((s) => {
      const r = s.runs[taskId];
      if (!r || r.feeStatus === "paid" || ["submitted", "in_progress_with_authority", "done"].includes(r.stage)) return s;
      const text = via === "nomad" ? "Fee paid with Nomad." : "You confirmed you paid the fee yourself.";
      return patchRun(s, taskId, (x) => ({ ...x, feeStatus: "paid", feeVia: via, timeline: [...x.timeline, entry("you", text)] }), ["autopilot_fee_paid", { via }]);
    });
  }, []);

  const unpayFee = useCallback((taskId: string) => {
    setState((s) => {
      const r = s.runs[taskId];
      if (!r || r.feeStatus !== "paid" || ["submitted", "in_progress_with_authority", "done"].includes(r.stage)) return s;
      return patchRun(s, taskId, (x) => ({ ...x, feeStatus: "to_pay", feeVia: undefined, timeline: [...x.timeline, entry("you", "Marked the fee as not paid.")] }));
    });
  }, []);

  const advanceRun = useCallback((taskId: string) => {
    setState((s) => advanceState(s, taskId) ?? s);
  }, []);

  /** The authority answers on its own: "With the authority" about 20 s after signing, "Resolved" after about 60 s. Timestamps are stored, so it continues after a reload. */
  useEffect(() => {
    if (!ready) return;
    const id = window.setInterval(() => {
      setState((s) => {
        let cur = s;
        const now = Date.now();
        for (const [taskId, r] of Object.entries(s.runs ?? {})) {
          const signedAt = Date.parse(r.signature?.at ?? r.updatedAt);
          if (!Number.isFinite(signedAt)) continue;
          const age = now - signedAt;
          if (r.stage === "submitted" && age >= AUTHORITY_ACK_MS) cur = advanceState(cur, taskId) ?? cur;
          if (cur.runs[taskId]?.stage === "in_progress_with_authority" && age >= AUTHORITY_DONE_MS) cur = advanceState(cur, taskId) ?? cur;
        }
        return cur;
      });
    }, 2000);
    return () => window.clearInterval(id);
  }, [ready]);

  const cancelRun = useCallback((taskId: string) => {
    setState((s) => {
      const r = s.runs[taskId];
      if (!r || ["submitted", "in_progress_with_authority", "done"].includes(r.stage)) return s;
      const runs = { ...s.runs };
      delete runs[taskId];
      return { ...s, runs, events: [...s.events, ev("autopilot_cancelled", { taskId })] };
    });
  }, []);
  const setFeedback = useCallback(
    (index: number, f: "up" | "down") =>
      setState((s) => ({
        ...s,
        assistant: s.assistant.map((m, i) => (i === index ? { ...m, feedback: f } : m)),
        events: [...s.events, { type: "assistant_feedback", ts: new Date().toISOString(), data: { value: f } }],
      })),
    [],
  );
  const clearAssistant = useCallback(() => setState((s) => ({ ...s, assistant: [] })), []);

  const value: Ctx = {
    ...state,
    docs: state.docs ?? [],
    inPerson: state.inPerson ?? [],
    runs: state.runs ?? {},
    plan: state.plan ?? "compass",
    ready,
    checklist,
    startPersona,
    switchAccount,
    startCustom,
    setStatus,
    log,
    addAssistant,
    setHighlighted,
    rate,
    reset,
    toggleDoc,
    setFeedback,
    clearAssistant,
    setPlan,
    startTrial,
    startRun,
    payFee,
    unpayFee,
    updateRunField,
    pickSlot,
    requestExpertReview,
    expertApprove,
    expertRequestChanges,
    approveAndSign,
    advanceRun,
    cancelRun,
  };
  return <AppCtx.Provider value={value}>{children}</AppCtx.Provider>;
}

export function useApp() {
  const c = useContext(AppCtx);
  if (!c) throw new Error("useApp outside AppProvider");
  return c;
}

export function statusOf(statuses: Record<string, TaskStatus>, id: string): TaskStatus {
  return statuses[id] ?? "pending";
}
