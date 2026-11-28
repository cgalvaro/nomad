"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/** localStorage keys owned by the people / partner side of Nomad. */
export const B2B_KEYS = {
  mentorThreads: "nomad-mentor-threads",
  chatExtra: "nomad-chat-extra",
  employees: "nomad-employer-employees",
} as const;

export interface MsgRec {
  from: "me" | "them";
  text: string;
  ts: string;
}

export interface MentorThread {
  id: string; // `mentor-<mentorId>`
  mentorId: string;
  messages: MsgRec[];
  unread: number;
  updated: string;
  /** A simulated reply that will be delivered at `at` (epoch ms), even if the user leaves the page. */
  pending?: { at: number; text: string };
}

/** Small persisted-state hook. `update` always works on the latest value and writes through immediately. */
export function useStore<T>(key: string, initial: T): [T, (fn: (prev: T) => T) => void, boolean] {
  const [val, setVal] = useState<T>(initial);
  const ref = useRef<T>(initial);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(key);
      if (raw) {
        const v = JSON.parse(raw) as T;
        ref.current = v;
        setVal(v);
      }
    } catch {}
    setReady(true);
  }, [key]);

  const update = useCallback(
    (fn: (prev: T) => T) => {
      const next = fn(ref.current);
      ref.current = next;
      setVal(next);
      try {
        localStorage.setItem(key, JSON.stringify(next));
      } catch {}
    },
    [key],
  );

  return [val, update, ready];
}

export function fmtTime(iso: string): string {
  const d = new Date(iso);
  if (isNaN(d.getTime())) return "";
  const now = new Date();
  const sameDay = d.toDateString() === now.toDateString();
  if (sameDay) return d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
  const diff = (now.getTime() - d.getTime()) / 86400000;
  if (diff < 7) return d.toLocaleDateString("en-GB", { weekday: "short" });
  return d.toLocaleDateString("en-GB", { day: "2-digit", month: "short" });
}

export function downloadText(filename: string, text: string, type = "text/csv;charset=utf-8") {
  const blob = new Blob([text], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function eur(n: number): string {
  return `€${n.toLocaleString("en-GB", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}
