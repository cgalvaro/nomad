"use client";

import { useState } from "react";
import { Check, PenLine } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import type { FeeStatus } from "@/lib/autopilot";
import { StatusText } from "@/components/ui";
import { thingsCount } from "./helpers";

const norm = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();

const SCRIPT = '"Segoe Script","Bradley Hand","Snell Roundhand","Brush Script MT",cursive';

/**
 * Final approval, integrated in the page: a sticky bottom bar on mobile, a sticky block in the right column on desktop.
 * It shows what is left, the fee state and the Approve and sign button; once everything is ready it expands into the
 * signature field and consent. Nothing is submitted before the typed signature.
 */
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
  const [open, setOpen] = useState(false);
  const reduce = useReducedMotion();
  const matches = norm(name) === norm(expectedName);
  const locked = blockers.length > 0 || waitingForExpert;
  const feeOpen = !!fee && fee.status !== "paid";
  const ready = !locked && !feeOpen;
  const can = ready && matches && agree;
  const showMismatch = touched && name.trim() !== "" && !matches;

  const headline = waitingForExpert
    ? "Waiting for the expert"
    : blockers.length > 0
      ? `${thingsCount(blockers.length)} left before you can sign`
      : feeOpen
        ? "Pay the fee, then you can sign"
        : "Ready for your OK";
  const sub = waitingForExpert ? "An expert checks the application first." : !ready ? "They are marked on the form." : "Nothing is sent until you sign. You can cancel until it is submitted.";

  return (
    <section
      aria-labelledby="sign-h"
      className="fixed inset-x-0 bottom-[calc(68px+env(safe-area-inset-bottom,0px))] z-30 max-h-[78dvh] overflow-y-auto bg-surface/95 px-5 pb-4 pt-4 shadow-[0_-18px_40px_-20px_rgba(19,21,94,0.35)] backdrop-blur-xl [scrollbar-width:none] lg:static lg:max-h-none lg:overflow-visible lg:rounded-[24px] lg:bg-surface lg:p-6 lg:shadow-[var(--shadow)] lg:backdrop-blur-none"
    >
      <div className="flex items-center gap-4 lg:block">
        <div className="min-w-0 flex-1">
          <h2 id="sign-h" className="font-display text-[17px] font-semibold leading-tight tracking-[-0.025em] text-ink lg:text-[20px]">
            {headline}
          </h2>
          <p className="mt-0.5 hidden text-[14px] leading-snug text-muted lg:block">{sub}</p>
          {fee && (
            <p className="mt-1 text-[13.5px] text-ink-2 lg:mt-3">
              <StatusText tone={fee.status === "paid" ? "ok" : "warn"}>{fee.status === "paid" ? `Fee paid (${fee.code})` : `Fee not paid yet (${fee.code})`}</StatusText>
            </p>
          )}
        </div>
        <button type="button" className="btn-primary shrink-0 !px-5 lg:hidden" disabled={!ready} aria-expanded={open} onClick={() => setOpen((o) => !o)}>
          <PenLine size={15} /> {open ? "Hide" : "Approve and sign"}
        </button>
      </div>

      <AnimatePresence initial={false}>
        {ready && (
          <motion.div
            key="sign"
            initial={reduce ? false : { height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.4, ease: [0.2, 0.7, 0.2, 1] }}
            className={`overflow-hidden ${open ? "" : "max-lg:hidden"}`}
          >
            <form
              className="space-y-4 pt-5"
              onSubmit={(e) => {
                e.preventDefault();
                setTouched(true);
                if (can) onSign(name);
              }}
            >
              <label className="block">
                <span className="text-[13px] text-muted">Type your full name to sign</span>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  onFocus={(e) => e.currentTarget.select()}
                  onBlur={() => setTouched(true)}
                  placeholder={expectedName}
                  autoComplete="off"
                  aria-invalid={showMismatch}
                  className="mt-1.5 w-full rounded-2xl bg-sunk px-4 py-3 text-[17px] font-semibold tracking-tight text-ink outline-none placeholder:font-normal placeholder:text-faint focus-visible:shadow-[0_0_0_2px_var(--accent)]"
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
                      className="absolute inset-0 truncate border-b border-line-2 text-[32px] italic leading-[52px] text-accent"
                      style={{ fontFamily: SCRIPT }}
                    >
                      {name}
                    </motion.p>
                  )}
                </AnimatePresence>
                {!matches && <p className="absolute inset-x-0 bottom-2 border-b border-dashed border-line-2" />}
              </div>
              {showMismatch && (
                <p role="alert" className="text-[13px] text-ink">
                  It has to match the name on your passport: {expectedName}
                </p>
              )}
              <label className="flex cursor-pointer items-start gap-3 text-[13.5px] leading-snug text-ink-2">
                <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} className="peer sr-only" />
                <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-md bg-sunk text-transparent transition peer-checked:bg-gradient-to-br peer-checked:from-blue peer-checked:to-violet peer-checked:text-white peer-focus-visible:shadow-[0_0_0_2px_var(--accent)]">
                  <Check size={13} strokeWidth={3.2} />
                </span>
                <span>Nomad submits this for you. You can cancel until it is submitted.</span>
              </label>
              <button type="submit" className="btn-primary w-full py-3.5 text-[15px]" disabled={!can}>
                <PenLine size={16} /> Approve and sign
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {!ready && (
        <button type="button" className="btn-primary mt-4 hidden w-full py-3.5 text-[15px] lg:inline-flex" disabled>
          <PenLine size={16} /> Approve and sign
        </button>
      )}
      <p className="mt-3 hidden text-[12.5px] text-muted lg:block">Sandbox: nothing is sent to any authority.</p>
    </section>
  );
}
