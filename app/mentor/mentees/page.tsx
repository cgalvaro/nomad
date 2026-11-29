"use client";

import Link from "next/link";
import { H2, Page, PageHead } from "@/components/b2b/kit";
import { Empty } from "@/components/mentor/bits";
import { MenteeRow } from "@/components/mentor/rows";
import { MAX_MENTEES, useMentorSpace } from "@/lib/mentor-space";

export default function Mentees() {
  const { model: m, now } = useMentorSpace();
  if (!m) return <Page />;
  if (!m.offers.mentoring)
    return (
      <Page narrow>
        <PageHead title="Mentees" lead="You joined as a campus ambassador, so there are no mentees here. Your students are in Referrals." actions={<Link href="/mentor/referrals" className="btn btn-primary">Open referrals</Link>} />
      </Page>
    );
  const active = m.activeMentees.slice().sort((a, b) => (a.deadline?.date ?? "9").localeCompare(b.deadline?.date ?? "9"));
  const finished = m.mentees.filter((x) => x.until);
  const free = Math.max(0, MAX_MENTEES - active.length);
  return (
    <Page>
      <PageHead
        title="Mentees"
        lead={`${active.length} of ${MAX_MENTEES} places taken. Each mentee is a student on First Class who made, or is making, the same move as you.`}
        actions={
          m.pendingRequests.length > 0 ? (
            <Link href="/mentor/requests" className="btn btn-primary">
              {m.pendingRequests.length} new {m.pendingRequests.length === 1 ? "request" : "requests"}
            </Link>
          ) : undefined
        }
      />
      <section aria-label="Active mentees">
        <H2>Guiding now</H2>
        {active.length === 0 ? (
          <Empty title="No mentees yet" body="When you accept a request, the student appears here with their progress and next deadline." action={<Link href="/mentor/requests" className="btn btn-primary">See requests</Link>} />
        ) : (
          <div>
            <div className="hidden grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_minmax(0,1.1fr)_20px] gap-x-5 pb-1 text-[13px] text-muted md:grid">
              <span>Student</span>
              <span>Progress</span>
              <span>Next deadline</span>
              <span />
            </div>
            {active.map((x) => (
              <MenteeRow key={x.id} m={x} now={now} />
            ))}
          </div>
        )}
        <p className="mt-4 text-[14px] text-muted">{free > 0 ? `You have room for ${free} more.` : "You are at full capacity. Finish with a mentee before accepting a new request."}</p>
      </section>

      {finished.length > 0 && (
        <section className="mt-14" aria-label="Finished mentees">
          <H2>Finished</H2>
          {finished.map((x) => (
            <MenteeRow key={x.id} m={x} now={now} />
          ))}
        </section>
      )}
    </Page>
  );
}
