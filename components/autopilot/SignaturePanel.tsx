"use client";

import { useState } from "react";
import { PenLine } from "lucide-react";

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
  onSign,
}: {
  expectedName: string;
  blockers: string[];
  waitingForExpert: boolean;
  onSign: (name: string) => void;
}) {
  const [name, setName] = useState("");
  const [agree, setAgree] = useState(false);
  const matches = norm(name) === norm(expectedName);
  const locked = blockers.length > 0 || waitingForExpert;
  const can = !locked && matches && agree;
  return (
    <section className="card p-5" aria-labelledby="sign-h">
      <p className="eyebrow">Approve & sign</p>
      <h2 id="sign-h" className="mt-1 text-[20px] font-semibold tracking-tight">
        Nothing is submitted until you sign
      </h2>
      {locked ? (
        <p className="mt-3 text-[13.5px] text-ink-2">
          {waitingForExpert
            ? "An expert has to check the application before you can sign."
            : `${blockers.length} ${blockers.length === 1 ? "thing needs" : "things need"} you first: ${blockers.slice(0, 3).join(", ")}${blockers.length > 3 ? "…" : ""}.`}
        </p>
      ) : (
        <div className="mt-3 space-y-3">
          <label className="block">
            <span className="text-[12.5px] text-ink-3">Type your full name to sign</span>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={expectedName}
              autoComplete="off"
              className="mt-1 w-full rounded-lg border border-line bg-card px-3 py-2.5 text-[18px] font-semibold tracking-tight outline-none focus-visible:border-accent"
            />
          </label>
          {name && !matches && <p className="text-[12px] text-stamp">It must match the name on your passport: {expectedName}</p>}
          <label className="flex items-start gap-2.5 text-[13px] text-ink-2">
            <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} className="mt-0.5 h-4 w-4 accent-[var(--accent)]" />
            <span>Nomad will submit this on your behalf. You can cancel until it is submitted.</span>
          </label>
          <button className="btn-primary w-full" disabled={!can} onClick={() => onSign(name)}>
            <PenLine size={15} /> Approve & sign
          </button>
        </div>
      )}
      <p className="mt-3 font-mono text-[10.5px] text-ink-3">Sandbox · nothing is sent to any authority</p>
    </section>
  );
}
