"use client";

import Link from "next/link";
import { useState } from "react";
import { ChevronRight } from "lucide-react";
import { Bar } from "@/components/b2b/Bar";
import Mono from "@/components/b2b/Mono";
import { Page, PageHead, fieldCls } from "@/components/b2b/kit";
import { PROCS, STATUS_TONE, fmt, studentHref, useCohort, type Status } from "@/components/b2b/office/model";
import { StatusText } from "@/components/ui";
import { downloadText } from "@/lib/b2b";

function csvCell(v: string | number): string {
  const s = String(v);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export default function Students() {
  const c = useCohort();
  const [q, setQ] = useState("");
  const [f, setF] = useState<"All" | Status>("All");
  const rows = c.cohort.filter((s) => (f === "All" || s.status === f) && `${s.name} ${s.country} ${s.programme} ${s.id}`.toLowerCase().includes(q.toLowerCase()));

  const exportCsv = () => {
    const head = ["id", "name", "origin", "programme", "arrival", "activated", "plan_generated", "procedures_done", "procedures_total", "current_step", "tie_days_left", "status"];
    const body = rows.map((s) => [s.id, s.name, s.country, s.programme, s.arrival, s.activated ? "yes" : "no", s.plan ? "yes" : "no", s.done, PROCS.length, c.current(s), s.tieDaysLeft, s.status]);
    downloadText(`nomad-comillas-demo-${c.asOf}.csv`, [head, ...body].map((r) => r.map(csvCell).join(",")).join("\n"));
  };

  return (
    <Page>
      <PageHead crumbs={[{ label: "Overview", href: "/office" }, { label: "Students" }]} title="Students" lead="Everyone in the current intake. Open a student to see their plan, where they are stuck and when their TIE window closes." />
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name, origin, programme" aria-label="Search students" className={`${fieldCls} !w-72 !py-2.5 !text-[14.5px]`} />
        <select value={f} onChange={(e) => setF(e.target.value as "All" | Status)} aria-label="Filter by status" className={`${fieldCls} !w-auto !py-2.5 !text-[14.5px]`}>
          {(["All", "At risk", "In progress", "Plan ready", "Not activated", "All done"] as const).map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
        <span className="ml-auto text-[13.5px] text-muted">
          {rows.length} of {c.n}
        </span>
        <button onClick={exportCsv} className="btn btn-ghost">
          Export CSV
        </button>
      </div>
      <div className="hidden grid-cols-[minmax(0,1.3fr)_minmax(0,1.2fr)_minmax(0,1fr)_150px_24px] gap-x-5 pb-2 text-[13px] text-muted md:grid">
        <span>Student</span>
        <span>Progress</span>
        <span>Current step</span>
        <span>Status</span>
        <span />
      </div>
      <div className="divide-y divide-[var(--line)] border-t border-line">
        {rows.map((s) => (
          <Link key={s.id} href={studentHref(s.id)} className="group -mx-3 grid items-center gap-x-5 gap-y-1 rounded-2xl px-3 py-3.5 transition-colors hover:bg-hover md:grid-cols-[minmax(0,1.3fr)_minmax(0,1.2fr)_minmax(0,1fr)_150px_24px]">
            <span className="flex min-w-0 items-center gap-3">
              <Mono name={s.name} size={40} />
              <span className="min-w-0">
                <span className="block truncate text-[15px] font-semibold text-ink">{s.name}</span>
                <span className="block truncate text-[13px] text-muted">
                  {s.country}, arrived {fmt(s.arrival)}
                </span>
              </span>
            </span>
            <span className="flex items-center gap-2.5">
              <span className="w-28">
                <Bar value={(s.done / PROCS.length) * 100} height={6} />
              </span>
              <span className="tnum text-[13.5px] text-ink-2">
                {s.done} of {PROCS.length}
              </span>
            </span>
            <span className="truncate text-[14px] text-ink-2">
              {c.current(s)}
              {s.stuck && <span className="ml-1.5 text-[13px] text-muted">(stuck)</span>}
            </span>
            <StatusText tone={STATUS_TONE[s.status]}>{s.status}</StatusText>
            <ChevronRight size={17} className="hidden text-faint transition-transform group-hover:translate-x-0.5 md:block" aria-hidden />
          </Link>
        ))}
      </div>
      {c.ready && rows.length === 0 && <p className="py-10 text-center text-[15px] text-muted">No students match.</p>}
      <p className="mt-4 text-[13.5px] text-muted">
        Showing {rows.length} of {c.n} students from the demo cohort. The CSV exports the rows shown.
      </p>
    </Page>
  );
}
