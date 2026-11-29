"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUp, FileText } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { fieldCls } from "@/components/b2b/kit";
import type { Case } from "@/components/b2b/expert/model";
import { EXAMPLE_OWNER, markRead, sendFromExpert, threadKey, useMessageThread, type ExpertMessage } from "@/lib/expert-messages";
import { useSession } from "@/lib/session";

const TEMPLATES = ["Can you confirm your address?", "Your passport expires soon, do you have a renewal?", "All good, waiting for your signature"];

function clock(iso: string) {
  const d = new Date(iso);
  const time = d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
  return d.toDateString() === new Date().toDateString() ? time : `${d.toLocaleDateString("en-GB", { day: "numeric", month: "short" })}, ${time}`;
}

function Line({ m }: { m: ExpertMessage }) {
  const reduce = useReducedMotion();
  const mine = m.from === "expert";
  return (
    <motion.li
      initial={reduce ? false : { opacity: 0, y: 10, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ type: "spring", stiffness: 380, damping: 30 }}
      style={{ transformOrigin: mine ? "100% 100%" : "0% 100%" }}
      className={`flex flex-col ${mine ? "items-end" : "items-start"}`}
    >
      <p className={`max-w-[88%] whitespace-pre-line rounded-[20px] px-4 py-2.5 text-[14.5px] leading-snug ${mine ? "rounded-br-md bg-gradient-to-br from-blue to-violet text-white" : "rounded-bl-md bg-sunk text-ink"}`}>{m.text}</p>
      {m.attachmentDocType && (
        <span className="mt-1 flex items-center gap-1.5 px-1.5 text-[12.5px] text-muted">
          <FileText size={12} aria-hidden /> Asked for a new file: {m.attachmentDocType}
        </span>
      )}
      <span className="tnum mt-1 px-1.5 text-[12px] text-muted">
        {mine ? "You" : m.authorName}, {clock(m.ts)}
      </span>
    </motion.li>
  );
}

/** The expert's side of the thread with the applicant: write at any time, with quick templates and an optional document request. */
export default function Conversation({
  cur,
  docs,
  onAskDocument,
}: {
  cur: Case;
  /** The documents of the case; the ones with a file can be marked as needing attention. */
  docs: { label: string; hasFile: boolean }[];
  onAskDocument: (label: string, reason: string) => void;
}) {
  const { session } = useSession();
  const owner = cur.example ? EXAMPLE_OWNER : (session?.email ?? "");
  const key = threadKey(owner, cur.id);
  const { thread } = useMessageThread(key);
  const [text, setText] = useState("");
  const [ask, setAsk] = useState(false);
  const [doc, setDoc] = useState("");
  const end = useRef<HTMLDivElement>(null);
  const count = thread?.messages.length ?? 0;
  const unread = thread?.messages.filter((m) => m.from === "traveller" && !m.read.expert).length ?? 0;

  // Reading the panel marks the applicant's messages as seen.
  useEffect(() => {
    if (unread > 0) markRead(key, "expert");
  }, [key, unread]);
  useEffect(() => {
    end.current?.scrollIntoView({ block: "nearest" });
  }, [count]);

  const waiting = !!thread?.pending;
  const chosen = ask ? (doc || docs[0]?.label || "") : "";
  const send = () => {
    const v = text.trim();
    if (!v || !session || (!cur.example && !session.email)) return;
    sendFromExpert(
      { caseId: cur.id, ownerEmail: owner, example: cur.example, title: cur.title, form: cur.form, applicant: cur.applicant, expertName: session.userName, expertRole: session.role },
      v,
      chosen || undefined,
    );
    const target = docs.find((d) => d.label === chosen);
    if (chosen && target?.hasFile) onAskDocument(chosen, v);
    setText("");
    setAsk(false);
  };

  return (
    <section aria-labelledby="conv-title">
      <h2 id="conv-title" className="mb-1 font-display text-[22px] font-semibold tracking-[-0.03em] text-ink sm:text-[24px]">
        Conversation with {cur.example ? cur.applicant : cur.applicant.split(" ")[0]}
      </h2>
      <p className="mb-4 text-[13.5px] text-muted">{cur.example ? "An example applicant answers a few seconds after you write." : "The traveller sees this in Chats, under Your Nomad expert."}</p>

      {count > 0 ? (
        <ul className="max-h-[360px] space-y-3 overflow-y-auto pr-1" aria-live="polite">
          {thread!.messages.map((m) => (
            <Line key={m.id} m={m} />
          ))}
          {waiting && (
            <li className="flex items-center gap-2.5" aria-live="polite">
              <span className="flex items-center gap-1 rounded-[20px] rounded-bl-md bg-sunk px-3.5 py-3" aria-hidden>
                {[0, 1, 2].map((d) => (
                  <span key={d} className="h-1.5 w-1.5 animate-bounce rounded-full bg-faint" style={{ animationDelay: `${d * 140}ms`, animationDuration: "1s" }} />
                ))}
              </span>
              <span className="text-[13px] text-muted">{cur.applicant.split(" ")[0]} is typing</span>
            </li>
          )}
          <div ref={end} />
        </ul>
      ) : (
        <p className="text-[14.5px] leading-relaxed text-ink-2">No messages yet. Write whenever you need something, you do not have to wait for an upload.</p>
      )}

      <div className="mt-5">
        <p className="mb-2 text-[13px] text-muted">Quick messages</p>
        <ul className="flex flex-wrap gap-2">
          {TEMPLATES.map((t) => (
            <li key={t}>
              <button type="button" onClick={() => setText(t)} className="rounded-full bg-sunk px-3.5 py-1.5 text-left text-[13px] text-ink-2 transition hover:bg-hover hover:text-ink">
                {t}
              </button>
            </li>
          ))}
        </ul>
      </div>

      <form
        className="mt-4"
        onSubmit={(e) => {
          e.preventDefault();
          send();
        }}
      >
        <label htmlFor="conv-text" className="sr-only">
          Message for the traveller
        </label>
        <textarea
          id="conv-text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
              e.preventDefault();
              send();
            }
          }}
          rows={3}
          placeholder="Write to the traveller"
          className={fieldCls}
        />

        {docs.length > 0 && (
          <div className="mt-3">
            <label className="flex cursor-pointer items-center gap-2.5 text-[14px] text-ink-2">
              <input type="checkbox" checked={ask} onChange={(e) => setAsk(e.target.checked)} className="h-4 w-4 accent-[var(--accent)]" />
              Also ask for a document
            </label>
            {ask && (
              <div className="mt-2.5">
                <label htmlFor="conv-doc" className="sr-only">
                  Document to ask for
                </label>
                <select id="conv-doc" value={chosen} onChange={(e) => setDoc(e.target.value)} className={fieldCls}>
                  {docs.map((d) => (
                    <option key={d.label} value={d.label}>
                      {d.label}
                      {d.hasFile ? "" : " (not uploaded yet)"}
                    </option>
                  ))}
                </select>
                <p className="mt-1.5 text-[12.5px] text-muted">{docs.find((d) => d.label === chosen)?.hasFile ? "Your message becomes the reason shown on the document, and the document is marked as needing attention." : "There is no file yet, so the message only names the document."}</p>
              </div>
            )}
          </div>
        )}

        <div className="mt-4 flex items-center gap-4">
          <button type="submit" className="btn btn-primary disabled:opacity-40" disabled={!text.trim()}>
            Send <ArrowUp size={15} aria-hidden />
          </button>
          <span className="text-[12.5px] text-muted">Ctrl+Enter also sends.</span>
        </div>
      </form>
    </section>
  );
}
