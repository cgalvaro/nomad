"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { ComponentType, ReactNode } from "react";
import { BookOpenCheck, CalendarClock, CheckCheck, CreditCard, GraduationCap, Inbox, LayoutDashboard, LineChart, LogOut, Mail, Scale, ShieldCheck, UserPlus, Users } from "lucide-react";
import { motion } from "motion/react";
import { ThemeCycle, useTheme } from "@/components/AppShell";
import { Logo, LogoMark } from "@/components/brand/Logo";
import Mono from "@/components/b2b/Mono";
import { spaceInfo, useSession, type Session } from "@/lib/session";

export type PartnerSpace = "university" | "company" | "expert";

export interface ShellNav {
  href: string;
  label: string;
  Icon: ComponentType<{ size?: number; strokeWidth?: number }>;
  /** Match only the exact path (section roots). */
  exact?: boolean;
}

const NAVS: Record<PartnerSpace, ShellNav[]> = {
  university: [
    { href: "/office", label: "Overview", Icon: LayoutDashboard, exact: true },
    { href: "/office/students", label: "Students", Icon: GraduationCap },
    { href: "/office/invitations", label: "Invitations", Icon: Mail },
    { href: "/office/insights", label: "Insights", Icon: LineChart },
    { href: "/office/billing", label: "Plan and billing", Icon: CreditCard },
  ],
  company: [
    { href: "/employer", label: "Overview", Icon: LayoutDashboard, exact: true },
    { href: "/employer/people", label: "People", Icon: Users },
    { href: "/employer/hire", label: "New hire", Icon: UserPlus },
    { href: "/employer/renewals", label: "Renewals", Icon: CalendarClock },
    { href: "/employer/compliance", label: "Compliance", Icon: Scale },
    { href: "/employer/billing", label: "Billing", Icon: CreditCard },
  ],
  expert: [
    { href: "/expert", label: "Queue", Icon: Inbox, exact: true },
    { href: "/expert/decided", label: "Decided", Icon: CheckCheck },
    { href: "/expert/guidelines", label: "Guidelines", Icon: BookOpenCheck },
  ],
};

/**
 * Each private space has its own accent so the three never look alike:
 * university is calm lavender, company is business blue, expert is a dark console with mint.
 * Scoped to the wrapper, so nothing leaks into the traveller app.
 */
const SPACE_CSS = `
.space-university{--accent:#6f58e6;--accent-soft:rgba(143,125,255,.15)}
.space-university .btn-primary{background:linear-gradient(120deg,#7b68ee,#a592ff)}
.space-company{--accent:#2330e8;--accent-soft:rgba(35,48,232,.09)}
.space-company .btn-primary{background:linear-gradient(120deg,#1a26c9,#2f6bff)}
.space-expert.navy{--bg:#060720;--bg-2:#090a2c;--surface:#0e1040;--sunk:#14174f;--hover:#191c5a;--accent:#5eead4;--accent-soft:rgba(94,234,212,.13);--accent-fg:#04150f}
.space-expert .btn-primary{background:linear-gradient(120deg,#2dd4bf,#5eead4);color:#04150f;box-shadow:0 10px 24px -12px rgba(45,212,191,.6)}
:root[data-theme="dark"] .space-university{--accent:#b4a8ff;--accent-soft:rgba(180,168,255,.16)}
:root[data-theme="dark"] .space-company{--accent:#8f9bff;--accent-soft:rgba(143,155,255,.16)}
@media (prefers-color-scheme: dark){
:root:not([data-theme="light"]) .space-university{--accent:#b4a8ff;--accent-soft:rgba(180,168,255,.16)}
:root:not([data-theme="light"]) .space-company{--accent:#8f9bff;--accent-soft:rgba(143,155,255,.16)}
}
`;

const COPY: Record<PartnerSpace, { kicker: string; gateTitle: string; gateLead: string; cta: string }> = {
  university: {
    kicker: "Nomad for universities",
    gateTitle: "Sign in to the University space",
    gateLead: "This is where the international office follows incoming students: who activated Nomad, who is stuck and who is about to miss the TIE window.",
    cta: "Continue as the International Office",
  },
  company: {
    kicker: "Nomad for companies",
    gateTitle: "Sign in to the Company space",
    gateLead: "This is where HR and mobility teams follow every foreign employee: permits, documents, renewals and the files HR signs.",
    cta: "Continue as HR at Lumen Labs Madrid",
  },
  expert: {
    kicker: "Nomad Expert Console",
    gateTitle: "Sign in to the Expert console",
    gateLead: "Internal to Nomad. Lawyers and gestores review the work Autopilot prepared before a traveller signs.",
    cta: "Continue as an expert reviewer",
  },
};

function Gate({ space }: { space: PartnerSpace }) {
  const { session, signIn } = useSession();
  const { theme, set } = useTheme();
  const info = spaceInfo(space);
  const c = COPY[space];
  const other = session && session.space !== space ? spaceInfo(session.space) : null;
  const dark = space === "expert";
  return (
    <div className={`min-h-dvh bg-paper ${dark ? "navy space-expert" : `space-${space}`}`}>
      <style>{SPACE_CSS}</style>
      <header className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 lg:px-8">
        <Link href="/" aria-label="Nomad home">
          <Logo size={19} />
        </Link>
        {!dark && <ThemeCycle theme={theme} set={set} />}
      </header>
      <main className="mx-auto grid max-w-6xl items-center gap-12 px-4 pb-24 pt-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-20 lg:px-8 lg:pt-20">
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: [0.2, 0.7, 0.2, 1] }}>
          <p className="flex items-center gap-2 text-[14px] font-medium text-accent">
            {dark && <ShieldCheck size={16} />}
            {c.kicker}
          </p>
          <h1 className="display mt-3 text-[40px] sm:text-[54px]">{c.gateTitle}</h1>
          <p className="mt-5 max-w-[52ch] text-[16.5px] leading-relaxed text-ink-2">{c.gateLead}</p>
          {other && (
            <p className="mt-4 max-w-[52ch] text-[14.5px] text-muted">
              You are currently signed in to the {other.label} space as {session?.userName}. Signing in here replaces that session.
            </p>
          )}
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1, ease: [0.2, 0.7, 0.2, 1] }}
          className="rounded-[28px] bg-card p-7 shadow-[var(--shadow-lift)] sm:p-9"
        >
          <p className="text-[14px] text-muted">Demo account</p>
          <div className="mt-4 space-y-4">
            {info.accounts.map((a) => (
              <div key={a.userName} className="flex items-center gap-4">
                <Mono name={a.userName} size={48} />
                <div className="min-w-0">
                  <p className="truncate text-[16px] font-semibold text-ink">{a.userName}</p>
                  <p className="truncate text-[14px] text-muted">
                    {a.role}, {a.orgName}
                  </p>
                </div>
              </div>
            ))}
          </div>
          <button type="button" className="btn btn-primary mt-8 w-full" onClick={() => signIn({ space, orgName: info.accounts[0].orgName, userName: info.accounts[0].userName })}>
            {c.cta}
          </button>
          <p className="mt-4 text-[13.5px] leading-relaxed text-muted">There are no passwords in this demo. The session lives in this browser only.</p>
          <p className="mt-5 text-[14px] text-ink-2">
            Not your space?{" "}
            <Link href={`/signin?space=${space}`} className="font-semibold text-ink underline underline-offset-4">
              See all spaces
            </Link>
          </p>
        </motion.div>
      </main>
    </div>
  );
}

function SignOut({ className = "", label = "Sign out" }: { className?: string; label?: string }) {
  const router = useRouter();
  const { signOut } = useSession();
  return (
    <button
      type="button"
      onClick={() => {
        signOut();
        router.push("/");
      }}
      className={`inline-flex items-center gap-2 text-[13.5px] font-medium transition-colors hover:text-ink ${className}`}
    >
      <LogOut size={15} strokeWidth={1.9} />
      {label}
    </button>
  );
}

function Who({ s, size = 34 }: { s: Session; size?: number }) {
  return (
    <span className="flex min-w-0 items-center gap-3">
      <Mono name={s.userName} size={size} />
      <span className="min-w-0 text-left leading-tight">
        <span className="block truncate text-[14px] font-semibold text-ink">{s.userName}</span>
        <span className="block truncate text-[12.5px] text-muted">{s.orgName}</span>
      </span>
    </span>
  );
}

function isOn(path: string, n: ShellNav) {
  const p = path.replace(/\/$/, "");
  return n.exact ? p === n.href : p === n.href || p.startsWith(n.href + "/");
}

function NavList({ nav, dense }: { nav: ShellNav[]; dense?: boolean }) {
  const path = usePathname();
  return (
    <ul className="space-y-0.5">
      {nav.map((n) => {
        const on = isOn(path, n);
        return (
          <li key={n.href}>
            <Link
              href={n.href}
              aria-current={on ? "page" : undefined}
              className={`relative flex w-full items-center gap-3 rounded-xl px-3 ${dense ? "py-2" : "py-2.5"} text-left text-[14px] font-medium transition-colors ${on ? "text-ink" : "text-ink-2 hover:text-ink"}`}
            >
              {on && <motion.span layoutId={`shell-nav-${nav[0].href}`} className="absolute inset-0 rounded-xl bg-accent-soft" transition={{ type: "spring", stiffness: 420, damping: 36 }} />}
              <span className={`relative ${on ? "text-accent" : ""}`}>
                <n.Icon size={17} strokeWidth={on ? 2.2 : 1.8} />
              </span>
              <span className="relative flex-1">{n.label}</span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

function MobileNav({ nav }: { nav: ShellNav[] }) {
  const path = usePathname();
  return (
    <nav className="flex gap-1 overflow-x-auto px-3 pb-2" aria-label="Sections">
      {nav.map((n) => (
        <Link key={n.href} href={n.href} className={`shrink-0 rounded-full px-3.5 py-1.5 text-[13.5px] font-medium ${isOn(path, n) ? "bg-accent-soft text-accent" : "text-ink-2"}`}>
          {n.label}
        </Link>
      ))}
    </nav>
  );
}

/**
 * Chrome for a private partner space. Without a session of this space it shows a gate (one-click demo sign-in);
 * with one it shows that space's own identity: calm top bar with tabs (university), workspace sidebar (company), dark console rail (expert).
 * Lives in the space's layout.tsx, so it persists while the visitor moves between sections.
 */
export default function SpaceShell({ space, children }: { space: PartnerSpace; children: ReactNode }) {
  const nav = NAVS[space];
  const path = usePathname();
  const { session, ready } = useSession();
  const { theme, set } = useTheme();

  if (!ready) return <div className="min-h-dvh bg-paper" />;
  if (!session || session.space !== space) return <Gate space={space} />;

  const info = spaceInfo(space);
  const c = COPY[space];
  const role = info.accounts.find((a) => a.userName === session.userName)?.role ?? info.accounts[0].role;

  const body = (
    <motion.div key={path} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, ease: [0.2, 0.7, 0.2, 1] }}>
      {children}
    </motion.div>
  );

  if (space === "university") {
    return (
      <div className="space-university min-h-dvh bg-paper">
        <style>{SPACE_CSS}</style>
        <header className="sticky top-0 z-30 bg-[var(--blur-bg)] backdrop-blur-md backdrop-saturate-150">
          <div className="mx-auto flex h-16 max-w-6xl items-center gap-4 px-4 lg:px-8">
            <Link href="/" aria-label="Nomad home" className="shrink-0">
              <LogoMark size={30} />
            </Link>
            <div className="min-w-0 leading-tight">
              <p className="truncate text-[14.5px] font-semibold text-ink">{session.orgName}</p>
              <p className="hidden text-[12.5px] text-muted sm:block">{c.kicker}</p>
            </div>
            <div className="ml-auto flex items-center gap-4">
              <span className="hidden sm:block">
                <Who s={{ ...session, orgName: role }} size={32} />
              </span>
              <SignOut className="text-muted" />
              <ThemeCycle theme={theme} set={set} />
            </div>
          </div>
          <div className="mx-auto hidden max-w-6xl gap-1 px-4 lg:flex lg:px-8" role="navigation" aria-label="Sections">
            {nav.map((n) => {
              const on = isOn(path, n);
              return (
                <Link key={n.href} href={n.href} aria-current={on ? "page" : undefined} className={`relative px-4 pb-3 pt-1 text-[14px] font-semibold transition-colors ${on ? "text-ink" : "text-muted hover:text-ink"}`}>
                  {n.label}
                  {on && <motion.span layoutId="uni-tab" className="absolute inset-x-3 bottom-0 h-0.5 rounded-full bg-accent" />}
                </Link>
              );
            })}
          </div>
          <div className="lg:hidden">
            <MobileNav nav={nav} />
          </div>
        </header>
        {body}
      </div>
    );
  }

  if (space === "company") {
    return (
      <div className="space-company min-h-dvh bg-paper">
        <style>{SPACE_CSS}</style>
        <aside className="fixed inset-y-0 left-0 z-40 hidden w-[256px] flex-col bg-[var(--bg-2)] lg:flex" aria-label="Workspace">
          <div className="px-5 pb-3 pt-6">
            <Link href="/" aria-label="Nomad home" className="text-muted transition hover:text-ink">
              <Logo size={16} />
            </Link>
            <div className="mt-7 flex items-center gap-3">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-[#1a26c9] to-[#2f6bff] font-display text-[16px] font-semibold text-white">LL</span>
              <div className="min-w-0 leading-tight">
                <p className="truncate text-[15px] font-semibold text-ink">{session.orgName}</p>
                <p className="text-[12.5px] text-muted">HR workspace</p>
              </div>
            </div>
          </div>
          <div className="px-4 pt-3">
            <Link href="/employer/hire" className="btn btn-primary w-full">
              <UserPlus size={16} /> Add a hire
            </Link>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto px-3 pt-4">
            <NavList nav={nav} />
          </div>
          <div className="space-y-3 p-4">
            <Who s={{ ...session, orgName: role }} />
            <div className="flex items-center justify-between">
              <SignOut className="text-muted" />
              <ThemeCycle theme={theme} set={set} />
            </div>
          </div>
        </aside>
        <header className="sticky top-0 z-30 bg-[var(--blur-bg)] backdrop-blur-md lg:hidden">
          <div className="flex h-14 items-center gap-3 px-4">
            <Link href="/" aria-label="Nomad home">
              <LogoMark size={28} />
            </Link>
            <p className="min-w-0 flex-1 truncate text-[14.5px] font-semibold text-ink">{session.orgName}</p>
            <SignOut label="" className="text-muted" />
          </div>
          <MobileNav nav={nav} />
        </header>
        <div className="lg:pl-[256px]">{body}</div>
      </div>
    );
  }

  return (
    <div className="space-expert navy min-h-dvh bg-paper">
      <style>{SPACE_CSS}</style>
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[232px] flex-col border-r border-line bg-[var(--bg-2)] lg:flex" aria-label="Console">
        <div className="px-5 pb-4 pt-6">
          <Link href="/" aria-label="Nomad home">
            <Logo size={16} variant="white" />
          </Link>
          <p className="mt-6 flex items-center gap-2 text-[14.5px] font-semibold text-ink">
            <ShieldCheck size={17} className="text-accent" />
            Nomad Expert Console
          </p>
          <p className="mt-1 text-[12.5px] text-muted">Internal. Not visible to customers.</p>
        </div>
        <div className="min-h-0 flex-1 px-3 pt-2">
          <NavList nav={nav} dense />
        </div>
        <div className="space-y-3 p-4">
          <Who s={{ ...session, orgName: role }} />
          <SignOut className="text-muted" />
        </div>
      </aside>
      <header className="sticky top-0 z-30 bg-[var(--blur-bg)] backdrop-blur-md lg:hidden">
        <div className="flex h-14 items-center gap-3 px-4">
          <ShieldCheck size={18} className="text-accent" />
          <p className="min-w-0 flex-1 truncate text-[14.5px] font-semibold text-ink">Nomad Expert Console</p>
          <SignOut label="" className="text-muted" />
        </div>
        <MobileNav nav={nav} />
      </header>
      <div className="lg:pl-[232px]">{body}</div>
    </div>
  );
}
