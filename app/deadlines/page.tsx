"use client";

import Link from "next/link";
import { CalendarPlus } from "lucide-react";
import { estimateDue, formatDate, getDestination, phaseLabel } from "@/lib/content";
import { statusOf, useApp } from "@/lib/store";
import { Header, StatusBadge } from "@/components/ui";

function ics(events: { title: string; date: string; note: string }[]) {
  const stamp = new Date().toISOString().replace(/[-:]/g, "").slice(0, 15) + "Z";
  const body = events
    .map((e, i) =>
      [
        "BEGIN:VEVENT",
        `UID:nomad-${i}-${e.date}@nomad.demo`,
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
  return `BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//Nomad//Demo//EN\r\n${body}\r\nEND:VCALENDAR`;
}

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
    <main>
      <Header
        back="/home"
        eyebrow="Deadlines"
        title="Don't miss a date"
        subtitle="Legal deadlines from official sources. Dates are estimated from your arrival date; the rule itself is what counts."
      />
      <div className="space-y-5 px-4 sm:px-5 lg:max-w-3xl">
        <ol className="card divide-y divide-line overflow-hidden">
          <li className="flex flex-col gap-0.5 bg-bg-2 px-4 py-3.5 sm:flex-row sm:items-center sm:gap-4">
            <span className="tnum shrink-0 font-mono text-[12.5px] font-medium text-ink sm:w-[104px]">{formatDate(profile.arrivalDate)}</span>
            <span className="text-[14.5px] font-semibold text-ink">Arrival in {dest.city}</span>
          </li>
          {withDates.map(({ t, due }) => {
            const st = statusOf(statuses, t.id);
            return (
              <li key={t.id}>
                <Link href={`/tasks/${t.id}`} className="flex flex-col gap-1 px-4 py-3.5 transition hover:bg-hover sm:flex-row sm:items-start sm:gap-4">
                  <span className={`tnum shrink-0 font-mono text-[12.5px] font-medium sm:w-[104px] sm:pt-px ${st === "completed" ? "text-muted line-through" : "text-stamp"}`}>
                    {due ? `≈ ${formatDate(due)}` : phaseLabel[t.phase]}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[14.5px] font-semibold text-ink">{t.title}</span>
                    <span className="block text-[13px] text-muted">{t.deadline}</span>
                    {t.verificationStatus === "todo" && <span className="mt-0.5 block text-[12px] text-stamp">Confirm the rule on the official page</span>}
                  </span>
                  <span className="self-start sm:self-auto"><StatusBadge status={st} /></span>
                </Link>
              </li>
            );
          })}
        </ol>
        {withDates.length === 0 && <p className="card p-5 text-[14px] text-ink-2">No legal deadlines with a known rule for your plan yet.</p>}

        <button className="btn-primary w-full sm:w-auto" onClick={download}>
          <CalendarPlus size={16} /> Add to my calendar (.ics)
        </button>
        <p className="text-[12.5px] text-muted">Includes a reminder 2 days before each date.</p>
      </div>
    </main>
  );
}
