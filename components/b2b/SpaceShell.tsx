"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, type ComponentType, type ReactNode } from "react";
import { BookOpenCheck, CalendarClock, CalendarDays, CheckCheck, CreditCard, GraduationCap, Inbox, LayoutDashboard, LineChart, Link2, LogOut, Mail, Scale, ShieldCheck, UserPlus, UserRound, Users, Wallet } from "lucide-react";
import { motion } from "motion/react";
import { ThemeCycle, useTheme } from "@/components/AppShell";
import { Logo, LogoMark } from "@/components/brand/Logo";
import Mono from "@/components/b2b/Mono";
import { FaceAvatar } from "@/components/illustrations";
import { avatarFor, offersOf, useMentorSpace } from "@/lib/mentor-space";
import { spaceInfo, useSession, type Session } from "@/lib/session";

export type PartnerSpace = "university" | "company" | "expert" | "mentor";

export interface ShellNav {
  href: string;
  label: string;
  Icon: ComponentType<{ size?: number; strokeWidth?: number }>;
  /** Match only the exact path (section roots). */
  exact?: boolean;
  /** Mentor space: only shown to people who mentor, or who refer students. */
  only?: "mentoring" | "ambassador";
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
  mentor: [
    { href: "/mentor", label: "Overview", Icon: LayoutDashboard, exact: true },
    { href: "/mentor/mentees", label: "Mentees", Icon: Users, only: "mentoring" },
    { href: "/mentor/requests", label: "Requests", Icon: Inbox, only: "mentoring" },
    { href: "/mentor/sessions", label: "Sessions", Icon: CalendarDays, only: "mentoring" },
    { href: "/mentor/referrals", label: "Referrals", Icon: Link2, only: "ambassador" },
    { href: "/mentor/earnings", label: "Earnings", Icon: Wallet },
    { href: "/mentor/profile", label: "Profile", Icon: UserRound },
  ],
};

/**
 * Each private space has its own accent so the three never look alike:
 * university is calm lavender, company is business blue, expert is a dark console with mint, mentors get warm daylight with a mint accent and faces up front.
 * Scoped to the wrapper, so nothing leaks into the traveller app.
 */
const SPACE_CSS = `
.space-university{--accent:#6f58e6;--accent-soft:rgba(143,125,255,.15)}
.space-university .btn-primary{background:linear-gradient(120deg,#7b68ee,#a592ff)}
.space-company{--accent:#2330e8;--accent-soft:rgba(35,48,232,.09)}
.space-company .btn-primary{background:linear-gradient(120deg,#1a26c9,#2f6bff)}
.space-expert.navy{--bg:#060720;--bg-2:#090a2c;--surface:#0e1040;--sunk:#14174f;--hover:#191c5a;--accent:#5eead4;--accent-soft:rgba(94,234,212,.13);--accent-fg:#04150f}
.space-mentor.light{--bg:#fffaf3;--bg-2:#fcf1e2;--surface:#ffffff;--sunk:#f8eee1;--hover:#faf1e5;--line:rgba(92,56,20,.09);--line-2:rgba(92,56,20,.17);--accent:#0b8a60;--accent-soft:rgba(61,214,140,.18);--blur-bg:rgba(255,250,243,.84);--shadow:0 1px 2px rgba(92,56,20,.05),0 14px 34px -18px rgba(92,56,20,.24);--shadow-lift:0 2px 4px rgba(92,56,20,.06),0 24px 48px -20px rgba(92,56,20,.3)}
.space-mentor .btn-primary{background:linear-gradient(120deg,#0b8a60,#2fc57f);color:#fff;box-shadow:0 10px 24px -12px rgba(11,138,96,.6)}
.space-expert .btn-primary{background:linear-gradient(120deg,#2dd4bf,#5eead4);color:#04150f;box-shadow:0 10px 24px -12px rgba(45,212,191,.6)}
:root[data-theme="dark"] .space-university{--accent:#b4a8ff;--accent-soft:rgba(180,168,255,.16)}
:root[data-theme="dark"] .space-company{--accent:#8f9bff;--accent-soft:rgba(143,155,255,.16)}
@media (prefers-color-scheme: dark){
:root:not([data-theme="light"]) .space-university{--accent:#b4a8ff;--accent-soft:rgba(180,168,255,.16)}
:root:not([data-theme="light"]) .space-company{--accent:#8f9bff;--accent-soft:rgba(143,155,255,.16)}
}
`;

const COPY: Record<PartnerSpace, { kicker: string; gateTitle: string; gateLead: string; landing: string }> = {
  university: {
    kicker: "Nomad for universities",
    gateTitle: "The University space is private",
    gateLead: "This is where the international office follows incoming students: who activated Nomad, who is stuck and who is about to miss the TIE window.",
    landing: "/universities",
  },
  company: {
    kicker: "Nomad for companies",
    gateTitle: "The Company space is private",
    gateLead: "This is where HR and mobility teams follow every foreign employee: permits, documents, renewals and the files HR signs.",
    landing: "/business",
  },
  expert: {
    kicker: "Nomad Expert Console",
    gateTitle: "The Expert console is private",
    gateLead: "Internal to Nomad. Lawyers and gestores review the work Autopilot prepared before a traveller signs.",
    landing: "/experts",
  },
  mentor: {
    kicker: "Nomad for mentors and ambassadors",
    gateTitle: "The Mentor space is private",
    gateLead: "This is where mentors follow the students they guide, where campus ambassadors follow the students they brought in, and where both see what they earn.",
    landing: "/experts",
  },
};

/** Shown to anyone without a session for this space. No shortcuts: you sign in or sign up. */
function Gate({ space }: { space: PartnerSpace }) {
  const { session } = useSession();
  const { theme, set } = useTheme();
  const c = COPY[space];
  const other = session && session.space !== space ? spaceInfo(session.space) : null;
  const dark = space === "expert";
  const lightOnly = space === "mentor";
  return (
    <div className={`min-h-dvh bg-paper ${dark ? "navy space-expert" : lightOnly ? "light space-mentor" : `space-${space}`}`}>
      <style>{SPACE_CSS}</style>
      <header className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 lg:px-8">
        <Link href={c.landing} aria-label="Nomad home">
          <Logo size={19} />
        </Link>
        {!dark && !lightOnly && <ThemeCycle theme={theme} set={set} />}
      </header>
      <main className="mx-auto max-w-6xl px-4 pb-24 pt-10 lg:px-8 lg:pt-20">
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: [0.2, 0.7, 0.2, 1] }} className="max-w-[640px]">
          <p className="flex items-center gap-2 text-[14px] font-medium text-accent">
            {dark && <ShieldCheck size={16} />}
            {c.kicker}
          </p>
          <h1 className="display mt-3 text-[40px] sm:text-[54px]">{c.gateTitle}</h1>
          <p className="mt-5 max-w-[52ch] text-[16.5px] leading-relaxed text-ink-2">{c.gateLead}</p>
          {other && <p className="mt-4 max-w-[52ch] text-[14.5px] text-muted">You are currently signed in to the {other.label} space as {session?.userName}. Signing in here replaces that session.</p>}
          <div className="mt-9 flex flex-wrap items-center gap-3">
            <Link href={`/signin?space=${space}`} className="btn btn-primary !px-7 !py-3.5 text-[16px]">
              Sign in
            </Link>
            <Link href={`/signup?space=${space}`} className="px-4 py-3.5 text-[15px] font-semibold text-ink-2 transition hover:text-ink">
              Sign up
            </Link>
          </div>
        </motion.div>
      </main>
    </div>
  );
}

function SignOut({ space, className = "", label = "Sign out" }: { space: PartnerSpace; className?: string; label?: string }) {
  const router = useRouter();
  const { signOut } = useSession();
  return (
    <button
      type="button"
      onClick={() => {
        signOut();
        router.push(COPY[space].landing);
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
 * Mentor space: warm daylight, mint accent, faces first. A rounded tab bar on top instead of a sidebar or underlined tabs.
 */
function MentorChrome({ session, nav, signOut, children }: { session: Session; nav: ShellNav[]; signOut: ReactNode; children: ReactNode }) {
  const path = usePathname();
  const { model } = useMentorSpace();
  const offers = offersOf(session.mentor?.offer ?? "both");
  const items = nav.filter((n) => !n.only || (n.only === "mentoring" ? offers.mentoring : offers.ambassador));
  const waiting = model?.pendingRequests.length ?? 0;
  const first = session.userName.split(" ")[0];
  const badge = (n: ShellNav) => (n.href === "/mentor/requests" && waiting > 0 ? waiting : 0);
  return (
    <div className="light space-mentor min-h-dvh bg-paper" style={{ backgroundImage: "radial-gradient(900px 420px at 88% -120px, rgba(255,190,130,.34), transparent 70%), radial-gradient(760px 380px at 0% -60px, rgba(61,214,140,.15), transparent 70%)", backgroundRepeat: "no-repeat" }}>
      <style>{SPACE_CSS}</style>
      <header className="sticky top-0 z-30 bg-[var(--blur-bg)] backdrop-blur-md backdrop-saturate-150">
        <div className="mx-auto flex h-[68px] max-w-6xl items-center gap-4 px-4 lg:px-8">
          <Link href="/" aria-label="Nomad home" className="shrink-0">
            <LogoMark size={30} />
          </Link>
          <nav className="mx-auto hidden items-center gap-0.5 rounded-full bg-sunk p-1 lg:flex" aria-label="Sections">
            {items.map((n) => {
              const on = isOn(path, n);
              const b = badge(n);
              return (
                <Link key={n.href} href={n.href} aria-current={on ? "page" : undefined} className={`relative rounded-full px-4 py-2 text-[14px] font-semibold transition-colors ${on ? "text-ink" : "text-ink-2 hover:text-ink"}`}>
                  {on && <motion.span layoutId="mentor-pill" className="absolute inset-0 rounded-full bg-card shadow-[0_2px_8px_-2px_rgba(92,56,20,.22)]" transition={{ type: "spring", stiffness: 420, damping: 36 }} />}
                  <span className="relative flex items-center gap-2">
                    {n.label}
                    {b > 0 && <span className="tnum grid h-[18px] min-w-[18px] place-items-center rounded-full bg-[#0b8a60] px-1 text-[11px] font-bold text-white">{b}</span>}
                  </span>
                </Link>
              );
            })}
          </nav>
          <div className="ml-auto flex items-center gap-4 lg:ml-0">
            <span className="hidden items-center gap-2.5 sm:flex">
              <FaceAvatar idx={avatarFor(session.userName)} size={38} />
              <span className="leading-tight">
                <span className="block text-[14px] font-semibold text-ink">{first}</span>
                <span className="block text-[12.5px] text-muted">{session.orgName}</span>
              </span>
            </span>
            <span className="sm:hidden">
              <FaceAvatar idx={avatarFor(session.userName)} size={34} />
            </span>
            {signOut}
          </div>
        </div>
        <nav className="flex gap-1 overflow-x-auto px-3 pb-2 lg:hidden" aria-label="Sections">
          {items.map((n) => {
            const b = badge(n);
            return (
              <Link key={n.href} href={n.href} className={`flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[13.5px] font-medium ${isOn(path, n) ? "bg-card text-ink shadow-[var(--shadow)]" : "text-ink-2"}`}>
                {n.label}
                {b > 0 && <span className="tnum grid h-[17px] min-w-[17px] place-items-center rounded-full bg-[#0b8a60] px-1 text-[11px] font-bold text-white">{b}</span>}
              </Link>
            );
          })}
        </nav>
      </header>
      {children}
    </div>
  );
}

/**
 * Chrome for a private partner space. Without a session of this space it shows a gate (Sign in / Sign up);
 * with one it shows that space's own identity: calm top bar with tabs (university), workspace sidebar (company), dark console rail (expert).
 * Lives in the space's layout.tsx, so it persists while the visitor moves between sections.
 */
export default function SpaceShell({ space, children }: { space: PartnerSpace; children: ReactNode }) {
  const nav = NAVS[space];
  const path = usePathname();
  const router = useRouter();
  const { session, ready } = useSession();
  const { theme, set } = useTheme();
  const pending = !!session && session.space === space && !!session.needsSetup;
  useEffect(() => {
    if (ready && pending) router.replace("/setup");
  }, [ready, pending, router]);

  if (!ready || pending) return <div className="min-h-dvh bg-paper" />;
  if (!session || session.space !== space) return <Gate space={space} />;

  const info = spaceInfo(space);
  const c = COPY[space];
  const role = session.role ?? info.accounts.find((a) => a.userName === session.userName)?.role ?? info.accounts[0].role;
  const initials = session.orgName.split(" ").filter(Boolean).map((w) => w[0]).slice(0, 2).join("").toUpperCase() || "N";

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
              <SignOut space={space} className="text-muted" />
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
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-[#1a26c9] to-[#2f6bff] font-display text-[16px] font-semibold text-white">{initials}</span>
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
              <SignOut space={space} className="text-muted" />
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
            <SignOut space={space} label="" className="text-muted" />
          </div>
          <MobileNav nav={nav} />
        </header>
        <div className="lg:pl-[256px]">{body}</div>
      </div>
    );
  }

  if (space === "mentor") {
    return (
      <MentorChrome session={session} nav={nav} signOut={<SignOut space={space} className="text-muted" />}>
        {body}
      </MentorChrome>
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
          <SignOut space={space} className="text-muted" />
        </div>
      </aside>
      <header className="sticky top-0 z-30 bg-[var(--blur-bg)] backdrop-blur-md lg:hidden">
        <div className="flex h-14 items-center gap-3 px-4">
          <ShieldCheck size={18} className="text-accent" />
          <p className="min-w-0 flex-1 truncate text-[14.5px] font-semibold text-ink">Nomad Expert Console</p>
          <SignOut space={space} label="" className="text-muted" />
        </div>
        <MobileNav nav={nav} />
      </header>
      <div className="lg:pl-[232px]">{body}</div>
    </div>
  );
}
