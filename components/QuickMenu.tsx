"use client";

import Link from "next/link";
import { useEffect } from "react";
import { Bot, CalendarClock, FolderCheck, Mic, Plane, Sparkles, Ticket, UserRoundCog, Users, X } from "lucide-react";

const ITEMS = [
  { href: "/autopilot", label: "Autopilot", hint: "Prepared for you, you sign", Icon: Bot },
  { href: "/documents", label: "Documents", hint: "Everything you need to carry", Icon: FolderCheck },
  { href: "/deadlines", label: "Deadlines", hint: "Calendar & reminders", Icon: CalendarClock },
  { href: "/chat/assistant", label: "Assistant", hint: "Answers with sources", Icon: Sparkles },
  { href: "/mentors", label: "Mentors", hint: "Same passport, same city", Icon: Users },
  { href: "#voice", label: "Talk", hint: "Voice assistant", Icon: Mic },
  { href: "/tasks#return", label: "Going home", hint: "Return reminders", Icon: Plane },
  { href: "/plans", label: "Plans & billing", hint: "Compass, Autopilot, First Class", Icon: Ticket },
  { href: "/profile", label: "Profile", hint: "Details and demo profile", Icon: UserRoundCog },
];

export default function QuickMenu({ open, onClose }: { open: boolean; onClose: () => void }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className={`fixed inset-0 z-50 ${open ? "" : "pointer-events-none"}`} aria-hidden={!open}>
      <div className={`absolute inset-0 bg-black/40 backdrop-blur-[2px] transition-opacity duration-300 ${open ? "opacity-100" : "opacity-0"}`} onClick={onClose} />
      <section
        role="dialog"
        aria-label="Quick menu"
        aria-modal="true"
        className={`absolute inset-x-0 bottom-0 mx-auto max-h-[88dvh] max-w-[480px] overflow-y-auto rounded-t-[20px] border border-b-0 border-line bg-card p-5 pb-8 shadow-lift transition-transform duration-300 ease-[cubic-bezier(0.2,0.8,0.2,1)] ${
          open ? "translate-y-0" : "translate-y-full"
        }`}
      >
        <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-line-2" />
        <div className="mb-4 flex items-center justify-between">
          <p className="display text-[22px]">Quick menu</p>
          <button onClick={onClose} className="grid h-9 w-9 place-items-center rounded-[10px] border border-line-2 bg-card transition hover:bg-hover" aria-label="Close menu" tabIndex={open ? 0 : -1}>
            <X size={16} />
          </button>
        </div>
        <ul className="grid grid-cols-2 gap-2.5">
          {ITEMS.map(({ href, label, hint, Icon }) => {
            const inner = (
              <>
                <span className="grid h-9 w-9 place-items-center rounded-lg bg-sunk text-ink shadow-[inset_0_0_0_1px_var(--line)]">
                  <Icon size={17} strokeWidth={1.8} />
                </span>
                <span className="mt-4 block text-[14px] font-semibold text-ink">{label}</span>
                <span className="block text-[12px] leading-snug text-muted">{hint}</span>
              </>
            );
            return (
              <li key={href}>
                {href === "#voice" ? (
                  <button
                    tabIndex={open ? 0 : -1}
                    className="card block h-full w-full p-4 text-left"
                    onClick={() => {
                      onClose();
                      window.VoiceAgent?.start();
                    }}
                  >
                    {inner}
                  </button>
                ) : (
                  <Link href={href} onClick={onClose} tabIndex={open ? 0 : -1} className="card block h-full p-4">
                    {inner}
                  </Link>
                )}
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
