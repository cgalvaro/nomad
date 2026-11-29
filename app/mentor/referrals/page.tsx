"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { H2, Page, PageHead, Stats, fieldCls } from "@/components/b2b/kit";
import { Avatar, CodeDrawing, Dot, Empty } from "@/components/mentor/bits";
import { REFERRAL_LABEL, REFERRAL_TONE, RATES, dayMonth, eur, faceFor, isoDate, referralCode, referralEarned, referralStatus, useMentorSpace } from "@/lib/mentor-space";
import { withBase } from "@/lib/base-path";

const VIA = { link: "Your link", campus: "Campus code", email: "Invited by email" } as const;

export default function Referrals() {
  const { model: m, session, update } = useMentorSpace();
  const [email, setEmail] = useState("");
  const [copied, setCopied] = useState(false);
  const [sent, setSent] = useState("");
  const [err, setErr] = useState("");
  if (!m || !session) return <Page />;
  if (!m.offers.ambassador)
    return (
      <Page narrow>
        <PageHead title="Referrals" lead="Referrals are for campus ambassadors. You joined as a mentor, and your students come from Requests." />
      </Page>
    );

  const code = referralCode(session.userName);
  const origin = typeof window === "undefined" ? "" : window.location.origin;
  const url = `${origin}${withBase("/signup")}?ref=${code}`;
  const shown = url.replace(/^https?:\/\//, "");
  const list = m.referrals.slice().sort((a, b) => b.invited.localeCompare(a.invited));
  const count = (f: (r: (typeof list)[number]) => boolean) => list.filter(f).length;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setErr("Copy is blocked in this browser. Select the link and copy it by hand.");
    }
  };
  const invite = (e: React.FormEvent) => {
    e.preventDefault();
    const v = email.trim();
    if (!/^\S+@\S+\.\S+$/.test(v)) return setErr("Enter a valid email address.");
    const name = v.split("@")[0].replace(/[._-]+/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
    update((s) => ({ ...s, referrals: [...s.referrals, { id: `inv-${Date.now()}`, name, face: faceFor(name), via: "email", invited: isoDate(new Date()) }] }));
    setSent(`Invitation for ${v} is on the list. In this demo nothing is emailed.`);
    setEmail("");
    setErr("");
  };

  return (
    <Page>
      <PageHead title="Referrals" lead={`Bring students from your campus into Nomad. You earn ${eur(RATES.perActivation)} when a student activates, and ${eur(RATES.perSubscription)} more when they subscribe to a paid plan.`} />

      <div className="grid items-center gap-10 sm:grid-cols-[auto_minmax(0,1fr)] sm:gap-14">
        <CodeDrawing seed={code} size={180} />
        <div className="min-w-0">
          <p className="text-[14px] font-medium text-ink-2">Your personal link</p>
          <p className="mt-1.5 break-all font-mono text-[15px] text-ink">{shown}</p>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <button type="button" onClick={copy} className="btn btn-primary">
              {copied ? <Check size={16} /> : <Copy size={16} />} {copied ? "Copied" : "Copy link"}
            </button>
            <span className="text-[14px] text-muted">
              Code <span className="font-mono text-ink">{code}</span>
            </span>
          </div>
          <p className="mt-4 max-w-[52ch] text-[13.5px] leading-relaxed text-muted">Put the code on a poster at your faculty, or share the link in your group chats. The drawing is a placeholder: it does not scan in this demo.</p>
        </div>
      </div>

      <div className="mt-16">
        <Stats
          items={[
            { label: "Invited", to: list.length },
            { label: "Signed up", to: count((r) => !!r.signedUp) },
            { label: "Activated", to: count((r) => !!r.activated), note: `${eur(count((r) => !!r.activated) * RATES.perActivation)} earned` },
            { label: "Subscribed", to: count((r) => !!r.subscribed), note: `${eur(count((r) => !!r.subscribed) * RATES.perSubscription)} earned` },
          ]}
        />
      </div>

      <section className="mt-16" aria-label="Students">
        <H2>Students you brought</H2>
        {list.length === 0 ? (
          <Empty title="No students yet" body="Share your link or invite someone by email. They show up here as soon as they open it." />
        ) : (
          <div>
            {list.map((r) => {
              const st = referralStatus(r);
              const when = r.subscribed ?? r.activated ?? r.signedUp ?? r.invited;
              const earned = referralEarned(r);
              return (
                <div key={r.id} className="grid items-center gap-x-5 gap-y-1 py-3 sm:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_minmax(0,1fr)_72px]">
                  <span className="flex min-w-0 items-center gap-4">
                    <Avatar idx={r.face} size={44} />
                    <span className="min-w-0">
                      <span className="block truncate text-[15.5px] font-semibold text-ink">{r.name}</span>
                      <span className="block text-[13.5px] text-muted">{VIA[r.via]}</span>
                    </span>
                  </span>
                  <Dot tone={REFERRAL_TONE[st]}>{REFERRAL_LABEL[st]}</Dot>
                  <span className="text-[14px] text-muted">{dayMonth(when)}</span>
                  <span className="tnum text-[15px] font-semibold text-ink sm:text-right">{earned > 0 ? eur(earned) : <span className="font-normal text-faint">Nothing yet</span>}</span>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <section className="mt-16 max-w-[520px]" aria-label="Invite by email">
        <H2>Invite someone by email</H2>
        <form onSubmit={invite} className="flex flex-wrap gap-2">
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="classmate@university.edu" aria-label="Email address" className={`${fieldCls} min-w-0 flex-1`} />
          <button type="submit" className="btn btn-primary">
            Invite
          </button>
        </form>
        {sent && <p role="status" className="mt-3 text-[14.5px] text-ink-2">{sent}</p>}
        {err && <p role="alert" className="mt-3 text-[14.5px] text-stamp">{err}</p>}
      </section>
    </Page>
  );
}
