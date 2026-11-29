"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowRight, LogOut } from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { ThemeCycle, useTheme } from "@/components/AppShell";
import { spaceInfo, useSession, type Space } from "@/lib/session";

export type Audience = "travellers" | "business" | "universities" | "experts" | "mentors";

export const AUDIENCES: { id: Audience; label: string; href: string }[] = [
  { id: "travellers", label: "For travellers", href: "/" },
  { id: "business", label: "For companies", href: "/business" },
  { id: "universities", label: "For universities", href: "/universities" },
  { id: "experts", label: "For experts", href: "/experts" },
  { id: "mentors", label: "For mentors", href: "/mentoring" },
];

/** The space each landing belongs to. Sign in and Sign up always point at it. */
export const AUDIENCE_SPACE: Record<Audience, Space> = { travellers: "traveller", business: "company", universities: "university", experts: "expert", mentors: "mentor" };

const OPEN_LABEL: Record<Space, string> = { traveller: "Open your plan", university: "Open the University space", company: "Open the Company space", expert: "Open the Expert console", mentor: "Open the Mentor space" };

/** Avatar with a small menu, shown instead of Sign in / Sign up once someone is signed in. */
function AccountMenu({ scrolled }: { scrolled: boolean }) {
  const { session, signOut } = useSession();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const away = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", away);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("mousedown", away);
      document.removeEventListener("keydown", esc);
    };
  }, [open]);
  if (!session) return null;
  const info = spaceInfo(session.space);
  const initials = (session.userName || session.email).replace(/[^A-Za-zÀ-ÿ ]/g, "").split(" ").filter(Boolean).map((w) => w[0]).slice(0, 2).join("").toUpperCase() || "N";
  return (
    <div ref={ref} className="relative">
      <button type="button" onClick={() => setOpen((v) => !v)} aria-haspopup="menu" aria-expanded={open} aria-label="Account menu" className={`grid h-10 w-10 place-items-center rounded-full bg-gradient-to-br from-blue to-violet font-display text-[14px] font-semibold text-white transition hover:-translate-y-px ${scrolled ? "" : "ring-2 ring-white/60"}`}>
        {initials}
      </button>
      <AnimatePresence>
        {open && (
          <motion.div role="menu" initial={{ opacity: 0, y: -6, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -6, scale: 0.97 }} transition={{ duration: 0.16 }} className="absolute right-0 top-[calc(100%+10px)] z-50 w-[260px] origin-top-right rounded-3xl bg-card p-2 text-ink shadow-[var(--shadow-lift)]">
            <div className="px-3.5 pb-2.5 pt-3">
              <p className="truncate text-[14.5px] font-semibold">{session.userName || session.email}</p>
              <p className="truncate text-[12.5px] text-muted">{session.email}</p>
            </div>
            <Link role="menuitem" href={info.href} onClick={() => setOpen(false)} className="flex items-center gap-2.5 rounded-2xl px-3.5 py-2.5 text-[14px] font-medium text-ink transition hover:bg-hover">
              <ArrowRight size={15} /> {OPEN_LABEL[session.space]}
            </Link>
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                signOut();
                setOpen(false);
              }}
              className="flex w-full items-center gap-2.5 rounded-2xl px-3.5 py-2.5 text-left text-[14px] font-medium text-ink-2 transition hover:bg-hover hover:text-ink"
            >
              <LogOut size={15} /> Sign out
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/** Shared public header: audience switcher, then always "Sign in" + "Sign up" (or the account menu when signed in). */
export function PublicHeader({ active }: { active: Audience; cta?: { label: string; href: string }; anchors?: { label: string; href: string }[] }) {
  const space = AUDIENCE_SPACE[active];
  const { session, ready: sessionReady } = useSession();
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
    <nav aria-label="Who is Nomad for" className="flex items-center gap-0.5 overflow-x-auto rounded-full p-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      {AUDIENCES.map((a) => {
        const on = a.id === active;
        return (
          <Link key={a.id} href={a.href} aria-current={on ? "page" : undefined} className={`relative whitespace-nowrap rounded-full px-3 py-1.5 text-[13.5px] md:px-2.5 lg:px-3.5 font-medium transition-colors ${on ? (scrolled ? "text-white" : "text-[#13155e]") : scrolled ? "text-ink-2 hover:text-ink" : "text-white/80 hover:text-white"}`}>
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
        <div className="hidden min-w-0 md:block">{switcher}</div>
        <div className="flex items-center gap-1.5 sm:gap-2.5">
          <span className="hidden sm:block">
            <ThemeCycle theme={theme} set={set} />
          </span>
          {!sessionReady ? (
            <span className="block h-10 w-[150px]" aria-hidden />
          ) : session ? (
            <AccountMenu scrolled={scrolled} />
          ) : (
            <>
              <Link href={`/signin?space=${space}`} className={`rounded-full px-3 py-2 text-[14px] font-semibold transition ${scrolled ? "text-ink-2 hover:text-ink" : "text-white/90 hover:text-white"}`}>
                Sign in
              </Link>
              <Link href={`/signup?space=${space}`} className={`${scrolled ? "btn-primary" : "btn-light"} !py-2.5`}>
                Sign up
              </Link>
            </>
          )}
        </div>
      </div>
      <div className="mx-auto max-w-[1200px] px-3 pb-2 md:hidden">{switcher}</div>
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
            Nomad launches in Madrid first and opens more cities soon. Every procedure shows its official source and the date we last checked it.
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
            <Link href="/signup" className="text-ink-2 transition hover:text-ink">
              Sign up
            </Link>
          </li>
        </ul>
      </div>
    </footer>
  );
}
