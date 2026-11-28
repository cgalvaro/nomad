"use client";

import Link from "next/link";
import { ThemeCycle, useTheme } from "@/components/AppShell";
import { NomadMark, Wordmark } from "@/components/ui";

const SECTIONS = [
  { id: "office", href: "/office", label: "University" },
  { id: "employer", href: "/employer", label: "Employer" },
  { id: "expert", href: "/expert", label: "Expert" },
] as const;

/**
 * Shared slim header for the public partner pages (/office, /employer, /expert).
 * Same height (h-14) and gutters as the app top bar: wordmark, section switcher, theme, demo note.
 */
export default function PublicHeader({ current }: { current: "office" | "employer" | "expert" }) {
  const { theme, set } = useTheme();
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-[var(--blur-bg)] backdrop-blur-md backdrop-saturate-150">
      <div className="mx-auto flex h-14 max-w-6xl items-center gap-3 px-4 lg:px-8">
        <Link href="/" aria-label="Nomad home" className="shrink-0">
          <span className="sm:hidden"><NomadMark size={26} /></span>
          <span className="hidden sm:inline"><Wordmark size={18} /></span>
        </Link>
        <nav className="ml-auto flex items-center gap-0.5 rounded-xl border border-line bg-sunk p-0.5" aria-label="Partner pages">
          {SECTIONS.map((s) => (
            <Link
              key={s.id}
              href={s.href}
              aria-current={current === s.id ? "page" : undefined}
              className={`whitespace-nowrap rounded-lg px-2 py-1 text-[12.5px] sm:px-2.5 sm:text-[13px] font-semibold transition ${
                current === s.id ? "bg-card text-ink shadow-[0_0_0_1px_var(--line)]" : "text-muted hover:text-ink"
              }`}
            >
              {s.label}
            </Link>
          ))}
        </nav>
        <span className="hidden shrink-0 text-[12.5px] text-muted md:inline">Demo data</span>
        <ThemeCycle theme={theme} set={set} />
      </div>
    </header>
  );
}
