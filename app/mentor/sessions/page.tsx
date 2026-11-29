"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { H2, Page, PageHead, fieldCls } from "@/components/b2b/kit";
import { Avatar, Dot } from "@/components/mentor/bits";
import { SessionRow } from "@/components/mentor/rows";
import { RATES, TOPIC_IDEAS, eur, isoDate, longDay, monthLabel, overLimit, useMentorSpace } from "@/lib/mentor-space";

const WEEK = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export default function Sessions() {
  const { model: m, update, now } = useMentorSpace();
  const params = useSearchParams();
  const pre = params.get("mentee");
  const [cursor, setCursor] = useState(() => new Date(now.getFullYear(), now.getMonth(), 1));
  const [picked, setPicked] = useState(isoDate(now));
  const [mentee, setMentee] = useState("");
  const [date, setDate] = useState(isoDate(now));
  const [minutes, setMinutes] = useState(30);
  const [topic, setTopic] = useState("");
  const [notes, setNotes] = useState("");
  const [saved, setSaved] = useState("");

  useEffect(() => {
    if (pre) setMentee(pre);
  }, [pre]);
  useEffect(() => {
    if (!mentee && m?.activeMentees[0]) setMentee(m.activeMentees[0].id);
  }, [m, mentee]);

  const over = useMemo(() => overLimit(m?.sessions ?? []), [m]);
  if (!m) return <Page />;
  if (!m.offers.mentoring)
    return (
      <Page narrow>
        <PageHead title="Sessions" lead="Sessions are for mentors. You joined as a campus ambassador." />
      </Page>
    );

  const byId = Object.fromEntries(m.mentees.map((x) => [x.id, x]));
  const today = isoDate(now);
  const first = new Date(cursor.getFullYear(), cursor.getMonth(), 1);
  const lead = (first.getDay() + 6) % 7;
  const days = new Date(cursor.getFullYear(), cursor.getMonth() + 1, 0).getDate();
  const cells: (string | null)[] = [...Array(lead).fill(null), ...Array.from({ length: days }, (_, i) => isoDate(new Date(cursor.getFullYear(), cursor.getMonth(), i + 1)))];
  const on = (d: string) => m.sessions.filter((s) => s.date === d);
  const dayList = on(picked);
  const recent = m.sessions.filter((s) => s.status === "completed").sort((a, b) => b.date.localeCompare(a.date)).slice(0, 6);

  // Will the session being logged be paid? Count the completed ones for this mentee in that month.
  const sameMonth = m.sessions.filter((s) => s.menteeId === mentee && s.status === "completed" && s.date.slice(0, 7) === date.slice(0, 7)).length;
  const future = date > today;
  const paid = sameMonth < RATES.maxPaidSessionsPerMenteeMonth;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!mentee || !date) return;
    const t = topic.trim() || "Check-in";
    update((s) => ({ ...s, loggedSessions: [...s.loggedSessions, { id: `log-${Date.now()}`, menteeId: mentee, date, minutes, topic: t, notes: notes.trim() || undefined, status: future ? "scheduled" : "completed" }] }));
    setSaved(future ? `Call with ${byId[mentee]?.name.split(" ")[0]} planned for ${longDay(date)}.` : `Session with ${byId[mentee]?.name.split(" ")[0]} logged.`);
    setTopic("");
    setNotes("");
    setPicked(date);
    setCursor(new Date(Number(date.slice(0, 4)), Number(date.slice(5, 7)) - 1, 1));
  };

  return (
    <Page>
      <PageHead title="Sessions" lead={`Your calls with mentees. A completed session earns ${eur(RATES.perSession)}, up to ${RATES.maxPaidSessionsPerMenteeMonth} per mentee each month.`} />

      <div className="grid gap-14 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
        <div className="min-w-0">
          <section aria-label="Calendar">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-display text-[22px] font-semibold tracking-[-0.03em] text-ink">{monthLabel(cursor)}</h2>
              <span className="flex items-center gap-1">
                <button type="button" aria-label="Previous month" onClick={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() - 1, 1))} className="grid h-9 w-9 place-items-center rounded-full text-ink-2 transition hover:bg-hover hover:text-ink">
                  <ChevronLeft size={18} />
                </button>
                <button type="button" onClick={() => { setCursor(new Date(now.getFullYear(), now.getMonth(), 1)); setPicked(today); }} className="rounded-full px-3 py-1.5 text-[13.5px] font-semibold text-ink-2 transition hover:bg-hover hover:text-ink">
                  Today
                </button>
                <button type="button" aria-label="Next month" onClick={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() + 1, 1))} className="grid h-9 w-9 place-items-center rounded-full text-ink-2 transition hover:bg-hover hover:text-ink">
                  <ChevronRight size={18} />
                </button>
              </span>
            </div>
            <div className="grid grid-cols-7 gap-y-1 text-center">
              {WEEK.map((w) => (
                <span key={w} className="pb-1 text-[12.5px] text-muted">
                  {w}
                </span>
              ))}
              {cells.map((d, i) => {
                if (!d) return <span key={`b${i}`} />;
                const list = on(d);
                const sel = d === picked;
                return (
                  <button key={d} type="button" onClick={() => setPicked(d)} aria-pressed={sel} aria-label={`${longDay(d)}${list.length ? `, ${list.length} ${list.length === 1 ? "session" : "sessions"}` : ""}`} className={`relative mx-auto flex h-12 w-full max-w-[56px] flex-col items-center justify-center gap-1 rounded-2xl text-[14.5px] transition ${sel ? "bg-accent-soft font-semibold text-ink shadow-[inset_0_0_0_2px_var(--accent)]" : "text-ink hover:bg-hover"} ${d === today && !sel ? "font-bold text-accent" : ""}`}>
                    <span className="tnum">{Number(d.slice(8))}</span>
                    <span className="flex h-1.5 items-center gap-0.5" aria-hidden>
                      {list.slice(0, 3).map((s) => (
                        <i key={s.id} className={`h-1.5 w-1.5 rounded-full ${s.status === "completed" ? "bg-[#2fc57f]" : "bg-card shadow-[0_0_0_1.5px_var(--accent)]"}`} />
                      ))}
                    </span>
                  </button>
                );
              })}
            </div>
            <p className="mt-3 text-[13px] text-muted">A filled dot is a completed session, a ring is a planned call.</p>

            <div className="mt-8">
              <p className="text-[15px] font-semibold text-ink">{longDay(picked)}</p>
              {dayList.length === 0 ? (
                <p className="mt-2 text-[15px] text-muted">No calls this day.</p>
              ) : (
                dayList.map((s) => (
                  <SessionRow key={s.id} s={s} name={byId[s.menteeId]?.name ?? "Mentee"} face={byId[s.menteeId]?.face ?? 0} now={now} right={s.status === "completed" ? <Dot tone="ok">Done</Dot> : <Dot tone="accent">Planned</Dot>} />
                ))
              )}
            </div>
          </section>

          {m.upcoming.length > 0 && (
            <section className="mt-12" aria-label="Upcoming">
              <H2>Upcoming</H2>
              {m.upcoming.map((s) => (
                <SessionRow
                  key={s.id}
                  s={s}
                  name={byId[s.menteeId]?.name ?? "Mentee"}
                  face={byId[s.menteeId]?.face ?? 0}
                  now={now}
                  right={
                    s.date <= today ? (
                      <button type="button" onClick={() => update((st) => ({ ...st, doneSessions: [...st.doneSessions, s.id] }))} className="shrink-0 rounded-full bg-sunk px-4 py-2 text-[13.5px] font-semibold text-ink transition hover:bg-hover">
                        Mark as done
                      </button>
                    ) : undefined
                  }
                />
              ))}
            </section>
          )}
        </div>

        <div className="min-w-0 space-y-14">
          <section id="log" aria-label="Log a session" className="scroll-mt-28">
            <H2>Log a session</H2>
            {m.activeMentees.length === 0 ? (
              <p className="text-[15px] text-muted">
                You need a mentee first. <Link href="/mentor/requests" className="font-semibold text-accent">See requests</Link>.
              </p>
            ) : (
              <form onSubmit={submit} className="space-y-4">
                <div>
                  <label htmlFor="s-mentee" className="text-[14px] font-medium text-ink-2">
                    Mentee
                  </label>
                  <select id="s-mentee" className={`${fieldCls} mt-1.5`} value={mentee} onChange={(e) => setMentee(e.target.value)}>
                    {m.activeMentees.map((x) => (
                      <option key={x.id} value={x.id}>
                        {x.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="s-date" className="text-[14px] font-medium text-ink-2">
                      Date
                    </label>
                    <input id="s-date" type="date" className={`${fieldCls} mt-1.5`} value={date} onChange={(e) => setDate(e.target.value)} required />
                  </div>
                  <div>
                    <label htmlFor="s-min" className="text-[14px] font-medium text-ink-2">
                      Length
                    </label>
                    <select id="s-min" className={`${fieldCls} mt-1.5`} value={minutes} onChange={(e) => setMinutes(Number(e.target.value))}>
                      {[15, 30, 45, 60].map((n) => (
                        <option key={n} value={n}>
                          {n} minutes
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div>
                  <label htmlFor="s-topic" className="text-[14px] font-medium text-ink-2">
                    What you talked about
                  </label>
                  <input id="s-topic" list="topics" className={`${fieldCls} mt-1.5`} value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="TIE appointment prep" />
                  <datalist id="topics">
                    {TOPIC_IDEAS.map((t) => (
                      <option key={t} value={t} />
                    ))}
                  </datalist>
                </div>
                <div>
                  <label htmlFor="s-notes" className="text-[14px] font-medium text-ink-2">
                    Notes for yourself (optional)
                  </label>
                  <textarea id="s-notes" rows={3} className={`${fieldCls} mt-1.5 resize-none`} value={notes} onChange={(e) => setNotes(e.target.value)} />
                </div>
                <p className="text-[14px] leading-relaxed text-ink-2">
                  {future ? `A planned call. It counts for ${eur(RATES.perSession)} once you mark it as done.` : paid ? `This session earns ${eur(RATES.perSession)}.` : `This would be the ${sameMonth + 1}${sameMonth + 1 === 3 ? "rd" : "th"} session this month with this mentee. Only ${RATES.maxPaidSessionsPerMenteeMonth} per month are paid, so it earns nothing.`}
                </p>
                <button type="submit" className="btn btn-primary">
                  {future ? "Plan the call" : "Log the session"}
                </button>
                {saved && (
                  <p role="status" className="text-[14.5px] font-medium text-accent">
                    {saved}
                  </p>
                )}
              </form>
            )}
          </section>

          <section aria-label="Recent sessions">
            <H2>Recent</H2>
            {recent.length === 0 ? (
              <p className="text-[15px] text-muted">Completed sessions appear here.</p>
            ) : (
              recent.map((s) => (
                <SessionRow key={s.id} s={s} name={byId[s.menteeId]?.name ?? "Mentee"} face={byId[s.menteeId]?.face ?? 0} now={now} right={<span className="shrink-0 text-[13.5px] text-muted">{over.has(s.id) ? "Not paid" : eur(RATES.perSession)}</span>} />
              ))
            )}
          </section>
        </div>
      </div>
    </Page>
  );
}
