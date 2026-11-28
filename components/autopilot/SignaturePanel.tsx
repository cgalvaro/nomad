"use client";

import { useState } from "react";
import { PenLine } from "lucide-react";
import type { FeeStatus } from "@/lib/autopilot";

const norm = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();

/** Final approval: typed-name signature with explicit consent. Nothing is submitted before this. */
export default function SignaturePanel({
  expectedName,
  blockers,
  waitingForExpert,
  fee,
  onSign,
}: {
  expectedName: string;
  blockers: string[];
  waitingForExpert: boolean;
  /** Fee state for procedures with a fee; omit for free procedures. */
  fee?: { code: string; status: FeeStatus };
  onSign: (name: string) => void;
}) {
  const [name, setName] = useState("");
  const [agree, setAgree] = useState(false);
  const [touched, setTouched] = useState(false);
  const matches = norm(name) === norm(expectedName);
  const locked = blockers.length > 0 || waitingForExpert;
  const feeOpen = !!fee && fee.status !== "paid";
  const can = !locked && !feeOpen && matches && agree;
  const showMismatch = touched && name.trim() !== "" && !matches;
  return (
    <section className="card p-5" aria-labelledby="sign-h">
      <p className="eyebrow">Approve & sign</p>
      <h2 id="sign-h" className="mt-1 text-[20px] font-semibold tracking-tight">
        Nothing is submitted until you sign
      </h2>
      {fee && (
        <p className="mt-3 flex items-baseline justify-between gap-3 border-y border-line py-2.5 text-[13px]">
          <span className="text-muted">Fee · {fee.code}</span>
          <span className={`font-mono text-[12px] ${fee.status === "paid" ? "text-ink" : "text-stamp"}`}>{fee.status === "paid" ? "Paid" : "Not paid yet"}</span>
        </p>
      )}
      {locked ? (
        <p className="mt-3 text-[13.5px] text-ink-2">
          {waitingForExpert
            ? "An expert has to check the application before you can sign."
            : `${blockers.length} ${blockers.length === 1 ? "thing needs" : "things need"} you first: ${blockers.slice(0, 3).join(", ")}${blockers.length > 3 ? "…" : ""}.`}
        </p>
      ) : (
        <form
          className="mt-3 space-y-3"
          onSubmit={(e) => {
            e.preventDefault();
            setTouched(true);
            if (can) onSign(name);
          }}
        >
          <label className="block">
            <span className="text-[12.5px] text-ink-3">Type your full name to sign</span>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              onFocus={(e) => e.currentTarget.select()}
              onBlur={() => setTouched(true)}
              placeholder={expectedName}
              autoComplete="off"
              aria-invalid={showMismatch}
              className={`mt-1 w-full rounded-lg border bg-card px-3 py-2.5 text-[18px] font-semibold tracking-tight outline-none placeholder:font-normal placeholder:text-faint focus-visible:border-accent ${showMismatch ? "border-stamp/60" : "border-line"}`}
            />
          </label>
          {showMismatch && (
            <p role="alert" className="text-[12px] text-stamp">
              It must match the name on your passport: {expectedName}
            </p>
          )}
          <label className="flex items-start gap-2.5 text-[13px] text-ink-2">
            <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} className="mt-0.5 h-4 w-4 accent-[var(--accent)]" />
            <span>Nomad will submit this on your behalf. You can cancel until it is submitted.</span>
          </label>
          <button type="submit" className="btn-primary w-full" disabled={!can}>
            <PenLine size={15} /> Approve & sign
          </button>
          {feeOpen && <p className="text-[12px] text-stamp">Settle the fee ({fee!.code}) first: tick &ldquo;I&rsquo;ve paid the fee&rdquo; or pay with Nomad (sandbox).</p>}
        </form>
      )}
      <p className="mt-3 font-mono text-[10.5px] text-ink-3">Sandbox · nothing is sent to any authority</p>
    </section>
  );
}
