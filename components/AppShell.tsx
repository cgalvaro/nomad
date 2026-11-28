"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import {
  Bot,
  Briefcase,
  CalendarClock,
  FolderCheck,
  GraduationCap,
  House,
  ListChecks,
  Map,
  MessageCircle,
  Mic,
  Monitor,
  Moon,
  ShieldCheck,
  Sparkles,
  Sun,
  Ticket,
  UserRound,
  Users,
} from "lucide-react";
import { cityCode, getDestination, progressOf } from "@/lib/content";
import { useApp } from "@/lib/store";
import { Meter, Wordmark } from "./ui";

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

const PARTNERS: { href: string; label: string; Icon: IconType }[] = [
  { href: "/office", label: "University panel", Icon: GraduationCap },
  { href: "/employer", label: "Employer workspace", Icon: Briefcase },
  { href: "/expert", label: "Expert console", Icon: ShieldCheck },
];

const MOBILE_TABS: { href: string; label: string; Icon: IconType }[] = [
  { href: "/home", label: "Home", Icon: House },
  { href: "/tasks", label: "Plan", Icon: ListChecks },
  { href: "/autopilot", label: "Autopilot", Icon: Bot },
  { href: "/chat", label: "Chat", Icon: MessageCircle },
  { href: "/profile", label: "Profile", Icon: UserRound },
];

const PUBLIC_EXACT = ["/", "/onboarding"];
const WIDE_PUBLIC = ["/office", "/employer", "/expert"];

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

function ThemeToggle({ theme, set }: { theme: Theme; set: (t: Theme) => void }) {
  return (
    <div role="group" aria-label="Theme" className="grid grid-cols-3 gap-0.5 rounded-[10px] border border-line bg-sunk p-0.5">
      {THEMES.map(({ value, label, Icon }) => (
        <button
          key={value}
          type="button"
          onClick={() => set(value)}
          aria-pressed={theme === value}
          aria-label={`${label} theme`}
          title={label}
          className={`grid h-7 place-items-center rounded-lg transition ${theme === value ? "bg-card text-ink shadow-[0_0_0_1px_var(--line)]" : "text-muted hover:text-ink"}`}
        >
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
      className="grid h-9 w-9 place-items-center rounded-[10px] border border-line-2 bg-card text-ink transition hover:bg-hover"
    >
      <cur.Icon size={16} strokeWidth={1.9} />
    </button>
  );
}

/* ---------- desktop sidebar ---------- */
function NavItem({ href, label, Icon, path }: { href: string; label: string; Icon: IconType; path: string }) {
  const active = isActive(path, href);
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={`flex items-center gap-2.5 rounded-lg px-2.5 py-[7px] text-[13.5px] font-medium transition ${
        active ? "bg-sunk text-ink shadow-[inset_0_0_0_1px_var(--line)]" : "text-ink-2 hover:bg-hover hover:text-ink"
      }`}
    >
      <Icon size={16} strokeWidth={active ? 2.1 : 1.8} />
      {label}
    </Link>
  );
}

function Sidebar({ path, theme, setTheme }: { path: string; theme: Theme; setTheme: (t: Theme) => void }) {
  const app = useApp();
  const { profile, checklist, statuses } = app;
  const plan = (app as unknown as { plan?: string }).plan ?? "compass";
  if (!profile) return null;
  const dest = getDestination(profile.destinationId);
  const prog = progressOf(checklist, statuses);

  return (
    <aside className="fixed inset-y-0 left-0 z-40 hidden w-[260px] flex-col border-r border-line bg-surface lg:flex" aria-label="Sidebar">
      <div className="px-5 pb-2 pt-5">
        <Link href="/home" aria-label="Nomad home">
          <Wordmark size={20} />
        </Link>
      </div>

      <div className="flex-1 overflow-y-auto px-3 pb-3">
        <nav className="mt-4 space-y-0.5" aria-label="Main">
          {MAIN.map((t) => (
            <NavItem key={t.href} {...t} path={path} />
          ))}
        </nav>

        <p className="eyebrow mt-6 px-2.5 !text-faint">Tools</p>
        <nav className="mt-1.5 space-y-0.5" aria-label="Tools">
          {TOOLS.map((t) => (
            <NavItem key={t.href} {...t} path={path} />
          ))}
          <button
            type="button"
            onClick={() => window.VoiceAgent?.start()}
            className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-[7px] text-left text-[13.5px] font-medium text-ink-2 transition hover:bg-hover hover:text-ink"
          >
            <Mic size={16} strokeWidth={1.8} /> Talk
          </button>
        </nav>

        <p className="eyebrow mt-6 px-2.5 !text-faint">For partners</p>
        <nav className="mt-1.5 space-y-0.5" aria-label="Partners">
          {PARTNERS.map((t) => (
            <NavItem key={t.href} {...t} path={path} />
          ))}
        </nav>
      </div>

      <div className="space-y-3 border-t border-line p-3">
        <Link href="/profile" className="block rounded-xl border border-line bg-bg-2 p-3 transition hover:border-line-2 hover:bg-hover">
          <div className="flex items-center justify-between gap-2">
            <span className="truncate text-[13.5px] font-semibold text-ink">{profile.name}</span>
            <span className="chip shrink-0 border-line bg-card text-ink-2">{PLAN_LABEL[plan] ?? "Compass"}</span>
          </div>
          <p className="mt-0.5 truncate text-[12px] text-ink-2">
            {dest.city} · <span className="tnum">{prog.pct}%</span> ready
          </p>
          <div className="mt-2.5 flex">
            <Meter value={prog.pct} label={`${prog.pct}% ready`} />
          </div>
        </Link>
        <ThemeToggle theme={theme} set={setTheme} />
      </div>
    </aside>
  );
}

/* ---------- mobile chrome ---------- */
function MobileTopBar({ theme, setTheme }: { theme: Theme; setTheme: (t: Theme) => void }) {
  const { profile } = useApp();
  const dest = profile ? getDestination(profile.destinationId) : null;
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-[var(--blur-bg)] backdrop-blur-md backdrop-saturate-150 lg:hidden">
      <div className="mx-auto flex h-14 max-w-[640px] items-center justify-between gap-3 px-4">
        <Link href="/home" aria-label="Nomad home">
          <Wordmark size={18} />
        </Link>
        <div className="flex items-center gap-2">
          {dest && <span className="pill !py-1 font-mono text-[11px] !text-muted">{cityCode[dest.id] ?? dest.city.slice(0, 3).toUpperCase()}</span>}
          <button
            type="button"
            onClick={() => window.VoiceAgent?.start()}
            aria-label="Talk to Nomad"
            className="inline-flex h-9 items-center gap-1.5 rounded-[10px] border border-line-2 bg-card px-2.5 text-[13px] font-semibold text-ink transition hover:bg-hover"
          >
            <Mic size={15} strokeWidth={1.9} /> Talk
          </button>
          <ThemeCycle theme={theme} set={setTheme} />
        </div>
      </div>
    </header>
  );
}

function MobileTabBar({ path }: { path: string }) {
  return (
    <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-[var(--blur-bg)] backdrop-blur-md backdrop-saturate-150 lg:hidden">
      <ul className="mx-auto flex max-w-[640px] items-stretch px-1 pb-[env(safe-area-inset-bottom,0px)]">
        {MOBILE_TABS.map(({ href, label, Icon }) => {
          const active = isActive(path, href);
          return (
            <li key={href} className="flex-1">
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={`relative flex flex-col items-center gap-1 px-1 pb-2 pt-2.5 text-[11px] font-medium transition ${active ? "text-ink" : "text-muted hover:text-ink"}`}
              >
                {active && <span className="absolute inset-x-5 top-0 h-[2px] rounded-full bg-accent" aria-hidden />}
                <Icon size={19} strokeWidth={active ? 2.1 : 1.7} />
                {label}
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
  const { theme, set: setTheme } = useTheme();
  const widePublic = WIDE_PUBLIC.some((p) => inSection(path, p));
  const isPublic = PUBLIC_EXACT.includes(path) || widePublic;

  useEffect(() => {
    if (ready && !profile && !isPublic) router.replace("/onboarding");
  }, [ready, profile, isPublic, router]);

  const showNav = !isPublic && !!profile;

  if (isPublic) {
    // Public routes bring their own chrome: full-bleed, no sidebar.
    return <div className="min-h-dvh">{ready ? children : <div className="eyebrow p-10 text-center">Loading…</div>}</div>;
  }

  return (
    <>
      {showNav && <Sidebar path={path} theme={theme} setTheme={setTheme} />}
      {showNav && <MobileTopBar theme={theme} setTheme={setTheme} />}
      <div className={showNav ? "lg:pl-[260px]" : ""}>
        <div className={`mx-auto min-h-dvh max-w-[640px] lg:max-w-[1120px] lg:px-6 ${showNav ? "pb-tabbar lg:pb-16" : ""}`}>
          {ready ? children : <div className="eyebrow p-10 text-center">Loading…</div>}
        </div>
      </div>
      {showNav && <MobileTabBar path={path} />}
    </>
  );
}
