"use client";

import Link from "next/link";
import { ArrowRight, ArrowUpRight, BadgeCheck, CircleAlert, FolderCheck, MessageCircle } from "lucide-react";
import { cityCode, estimateDue, formatDate, getDestination, isBlocked, originCode, progressOf, purposeLabel } from "@/lib/content";
import { statusOf, useApp } from "@/lib/store";
import { STAGE_META } from "@/lib/autopilot";
import { rankMentors } from "@/lib/mentors";
import { Header, Meter, Pill, Section } from "@/components/ui";

const PLAN_LABEL = { compass: "Compass", autopilot: "Autopilot", "first-class": "First Class" } as const;
const PLAN_LINE = {
  compass: "Every procedure in order, with source and date.",
  autopilot: "The AI prepares your procedures; you approve and sign.",
  "first-class": "A mentor and an expert handle it with you.",
} as const;

function daysBetween(iso: string) {
  const a = new Date(iso + "T12:00:00").getTime();
  const b = new Date(new Date().toISOString().slice(0, 10) + "T12:00:00").getTime();
  return Math.round((a - b) / 86400000);
}

export default function Home() {
  const { profile, checklist, statuses, runs, plan, docs } = useApp();
  if (!profile) return null;

  const dest = getDestination(profile.destinationId);
  const firstName = profile.name.split(" ")[0];
  const main = checklist.filter((t) => t.phase !== "return");
  const prog = progressOf(checklist, statuses);
  const later = checklist.filter((t) => t.phase === "return").length;
  const activeRuns = Object.values(runs).filter((r) => r.stage !== "done").length;
  const delta = daysBetween(profile.arrivalDate);
  const arrivalNote = delta > 0 ? `${delta} days to arrival` : delta === 0 ? "Arriving today" : `${-delta} days since arrival`;

  const needsYou = Object.values(runs).filter((r) => STAGE_META[r.stage].group === "you");
  const next = main.find((t) => statusOf(statuses, t.id) !== "completed" && !isBlocked(t, statuses));
  const nextRun = next ? runs[next.id] : undefined;

  const upcoming = checklist
    .filter((t) => t.deadline && statusOf(statuses, t.id) !== "completed")
    .map((t) => ({ t, due: estimateDue(profile.arrivalDate, t.deadlineRule) }))
    .sort((a, b) => (a.due ?? "9999").localeCompare(b.due ?? "9999"))
    .slice(0, 3);

  const top = rankMentors(profile, checklist, statuses)[0];

  return (
    <main className="pb-28 lg:pb-10">
      <Header
        eyebrow={new Date().toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" })}
        title={`Hi, ${firstName}.`}
        subtitle={`${dest.city} is ${delta > 0 ? "getting closer" : "home base now"}. Here is what needs you, and what Nomad can take off your plate.`}
      />

      <div className="space-y-6 px-4 sm:px-5 lg:grid lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:gap-8 lg:space-y-0">
        {/* ---------------- main column ---------------- */}
        <div className="space-y-6">
          {/* move summary */}
          <section className="card p-5" aria-label="Your move">
            <div className="flex items-center gap-3">
              <span className="tnum font-mono text-[26px] font-medium tracking-tight text-ink">{originCode(profile.nationalityLabel)}</span>
              <span className="h-px flex-1 bg-line-2" aria-hidden />
              <ArrowRight size={14} className="text-faint" aria-hidden />
              <span className="tnum font-mono text-[26px] font-medium tracking-tight text-ink">{cityCode[dest.id] ?? dest.city.slice(0, 3).toUpperCase()}</span>
            </div>
            <p className="mt-3 text-[14px] text-ink-2">
              {profile.institution} · {purposeLabel[profile.purpose]}
            </p>
            <dl className="mt-4 grid grid-cols-2 gap-4 border-t border-line pt-4">
              <div>
                <dt className="eyebrow">Arrival</dt>
                <dd className="tnum mt-1 whitespace-nowrap font-mono text-[14px] text-ink">{formatDate(profile.arrivalDate)}</dd>
              </div>
              <div>
                <dt className="eyebrow">{delta > 0 ? "Countdown" : "Since arrival"}</dt>
                <dd className="tnum mt-1 whitespace-nowrap font-mono text-[14px] text-ink">{arrivalNote}</dd>
              </div>
            </dl>
            <div className="mt-4 flex items-center gap-3">
              <Meter value={prog.pct} label={`${prog.pct}% of procedures done`} />
              <span className="tnum shrink-0 whitespace-nowrap font-mono text-[12px] text-muted">
                {prog.done} of {prog.total} done
              </span>
            </div>
            {later > 0 && <p className="mt-2 text-[12px] text-faint">+{later} more for when you leave {dest.city}</p>}
          </section>

          {/* needs you */}
          {needsYou.length > 0 && (
            <Section title="Needs you" aside={<Link href="/autopilot" className="text-[12.5px] font-semibold text-accent">Autopilot queue</Link>}>
              <ul className="card divide-y divide-line overflow-hidden">
                {needsYou.map((r) => (
                  <li key={r.taskId}>
                    <Link href={`/autopilot/${r.taskId}`} className="flex items-center gap-3 px-4 py-3.5 transition hover:bg-hover">
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[14.5px] font-semibold text-ink">{r.taskTitle}</span>
                        <span className="tnum block font-mono text-[11px] text-muted">{r.formCode}</span>
                      </span>
                      <span className="chip border-stamp/30 bg-stamp-soft text-stamp">{STAGE_META[r.stage].label}</span>
                      <ArrowRight size={15} className="shrink-0 text-faint" />
                    </Link>
                  </li>
                ))}
              </ul>
            </Section>
          )}

          {/* next step */}
          <Section title="Next step">
            {next ? (
              <div className="card p-5">
                <div className="flex flex-wrap items-center gap-2">
                  {next.critical && <span className="chip border-stamp/30 text-stamp">Critical</span>}
                  {nextRun && <span className="chip border-accent/25 bg-accent-soft text-accent">{STAGE_META[nextRun.stage].label}</span>}
                </div>
                <h2 className="display mt-2 text-[18px] leading-snug sm:text-[20px]">{next.title}</h2>
                {next.localName && <p className="tnum mt-1 font-mono text-[12px] text-muted">{next.localName}</p>}
                <p className="mt-2 line-clamp-2 max-w-[60ch] text-[14px] leading-relaxed text-ink-2">{next.description}</p>
                <p className="mt-3 flex items-start gap-2 text-[12.5px] text-muted">
                  {next.verificationStatus === "verified" ? <BadgeCheck size={15} className="mt-px shrink-0 text-ok" /> : <CircleAlert size={15} className="mt-px shrink-0 text-stamp" />}
                  <span className="min-w-0">
                    {next.officialSourceName}
                    {next.verificationStatus === "verified" && next.lastVerified ? (
                      <>
                        {" · verified "}
                        <span className="tnum font-mono">{formatDate(next.lastVerified)}</span>
                      </>
                    ) : (
                      " · source to confirm"
                    )}
                  </span>
                </p>
                <div className="mt-5 flex flex-col gap-2.5 sm:flex-row">
                  {next.doneForYouAvailable && (
                    <Link href={`/autopilot/${next.id}`} className="btn-primary">
                      {nextRun ? "Continue with Nomad" : "Let Nomad handle it"} <ArrowRight size={15} />
                    </Link>
                  )}
                  <Link href={`/tasks/${next.id}`} className="btn-ghost">
                    See the steps
                  </Link>
                </div>
              </div>
            ) : (
              <p className="card p-5 text-[14px] text-ink-2">Nothing pending. Every procedure unlocked so far is done.</p>
            )}
          </Section>

          {/* deadlines */}
          <Section title="Upcoming deadlines" aside={<Link href="/deadlines" className="text-[12.5px] font-semibold text-accent">All deadlines</Link>}>
            {upcoming.length ? (
              <ul className="card divide-y divide-line overflow-hidden">
                {upcoming.map(({ t, due }) => (
                  <li key={t.id}>
                    <Link href={`/tasks/${t.id}`} className="flex items-start gap-4 px-4 py-3.5 transition hover:bg-hover">
                      <span className="tnum w-[92px] shrink-0 font-mono text-[12.5px] font-medium text-stamp">{due ? `≈ ${formatDate(due)}` : "Date TBC"}</span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-[14px] font-semibold text-ink">{t.title}</span>
                        <span className="block text-[12.5px] text-muted">
                          {t.deadline}
                          {t.verificationStatus === "todo" && " · confirm the rule on the official page"}
                        </span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="card p-5 text-[14px] text-ink-2">No open deadlines with a known rule.</p>
            )}
            <p className="mt-2 px-1 text-[12px] text-muted">Dates are estimated from your arrival date. The rule on the official page is what counts.</p>
          </Section>
        </div>

        {/* ---------------- side column ---------------- */}
        <div className="space-y-6">
          <Section title="Your plan">
            <div className="card p-5">
              <div className="flex items-center justify-between gap-3">
                <p className="display text-[20px]">{PLAN_LABEL[plan]}</p>
                <Pill>
                  <b className="tnum font-mono">{activeRuns}</b> in Autopilot
                </Pill>
              </div>
              <p className="mt-1.5 text-[13.5px] text-ink-2">{PLAN_LINE[plan]}</p>
              {plan !== "first-class" && (
                <Link href="/plans" className="mt-3 inline-flex items-center gap-1 text-[13px] font-semibold text-accent">
                  Compare plans <ArrowUpRight size={14} />
                </Link>
              )}
            </div>
          </Section>

          {top && (
            <Section title="Your mentor match" aside={<Link href="/mentors" className="text-[12.5px] font-semibold text-accent">All mentors</Link>}>
              <Link href="/mentors" className="card block p-5">
                <p className="text-[15px] font-semibold text-ink">{top.mentor.name}</p>
                <p className="mt-0.5 text-[13px] text-muted">{top.mentor.move}</p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {top.reasons.slice(0, 3).map((r) => (
                    <span key={r} className="chip border-line text-ink-2">
                      {r}
                    </span>
                  ))}
                </div>
              </Link>
            </Section>
          )}

          <Section title="Quick links">
            <div className="grid grid-cols-2 gap-3">
              <Link href="/chat/assistant" className="card p-4">
                <MessageCircle size={18} className="text-accent" />
                <span className="mt-4 block text-[14px] font-semibold text-ink">Assistant</span>
                <span className="block text-[12px] text-muted">Answers with the official source</span>
              </Link>
              <Link href="/documents" className="card p-4">
                <FolderCheck size={18} className="text-accent" />
                <span className="mt-4 block text-[14px] font-semibold text-ink">Documents</span>
                <span className="tnum block font-mono text-[11.5px] text-muted">{docs.length} in your wallet</span>
              </Link>
            </div>
          </Section>
        </div>
      </div>
    </main>
  );
}
