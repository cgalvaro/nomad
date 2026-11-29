"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { lastFromExpert, threadKey, travellerThreadId, unreadFor, useMessageThread } from "@/lib/expert-messages";
import { useSession } from "@/lib/session";

/** The latest message the expert wrote about a procedure, with a way to answer. Nothing when the expert has not written. */
export default function ExpertNote({ taskId, bare = false }: { taskId: string; bare?: boolean }) {
  const { session } = useSession();
  const { thread } = useMessageThread(session?.email ? threadKey(session.email, taskId) : null);
  const last = thread ? lastFromExpert(thread) : undefined;
  if (!thread || !last) return null;
  const unread = unreadFor(thread, "traveller");
  const body = (
    <>
      <p className="text-[14px] text-muted">
        {last.authorName} wrote {unread > 0 ? "to you" : "earlier"}
      </p>
      <p className="mt-1.5 whitespace-pre-line text-[15.5px] leading-relaxed text-ink">{last.text}</p>
      {last.attachmentDocType && <p className="mt-1.5 text-[13.5px] text-muted">Asked for a new file: {last.attachmentDocType}</p>}
      <Link href={`/chat/${travellerThreadId(taskId)}`} className="mt-3 inline-flex items-center gap-1 text-[14px] font-semibold text-accent">
        Reply <ArrowRight size={14} aria-hidden />
      </Link>
    </>
  );
  if (bare) return <div className="mt-5">{body}</div>;
  return (
    <section>
      <h2 className="font-display text-[22px] font-semibold tracking-[-0.03em] text-ink">From your expert</h2>
      <div className="mt-3">{body}</div>
    </section>
  );
}
