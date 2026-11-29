"use client";

import Link from "next/link";
import { ChevronRight } from "lucide-react";
import Mono from "@/components/b2b/Mono";
import { Page, PageHead } from "@/components/b2b/kit";
import { caseHref } from "@/components/b2b/expert/model";
import { fmtTime } from "@/lib/b2b";
import { lastMessage, unreadFor, useMessageThreads, visibleTo } from "@/lib/expert-messages";
import { useSession } from "@/lib/session";

export default function Messages() {
  const { session } = useSession();
  const { threads, ready } = useMessageThreads();
  const list = visibleTo(threads, "expert", session?.email).filter((t) => t.messages.length > 0);
  const unread = list.reduce((n, t) => n + unreadFor(t, "expert"), 0);

  return (
    <Page narrow>
      <PageHead
        title="Messages"
        lead={
          unread > 0
            ? `${unread} ${unread === 1 ? "message is" : "messages are"} waiting for you. Open a case to write to the traveller at any time, not only when they upload something.`
            : "Every conversation with an applicant. Open a case to write to the traveller at any time, not only when they upload something."
        }
      />
      <div className="divide-y divide-[var(--line)] border-t border-line">
        {ready &&
          list.map((t) => {
            const last = lastMessage(t);
            const n = unreadFor(t, "expert");
            return (
              <Link key={t.key} href={caseHref(t.caseId)} className="group -mx-3 flex items-center gap-3.5 rounded-xl px-3 py-4 transition-colors hover:bg-hover">
                <Mono name={t.applicant} size={46} />
                <span className="min-w-0 flex-1">
                  <span className="flex items-baseline justify-between gap-3">
                    <span className={`truncate text-[15.5px] text-ink ${n > 0 ? "font-semibold" : "font-medium"}`}>{t.applicant}</span>
                    <span className="tnum shrink-0 text-[12.5px] text-muted">{fmtTime(last.ts)}</span>
                  </span>
                  <span className="block truncate text-[12.5px] text-faint">
                    {t.title}, {t.example ? "example case" : t.form}
                  </span>
                  <span className={`mt-0.5 block truncate text-[14px] ${n > 0 ? "font-medium text-ink" : "text-ink-2"}`}>
                    {last.from === "expert" ? "You: " : ""}
                    {last.text}
                  </span>
                </span>
                {n > 0 ? (
                  <span className="tnum grid h-5 min-w-5 shrink-0 place-items-center rounded-full bg-gradient-to-br from-blue to-violet px-1.5 text-[11.5px] font-semibold text-white">{n}</span>
                ) : (
                  <ChevronRight size={17} className="hidden shrink-0 text-faint transition-transform group-hover:translate-x-0.5 md:block" aria-hidden />
                )}
              </Link>
            );
          })}
      </div>
      {ready && list.length === 0 && (
        <p className="py-10 text-[15px] leading-relaxed text-muted">
          No conversations yet. Open a case from the{" "}
          <Link href="/expert" className="font-semibold text-accent">
            queue
          </Link>{" "}
          and write the first message.
        </p>
      )}
    </Page>
  );
}
