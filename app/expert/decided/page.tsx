"use client";

import { Page, PageHead } from "@/components/b2b/kit";
import { useExpertCases } from "@/components/b2b/expert/model";
import { StatusText } from "@/components/ui";

export default function Decided() {
  const { decided, loaded } = useExpertCases();
  return (
    <Page>
      <PageHead crumbs={[{ label: "Queue", href: "/expert" }, { label: "Decided" }]} title="Decided" lead="Every case you approved or sent back, newest first. Decisions stay in this browser." />
      {loaded && decided.length === 0 && <p className="text-[15.5px] text-ink-2">Nothing decided yet. Open a case from the queue.</p>}
      <ul className="divide-y divide-[var(--line)] border-t border-line">
        {decided.map((d) => (
          <li key={d.caseId} className="grid gap-x-6 gap-y-1 py-4 md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_160px]">
            <span className="min-w-0">
              <span className="block truncate text-[15.5px] font-semibold text-ink">{d.title}</span>
              <span className="block text-[13.5px] text-muted">
                <span className="font-mono text-[12.5px]">{d.form}</span>, {d.applicant}
                {d.example ? " (example)" : ""}
              </span>
            </span>
            <span className="text-[14px] text-ink-2">
              {d.note ? <>&ldquo;{d.note}&rdquo;</> : <span className="text-muted">No note</span>}
              <span className="mt-0.5 block text-[13px] text-muted">
                {d.by ? `${d.by}, ` : ""}
                {new Date(d.at).toLocaleString("en-GB", { weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" })}
              </span>
            </span>
            <span>
              <StatusText tone={d.kind === "approve" ? "ok" : "warn"}>{d.kind === "approve" ? "Approved" : "Changes asked"}</StatusText>
            </span>
          </li>
        ))}
      </ul>
    </Page>
  );
}
