"use client";

import Link from "next/link";
import { ArrowLeft, BadgeCheck, BellRing, CalendarPlus, PlaneLanding, Scale } from "lucide-react";
import { estimateDue, getDestination, phaseLabel } from "@/lib/content";
import { statusOf, useApp } from "@/lib/store";
import { StatusBadge } from "@/components/ui";
import { PlaneRoute } from "@/components/illustrations";
import { FloatingCard, Reveal } from "@/components/motion";
import { dayNum, longDate, monthLong, relativeDays, weekdayShort } from "@/components/autopilot/helpers";
import type { Task } from "@/lib/types";

function ics(events: { title: string; date: string; note: string }[]) {
  const stamp = new Date().toISOString().replace(/[-:]/g, "").slice(0, 15) + "Z";
  const body = events
    .map((e, i) =>
      [
        "BEGIN:VEVENT",
        `UID:nomad-${i}-${e.date}@nomad.es`,
        `DTSTAMP:${stamp}`,
        `DTSTART;VALUE=DATE:${e.date.replace(/-/g, "")}`,
        `SUMMARY:${e.title.replace(/[,;]/g, " ")}`,
        `DESCRIPTION:${e.note.replace(/[,;\n]/g, " ")}`,
        "BEGIN:VALARM",
        "TRIGGER:-P2D",
        "ACTION:DISPLAY",
        `DESCRIPTION:${e.title.replace(/[,;]/g, " ")}`,
        "END:VALARM",
        "END:VEVENT",
      ].join("\r\n"),
    )
    .join("\r\n");
  return `BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//Nomad//Deadlines//EN\r\n${body}\r\nEND:VCALENDAR`;
}

type Item = { key: string; date: string; title: string; note?: string; task?: Task; arrival?: boolean };

export default function Deadlines() {
  const { profile, checklist, statuses, log } = useApp();
  if (!profile) return null;
  const dest = getDestination(profile.destinationId);
  const withDates = checklist
    .filter((t) => t.deadline)
    .map((t) => ({ t, due: estimateDue(profile.arrivalDate, t.deadlineRule) }))
    .sort((a, b) => (a.due ?? "9999").localeCompare(b.due ?? "9999"));
  const calendarEvents = [
    { title: `Arrival in ${dest.city}`, date: profile.arrivalDate, note: "Start of your arrival plan" },
    ...withDates.filter((x) => x.due).map((x) => ({ title: x.t.title, date: x.due!, note: `${x.t.deadline}. Estimated from your arrival date. Check the official source.` })),
  ];

  const dated: Item[] = [
    { key: "arrival", date: profile.arrivalDate, title: `You land in ${dest.city}`, arrival: true },
    ...withDates.filter((x) => x.due).map((x) => ({ key: x.t.id, date: x.due!, title: x.t.title, note: x.t.deadline, task: x.t })),
  ].sort((a, b) => a.date.localeCompare(b.date));
  const undated = withDates.filter((x) => !x.due);

  const months: { label: string; items: Item[] }[] = [];
  for (const it of dated) {
    const label = monthLong(it.date);
    const last = months[months.length - 1];
    if (last && last.label === label) last.items.push(it);
    else months.push({ label, items: [it] });
  }

  function download() {
    const blob = new Blob([ics(calendarEvents)], { type: "text/calendar" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `nomad-${dest.id}-deadlines.ics`;
    a.click();
    URL.revokeObjectURL(url);
    log("calendar_export", { events: calendarEvents.length });
  }

  return (
    <main className="pb-28 lg:pb-14">
      <div className="mx-auto max-w-5xl px-4 pt-6 sm:px-5 lg:pt-10">
        <Link href="/home" className="inline-flex items-center gap-1.5 text-[13.5px] font-medium text-muted transition hover:text-ink">
          <ArrowLeft size={15} /> Home
        </Link>
        <div className="mt-6 grid items-center gap-6 sm:grid-cols-[minmax(0,1fr)_auto]">
          <div>
            <h1 className="display text-[40px] sm:text-[52px] lg:text-[64px]">Don&rsquo;t miss a date.</h1>
            <div className="mt-4 flex flex-wrap gap-2">
              <span className="chip">
                <Scale size={13} /> Legal deadlines
              </span>
              <span className="chip">
                <PlaneLanding size={13} /> Estimated from your arrival
              </span>
              <span className="chip">
                <BadgeCheck size={13} className="text-ok" /> The official rule counts
              </span>
            </div>
            <button className="btn-primary mt-7" onClick={download}>
              <CalendarPlus size={16} /> Add them to my calendar
            </button>
            <p className="mt-3 flex items-center gap-1.5 text-[13.5px] text-muted">
              <BellRing size={13} /> Reminder 2 days before each date
            </p>
          </div>
          <FloatingCard className="hidden sm:block" amplitude={9}>
            <PlaneRoute size={230} />
          </FloatingCard>
        </div>

        <div className="mt-16 space-y-14">
          {months.map((m) => (
            <section key={m.label}>
              <Reveal>
                <h2 className="font-display text-[26px] font-semibold tracking-[-0.035em] text-ink sm:text-[32px]">{m.label}</h2>
              </Reveal>
              <ol className="relative mt-6">
                <span className="absolute bottom-4 left-[70px] top-4 w-[3px] rounded-full bg-sunk sm:left-[86px]" aria-hidden />
                {m.items.map((it) => {
                  const st = it.task ? statusOf(statuses, it.task.id) : "pending";
                  const done = st === "completed";
                  const body = (
                    <>
                      <span className="w-[72px] shrink-0 text-center sm:w-[88px]">
                        <span className="block text-[13px] text-muted">{weekdayShort(it.date)}</span>
                        <span className={`fig block text-[34px] leading-none sm:text-[42px] ${done ? "!text-faint" : ""}`}>{dayNum(it.date)}</span>
                      </span>
                      <span className={`relative z-10 -ml-[7px] mr-4 h-[13px] w-[13px] shrink-0 rounded-full ring-[6px] ring-[var(--bg)] sm:mr-6 ${it.arrival ? "bg-mint" : done ? "bg-violet" : "bg-card shadow-[inset_0_0_0_3px_#6a5cff]"}`} aria-hidden />
                      <span className="min-w-0 flex-1">
                        <span className={`block text-[17px] font-semibold leading-snug tracking-[-0.02em] sm:text-[19px] ${done ? "text-muted line-through decoration-1" : "text-ink"}`}>{it.title}</span>
                        <span className="mt-0.5 block text-[14px] text-muted">
                          {it.arrival ? `${longDate(it.date)}, ${relativeDays(it.date)}` : `${it.note}, ${relativeDays(it.date)}`}
                        </span>
                        {it.task?.verificationStatus === "todo" && <span className="mt-0.5 block text-[13px] text-muted">Source pending: confirm the rule.</span>}
                      </span>
                      {it.task && (
                        <span className="hidden shrink-0 sm:block">
                          <StatusBadge status={st} />
                        </span>
                      )}
                    </>
                  );
                  return (
                    <li key={it.key}>
                      <Reveal y={14}>
                        {it.task ? (
                          <Link href={`/tasks/${it.task.id}`} className="-mx-2 flex items-center rounded-[22px] px-2 py-3.5 transition hover:bg-card hover:shadow-[var(--shadow)]">
                            {body}
                          </Link>
                        ) : (
                          <div className="-mx-2 flex items-center px-2 py-3.5">{body}</div>
                        )}
                      </Reveal>
                    </li>
                  );
                })}
              </ol>
            </section>
          ))}

          {undated.length > 0 && (
            <section>
              <h2 className="font-display text-[26px] font-semibold tracking-[-0.035em] text-ink sm:text-[32px]">Date to be confirmed</h2>
              <ul className="mt-5 space-y-4">
                {undated.map(({ t }) => (
                  <li key={t.id}>
                    <Link href={`/tasks/${t.id}`} className="group flex items-center gap-4">
                      <span className="min-w-0 flex-1">
                        <span className="block text-[17px] font-semibold text-ink group-hover:text-accent">{t.title}</span>
                        <span className="block text-[14px] text-muted">
                          {t.deadline}, in {phaseLabel[t.phase].toLowerCase()}
                        </span>
                      </span>
                      <StatusBadge status={statusOf(statuses, t.id)} />
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {withDates.length === 0 && <p className="text-[16px] text-ink-2">No legal deadlines with a known rule for your plan yet.</p>}
        </div>
      </div>
    </main>
  );
}
