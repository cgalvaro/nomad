"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, Briefcase, GraduationCap, Plane, ShieldCheck } from "lucide-react";
import { ThemeCycle, useTheme } from "@/components/AppShell";
import { Logo, LogoMark } from "@/components/brand/Logo";
import Mono from "@/components/b2b/Mono";
import { SPACES, useSession, type DemoAccount, type Space } from "@/lib/session";
import { useApp } from "@/lib/store";

const ICON: Record<Space, React.ComponentType<{ size?: number; strokeWidth?: number }>> = { traveller: Plane, university: GraduationCap, company: Briefcase, expert: ShieldCheck };
const TONE: Record<Space, string> = {
  traveller: "linear-gradient(135deg,#2330e8,#6a5cff)",
  university: "linear-gradient(135deg,#7b68ee,#b3a5ff)",
  company: "linear-gradient(135deg,#1a26c9,#2f6bff)",
  expert: "linear-gradient(135deg,#0a0b2e,#14b8a6)",
};
const VERB: Record<Space, string> = { traveller: "your move", university: "the University space", company: "the Company space", expert: "the Expert console" };

function Gateway() {
  const router = useRouter();
  const params = useSearchParams();
  const { theme, set } = useTheme();
  const { signIn } = useSession();
  const { ready, profile } = useApp();
  const raw = params.get("space");
  const q = raw === "employer" || raw === "business" ? "company" : raw === "office" ? "university" : raw === "experts" ? "expert" : raw;
  const [space, setSpace] = useState<Space>(SPACES.some((s) => s.id === q) ? (q as Space) : "traveller");
  const [pick, setPick] = useState(0);
  const [entering, setEntering] = useState<{ space: Space; name: string } | null>(null);
  const info = SPACES.find((s) => s.id === space)!;

  useEffect(() => {
    if (SPACES.some((s) => s.id === q)) setSpace(q as Space);
  }, [q]);
  useEffect(() => setPick(0), [space]);
  useEffect(() => {
    if (SPACES.some((s) => s.id === q)) setSpace(q as Space);
  }, [q]);

  const enter = (a: DemoAccount) => {
    const userName = space === "traveller" && profile ? profile.name : a.userName;
    signIn({ space, orgName: a.orgName, userName });
    setEntering({ space, name: userName });
    const dest = space === "traveller" ? (profile ? "/home" : "/onboarding") : info.href;
    setTimeout(() => router.push(dest), 1100);
  };

  return (
    <div className="min-h-dvh bg-paper">
      <header className="mx-auto flex h-16 max-w-6xl items-center gap-4 px-4 lg:px-8">
        <Link href="/" aria-label="Nomad home" className="shrink-0">
          <span className="sm:hidden">
            <LogoMark size={30} />
          </span>
          <span className="hidden sm:inline">
            <Logo size={19} />
          </span>
        </Link>
        <Link href="/" className="ml-auto inline-flex items-center gap-1.5 text-[14px] font-medium text-muted transition-colors hover:text-ink">
          <ArrowLeft size={15} /> Back to the site
        </Link>
        <ThemeCycle theme={theme} set={set} />
      </header>

      <main className="mx-auto max-w-6xl px-4 pb-24 pt-8 lg:px-8 lg:pt-14">
        <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.55, ease: [0.2, 0.7, 0.2, 1] }}>
          <h1 className="display text-[40px] sm:text-[56px]">Sign in to Nomad</h1>
          <p className="mt-4 max-w-[58ch] text-[16.5px] leading-relaxed text-ink-2">Nomad has four private spaces, each with its own tools. Choose where you are going. This is a demo, so there are no passwords: you pick an account and go in.</p>
        </motion.div>

        <div className="mt-12 grid gap-12 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:gap-16">
          <div className="grid gap-3 sm:grid-cols-2" role="radiogroup" aria-label="Space">
            {SPACES.map((s, i) => {
              const Icon = ICON[s.id];
              const on = s.id === space;
              return (
                <motion.button
                  key={s.id}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  onClick={() => setSpace(s.id)}
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.08 + i * 0.07, ease: [0.2, 0.7, 0.2, 1] }}
                  className={`relative rounded-[26px] p-6 text-left transition-shadow ${on ? "bg-card shadow-[var(--shadow-lift)]" : "bg-sunk hover:bg-hover"}`}
                >
                  {on && <motion.span layoutId="space-ring" className="absolute inset-0 rounded-[26px] shadow-[inset_0_0_0_2px_var(--accent)]" transition={{ type: "spring", stiffness: 420, damping: 36 }} />}
                  <span className="relative grid h-11 w-11 place-items-center rounded-2xl text-white" style={{ background: TONE[s.id] }}>
                    <Icon size={20} strokeWidth={1.9} />
                  </span>
                  <span className="relative mt-4 block text-[13.5px] text-muted">{s.who}</span>
                  <span className="relative block font-display text-[22px] font-semibold tracking-[-0.03em] text-ink">{s.label}</span>
                  <span className="relative mt-2 block text-[14px] leading-snug text-ink-2">{s.blurb}</span>
                </motion.button>
              );
            })}
          </div>

          <div className="lg:sticky lg:top-8 lg:self-start">
            <AnimatePresence mode="wait">
              <motion.div key={space} initial={{ opacity: 0, x: 18 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -18 }} transition={{ duration: 0.25 }} className="rounded-[28px] bg-card p-7 shadow-[var(--shadow)] sm:p-9">
                <p className="text-[14px] text-muted">Demo {info.accounts.length > 1 ? "accounts" : "account"}</p>
                <h2 className="mt-1 font-display text-[26px] font-semibold tracking-[-0.035em] text-ink">Sign in as {info.label.toLowerCase() === "nomad expert" ? "a Nomad expert" : `a ${info.label.toLowerCase()}`}</h2>
                <ul className="mt-5 space-y-2">
                  {info.accounts.map((a, i) => {
                    const name = space === "traveller" && profile ? profile.name : a.userName;
                    const on = i === pick;
                    return (
                      <li key={a.userName}>
                        <button type="button" onClick={() => setPick(i)} aria-pressed={on} className={`flex w-full items-center gap-3.5 rounded-2xl p-3 text-left transition ${on ? "bg-accent-soft" : "hover:bg-hover"}`}>
                          <Mono name={name} size={44} />
                          <span className="min-w-0">
                            <span className="block truncate text-[15.5px] font-semibold text-ink">{name}</span>
                            <span className="block truncate text-[13.5px] text-muted">
                              {a.role}
                              {a.orgName !== "Nomad" && a.orgName !== name ? `, ${a.orgName}` : ""}
                            </span>
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
                <button type="button" className="btn btn-primary mt-7 w-full" onClick={() => enter(info.accounts[pick])} disabled={!!entering || (space === "traveller" && !ready)}>
                  Enter {VERB[space]}
                </button>
                <p className="mt-4 text-[13.5px] leading-relaxed text-muted">
                  {space === "traveller" ? (profile ? "Your plan and documents are saved in this browser." : "You will set up your move first, it takes about a minute.") : "The session lives in this browser only. Sign out any time from the space itself."}
                </p>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </main>

      <AnimatePresence>
        {entering && (
          <motion.div key="enter" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.35 }} className="fixed inset-0 z-50 grid place-items-center" style={{ background: TONE[entering.space] }} role="status" aria-live="polite">
            <div className="text-center text-white">
              <motion.div initial={{ scale: 0.7, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring", stiffness: 260, damping: 20, delay: 0.1 }} className="mx-auto w-fit">
                <LogoMark size={72} variant="white" />
              </motion.div>
              <motion.p initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="font-display mt-6 text-[26px] font-semibold tracking-[-0.03em]">
                Welcome, {entering.name.split(" ")[0]}
              </motion.p>
              <motion.p initial={{ opacity: 0 }} animate={{ opacity: 0.85 }} transition={{ delay: 0.5 }} className="mt-1 text-[15px]">
                Opening {VERB[entering.space]}
              </motion.p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function SignIn() {
  return (
    <Suspense fallback={<div className="min-h-dvh bg-paper" />}>
      <Gateway />
    </Suspense>
  );
}
