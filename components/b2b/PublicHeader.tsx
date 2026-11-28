"use client";

import Link from "next/link";
import { useId } from "react";
import { motion } from "motion/react";
import { ThemeCycle, useTheme } from "@/components/AppShell";
import { Logo, LogoMark } from "@/components/brand/Logo";

const SECTIONS = [
  { id: "office", href: "/office", label: "University" },
  { id: "employer", href: "/employer", label: "Employer" },
  { id: "expert", href: "/expert", label: "Expert" },
] as const;

/**
 * Shared slim header for the public partner pages (/office, /employer, /expert).
 * Logo, section switcher with an animated underline, theme toggle. The pages sit on a navy hero, so the bar is transparent over it.
 */
export default function PublicHeader({ current }: { current: "office" | "employer" | "expert" }) {
  const { theme, set } = useTheme();
  const gid = useId();
  return (
    <header className="sticky top-0 z-30 bg-[var(--blur-bg)] backdrop-blur-md backdrop-saturate-150">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-4 px-4 lg:px-8">
        <Link href="/" aria-label="Nomad home" className="shrink-0">
          <span className="sm:hidden">
            <LogoMark size={30} />
          </span>
          <span className="hidden sm:inline">
            <Logo size={19} />
          </span>
        </Link>
        <nav className="ml-auto flex items-center gap-1" aria-label="Partner pages">
          {SECTIONS.map((s) => {
            const on = current === s.id;
            return (
              <Link
                key={s.id}
                href={s.href}
                aria-current={on ? "page" : undefined}
                className={`relative whitespace-nowrap rounded-full px-3 py-2 text-[14px] font-semibold transition-colors sm:px-4 ${on ? "text-ink" : "text-muted hover:text-ink"}`}
              >
                {on && <motion.span layoutId={`pub-nav-${gid}`} className="absolute inset-x-3 -bottom-0.5 h-0.5 rounded-full bg-gradient-to-r from-[#2330e8] to-[#6a5cff]" transition={{ type: "spring", stiffness: 420, damping: 36 }} />}
                {s.label}
              </Link>
            );
          })}
        </nav>
        <ThemeCycle theme={theme} set={set} />
      </div>
    </header>
  );
}
