"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { Check } from "lucide-react";
import { H2, Page, PageHead } from "@/components/b2b/kit";
import { naturalReasons } from "@/components/b2b/Mono";
import { Avatar, Empty } from "@/components/mentor/bits";
import { menteeHref } from "@/components/mentor/rows";
import { MAX_MENTEES, PROC_LABEL, dayMonth, isoDate, relDay, useMentorSpace } from "@/lib/mentor-space";

export default function Requests() {
  const { model: m, state, update, now } = useMentorSpace();
  if (!m) return <Page />;
  if (!m.offers.mentoring)
    return (
      <Page narrow>
        <PageHead title="Requests" lead="Match requests are for mentors. You joined as a campus ambassador." />
      </Page>
    );
  const full = m.activeMentees.length >= MAX_MENTEES;
  const answered = m.requests.filter((r) => state.decisions[r.id]);
  const decide = (id: string, decision: "accepted" | "declined") => update((s) => ({ ...s, decisions: { ...s.decisions, [id]: { decision, at: isoDate(new Date()) } } }));
  const undo = (id: string) =>
    update((s) => {
      const d = { ...s.decisions };
      delete d[id];
      return { ...s, decisions: d };
    });

  return (
    <Page>
      <PageHead
        title="Requests"
        lead={`Nomad matches a student with the mentor who made their exact move: the same passport, the same city and, when possible, the same university. Accept the ones you can help. You have ${Math.max(0, MAX_MENTEES - m.activeMentees.length)} of ${MAX_MENTEES} places free.`}
      />
      <section aria-label="Waiting for your answer">
        <H2>{m.pendingRequests.length > 0 ? "Waiting for your answer" : "Nothing waiting"}</H2>
        {m.pendingRequests.length === 0 && <Empty title="You are up to date" body="New requests appear here as soon as a student with your passport plans a move to your city." />}
        <div className="space-y-5">
          <AnimatePresence initial={false}>
            {m.pendingRequests.map((r) => (
              <motion.article key={r.id} layout exit={{ opacity: 0, height: 0, marginTop: 0 }} transition={{ duration: 0.3 }} className="overflow-hidden rounded-[28px] bg-card p-5 shadow-[var(--shadow)] sm:p-7">
                <div className="flex flex-wrap items-start gap-5">
                  <Avatar idx={r.face} size={72} />
                  <div className="min-w-0 flex-1" style={{ minWidth: "min(100%, 260px)" }}>
                    <h3 className="font-display text-[24px] font-semibold tracking-[-0.03em] text-ink">{r.name}</h3>
                    <p className="mt-0.5 text-[14.5px] text-muted">
                      {r.passport} to {r.city}, {r.university}. {r.arrival}, received {relDay(r.received, now)}.
                    </p>
                    <p className="mt-4 text-[15.5px] leading-relaxed text-ink">
                      <span className="font-semibold">Why you: </span>
                      {naturalReasons(r.reasons)}
                    </p>
                    <blockquote className="mt-3 max-w-[60ch] text-[15.5px] leading-relaxed text-ink-2">&ldquo;{r.message}&rdquo;</blockquote>
                    <p className="mt-3 text-[14px] text-muted">Wants to ask about {r.asks.map((a) => (PROC_LABEL[a] ?? a).toLowerCase()).join(" and ")}.</p>
                  </div>
                </div>
                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <button type="button" onClick={() => decide(r.id, "accepted")} disabled={full} className="btn btn-primary">
                    <Check size={16} /> Accept {r.name.split(" ")[0]}
                  </button>
                  <button type="button" onClick={() => decide(r.id, "declined")} className="rounded-full px-5 py-3 text-[15px] font-semibold text-ink-2 transition hover:text-ink">
                    Not now
                  </button>
                  {full && <span className="text-[13.5px] text-muted">You are at full capacity.</span>}
                </div>
              </motion.article>
            ))}
          </AnimatePresence>
        </div>
      </section>

      {answered.length > 0 && (
        <section className="mt-14" aria-label="Answered">
          <H2>Answered</H2>
          <div>
            {answered.map((r) => {
              const d = state.decisions[r.id];
              return (
                <div key={r.id} className="flex flex-wrap items-center gap-4 py-2.5">
                  <Avatar idx={r.face} size={40} />
                  <span className="min-w-0 flex-1 text-[15px] text-ink">
                    <span className="font-semibold">{r.name}</span>
                    <span className="text-muted">
                      {" "}
                      {d.decision === "accepted" ? `is your mentee since ${dayMonth(d.at)}.` : `declined on ${dayMonth(d.at)}.`}
                    </span>
                  </span>
                  {d.decision === "accepted" && (
                    <Link href={menteeHref(r.id)} className="text-[14px] font-semibold text-accent">
                      Open mentee
                    </Link>
                  )}
                  <button type="button" onClick={() => undo(r.id)} className="text-[14px] font-medium text-muted transition hover:text-ink">
                    Undo
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </Page>
  );
}
