"use client";

import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { Reveal } from "@/components/motion";
import { H2, Page, PageHead, Stats, TextLink, type StatProps } from "@/components/b2b/kit";
import { Avatar, MentorArt } from "@/components/mentor/bits";
import { SessionRow, menteeHref } from "@/components/mentor/rows";
import { dayMonth, eur, monthKey, monthName, relDay, useMentorSpace } from "@/lib/mentor-space";
import { naturalReasons } from "@/components/b2b/Mono";

export default function Overview() {
  const { model: m, session, now } = useMentorSpace();
  if (!m || !session) return <Page />;
  const first = session.userName.split(" ")[0];
  const e = m.earnings;
  const thisMonth = monthKey(now);
  const callsDone = m.sessions.filter((s) => s.status === "completed" && s.date.slice(0, 7) === thisMonth).length;
  const activated = m.referrals.filter((r) => r.activated).length;
  const byId = Object.fromEntries(m.mentees.map((x) => [x.id, x]));
  const deadlines = m.activeMentees.filter((x) => x.deadline).sort((a, b) => a.deadline!.date.localeCompare(b.deadline!.date)).slice(0, 4);
  const stats: StatProps[] = [{ label: `Earned in ${monthName(now)} so far`, to: e.current.total, prefix: "€" }];
  if (m.offers.mentoring) stats.push({ label: "Active mentees", to: m.activeMentees.length }, { label: "Calls this month", to: callsDone });
  if (m.offers.ambassador) stats.push({ label: "Students who activated", to: activated, note: `${m.referrals.length} invited` });

  return (
    <Page>
      <PageHead
        title={`Hello, ${first}`}
        lead={
          m.offers.mentoring
            ? `You made the move from ${m.mentor.fromCountry || "abroad"} to ${m.mentor.city || "your city"}, and now you guide the students who follow. Here is who needs you this week.`
            : "You bring students from your campus into Nomad. Here is how your referrals are doing."
        }
        art={
          <span className="block rounded-[36px] p-5" style={{ background: "linear-gradient(140deg,#13155e 0%,#2330e8 60%,#2fc57f 130%)" }}>
            <MentorArt size={230} />
          </span>
        }
      />
      <Stats items={stats} />

      <div className="mt-16 grid gap-14 lg:grid-cols-2">
        {m.offers.mentoring && (
          <section aria-label="Requests">
            <H2 aside={<TextLink href="/mentor/requests">All requests</TextLink>}>{m.pendingRequests.length > 0 ? `${m.pendingRequests.length} ${m.pendingRequests.length === 1 ? "student wants" : "students want"} you as a mentor` : "No new requests"}</H2>
            {m.pendingRequests.length === 0 ? (
              <p className="text-[15px] text-muted">When a student with your passport arrives in {m.mentor.city || "your city"}, the request shows up here.</p>
            ) : (
              <div className="space-y-1">
                {m.pendingRequests.map((r) => (
                  <Reveal key={r.id}>
                    <Link href="/mentor/requests" className="group -mx-3 flex items-center gap-4 rounded-2xl px-3 py-3 transition-colors hover:bg-hover">
                      <Avatar idx={r.face} size={48} />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[15.5px] font-semibold text-ink">{r.name}</span>
                        <span className="block truncate text-[13.5px] text-muted">{naturalReasons(r.reasons)}</span>
                      </span>
                      <ChevronRight size={17} className="text-faint transition-transform group-hover:translate-x-0.5" aria-hidden />
                    </Link>
                  </Reveal>
                ))}
              </div>
            )}
          </section>
        )}

        {m.offers.mentoring && (
          <section aria-label="Calls">
            <H2 aside={<TextLink href="/mentor/sessions">Sessions</TextLink>}>Next calls</H2>
            {m.upcoming.length === 0 ? (
              <p className="text-[15px] text-muted">No calls planned. Log or schedule one in Sessions.</p>
            ) : (
              <div>
                {m.upcoming.slice(0, 4).map((s) => (
                  <SessionRow key={s.id} s={s} name={byId[s.menteeId]?.name ?? "Mentee"} face={byId[s.menteeId]?.face ?? 0} now={now} />
                ))}
              </div>
            )}
          </section>
        )}

        {m.offers.mentoring && deadlines.length > 0 && (
          <section aria-label="Deadlines">
            <H2 aside={<TextLink href="/mentor/mentees">All mentees</TextLink>}>Deadlines coming up</H2>
            <div className="space-y-1">
              {deadlines.map((x) => (
                <Link key={x.id} href={menteeHref(x.id)} className="group -mx-3 flex items-center gap-4 rounded-2xl px-3 py-3 transition-colors hover:bg-hover">
                  <Avatar idx={x.face} size={44} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[15px] font-semibold text-ink">{x.name}</span>
                    <span className="block truncate text-[13.5px] text-muted">{x.deadline!.label}</span>
                  </span>
                  <span className="shrink-0 text-right text-[13.5px] text-ink-2">
                    {dayMonth(x.deadline!.date)}
                    <span className="block text-muted">{relDay(x.deadline!.date, now)}</span>
                  </span>
                </Link>
              ))}
            </div>
          </section>
        )}

        <section aria-label="Earnings">
          <H2 aside={<TextLink href="/mentor/earnings">Earnings</TextLink>}>Your earnings</H2>
          {e.nextPayout ? (
            <p className="text-[16px] leading-relaxed text-ink-2">
              <span className="fig text-[34px] text-ink">{eur(e.pendingTotal)}</span> pending. The next payout is on {dayMonth(e.nextPayout.date)}: {eur(e.nextPayout.amount)} for {e.nextPayout.label.split(" ")[0]}.
            </p>
          ) : (
            <p className="text-[15px] text-muted">Nothing pending yet. Your first mentee, session or referral starts the count.</p>
          )}
          {m.offers.ambassador && (
            <p className="mt-6 text-[15px] leading-relaxed text-ink-2">
              {m.referrals.length === 0 ? (
                <>You have not invited anyone yet. <Link href="/mentor/referrals" className="font-semibold text-accent">Get your link</Link>.</>
              ) : (
                <>
                  {m.referrals.length} students invited, {activated} activated, {m.referrals.filter((r) => r.subscribed).length} subscribed. <Link href="/mentor/referrals" className="font-semibold text-accent">See referrals</Link>.
                </>
              )}
            </p>
          )}
        </section>
      </div>
    </Page>
  );
}
