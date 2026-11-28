"use client";

import Link from "next/link";
import { use, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useApp } from "@/lib/store";
import { defaultIntro, getMentor, rankMentors, firstName } from "@/lib/mentors";
import { scheduleReply } from "@/lib/chats";
import { B2B_KEYS, useStore, type MentorThread } from "@/lib/b2b";
import { Header } from "@/components/ui";
import Mono from "@/components/b2b/Mono";

export default function MentorProfile({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const app = useApp();
  const { profile, checklist, statuses, log } = app;
  const plan = (app as unknown as { plan?: string }).plan ?? "compass";
  const [mt, updateMt, ready] = useStore<Record<string, MentorThread>>(B2B_KEYS.mentorThreads, {});
  const mentor = getMentor(id);
  const [intro, setIntro] = useState("");
  const [touched, setTouched] = useState(false);

  useEffect(() => {
    if (mentor && !touched) setIntro(defaultIntro(profile, mentor));
  }, [mentor, profile, touched]);

  if (!mentor) return <Header title="Mentor not found" back="/mentors" />;
  const reasons = rankMentors(profile, checklist, statuses).find((r) => r.mentor.id === mentor.id)?.reasons ?? [];
  const threadId = `mentor-${mentor.id}`;
  const existing = ready ? mt[threadId] : undefined;
  const firstClass = plan === "first-class";

  const request = () => {
    const v = intro.trim();
    if (!v) return;
    const now = new Date().toISOString();
    updateMt((p) =>
      p[threadId]
        ? p
        : {
            ...p,
            [threadId]: { id: threadId, mentorId: mentor.id, unread: 0, updated: now, messages: [{ from: "me", text: v, ts: now }], pending: scheduleReply(v, mentor.id, 4000) },
          },
    );
    log("mentor_request", { mentor: mentor.id, plan });
    router.push(`/chat/${threadId}`);
  };

  return (
    <main>
      <Header back="/mentors" eyebrow={`Mentor · ${mentor.nationalityLabel}, ${mentor.city}`} title={mentor.name} subtitle={mentor.move} right={<Mono name={mentor.name} size={40} />} />
      <div className="grid gap-8 px-5 pb-10 lg:max-w-5xl lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        <div className="space-y-6">
          {reasons.length > 0 && (
            <div className="rounded-xl border border-accent/25 bg-accent-soft px-4 py-3">
              <p className="eyebrow !text-accent">Why this match</p>
              <p className="mt-1 font-mono text-[12.5px] text-accent">{reasons.join(" · ")}</p>
            </div>
          )}
          <p className="text-[15px] leading-relaxed text-ink-2">{mentor.bio}</p>

          <section>
            <h2 className="eyebrow mb-2">Procedures done</h2>
            <ul className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-card">
              {mentor.procedures.map((p) => (
                <li key={p.id} className="flex items-center justify-between gap-3 px-4 py-2.5 text-[14px]">
                  <span>{p.label}</span>
                  <span className="font-mono text-[12px] tabular-nums text-ink-3">{p.when}</span>
                </li>
              ))}
            </ul>
          </section>

          <dl className="grid grid-cols-2 gap-4 text-[13px]">
            <div>
              <dt className="eyebrow">University</dt>
              <dd className="mt-1 text-ink-2">{mentor.university}</dd>
            </div>
            <div>
              <dt className="eyebrow">Languages</dt>
              <dd className="mt-1 text-ink-2">{mentor.languages.join(", ")}</dd>
            </div>
            <div>
              <dt className="eyebrow">Response time</dt>
              <dd className="mt-1 text-ink-2">{mentor.response}</dd>
            </div>
            <div>
              <dt className="eyebrow">Passport</dt>
              <dd className="mt-1 text-ink-2">{mentor.country}</dd>
            </div>
          </dl>
        </div>

        <aside className="card h-fit space-y-3 p-5 lg:sticky lg:top-6">
          {existing ? (
            <>
              <p className="eyebrow">Already in your chats</p>
              <p className="text-[14px] text-ink-2">You have a conversation with {firstName(mentor)}.</p>
              <Link href={`/chat/${threadId}`} className="btn-primary inline-flex">Open chat</Link>
            </>
          ) : (
            <>
              <p className="eyebrow">Request {firstName(mentor)} as your mentor</p>
              <label className="block">
                <span className="sr-only">First message</span>
                <textarea
                  value={intro}
                  onChange={(e) => {
                    setTouched(true);
                    setIntro(e.target.value);
                  }}
                  rows={6}
                  className="w-full resize-y rounded-lg border border-line bg-card p-3 text-[14px] leading-snug outline-none focus:border-accent"
                />
              </label>
              <button onClick={request} disabled={!intro.trim()} className="btn-primary w-full justify-center disabled:opacity-40">
                {firstClass ? "Send request" : "Send free intro message"}
              </button>
              {firstClass ? (
                <p className="text-[12.5px] text-ink-3">Included in your First Class plan. Chat as much as you need.</p>
              ) : (
                <p className="text-[12.5px] leading-snug text-ink-3">
                  <b className="font-semibold text-ink-2">Included in First Class.</b> On your plan you can send this one intro message and read the reply.{" "}
                  <Link href="/plans" className="font-semibold text-accent">See plans</Link>
                </p>
              )}
              <p className="font-mono text-[10.5px] text-ink-3">Demo: {firstName(mentor)} is fictional; the reply is scripted.</p>
            </>
          )}
        </aside>
      </div>
    </main>
  );
}
