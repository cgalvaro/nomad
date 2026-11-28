"use client";

import { useState } from "react";
import { Check, PenLine } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import type { FeeStatus } from "@/lib/autopilot";

const norm = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();

const SCRIPT = '"Segoe Script","Bradley Hand","Snell Roundhand","Brush Script MT",cursive';

/** Final approval on a navy spotlight: typed-name signature with explicit consent. Nothing is submitted before this. */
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
  const reduce = useReducedMotion();
  const matches = norm(name) === norm(expectedName);
  const locked = blockers.length > 0 || waitingForExpert;
  const feeOpen = !!fee && fee.status !== "paid";
  const can = !locked && !feeOpen && matches && agree;
  const showMismatch = touched && name.trim() !== "" && !matches;
  return (
    <section className="spotlight navy p-6 sm:p-7" aria-labelledby="sign-h">
      <p className="text-[13px] font-medium text-[#c3c6f7]">Approve and sign</p>
      <h2 id="sign-h" className="font-display mt-1.5 text-[26px] font-semibold leading-[1.05] tracking-[-0.04em] text-white">
        {locked ? "Almost ready for your OK." : "Nothing is sent until you sign."}
      </h2>
      {fee && (
        <p className="mt-4 flex items-center justify-between gap-3 text-[13.5px] text-[#c3c6f7]">
          <span>
            Fee <span className="font-mono text-[12.5px] text-white">{fee.code}</span>
          </span>
          <span className="inline-flex items-center gap-2 font-medium text-white">
            <i className={`h-2 w-2 rounded-full ${fee.status === "paid" ? "bg-[#3dd68c]" : "bg-[#ff9a5c]"}`} aria-hidden />
            {fee.status === "paid" ? "Paid" : "Not paid yet"}
          </span>
        </p>
      )}
      {locked ? (
        <p className="mt-3 text-[14px] leading-relaxed text-[#c3c6f7]">
          {waitingForExpert
            ? "An expert has to check the application before you can sign."
            : `${blockers.length === 1 ? "One thing is" : `${blockers.length} things are`} left for you: ${blockers.slice(0, 3).join(", ")}${blockers.length > 3 ? " and more" : ""}. They are marked on the form.`}
        </p>
      ) : (
        <form
          className="mt-5 space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            setTouched(true);
            if (can) onSign(name);
          }}
        >
          <label className="block">
            <span className="text-[13px] text-[#c3c6f7]">Type your full name to sign</span>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              onFocus={(e) => e.currentTarget.select()}
              onBlur={() => setTouched(true)}
              placeholder={expectedName}
              autoComplete="off"
              aria-invalid={showMismatch}
              className="mt-1.5 w-full rounded-2xl bg-white/10 px-4 py-3 text-[18px] font-semibold tracking-tight text-white outline-none placeholder:font-normal placeholder:text-white/35 focus-visible:bg-white/15 focus-visible:shadow-[0_0_0_2px_#9d93ff]"
            />
          </label>
          <div className="relative h-14 overflow-hidden" aria-hidden>
            <AnimatePresence>
              {matches && (
                <motion.p
                  key="sig"
                  initial={reduce ? false : { clipPath: "inset(0 100% 0 0)", opacity: 1 }}
                  animate={{ clipPath: "inset(0 0% 0 0)" }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.9, ease: "easeOut" }}
                  className="absolute inset-0 truncate border-b border-white/25 text-[34px] italic leading-[52px] text-white"
                  style={{ fontFamily: SCRIPT }}
                >
                  {name}
                </motion.p>
              )}
            </AnimatePresence>
            {!matches && <p className="absolute inset-x-0 bottom-2 border-b border-dashed border-white/20" />}
          </div>
          {showMismatch && (
            <p role="alert" className="text-[13px] text-white">
              It has to match the name on your passport: {expectedName}
            </p>
          )}
          <label className="flex cursor-pointer items-start gap-3 text-[13.5px] leading-snug text-[#c3c6f7]">
            <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} className="peer sr-only" />
            <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-md bg-white/12 text-transparent transition peer-checked:bg-[#3dd68c] peer-checked:text-[#0a0b2e] peer-focus-visible:shadow-[0_0_0_2px_#9d93ff]">
              <Check size={13} strokeWidth={3.2} />
            </span>
            <span>Nomad submits this for you. You can cancel until it is submitted.</span>
          </label>
          <button type="submit" className="btn-light w-full py-3.5 text-[15px]" disabled={!can}>
            <PenLine size={16} /> Approve and sign
          </button>
          {feeOpen && <p className="text-[13px] text-[#c3c6f7]">Settle the fee ({fee!.code}) first: tick &ldquo;I&rsquo;ve paid the fee&rdquo; or pay with Nomad (sandbox).</p>}
        </form>
      )}
      <p className="mt-5 text-[12.5px] text-[#9a9dc9]">Sandbox: nothing is sent to any authority.</p>
    </section>
  );
}
