"use client";

import Link from "next/link";
import { useState } from "react";
import { UserPlus } from "lucide-react";
import { Page, PageHead, fieldCls } from "@/components/b2b/kit";
import { PersonRow } from "@/components/b2b/employer/bits";
import { riskOf, useEmployees, type Level } from "@/components/b2b/employer/model";

const FILTERS: { id: "all" | Level; label: string }[] = [
  { id: "all", label: "Everyone" },
  { id: "high", label: "At risk" },
  { id: "medium", label: "Watch" },
  { id: "low", label: "On track" },
];

export default function People() {
  const { emps, ready } = useEmployees();
  const [q, setQ] = useState("");
  const [f, setF] = useState<"all" | Level>("all");
  const rows = emps.filter((e) => (f === "all" || riskOf(e).level === f) && `${e.name} ${e.role} ${e.nationality}`.toLowerCase().includes(q.toLowerCase()));
  return (
    <Page>
      <PageHead
        crumbs={[{ label: "Overview", href: "/employer" }, { label: "People" }]}
        title="People"
        lead="Everyone you employ from abroad. Open a person to see their permit timeline, the documents requested and the file for HR to sign."
        actions={
          <Link href="/employer/hire" className="btn btn-primary">
            <UserPlus size={16} /> Add a hire
          </Link>
        }
      />
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <div className="flex gap-1 rounded-full bg-sunk p-1" role="group" aria-label="Filter">
          {FILTERS.map((x) => (
            <button key={x.id} type="button" onClick={() => setF(x.id)} aria-pressed={f === x.id} className={`rounded-full px-3.5 py-1.5 text-[13.5px] font-medium transition ${f === x.id ? "bg-card text-ink shadow-[var(--shadow)]" : "text-muted hover:text-ink"}`}>
              {x.label}
            </button>
          ))}
        </div>
        <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name, role, nationality" aria-label="Search people" className={`${fieldCls} !w-64 !py-2.5 !text-[14.5px]`} />
        <p className="ml-auto text-[13.5px] text-muted">
          {rows.length} of {emps.length}
        </p>
      </div>
      <div className="hidden grid-cols-[minmax(0,1.1fr)_minmax(0,1.3fr)_150px_28px] gap-x-5 px-0 pb-2 text-[13px] text-muted md:grid">
        <span>Employee</span>
        <span>Permit progress</span>
        <span>Next deadline</span>
        <span />
      </div>
      <div className="divide-y divide-[var(--line)] border-t border-line">{ready && rows.map((e) => <PersonRow key={e.id} e={e} />)}</div>
      {ready && rows.length === 0 && <p className="py-10 text-center text-[15px] text-muted">Nobody matches. Try another filter, or add a hire.</p>}
    </Page>
  );
}
