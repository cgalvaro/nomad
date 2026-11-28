"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Logo } from "@/components/brand/Logo";
import { ThemeCycle, useTheme } from "@/components/AppShell";
import { useSession, type Space } from "@/lib/session";
import { useApp } from "@/lib/store";

export type Audience = "travellers" | "business" | "universities" | "experts";

export const AUDIENCES: { id: Audience; label: string; href: string }[] = [
  { id: "travellers", label: "For travellers", href: "/" },
  { id: "business", label: "For companies", href: "/business" },
  { id: "universities", label: "For universities", href: "/universities" },
  { id: "experts", label: "For experts", href: "/experts" },
];

/** Where each audience signs in, gets started and lands once signed in. Same two buttons on every landing. */
const ACTIONS: Record<Audience, { space: Space; signIn: string; start: string; open: { label: string; href: string } }> = {
  travellers: { space: "traveller", signIn: "/signin?space=traveller", start: "/onboarding", open: { label: "Open your plan", href: "/home" } },
  business: { space: "company", signIn: "/signin?space=company", start: "/signin?space=company", open: { label: "Open your workspace", href: "/employer" } },
  universities: { space: "university", signIn: "/signin?space=university", start: "/signin?space=university", open: { label: "Open your workspace", href: "/office" } },
  experts: { space: "expert", signIn: "/signin?space=expert", start: "/signin?space=expert", open: { label: "Open the console", href: "/expert" } },
};

/** Shared public header: audience switcher, then always "Sign in" + "Get started" (or one "Open…" button when already signed in to that space). */
export function PublicHeader({ active, anchors = [] }: { active: Audience; cta?: { label: string; href: string }; anchors?: { label: string; href: string }[] }) {
  const actions = ACTIONS[active];
  const { session } = useSession();
  const { profile } = useApp();
  const signedIn = active === "travellers" ? !!profile : session?.space === actions.space;
  const [scrolled, setScrolled] = useState(false);
  const { theme, set } = useTheme();
  const reduce = useReducedMotion();
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  const switcher = (
    <nav aria-label="Who is Nomad for" className="flex items-center gap-0.5 overflow-x-auto rounded-full p-1">
      {AUDIENCES.map((a) => {
        const on = a.id === active;
        return (
          <Link key={a.id} href={a.href} aria-current={on ? "page" : undefined} className={`relative whitespace-nowrap rounded-full px-3.5 py-1.5 text-[13.5px] font-medium transition-colors ${on ? (scrolled ? "text-white" : "text-[#13155e]") : scrolled ? "text-ink-2 hover:text-ink" : "text-white/80 hover:text-white"}`}>
            {on && <motion.span layoutId="aud-pill" transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 380, damping: 32 }} className={`absolute inset-0 -z-0 rounded-full ${scrolled ? "bg-gradient-to-r from-blue to-violet" : "bg-white"}`} />}
            <span className="relative">{a.label}</span>
          </Link>
        );
      })}
    </nav>
  );
  return (
    <header className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${scrolled ? "bg-[var(--blur-bg)] shadow-[0_10px_30px_-24px_rgba(19,21,94,.5)] backdrop-blur-xl" : "navy bg-transparent"}`}>
      <div className="mx-auto flex h-[64px] max-w-[1200px] items-center justify-between gap-3 px-5 sm:px-8">
        <Link href="/" aria-label="Nomad">
          <Logo size={20} variant={scrolled ? "color" : "white"} />
        </Link>
        <div className="hidden md:block">{switcher}</div>
        <div className="flex items-center gap-1.5 sm:gap-2.5">
          <span className="hidden sm:block">
            <ThemeCycle theme={theme} set={set} />
          </span>
          {signedIn ? (
            <Link href={actions.open.href} className={`${scrolled ? "btn-primary" : "btn-light"} !py-2.5`}>
              {actions.open.label}
            </Link>
          ) : (
            <>
              <Link href={actions.signIn} className={`rounded-full px-3 py-2 text-[14px] font-semibold transition ${scrolled ? "text-ink-2 hover:text-ink" : "text-white/90 hover:text-white"}`}>
                Sign in
              </Link>
              <Link href={actions.start} className={`${scrolled ? "btn-primary" : "btn-light"} !py-2.5`}>
                Get started
              </Link>
            </>
          )}
        </div>
      </div>
      <div className="mx-auto max-w-[1200px] px-3 pb-2 md:hidden">{switcher}</div>
      {anchors.length > 0 && <span className="sr-only">{anchors.map((a) => a.label).join(", ")}</span>}
    </header>
  );
}

export function PublicFooter() {
  return (
    <footer className="navy bg-[#0a0b2e]">
      <div className="mx-auto grid max-w-[1200px] gap-10 px-5 py-14 sm:px-8 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <Logo size={20} variant="white" />
          <p className="mt-4 max-w-[44ch] text-[13.5px] leading-relaxed text-muted">
            Nomad launches in Madrid first and opens more cities soon. Every procedure shows its official source and the date we last checked it, and anything simulated is labelled as such.
          </p>
        </div>
        <ul className="space-y-2.5 text-[14px]">
          {AUDIENCES.map((a) => (
            <li key={a.id}>
              <Link href={a.href} className="text-ink-2 transition hover:text-ink">
                {a.label}
              </Link>
            </li>
          ))}
        </ul>
        <ul className="space-y-2.5 text-[14px]">
          <li>
            <Link href="/signin" className="text-ink-2 transition hover:text-ink">
              Sign in
            </Link>
          </li>
          <li>
            <Link href="/onboarding" className="text-ink-2 transition hover:text-ink">
              Get started
            </Link>
          </li>
        </ul>
      </div>
    </footer>
  );
}
