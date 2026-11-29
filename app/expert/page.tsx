"use client";

import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { ApprovedStamp } from "@/components/illustrations";
import { Page, PageHead, Stats } from "@/components/b2b/kit";
import { caseHref, useExpertCases } from "@/components/b2b/expert/model";
import RunStatusPill from "@/components/autopilot/RunStatusPill";
import { useSession } from "@/lib/session";
import { EXAMPLE_OWNER, threadKey, unreadFor, useMessageThreads } from "@/lib/expert-messages";

export default function Queue() {
  const { session } = useSession();
  const { cases, liveCases, examples, decided, decidedToday, loaded } = useExpertCases();
  const { threads } = useMessageThreads();
  const unreadOf = (caseId: string, example: boolean) => {
    const t = threads.find((x) => x.key === threadKey(example ? EXAMPLE_OWNER : (session?.email ?? ""), caseId));
    return t ? unreadFor(t, "expert") : 0;
  };
  return (
    <Page>
      <PageHead
        title="Review queue"
        lead={`${session?.userName.split(" ")[0] ?? "Reviewer"}, agents prepared these files. Check the form and the documents, then approve or send the case back with a note.`}
        art={<ApprovedStamp size={150} />}
      />
      <Stats
        items={[
          { label: "Cases waiting", to: cases.length, note: liveCases.length > 0 ? `${liveCases.length} from Autopilot` : undefined },
          { label: "Decided today", to: decidedToday, note: decided.length > decidedToday ? `${decided.length} in total` : undefined },
          { label: "New from travellers", to: liveCases.length },
        ]}
      />

      <section className="mt-14" aria-label="Queue">
        <div className="hidden grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,1fr)_24px] gap-x-5 pb-2 font-mono text-[12px] text-muted md:grid">
          <span>Case</span>
          <span>Applicant</span>
          <span>Status</span>
          <span />
        </div>
        <div className="divide-y divide-[var(--line)] border-t border-line">
          {loaded &&
            cases.map((c) => (
              <Link key={c.id} href={caseHref(c.id)} className="group -mx-3 grid items-center gap-x-5 gap-y-0.5 rounded-xl px-3 py-4 transition-colors hover:bg-hover md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,1fr)_24px]">
                <span className="min-w-0">
                  <span className="flex items-center gap-2">
                    <span className="truncate text-[15.5px] font-semibold text-ink">{c.title}</span>
                    {unreadOf(c.id, c.example) > 0 && (
                      <span className="inline-flex shrink-0 items-center gap-1.5 text-[12.5px] font-medium text-ink-2">
                        <span className="h-2 w-2 rounded-full bg-violet" aria-hidden />
                        New message
                      </span>
                    )}
                  </span>
                  <span className="block font-mono text-[12.5px] text-muted">{c.form}</span>
                </span>
                <span className="truncate text-[14.5px] text-ink-2">{c.applicant}</span>
                <span className="text-[14px] text-ink-2">
                  {c.example ? c.status : c.stage ? <RunStatusPill stage={c.stage} /> : c.status}
                </span>
                <ChevronRight size={17} className="hidden text-faint transition-transform group-hover:translate-x-0.5 md:block" aria-hidden />
              </Link>
            ))}
        </div>
        {loaded && cases.length === 0 && <p className="py-10 text-center text-[15px] text-muted">The queue is empty. Nice work.</p>}
      </section>
    </Page>
  );
}
