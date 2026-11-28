"use client";

import { useState } from "react";
import { Check } from "lucide-react";
import { H2, Page, PageHead, fieldCls } from "@/components/b2b/kit";
import { CODE, INTAKE } from "@/components/b2b/office/model";
import { useSession } from "@/lib/session";

const EMAIL_RE = /[^\s,;<>"']+@[^\s,;<>"']+\.[^\s,;<>"']+/g;

export default function Invitations() {
  const { session } = useSession();
  const uni = session?.orgName ?? "Universidad Pontificia Comillas – ICAI";
  const [copied, setCopied] = useState<string | null>(null);
  const [pasted, setPasted] = useState("");
  const [sent, setSent] = useState<number | null>(null);
  const emails = Array.from(new Set(pasted.match(EMAIL_RE) ?? []));

  const snippet = `Subject: Your Nomad access for ${uni} (${INTAKE})

Welcome to Madrid. Moving here as a non-EU student means a visa, empadronamiento, the TIE card and more, all with deadlines.

${uni} gives you free access to Nomad, which turns that into one ordered checklist with the official source and the date it was verified for every step.

1. Open https://nomad.app/join?code=${CODE}
2. Enter your invite code: ${CODE}
3. Tell us where you come from and when you land.

Questions? Reply to this email and the International Office will help.`;

  const copy = async (key: string, text: string) => {
    let ok = false;
    try {
      await navigator.clipboard.writeText(text);
      ok = true;
    } catch {
      try {
        const ta = document.createElement("textarea");
        ta.value = text;
        ta.setAttribute("readonly", "");
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        ok = document.execCommand("copy");
        ta.remove();
      } catch {}
    }
    setCopied(ok ? key : key + "-fail");
    setTimeout(() => setCopied((c) => (c === key || c === key + "-fail" ? null : c)), 2000);
  };

  return (
    <Page>
      <PageHead crumbs={[{ label: "Overview", href: "/office" }, { label: "Invitations" }]} title="Invitations" lead="Students join with a code. Share it in the admission email, or import a list and Nomad invites them directly." />

      <div className="grid gap-16 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:gap-20">
        <section>
          <H2>Invite code</H2>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <p className="display text-[44px] sm:text-[60px]">{CODE}</p>
            <div className="flex gap-2" aria-live="polite">
              <button className="btn btn-ghost" onClick={() => copy("link", `https://nomad.app/join?code=${CODE}`)}>
                {copied === "link" ? "Copied" : copied === "link-fail" ? "Select and copy" : "Copy link"}
              </button>
              <button className="btn btn-primary" onClick={() => copy("email", snippet)}>
                {copied === "email" ? "Copied" : copied === "email-fail" ? "Select and copy" : "Copy email text"}
              </button>
            </div>
          </div>
          <div className="mt-8 rounded-[28px] bg-gradient-to-br from-accent-soft to-sunk p-3 sm:p-5">
            <article className="rounded-[20px] bg-card p-6 shadow-[var(--shadow)] sm:p-8">
              <p className="text-[13.5px] text-muted">From the International Office</p>
              <h3 className="font-display mt-1 text-[22px] font-semibold tracking-[-0.03em] text-ink">Your Nomad access for {uni}</h3>
              <div className="mt-4 space-y-3 text-[15px] leading-relaxed text-ink-2">
                {snippet
                  .split("\n\n")
                  .slice(1)
                  .map((para, i) => (
                    <p key={i} className="whitespace-pre-line">
                      {para}
                    </p>
                  ))}
              </div>
            </article>
          </div>
          <p className="mt-3 text-[13.5px] text-muted">This is the text for the admission email. The link and code are examples for this demo.</p>
        </section>

        <section>
          <H2>Import a cohort</H2>
          <p className="mb-4 text-[14.5px] leading-relaxed text-ink-2">Paste emails from your admissions list, one per line or separated by commas. Nomad finds the addresses and ignores the rest.</p>
          <textarea value={pasted} onChange={(e) => { setPasted(e.target.value); setSent(null); }} rows={7} placeholder={"ana@example.com\nrohan@example.com"} aria-label="Student emails" className={fieldCls} />
          <div className="mt-4 flex flex-wrap items-center gap-4">
            <button type="button" className="btn btn-primary" disabled={emails.length === 0 || sent !== null} onClick={() => setSent(emails.length)}>
              {emails.length > 0 ? `Invite ${emails.length} ${emails.length === 1 ? "student" : "students"}` : "Invite students"}
            </button>
            {sent !== null && (
              <p role="status" className="flex items-center gap-2 text-[14.5px] text-ink">
                <Check size={16} className="text-ok" /> {sent} {sent === 1 ? "invitation" : "invitations"} queued with the code {CODE}.
              </p>
            )}
          </div>
          <p className="mt-4 text-[13.5px] leading-relaxed text-muted">This is a demo, so nothing is sent and the list is not stored.</p>
        </section>
      </div>
    </Page>
  );
}
