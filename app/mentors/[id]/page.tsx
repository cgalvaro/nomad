"use client";

import Link from "next/link";
import { use, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Check } from "lucide-react";
import { useApp } from "@/lib/store";
import { defaultIntro, getMentor, rankMentors, firstName } from "@/lib/mentors";
import { scheduleReply } from "@/lib/chats";
import { B2B_KEYS, useStore, type MentorThread } from "@/lib/b2b";
import { Header } from "@/components/ui";
import { Reveal } from "@/components/motion";
import Mono, { naturalReasons } from "@/components/b2b/Mono";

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
            [threadId]: { id: threadId, mentorId: mentor.id, unread: 0, updated: now, messages: [{ from: "me", text: v, ts: now }], pending: scheduleReply(v, mentor.id, 4000, true) },
          },
    );
    log("mentor_request", { mentor: mentor.id, plan });
    router.push(`/chat/${threadId}`);
  };

  return (
    <main className="pb-10">
      <header className="px-4 pb-8 pt-6 sm:px-5 lg:pt-10">
        <Link href="/mentors" className="mb-6 grid h-10 w-10 place-items-center rounded-full bg-card text-ink shadow-[var(--shadow)] transition hover:-translate-x-0.5" aria-label="Back to mentors">
          <ArrowLeft size={17} />
        </Link>
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:gap-7">
          <Mono name={mentor.name} size={112} />
          <div>
            <p className="eyebrow">
              {mentor.nationalityLabel} mentor in {mentor.city}
            </p>
            <h1 className="display mt-1 text-[38px] sm:text-[52px] lg:text-[60px]">{mentor.name}</h1>
            <p className="mt-2 max-w-[56ch] text-[16px] leading-relaxed text-ink-2">{mentor.move}</p>
          </div>
        </div>
      </header>

      <div className="grid gap-12 px-4 sm:px-5 lg:max-w-5xl lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:gap-16">
        <div className="space-y-10">
          {reasons.length > 0 && (
            <Reveal>
              <h2 className="font-display text-[22px] font-semibold tracking-[-0.03em] text-ink">Why we matched you</h2>
              <p className="mt-2 text-[16px] leading-relaxed text-ink-2">{naturalReasons(reasons)}</p>
            </Reveal>
          )}
          <Reveal>
            <p className="text-[16px] leading-[1.7] text-ink">{mentor.bio}</p>
          </Reveal>

          <Reveal>
            <h2 className="font-display text-[22px] font-semibold tracking-[-0.03em] text-ink">Procedures done</h2>
            <ul className="mt-2">
              {mentor.procedures.map((p) => (
                <li key={p.id} className="flex items-center gap-3 border-b border-line py-3 text-[15px] last:border-0">
                  <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-gradient-to-br from-[#2330e8] to-[#6a5cff] text-white">
                    <Check size={13} strokeWidth={3} />
                  </span>
                  <span className="flex-1 text-ink">{p.label}</span>
                  <span className="tnum text-[14px] text-muted">{p.when}</span>
                </li>
              ))}
            </ul>
          </Reveal>

          <Reveal>
            <dl className="grid grid-cols-2 gap-x-6 gap-y-5 text-[15px]">
              {[
                ["University", mentor.university],
                ["Languages", mentor.languages.join(", ")],
                ["Usually replies", mentor.response],
                ["Passport", mentor.country],
              ].map(([k, v]) => (
                <div key={k}>
                  <dt className="text-[13.5px] text-muted">{k}</dt>
                  <dd className="mt-0.5 font-medium text-ink">{v}</dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </div>

        <aside className="h-fit lg:sticky lg:top-6">
          <div className="card space-y-4 p-6">
            {existing ? (
              <>
                <h2 className="font-display text-[22px] font-semibold tracking-[-0.03em] text-ink">You are already talking</h2>
                <p className="text-[14.5px] text-ink-2">You have a conversation with {firstName(mentor)}.</p>
                <Link href={`/chat/${threadId}`} className="btn-primary w-full">
                  Open chat
                </Link>
              </>
            ) : (
              <>
                <h2 className="font-display text-[22px] font-semibold tracking-[-0.03em] text-ink">Ask {firstName(mentor)} to be your mentor</h2>
                <label className="block">
                  <span className="sr-only">First message</span>
                  <textarea
                    value={intro}
                    onChange={(e) => {
                      setTouched(true);
                      setIntro(e.target.value);
                    }}
                    rows={6}
                    className="field-soft w-full resize-y p-4 text-[15px] leading-snug outline-none focus:shadow-[0_0_0_2px_var(--accent)]"
                  />
                </label>
                <button onClick={request} disabled={!intro.trim()} className="btn-primary w-full">
                  {firstClass ? "Send request" : "Send free intro message"}
                </button>
                {firstClass ? (
                  <p className="text-[13.5px] text-muted">Included in your First Class plan. Chat as much as you need.</p>
                ) : (
                  <p className="text-[13.5px] leading-snug text-muted">
                    Chat is part of First Class. On your plan you can send this one intro message and read the reply.{" "}
                    <Link href="/plans" className="font-semibold text-accent hover:underline">
                      See plans
                    </Link>
                  </p>
                )}
                <p className="text-[13px] text-muted">This is a demo, so {firstName(mentor)} is fictional and the reply is scripted.</p>
              </>
            )}
          </div>
        </aside>
      </div>
    </main>
  );
}
