"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import {
  Bot,
  CalendarClock,
  FolderCheck,
  House,
  LogOut,
  ListChecks,
  Map,
  MessageCircle,
  Mic,
  Monitor,
  Moon,
  Sparkles,
  Sun,
  Ticket,
  UserRound,
  Users,
} from "lucide-react";
import { getDestination, progressOf } from "@/lib/content";
import { useApp } from "@/lib/store";
import { motion } from "motion/react";
import { Meter } from "./ui";
import { Logo } from "./brand/Logo";
import { useSession, writeSession } from "@/lib/session";
import { PageTransition } from "./motion";

type IconType = React.ComponentType<{ size?: number; strokeWidth?: number }>;

const MAIN: { href: string; label: string; Icon: IconType }[] = [
  { href: "/home", label: "Home", Icon: House },
  { href: "/tasks", label: "Plan", Icon: ListChecks },
  { href: "/autopilot", label: "Autopilot", Icon: Bot },
  { href: "/mentors", label: "Mentors", Icon: Users },
  { href: "/chat", label: "Chat", Icon: MessageCircle },
  { href: "/city", label: "City", Icon: Map },
];

const TOOLS: { href: string; label: string; Icon: IconType }[] = [
  { href: "/chat/assistant", label: "Assistant", Icon: Sparkles },
  { href: "/documents", label: "Documents", Icon: FolderCheck },
  { href: "/deadlines", label: "Deadlines", Icon: CalendarClock },
  { href: "/plans", label: "Plans & billing", Icon: Ticket },
];

const MOBILE_TABS: { href: string; label: string; Icon: IconType }[] = [
  { href: "/home", label: "Home", Icon: House },
  { href: "/tasks", label: "Plan", Icon: ListChecks },
  { href: "/autopilot", label: "Autopilot", Icon: Bot },
  { href: "/chat", label: "Chat", Icon: MessageCircle },
  { href: "/profile", label: "Profile", Icon: UserRound },
];

const PUBLIC_EXACT = ["/"];
const WIDE_PUBLIC = ["/onboarding", "/signin", "/signup", "/setup", "/business", "/universities", "/experts", "/mentoring", "/office", "/employer", "/expert", "/mentor"];

const PLAN_LABEL: Record<string, string> = { compass: "Compass", autopilot: "Autopilot", "first-class": "First Class" };

function inSection(path: string, prefix: string) {
  return path === prefix || path.startsWith(prefix + "/");
}

function isActive(path: string, href: string) {
  if (href === "/chat") return inSection(path, "/chat") && !inSection(path, "/chat/assistant");
  return inSection(path, href);
}

/* ---------- theme ---------- */
export type Theme = "light" | "dark" | "system";

const THEME_EVENT = "nomad-theme-change";

function readTheme(): Theme {
  try {
    const t = localStorage.getItem("nomad-theme");
    if (t === "light" || t === "dark") return t;
  } catch {}
  return "system";
}

/** One source of truth: localStorage + an event so every useTheme() instance (sidebar, profile, landing) stays in sync. */
export function useTheme() {
  const [theme, setTheme] = useState<Theme>("system");
  useEffect(() => {
    const sync = () => setTheme(readTheme());
    sync();
    window.addEventListener(THEME_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(THEME_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);
  const set = useCallback((t: Theme) => {
    setTheme(t);
    try {
      if (t === "system") {
        localStorage.removeItem("nomad-theme");
        document.documentElement.removeAttribute("data-theme");
      } else {
        localStorage.setItem("nomad-theme", t);
        document.documentElement.setAttribute("data-theme", t);
      }
    } catch {}
    window.dispatchEvent(new Event(THEME_EVENT));
  }, []);
  return { theme, set };
}

const THEMES: { value: Theme; label: string; Icon: IconType }[] = [
  { value: "light", label: "Light", Icon: Sun },
  { value: "dark", label: "Dark", Icon: Moon },
  { value: "system", label: "System", Icon: Monitor },
];

export function ThemeToggle({ theme, set }: { theme: Theme; set: (t: Theme) => void }) {
  return (
    <div role="group" aria-label="Theme" className="grid grid-cols-3 gap-0.5 rounded-full bg-sunk p-1">
      {THEMES.map(({ value, label, Icon }) => (
        <button
          key={value}
          type="button"
          onClick={() => set(value)}
          aria-pressed={theme === value}
          aria-label={`${label} theme`}
          title={label}
          className={`relative grid h-7 place-items-center rounded-full transition ${theme === value ? "text-ink" : "text-muted hover:text-ink"}`}
        >
          {theme === value && <motion.span layoutId="theme-pill" className="absolute inset-0 rounded-full bg-card shadow-[var(--shadow)]" transition={{ type: "spring", stiffness: 420, damping: 36 }} />}
          <Icon size={14} strokeWidth={1.9} />
        </button>
      ))}
    </div>
  );
}

export function ThemeCycle({ theme, set }: { theme: Theme; set: (t: Theme) => void }) {
  const next: Theme = theme === "system" ? "light" : theme === "light" ? "dark" : "system";
  const cur = THEMES.find((t) => t.value === theme)!;
  return (
    <button
      type="button"
      onClick={() => set(next)}
      aria-label={`Theme: ${cur.label}. Switch to ${next}`}
      className="grid h-10 w-10 place-items-center rounded-full bg-card text-ink shadow-[var(--shadow)] transition hover:-translate-y-px"
    >
      <cur.Icon size={16} strokeWidth={1.9} />
    </button>
  );
}

/** Ends the session and goes back to the traveller landing. The plan stays saved in this browser, under the account. */
function useSignOut() {
  const router = useRouter();
  return useCallback(() => {
    writeSession(null);
    router.push("/");
  }, [router]);
}

/* ---------- desktop sidebar ---------- */
function NavItem({ href, label, Icon, path }: { href: string; label: string; Icon: IconType; path: string }) {
  const active = isActive(path, href);
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={`relative flex items-center gap-3 rounded-2xl px-3 py-2 text-[14px] font-medium transition-colors ${active ? "text-ink" : "text-ink-2 hover:text-ink"}`}
    >
      {active && <motion.span layoutId="nav-active" className="absolute inset-0 rounded-2xl bg-card shadow-[var(--shadow)]" transition={{ type: "spring", stiffness: 420, damping: 36 }} />}
      <span className={`relative grid h-6 w-6 place-items-center ${active ? "text-accent" : ""}`}>
        <Icon size={17} strokeWidth={active ? 2.2 : 1.8} />
      </span>
      <span className="relative">{label}</span>
    </Link>
  );
}

function Sidebar({ path, theme, setTheme }: { path: string; theme: Theme; setTheme: (t: Theme) => void }) {
  const app = useApp();
  const signOut = useSignOut();
  const { profile, checklist, statuses } = app;
  const plan = (app as unknown as { plan?: string }).plan ?? "compass";
  if (!profile) return null;
  const dest = getDestination(profile.destinationId);
  const prog = progressOf(checklist, statuses);
  const initials = profile.name
    .split(/\s+/)
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <aside className="fixed inset-y-0 left-0 z-40 hidden w-[264px] flex-col bg-bg lg:flex" aria-label="Sidebar">
      <div className="px-6 pb-2 pt-6">
        <Link href="/home" aria-label="Nomad home">
          <Logo size={20} />
        </Link>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-3 pb-2 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <nav className="mt-3 space-y-0.5" aria-label="Main">
          {MAIN.map((t) => (
            <NavItem key={t.href} {...t} path={path} />
          ))}
        </nav>

        <p className="eyebrow mt-5 px-3 !text-faint">Tools</p>
        <nav className="mt-1 space-y-0.5" aria-label="Tools">
          {TOOLS.map((t) => (
            <NavItem key={t.href} {...t} path={path} />
          ))}
          <button
            type="button"
            onClick={() => window.VoiceAgent?.start()}
            className="flex w-full items-center gap-3 rounded-2xl px-3 py-2 text-left text-[14px] font-medium text-ink-2 transition hover:text-ink"
          >
            <span className="grid h-6 w-6 place-items-center">
              <Mic size={17} strokeWidth={1.8} />
            </span>
            Talk
          </button>
        </nav>

      </div>

      <div className="space-y-2.5 p-3">
        <Link href="/profile" className="block rounded-3xl bg-card p-3.5 shadow-[var(--shadow)] transition hover:-translate-y-0.5 hover:shadow-[var(--shadow-lift)]">
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-gradient-to-br from-blue to-violet text-[13px] font-semibold text-white">{initials}</span>
            <span className="min-w-0">
              <span className="block truncate text-[14px] font-semibold text-ink">{profile.name}</span>
              <span className="block truncate text-[12.5px] text-muted">
                {PLAN_LABEL[plan] ?? "Compass"} plan in {dest.city}
              </span>
            </span>
          </div>
          <div className="mt-3 flex items-center gap-2.5">
            <Meter value={prog.pct} label={`${prog.pct}% ready`} />
            <span className="tnum text-[12px] font-semibold text-ink-2">{prog.pct}%</span>
          </div>
        </Link>
        <div className="flex items-center justify-between gap-3 px-3">
          <p className="min-w-0 truncate text-[12.5px] text-muted">Signed in as {profile.name.split(" ")[0]}</p>
          <button type="button" onClick={signOut} className="inline-flex shrink-0 items-center gap-1.5 text-[12.5px] font-medium text-muted transition hover:text-ink">
            <LogOut size={14} strokeWidth={1.9} /> Sign out
          </button>
        </div>
        <ThemeToggle theme={theme} set={setTheme} />
      </div>
    </aside>
  );
}

/* ---------- mobile chrome ---------- */
function MobileTopBar({ theme, setTheme }: { theme: Theme; setTheme: (t: Theme) => void }) {
  const { profile } = useApp();
  const dest = profile ? getDestination(profile.destinationId) : null;
  const signOut = useSignOut();
  return (
    <header className="sticky top-0 z-40 bg-[var(--blur-bg)] backdrop-blur-xl backdrop-saturate-150 lg:hidden">
      <div className="mx-auto flex h-16 max-w-[640px] items-center justify-between gap-3 px-4">
        <Link href="/home" aria-label="Nomad home">
          <Logo size={18} />
        </Link>
        <div className="flex items-center gap-2">
          {dest && <span className="pill !py-1.5 text-[12px] !text-muted">{dest.city}</span>}
          <button
            type="button"
            onClick={() => window.VoiceAgent?.start()}
            aria-label="Talk to Nomad"
            className="inline-flex h-10 items-center gap-1.5 rounded-full bg-card px-3.5 text-[13px] font-semibold text-ink shadow-[var(--shadow)]"
          >
            <Mic size={15} strokeWidth={1.9} /> Talk
          </button>
          <button type="button" onClick={signOut} aria-label="Sign out" title="Sign out" className="grid h-10 w-10 place-items-center rounded-full bg-card text-ink shadow-[var(--shadow)]">
            <LogOut size={16} strokeWidth={1.9} />
          </button>
          <ThemeCycle theme={theme} set={setTheme} />
        </div>
      </div>
    </header>
  );
}

function MobileTabBar({ path }: { path: string }) {
  return (
    <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-40 bg-[var(--blur-bg)] shadow-[0_-12px_30px_-20px_rgba(19,21,94,0.25)] backdrop-blur-xl backdrop-saturate-150 lg:hidden">
      <ul className="mx-auto flex max-w-[640px] items-stretch px-2 pb-[env(safe-area-inset-bottom,0px)]">
        {MOBILE_TABS.map(({ href, label, Icon }) => {
          const active = isActive(path, href);
          return (
            <li key={href} className="flex-1">
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={`relative flex flex-col items-center gap-1 px-1 pb-2 pt-2.5 text-[11px] font-medium transition-colors ${active ? "text-ink" : "text-muted"}`}
              >
                {active && <motion.span layoutId="tab-active" className="absolute inset-x-2 top-1.5 h-[34px] rounded-2xl bg-accent-soft" transition={{ type: "spring", stiffness: 420, damping: 36 }} aria-hidden />}
                <span className={`relative ${active ? "text-accent" : ""}`}>
                  <Icon size={19} strokeWidth={active ? 2.2 : 1.7} />
                </span>
                <span className="relative">{label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/* ---------- shell ---------- */
export default function AppShell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const router = useRouter();
  const { ready, profile } = useApp();
  const { session, ready: sessionReady } = useSession();
  const { theme, set: setTheme } = useTheme();
  const widePublic = WIDE_PUBLIC.some((p) => inSection(path, p));
  const isPublic = PUBLIC_EXACT.includes(path) || widePublic;
  const signedIn = session?.space === "traveller";

  // Traveller area: credentials first (no session -> sign in), then the plan (no plan -> onboarding).
  useEffect(() => {
    if (!ready || !sessionReady || isPublic) return;
    if (!signedIn) router.replace("/signin?space=traveller");
    else if (!profile) router.replace("/onboarding");
  }, [ready, sessionReady, signedIn, profile, isPublic, router]);

  const showNav = !isPublic && signedIn && !!profile;

  if (isPublic) {
    // Public routes bring their own chrome: full-bleed, no sidebar.
    return <div className="min-h-dvh">{ready ? children : <div className="eyebrow p-10 text-center">Loading…</div>}</div>;
  }

  return (
    <>
      {showNav && <Sidebar path={path} theme={theme} setTheme={setTheme} />}
      {showNav && <MobileTopBar theme={theme} setTheme={setTheme} />}
      <div className={showNav ? "lg:pl-[264px]" : ""}>
        <div className={`mx-auto min-h-dvh max-w-[640px] lg:max-w-[1120px] lg:px-6 ${showNav ? "pb-tabbar lg:pb-16" : ""}`}>
          {ready && sessionReady && signedIn && profile ? <PageTransition>{children}</PageTransition> : <div className="eyebrow p-10 text-center">Loading…</div>}
        </div>
      </div>
      {showNav && <MobileTabBar path={path} />}
    </>
  );
}
