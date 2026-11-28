"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Check, Lock, Star } from "lucide-react";
import { cityCode, formatDate, getDestination, personas, progressOf, purposeLabel } from "@/lib/content";
import { statusOf, useApp } from "@/lib/store";
import { useTheme, type Theme } from "@/components/AppShell";
import BoardingPass from "@/components/BoardingPass";
import { Header, Meter, Pill, Section } from "@/components/ui";

const PLAN_LABEL = { compass: "Compass", autopilot: "Autopilot", "first-class": "First Class" } as const;
const PLAN_NOTE = {
  compass: "Every procedure in order, with its official source and date.",
  autopilot: "Nomad prepares forms, documents and appointments. You approve and sign.",
  "first-class": "A mentor who made your move plus an expert who checks your files.",
} as const;
const PAYER_LABEL = { self: "You", university: "Your university", employer: "Your employer" } as const;
const THEME_OPTIONS: { value: Theme; label: string }[] = [
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
  { value: "system", label: "System" },
];

function Row({ k, v, tone }: { k: string; v: React.ReactNode; tone?: "ok" | "warn" }) {
  return (
    <div className="flex items-center justify-between gap-4 px-4 py-3 text-[14px]">
      <span className="text-muted">{k}</span>
      <span className={`min-w-0 truncate text-right font-medium ${tone === "ok" ? "text-ok" : tone === "warn" ? "text-stamp" : "text-ink"}`}>{v}</span>
    </div>
  );
}

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <Section title={title}>
      <div className="card divide-y divide-line overflow-hidden">{children}</div>
    </Section>
  );
}

export default function Profile() {
  const { profile, checklist, statuses, startPersona, reset, satisfaction, rate, plan, planPayer, trialEndsOn } = useApp();
  const { theme, set: setTheme } = useTheme();
  const router = useRouter();
  if (!profile) return null;
  const dest = getDestination(profile.destinationId);
  const prog = progressOf(checklist, statuses);
  const done = (id: string) => statusOf(statuses, id) === "completed";
  const has = (id: string) => checklist.some((t) => t.id === id);
  const visaId = ["student-visa", "visa", "ds160-interview"].find(has);
  const insuranceId = ["health-insurance", "ehic", "health-non-eu", "insurance"].find(has);
  const accId = has("accommodation") ? "accommodation" : undefined;
  const trialActive = !!trialEndsOn && trialEndsOn >= new Date().toISOString().slice(0, 10);

  const status = (id?: string) => (!id ? <span className="text-muted">Not needed</span> : done(id) ? <Check size={15} className="inline" /> : "Pending");
  const tone = (id?: string) => (!id ? undefined : done(id) ? "ok" : "warn");

  return (
    <main>
      <Header eyebrow="Profile" title={profile.name} subtitle={`${purposeLabel[profile.purpose]} · ${profile.institution}`} />

      <div className="space-y-8 px-4 sm:px-5 lg:grid lg:grid-cols-2 lg:items-start lg:gap-x-10 lg:gap-y-8 lg:space-y-0">
        <div className="space-y-8">
          <BoardingPass profile={profile} checklist={checklist} statuses={statuses} />

          <Group title="Your move">
            <Row k="Nationality" v={profile.nationalityLabel} />
            <Row k="Passport" v={<span className="tnum font-mono text-[12.5px]">{profile.passport}</span>} />
            <Row k="Destination" v={`${cityCode[dest.id] ?? ""} · ${dest.city}, ${dest.country}`} />
            <Row k={profile.purpose === "study" ? "University" : "Host"} v={profile.institution} />
            <Row k="Arrival" v={<span className="tnum">{formatDate(profile.arrivalDate)}</span>} />
            <Row k="Neighbourhood" v={profile.neighbourhood} />
            <Row k="Email" v={profile.email} />
            <Row k="Phone" v={<span className="tnum">{profile.phone}</span>} />
          </Group>

          <Group title="Documents">
            <Row k="Passport / ID" v={<Check size={15} className="inline" />} tone="ok" />
            {insuranceId && <Row k="Insurance" v={status(insuranceId)} tone={tone(insuranceId)} />}
            <Row k="Visa" v={status(visaId)} tone={tone(visaId)} />
            {accId && <Row k="Accommodation" v={status(accId)} tone={tone(accId)} />}
            <Link href="/documents" className="flex items-center justify-between px-4 py-3 text-[13.5px] font-semibold text-accent transition hover:bg-hover">
              Open document wallet <ArrowRight size={14} />
            </Link>
          </Group>
        </div>

        <div className="space-y-8">
          <Section title="Plan & billing">
            <div className="card p-4 sm:p-5">
              <div className="flex items-center justify-between gap-3">
                <p className="font-display text-[22px] font-semibold tracking-[-0.03em] text-ink">{PLAN_LABEL[plan]}</p>
                <span className="chip border-line bg-sunk text-ink-2">{trialActive ? "Trial" : plan === "compass" ? "Free" : "Active"}</span>
              </div>
              <p className="mt-1.5 text-[13.5px] leading-relaxed text-ink-2">{PLAN_NOTE[plan]}</p>
              <dl className="mt-4 divide-y divide-line border-t border-line text-[13.5px]">
                {plan !== "compass" && (
                  <div className="flex justify-between gap-4 py-2.5">
                    <dt className="text-muted">Paid by</dt>
                    <dd className="font-medium text-ink">{PAYER_LABEL[planPayer ?? "self"]}</dd>
                  </div>
                )}
                {trialEndsOn && (
                  <div className="flex justify-between gap-4 py-2.5">
                    <dt className="text-muted">{trialActive ? "Trial ends" : "Trial ended"}</dt>
                    <dd className="tnum font-medium text-ink">{formatDate(trialEndsOn)}</dd>
                  </div>
                )}
                <div className="flex justify-between gap-4 py-2.5">
                  <dt className="text-muted">Billing</dt>
                  <dd className="font-medium text-ink">{plan === "compass" ? "Nothing to pay" : "Quarterly, cancel anytime"}</dd>
                </div>
              </dl>
              <Link href="/plans" className="btn-ghost mt-4 w-full sm:w-auto">
                {plan === "compass" ? "See plans" : "Manage plan"} <ArrowRight size={14} />
              </Link>
            </div>
          </Section>

          <Link href="/mentors" className="card flex items-center gap-4 p-4">
            <span className="min-w-0 flex-1">
              <span className="eyebrow block">Mentors</span>
              <span className="mt-1 block text-[14.5px] font-semibold text-ink">Talk to someone who made your move</span>
              <span className="mt-0.5 block text-[12.5px] text-muted">Same passport, same city, one year ahead.</span>
            </span>
            <ArrowRight size={16} className="shrink-0 text-faint" />
          </Link>

          <Link href="/tasks" className="card block p-4">
            <div className="flex items-baseline justify-between gap-3">
              <p className="text-[14px] font-semibold text-ink">Move progress</p>
              <p className="tnum font-mono text-[11px] text-muted">
                {prog.done}/{prog.total} · {prog.pct}%
              </p>
            </div>
            <div className="mt-3 flex">
              <Meter value={prog.pct} label={`${prog.pct}% ready`} />
            </div>
          </Link>

          <Group title="Appearance & privacy">
            <div className="flex items-center justify-between gap-4 px-4 py-3 text-[14px]">
              <span className="text-muted">Theme</span>
              <div role="group" aria-label="Theme" className="flex gap-0.5 rounded-[10px] border border-line bg-sunk p-0.5">
                {THEME_OPTIONS.map((o) => (
                  <button
                    key={o.value}
                    type="button"
                    aria-pressed={theme === o.value}
                    onClick={() => setTheme(o.value)}
                    className={`rounded-lg px-3 py-1 text-[12.5px] font-semibold transition ${theme === o.value ? "bg-card text-ink shadow-[0_0_0_1px_var(--line)]" : "text-muted hover:text-ink"}`}
                  >
                    {o.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex gap-3 px-4 py-3.5">
              <Lock size={15} className="mt-0.5 shrink-0 text-faint" />
              <p className="text-[13px] leading-relaxed text-ink-2">
                Everything you enter stays in this browser. Nothing is uploaded or sent to any authority from this demo. Resetting below erases it.
              </p>
            </div>
          </Group>

          <Section title="How useful is Nomad so far?">
            <div className="card flex gap-1.5 p-3">
              {[1, 2, 3, 4, 5].map((n) => {
                const on = !!satisfaction && n <= satisfaction;
                return (
                  <button
                    key={n}
                    type="button"
                    onClick={() => rate(n)}
                    aria-label={`${n} of 5`}
                    aria-pressed={on}
                    className={`grid h-10 flex-1 place-items-center rounded-[10px] border transition ${on ? "border-accent/40 bg-accent-soft text-accent" : "border-line text-faint hover:border-line-2 hover:text-ink"}`}
                  >
                    <Star size={15} fill={on ? "currentColor" : "none"} />
                  </button>
                );
              })}
            </div>
          </Section>

          <Section title="Demo · switch traveller" aside={<Pill>sandbox</Pill>}>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {personas.map((p) => {
                const pd = getDestination(p.destinationId);
                const active = profile.personaId === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      startPersona(p.id);
                      router.push("/home");
                    }}
                    aria-pressed={active}
                    className={`rounded-xl border p-3 text-left transition ${active ? "border-accent bg-accent-soft" : "border-line bg-card hover:border-line-2 hover:bg-hover"}`}
                  >
                    <span className="block font-mono text-[10.5px] tracking-[0.06em] text-muted">
                      {p.nationalityLabel.slice(0, 3).toUpperCase()} → {cityCode[pd.id]}
                    </span>
                    <span className="mt-1 block text-[14px] font-semibold text-ink">{p.name.split(" ")[0]}</span>
                    <span className="block truncate text-[12px] text-muted">{purposeLabel[p.purpose]}</span>
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              className="btn-ghost mt-3 w-full !text-stamp"
              onClick={() => {
                reset();
                router.push("/onboarding");
              }}
            >
              Reset and erase local data
            </button>
          </Section>
        </div>
      </div>
    </main>
  );
}
