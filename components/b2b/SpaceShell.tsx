"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, type ComponentType, type ReactNode } from "react";
import { BookOpenCheck, Building2, CalendarClock, CalendarDays, CheckCheck, CreditCard, GraduationCap, Inbox, LayoutDashboard, LineChart, Link2, LogOut, Mail, MessageSquare, Scale, ShieldCheck, UserPlus, UserRound, Users, Wallet } from "lucide-react";
import { motion } from "motion/react";
import { ThemeCycle, ThemeToggle, useTheme } from "@/components/AppShell";
import { Logo } from "@/components/brand/Logo";
import Mono from "@/components/b2b/Mono";
import { FaceAvatar } from "@/components/illustrations";
import { avatarFor, offersOf, useMentorSpace } from "@/lib/mentor-space";
import { spaceInfo, useSession } from "@/lib/session";
import { useUnreadMessages } from "@/lib/expert-messages";

export type PartnerSpace = "university" | "company" | "expert" | "mentor";

type Icon = ComponentType<{ size?: number; strokeWidth?: number }>;

export interface ShellNav {
  href: string;
  label: string;
  Icon: Icon;
  /** Match only the exact path (section roots). */
  exact?: boolean;
  /** Mentor space: only shown to people who mentor, or who refer students. */
  only?: "mentoring" | "ambassador";
}

type Item = ShellNav & { badge?: number };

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
    { href: "/expert/messages", label: "Messages", Icon: MessageSquare },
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
 * One shell for every private space, light and dark like the traveller app.
 * The only per-space difference is a subtle accent (`--space`: active icon, avatar ring, space mark), made from global tokens.
 */
const SPACE_CSS = `
.space-university{--space:var(--violet)}
.space-company{--space:var(--blue)}
.space-expert{--space:var(--ok)}
.space-mentor{--space:var(--mint)}
:root[data-theme="dark"] .space-company{--space:var(--lavender)}
@media (prefers-color-scheme: dark){:root:not([data-theme="light"]) .space-company{--space:var(--lavender)}}
`;

const SPACE_ICON: Record<PartnerSpace, Icon> = { university: GraduationCap, company: Building2, expert: ShieldCheck, mentor: Users };
const SPACE_TITLE: Record<PartnerSpace, string> = { university: "University office", company: "HR workspace", expert: "Expert console", mentor: "Mentor space" };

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
    landing: "/mentoring",
  },
};

/** Shown to anyone without a session for this space. No shortcuts: you sign in or sign up. */
function Gate({ space }: { space: PartnerSpace }) {
  const { session } = useSession();
  const { theme, set } = useTheme();
  const c = COPY[space];
  const other = session && session.space !== space ? spaceInfo(session.space) : null;
  return (
    <div className={`min-h-dvh bg-paper space-${space}`}>
      <style>{SPACE_CSS}</style>
      <header className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 lg:px-8">
        <Link href={c.landing} aria-label="Nomad home">
          <Logo size={19} />
        </Link>
        <ThemeCycle theme={theme} set={set} />
      </header>
      <main className="mx-auto max-w-6xl px-4 pb-24 pt-10 lg:px-8 lg:pt-20">
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: [0.2, 0.7, 0.2, 1] }} className="max-w-[640px]">
          <p className="eyebrow">{c.kicker}</p>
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
      aria-label="Sign out"
      title="Sign out"
      onClick={() => {
        signOut();
        router.push(COPY[space].landing);
      }}
      className={`inline-flex items-center gap-1.5 font-medium transition-colors hover:text-ink ${className}`}
    >
      <LogOut size={label ? 14 : 16} strokeWidth={1.9} />
      {label}
    </button>
  );
}

/** Avatar with a ring in the space accent. Mentors show their face, everyone else initials. */
function UserMark({ space, name, size }: { space: PartnerSpace; name: string; size: number }) {
  return (
    <span className="shrink-0 rounded-full p-[2px]" style={{ boxShadow: "0 0 0 2px var(--space)" }}>
      {space === "mentor" ? <FaceAvatar idx={avatarFor(name)} size={size - 8} /> : <Mono name={name} size={size - 8} />}
    </span>
  );
}

function isOn(path: string, n: ShellNav) {
  const p = path.replace(/\/$/, "");
  return n.exact ? p === n.href : p === n.href || p.startsWith(n.href + "/");
}

function NavList({ nav }: { nav: Item[] }) {
  const path = usePathname();
  return (
    <nav className="space-y-0.5" aria-label="Sections">
      {nav.map((n) => {
        const on = isOn(path, n);
        return (
          <Link
            key={n.href}
            href={n.href}
            aria-current={on ? "page" : undefined}
            className={`relative flex items-center gap-3 rounded-2xl px-3 py-2 text-[14px] font-medium transition-colors ${on ? "text-ink" : "text-ink-2 hover:text-ink"}`}
          >
            {on && <motion.span layoutId="space-nav-active" className="absolute inset-0 rounded-2xl bg-card shadow-[var(--shadow)]" transition={{ type: "spring", stiffness: 420, damping: 36 }} />}
            <span className="relative grid h-6 w-6 place-items-center" style={on ? { color: "var(--space)" } : undefined}>
              <n.Icon size={17} strokeWidth={on ? 2.2 : 1.8} />
            </span>
            <span className="relative flex-1">{n.label}</span>
            {!!n.badge && <span className="tnum relative grid h-[18px] min-w-[18px] place-items-center rounded-full bg-accent px-1 text-[11px] font-bold text-accent-fg">{n.badge}</span>}
          </Link>
        );
      })}
    </nav>
  );
}

function MobileTabs({ nav }: { nav: Item[] }) {
  const path = usePathname();
  return (
    <nav aria-label="Sections" className="fixed inset-x-0 bottom-0 z-40 bg-[var(--blur-bg)] shadow-[0_-12px_30px_-20px_rgba(19,21,94,0.25)] backdrop-blur-xl backdrop-saturate-150 lg:hidden">
      <ul className="mx-auto flex max-w-[640px] items-stretch overflow-x-auto px-2 pb-[env(safe-area-inset-bottom,0px)]">
        {nav.map((n) => {
          const on = isOn(path, n);
          return (
            <li key={n.href} className="min-w-[68px] flex-1">
              <Link href={n.href} aria-current={on ? "page" : undefined} className={`relative flex flex-col items-center gap-1 px-1 pb-2 pt-2.5 text-[11px] font-medium transition-colors ${on ? "text-ink" : "text-muted"}`}>
                {on && <motion.span layoutId="space-tab-active" className="absolute inset-x-2 top-1.5 h-[34px] rounded-2xl bg-accent-soft" transition={{ type: "spring", stiffness: 420, damping: 36 }} aria-hidden />}
                <span className="relative" style={on ? { color: "var(--space)" } : undefined}>
                  <n.Icon size={19} strokeWidth={on ? 2.2 : 1.7} />
                  {!!n.badge && <span className="tnum absolute -right-2 -top-1.5 grid h-[15px] min-w-[15px] place-items-center rounded-full bg-accent px-1 text-[10px] font-bold text-accent-fg">{n.badge}</span>}
                </span>
                <span className="relative whitespace-nowrap">{n.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/**
 * Chrome for a private partner space. Without a session of this space it shows a gate (Sign in / Sign up);
 * with one it shows the same shell as the traveller app: sidebar on desktop, top bar and bottom tabs on mobile.
 * Lives in the space's layout.tsx, so it persists while the visitor moves between sections.
 */
export default function SpaceShell({ space, children }: { space: PartnerSpace; children: ReactNode }) {
  const path = usePathname();
  const router = useRouter();
  const { session, ready } = useSession();
  const { theme, set } = useTheme();
  const { model } = useMentorSpace();
  const expertUnread = useUnreadMessages("expert", space === "expert" ? session?.email : null);
  const pending = !!session && session.space === space && !!session.needsSetup;
  useEffect(() => {
    if (ready && pending) router.replace("/setup");
  }, [ready, pending, router]);

  if (!ready || pending) return <div className="min-h-dvh bg-paper" />;
  if (!session || session.space !== space) return <Gate space={space} />;

  const info = spaceInfo(space);
  const role = session.role ?? info.accounts.find((a) => a.userName === session.userName)?.role ?? info.accounts[0].role;
  const offers = offersOf(session.mentor?.offer ?? "both");
  const waiting = model?.pendingRequests.length ?? 0;
  const nav: Item[] = NAVS[space]
    .filter((n) => !n.only || (n.only === "mentoring" ? offers.mentoring : offers.ambassador))
    .map((n) => (n.href === "/mentor/requests" ? { ...n, badge: waiting } : n.href === "/expert/messages" ? { ...n, badge: expertUnread } : n));
  const SpaceIcon = SPACE_ICON[space];
  const first = session.userName.split(" ")[0];

  return (
    <div className={`space-${space} min-h-dvh bg-paper`}>
      <style>{SPACE_CSS}</style>
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[264px] flex-col bg-bg lg:flex" aria-label="Sidebar">
        <div className="px-6 pb-2 pt-6">
          <Link href="/" aria-label="Nomad home">
            <Logo size={20} />
          </Link>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto px-3 pb-2 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <div className="mt-4 flex items-center gap-3 px-3 pb-3">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-sunk" style={{ color: "var(--space)" }}>
              <SpaceIcon size={18} strokeWidth={1.9} />
            </span>
            <span className="min-w-0 leading-tight">
              <span className="block truncate text-[14px] font-semibold text-ink">{SPACE_TITLE[space]}</span>
              <span className="block truncate text-[12.5px] text-muted">{space === "expert" ? "Internal to Nomad" : session.orgName}</span>
            </span>
          </div>
          <NavList nav={nav} />
        </div>
        <div className="space-y-2.5 p-3">
          <div className="rounded-3xl bg-card p-3.5 shadow-[var(--shadow)]">
            <div className="flex items-center gap-3">
              <UserMark space={space} name={session.userName} size={44} />
              <span className="min-w-0">
                <span className="block truncate text-[14px] font-semibold text-ink">{session.userName}</span>
                <span className="block truncate text-[12.5px] text-muted">{role}</span>
              </span>
            </div>
          </div>
          <div className="flex items-center justify-between gap-3 px-3">
            <p className="min-w-0 truncate text-[12.5px] text-muted">Signed in as {first}</p>
            <SignOut space={space} className="shrink-0 text-[12.5px] text-muted" />
          </div>
          <ThemeToggle theme={theme} set={set} />
        </div>
      </aside>

      <header className="sticky top-0 z-40 bg-[var(--blur-bg)] backdrop-blur-xl backdrop-saturate-150 lg:hidden">
        <div className="mx-auto flex h-16 max-w-[640px] items-center justify-between gap-3 px-4">
          <Link href="/" aria-label="Nomad home">
            <Logo size={18} />
          </Link>
          <div className="flex items-center gap-2">
            <span className="pill !py-1.5 text-[12px] !text-muted">{space === "expert" ? "Expert console" : session.orgName}</span>
            <SignOut space={space} label="" className="grid h-10 w-10 place-items-center rounded-full bg-card text-ink shadow-[var(--shadow)]" />
            <ThemeCycle theme={theme} set={set} />
          </div>
        </div>
      </header>

      <div className="lg:pl-[264px]">
        <div className="min-h-dvh pb-tabbar lg:pb-16">
          <motion.div key={path} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease: [0.2, 0.7, 0.2, 1] }}>
            {children}
          </motion.div>
        </div>
      </div>
      <MobileTabs nav={nav} />
    </div>
  );
}
