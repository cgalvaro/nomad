"use client";

/**
 * Messages between a Nomad expert and a traveller, shared by the expert console and the traveller app.
 * Demo backend: everything lives in localStorage of this browser (one key), and every open tab updates live
 * through a BroadcastChannel (with the `storage` event as a fallback).
 *
 * A thread belongs to a case: `${ownerEmail}::${taskId}` for a live case (the traveller's account), `example::${id}` for
 * the example cases of the console. In an example thread the "applicant" answers a few seconds after the expert writes
 * (scripted by keywords), so the console can be demoed alone.
 */

import { useCallback, useEffect, useState } from "react";

export type Side = "expert" | "traveller";

export interface ExpertMessage {
  id: string;
  from: Side;
  authorName: string;
  text: string;
  ts: string;
  /** The expert also asked for this document (it is marked as needing attention). */
  attachmentDocType?: string;
  /** Who has seen it. The sender has always seen their own message. */
  read: { expert: boolean; traveller: boolean };
}

export interface ExpertThread {
  key: string;
  caseId: string;
  ownerEmail: string;
  example: boolean;
  title: string;
  form: string;
  applicant: string;
  expertName: string;
  expertRole?: string;
  messages: ExpertMessage[];
  updated: string;
  /** A scripted applicant reply that will be delivered at `at` (epoch ms), even after leaving the page. */
  pending?: { at: number; id: string; text: string; authorName: string };
}

export interface ThreadMeta {
  caseId: string;
  ownerEmail: string;
  example: boolean;
  title: string;
  form: string;
  applicant: string;
  expertName: string;
  expertRole?: string;
}

export const MESSAGES_KEY = "nomad-expert-messages";
export const EXAMPLE_OWNER = "example";
const CHANNEL = "nomad-expert-messages";

export const threadKey = (owner: string, caseId: string) => `${owner}::${caseId}`;
/** Id of the thread in the traveller's chat list (`/chat/expert-<taskId>`). */
export const travellerThreadId = (taskId: string) => `expert-${taskId}`;

type All = Record<string, ExpertThread>;

/* ------------------------------------------------------------ persistence */

let cache: All | null = null;
const listeners = new Set<() => void>();
let channel: BroadcastChannel | null = null;
let ticker: number | undefined;

function read(): All {
  try {
    const raw = localStorage.getItem(MESSAGES_KEY);
    return raw ? (JSON.parse(raw) as All) : {};
  } catch {
    return {};
  }
}

function fresh(): All {
  cache = read();
  return cache;
}

function emit() {
  listeners.forEach((f) => f());
}

function commit(next: All) {
  cache = next;
  try {
    localStorage.setItem(MESSAGES_KEY, JSON.stringify(next));
  } catch {}
  try {
    channel?.postMessage({ at: Date.now() });
  } catch {}
  emit();
}

function ensureChannel() {
  if (channel || typeof BroadcastChannel === "undefined") return;
  try {
    channel = new BroadcastChannel(CHANNEL);
    channel.onmessage = () => {
      fresh();
      emit();
    };
  } catch {}
}

const uid = () => (typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `m${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`);
const nowIso = () => new Date().toISOString();

/* ---------------------------------------------------------------- actions */

/** Delivers the scripted replies whose time has come. Reads the latest data first, so two tabs do not double up. */
export function deliverDue(now = Date.now()) {
  const all = fresh();
  let changed = false;
  const next: All = {};
  for (const [k, t] of Object.entries(all)) {
    const p = t.pending;
    if (p && p.at <= now) {
      changed = true;
      const has = t.messages.some((m) => m.id === p.id);
      next[k] = {
        ...t,
        pending: undefined,
        updated: nowIso(),
        messages: has ? t.messages : [...t.messages, { id: p.id, from: "traveller", authorName: p.authorName, text: p.text, ts: nowIso(), read: { expert: false, traveller: true } }],
      };
    } else next[k] = t;
  }
  if (changed) commit(next);
}

/** The expert writes to the traveller. Creates the thread on first use. */
export function sendFromExpert(meta: ThreadMeta, text: string, attachmentDocType?: string) {
  const v = text.trim();
  if (!v) return;
  const key = threadKey(meta.ownerEmail, meta.caseId);
  const all = fresh();
  const cur = all[key];
  const msg: ExpertMessage = { id: uid(), from: "expert", authorName: meta.expertName, text: v, ts: nowIso(), attachmentDocType, read: { expert: true, traveller: false } };
  const base: ExpertThread = cur ?? { ...meta, key, messages: [], updated: nowIso() };
  const t: ExpertThread = {
    ...base,
    // The traveller sees the name of whoever wrote last.
    expertName: meta.expertName,
    expertRole: meta.expertRole ?? base.expertRole,
    title: meta.title,
    form: meta.form,
    applicant: meta.applicant,
    messages: [...base.messages, msg],
    updated: msg.ts,
  };
  if (meta.example && !t.pending) {
    const id = uid();
    t.pending = { id, at: Date.now() + 3500 + Math.round(Math.random() * 2000), text: scriptedReply(v, attachmentDocType), authorName: meta.applicant };
  }
  commit({ ...all, [key]: t });
}

/** The traveller answers an existing thread. */
export function sendFromTraveller(key: string, authorName: string, text: string) {
  const v = text.trim();
  const all = fresh();
  const cur = all[key];
  if (!v || !cur) return;
  const msg: ExpertMessage = { id: uid(), from: "traveller", authorName, text: v, ts: nowIso(), read: { expert: false, traveller: true } };
  commit({ ...all, [key]: { ...cur, messages: [...cur.messages, msg], updated: msg.ts } });
}

/** Marks everything the other side wrote as seen by `side`. Writes only when something changes. */
export function markRead(key: string, side: Side) {
  const all = fresh();
  const cur = all[key];
  if (!cur || !cur.messages.some((m) => m.from !== side && !m.read[side])) return;
  commit({ ...all, [key]: { ...cur, messages: cur.messages.map((m) => (m.from !== side && !m.read[side] ? { ...m, read: { ...m.read, [side]: true } } : m)) } });
}

/** Removes every thread (used by the demo reset through localStorage clearing, here for completeness). */
export function clearMessages() {
  commit({});
}

/* ------------------------------------------------------------ derivations */

export const unreadFor = (t: ExpertThread, side: Side) => t.messages.filter((m) => m.from !== side && !m.read[side]).length;
export const lastMessage = (t: ExpertThread) => t.messages[t.messages.length - 1];
/** The last message the expert sent, which the traveller sees inline on the run screen. */
export const lastFromExpert = (t: ExpertThread) => [...t.messages].reverse().find((m) => m.from === "expert");

/** Threads a person can see: the traveller only their own live cases, the expert those plus the example cases. */
export function visibleTo(all: ExpertThread[], side: Side, email: string | undefined | null): ExpertThread[] {
  return all.filter((t) => (side === "expert" ? t.example || t.ownerEmail === email : !t.example && t.ownerEmail === email));
}

/* ------------------------------------------------------------------ hooks */

function subscribe(cb: () => void) {
  ensureChannel();
  listeners.add(cb);
  if (listeners.size === 1) {
    window.addEventListener("storage", onStorage);
    ticker = window.setInterval(() => deliverDue(), 1500);
  }
  return () => {
    listeners.delete(cb);
    if (listeners.size === 0) {
      window.removeEventListener("storage", onStorage);
      window.clearInterval(ticker);
    }
  };
}

function onStorage(e: StorageEvent) {
  if (e.key !== null && e.key !== MESSAGES_KEY) return;
  fresh();
  emit();
}

/** Every thread of the browser, newest first. `ready` is false until localStorage has been read. */
export function useMessageThreads(): { threads: ExpertThread[]; ready: boolean } {
  const [state, setState] = useState<{ threads: ExpertThread[]; ready: boolean }>({ threads: [], ready: false });
  useEffect(() => {
    const sync = () => setState({ threads: Object.values(cache ?? fresh()).sort((a, b) => b.updated.localeCompare(a.updated)), ready: true });
    fresh();
    sync();
    deliverDue();
    return subscribe(sync);
  }, []);
  return state;
}

/** One thread by key, plus actions. */
export function useMessageThread(key: string | null | undefined) {
  const { threads, ready } = useMessageThreads();
  const thread = key ? threads.find((t) => t.key === key) : undefined;
  const read = useCallback((side: Side) => key && markRead(key, side), [key]);
  return { thread, ready, markRead: read };
}

/** Unread messages for one side across the threads it can see. */
export function useUnreadMessages(side: Side, email: string | undefined | null): number {
  const { threads } = useMessageThreads();
  return visibleTo(threads, side, email).reduce((n, t) => n + unreadFor(t, side), 0);
}

/* --------------------------------------------------- scripted applicant */

/** A short, plausible answer from a fictional applicant, picked by keywords in what the expert wrote. */
export function scriptedReply(text: string, attachment?: string): string {
  const t = text.toLowerCase();
  if (attachment) return `Understood, I will upload a new ${attachment.toLowerCase()} today and tell you when it is there.`;
  if (/address|domicil|direcci|padr[oó]n|empadron|street|calle/.test(t)) return "Yes, it is Calle de Fernández de los Ríos 38, 3ºB, 28015 Madrid. I can send the registration certificate too if you need it.";
  if (/passport|expire|renew|pasaporte|caduc/.test(t)) return "My passport is valid until 2034, so there is nothing to renew. I can upload a fresh scan if the first one is not clear.";
  if (/sign|firma|waiting|ready|approved|all good/.test(t)) return "Thank you. I will sign it today as soon as I am at my laptop.";
  if (/photo|foto|picture|image|blurry|scan/.test(t)) return "Sure, I will take a new one in good light and upload it this afternoon.";
  if (/appointment|cita|slot|date|when/.test(t)) return "Any weekday morning works for me. Tell me if you need me to change the slot.";
  if (/fee|pay|tasa|modelo|790/.test(t)) return "I have not paid the fee yet. Is it better to pay before the appointment or on the same day?";
  if (/\?/.test(t)) return "Good question, let me check and come back to you today.";
  return "Thanks for letting me know. I will take care of it and write back if anything is unclear.";
}
