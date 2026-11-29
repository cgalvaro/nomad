"use client";

import Link from "next/link";
import { useState, type ComponentType, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Briefcase, Eye, EyeOff, GraduationCap, HeartHandshake, Plane, ShieldCheck } from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { FloatingCard } from "@/components/motion";
import { Company, HeroScene, Mentors, PlaneRoute, University } from "@/components/illustrations";
import type { IllProps } from "@/components/illustrations";
import { MentorArt } from "@/components/mentor/bits";
import { SPACES, type Space } from "@/lib/session";

export const FIELD = "mt-2 w-full rounded-2xl bg-sunk px-5 py-4 text-[16.5px] text-ink outline-none transition placeholder:text-faint focus:bg-card focus:shadow-[0_0_0_2px_var(--accent)]";
export const LABEL = "text-[14px] font-medium text-ink-2";

const ICON: Record<Space, ComponentType<{ size?: number; strokeWidth?: number }>> = { traveller: Plane, university: GraduationCap, company: Briefcase, expert: ShieldCheck, mentor: HeartHandshake };
export const ART: Record<Space, { Art: ComponentType<IllProps>; caption: string }> = {
  traveller: { Art: PlaneRoute, caption: "Every procedure of your move, in order." },
  university: { Art: University, caption: "A calmer September for the international office." },
  company: { Art: Company, caption: "Permits and renewals, with HR signing each file." },
  expert: { Art: Mentors, caption: "Review the work Autopilot prepared." },
  mentor: { Art: MentorArt, caption: "This year's students guide next year's." },
};

/** Split layout: form on the left, a scene with a floating illustration on the right (desktop only). */
export function AuthShell({ space, children, back = { href: "/", label: "Back to the site" } }: { space: Space; children: ReactNode; back?: { href: string; label: string } }) {
  const { Art, caption } = ART[space];
  return (
    <main className="min-h-dvh lg:grid lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
      <div className="mx-auto flex min-h-dvh w-full max-w-[560px] flex-col px-5 pb-10 pt-6 sm:px-8 lg:max-w-none lg:px-14">
        <div className="flex items-center justify-between">
          <Link href="/" aria-label="Nomad">
            <Logo size={20} />
          </Link>
          <Link href={back.href} className="text-[14px] font-semibold text-ink-2 transition hover:text-ink">
            {back.label}
          </Link>
        </div>
        <div className="flex flex-1 flex-col justify-center py-10 lg:max-w-[480px]">{children}</div>
      </div>
      <aside className="navy relative isolate hidden overflow-hidden bg-[#0a0b2e] lg:sticky lg:top-0 lg:block lg:h-dvh" aria-hidden>
        <HeroScene className="absolute inset-0 -z-10 h-full w-full" parallax={false} plane={space === "traveller"} />
        <div className="flex h-full flex-col items-center justify-center px-12 pb-24">
          <AnimatePresence mode="wait">
            <motion.div key={space} initial={{ opacity: 0, y: 24, scale: 0.94 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -16, scale: 0.97 }} transition={{ duration: 0.45, ease: [0.2, 0.7, 0.2, 1] }} className="flex flex-col items-center text-center">
              <FloatingCard amplitude={9} duration={6}>
                <span className="grid place-items-center rounded-[48px] bg-white/10 p-8 shadow-[0_40px_80px_-30px_rgba(0,0,0,.6)] backdrop-blur-sm">
                  <Art size={280} />
                </span>
              </FloatingCard>
              <p className="mt-10 max-w-[26ch] font-display text-[26px] font-semibold leading-tight tracking-[-0.03em] text-white">{caption}</p>
            </motion.div>
          </AnimatePresence>
        </div>
      </aside>
    </main>
  );
}

/** Five-way space selector. `expertLabel` lets sign up say "Apply as an expert". Two columns on a phone (the fifth spans both), 3 + 2 on wider screens. */
export function SpacePicker({ value, onChange, expertLabel = "Nomad expert" }: { value: Space; onChange: (s: Space) => void; expertLabel?: string }) {
  const reduce = useReducedMotion();
  return (
    <div role="radiogroup" aria-label="Space" className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-6">
      {SPACES.map((s, i) => {
        const Icon = ICON[s.id];
        const on = s.id === value;
        return (
          <button key={s.id} type="button" role="radio" aria-checked={on} onClick={() => onChange(s.id)} className={`relative flex items-center gap-2.5 rounded-2xl px-3.5 py-3 text-left text-[14px] font-semibold transition sm:flex-col sm:items-start sm:gap-2 ${i === SPACES.length - 1 ? "col-span-2" : ""} ${i < 3 ? "sm:col-span-2" : "sm:col-span-3"} ${on ? "text-ink" : "bg-sunk text-ink-2 hover:bg-hover hover:text-ink"}`}>
            {on && <motion.span layoutId="auth-space" className="absolute inset-0 rounded-2xl bg-accent-soft shadow-[inset_0_0_0_2px_var(--accent)]" transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 420, damping: 36 }} />}
            <span className={`relative ${on ? "text-accent" : ""}`}>
              <Icon size={18} strokeWidth={1.9} />
            </span>
            <span className="relative leading-tight">{s.id === "expert" ? expertLabel : s.short}</span>
          </button>
        );
      })}
    </div>
  );
}

export function PasswordField({ value, onChange, autoComplete, id = "password", label = "Password", hint }: { value: string; onChange: (v: string) => void; autoComplete: string; id?: string; label?: string; hint?: string }) {
  const [show, setShow] = useState(false);
  return (
    <div>
      <label htmlFor={id} className={LABEL}>
        {label}
      </label>
      <div className="relative">
        <input id={id} type={show ? "text" : "password"} className={`${FIELD} pr-14`} value={value} onChange={(e) => onChange(e.target.value)} autoComplete={autoComplete} required />
        <button type="button" onClick={() => setShow((v) => !v)} aria-label={show ? "Hide password" : "Show password"} aria-pressed={show} className="absolute right-3 top-[calc(50%+4px)] grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full text-muted transition hover:text-ink">
          {show ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </div>
      {hint && <p className="mt-1.5 text-[13px] text-muted">{hint}</p>}
    </div>
  );
}

export function FormError({ children }: { children: ReactNode }) {
  return (
    <AnimatePresence initial={false}>
      {children && (
        <motion.p key="err" role="alert" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden text-[14px] text-stamp">
          {children}
        </motion.p>
      )}
    </AnimatePresence>
  );
}

/** Full-screen "welcome" overlay used while the app switches into a space. */
export const TONE: Record<Space, string> = {
  traveller: "linear-gradient(135deg,#2330e8,#6a5cff)",
  university: "linear-gradient(135deg,#7b68ee,#b3a5ff)",
  company: "linear-gradient(135deg,#1a26c9,#2f6bff)",
  expert: "linear-gradient(135deg,#0a0b2e,#14b8a6)",
  mentor: "linear-gradient(135deg,#ffb27a,#3dd68c)",
};
