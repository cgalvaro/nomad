"use client";

import { useCallback, useEffect, useState } from "react";
import { getDestination } from "@/lib/content";
import { useApp } from "@/lib/store";
import { docState, feeRequired, formatSlot, getPlaybook } from "@/lib/autopilot";
import type RunStatusPill from "@/components/autopilot/RunStatusPill";

export interface Case {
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

export interface Decision {
  caseId: string;
  kind: "approve" | "changes";
  note: string;
  at: string;
  title: string;
  form: string;
  applicant: string;
  example: boolean;
  by?: string;
}

export const DECISIONS_KEY = "nomad-expert-decisions";
const t0 = "2027-01-20T09:00:00.000Z";

export const EXAMPLES: Case[] = [
  {
    id: "ex-1",
    title: "Foreigner ID card (TIE)",
    form: "EX-17",
    applicant: "Kenji Watanabe",
    status: "Waiting for review",
    example: true,
    fields: [
      { label: "Full name", value: "Kenji Watanabe", source: "From profile" },
      { label: "Passport number", value: "TZ4821907", source: "From profile" },
      { label: "Nationality", value: "Japanese", source: "From profile" },
      { label: "Street address in Madrid", value: "Calle de Fernández de los Ríos 38, 28015", source: "Entered by user" },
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
    applicant: "Amira Haddad",
    status: "Flagged: permit expires soon",
    example: true,
    fields: [
      { label: "Full name", value: "Amira Haddad", source: "From profile" },
      { label: "Passport number", value: "MA7305518", source: "From profile" },
      { label: "Institution", value: "Universidad Pontificia Comillas", source: "From profile" },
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

export const caseHref = (id: string) => `/expert/case?id=${encodeURIComponent(id)}`;

/** The review queue: live runs from the traveller app in this browser, plus two example cases. Decisions persist. */
export function useExpertCases() {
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
  useEffect(() => {
    try {
      const raw = localStorage.getItem(DECISIONS_KEY);
      if (raw) setDecisions(JSON.parse(raw));
    } catch {}
    setLoaded(true);
  }, []);

  const decide = useCallback(
    (c: Case, kind: "approve" | "changes", note: string, by?: string) => {
      const d: Decision = { caseId: c.id, kind, note: note.trim(), at: new Date().toISOString(), title: c.title, form: c.form, applicant: c.applicant, example: c.example, by };
      setDecisions((x) => {
        const next = { ...x, [c.id]: d };
        try {
          localStorage.setItem(DECISIONS_KEY, JSON.stringify(next));
        } catch {}
        return next;
      });
      if (!c.example) {
        if (kind === "approve") expertApprove(c.id, d.note || undefined);
        else expertRequestChanges(c.id, d.note);
      }
    },
    [expertApprove, expertRequestChanges],
  );

  const examples = EXAMPLES.filter((e) => !decisions[e.id]);
  const cases = [...liveCases, ...examples];
  const decided = Object.values(decisions).sort((a, b) => b.at.localeCompare(a.at));
  const todayKey = new Date().toDateString();
  const decidedToday = decided.filter((d) => new Date(d.at).toDateString() === todayKey).length;
  return { loaded, cases, liveCases, examples, decisions, decided, decidedToday, decide };
}
