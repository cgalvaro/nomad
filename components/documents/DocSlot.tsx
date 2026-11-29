"use client";

import { useState } from "react";
import type { ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Camera, Upload } from "lucide-react";
import { ILLUSTRATIONS, IllustrationTile, type IllustrationName } from "@/components/illustrations";
import { StatusText } from "@/components/ui";
import { formatSize, formatUploaded, removeDocument, type DocRecord } from "@/lib/documents";
import DocViewer from "./DocViewer";
import { CheckBar, DocStatusText, DocThumb, Spinner, useUploader } from "./parts";

export interface DocSlotProps {
  /** Key the file is stored under (the wallet document name). */
  docType: string;
  /** What the person sees. */
  label: string;
  record?: DocRecord;
  owner?: string;
  art?: IllustrationName;
  layout?: "row" | "card";
  /** Shown under the name while nothing is uploaded. */
  hint?: ReactNode;
  /** Quiet alternative for originals that are shown at the appointment. */
  inPerson?: { on: boolean; onToggle: () => void };
  onUploaded?: (rec: DocRecord) => void;
  /** Hide every control that changes the file (viewing stays). */
  readOnly?: boolean;
  /** Extra content under the slot, for the card layout. */
  children?: ReactNode;
}

const linkBtn = "text-[13.5px] font-semibold text-accent underline-offset-4 hover:underline disabled:opacity-40";
const quietBtn = "text-[13.5px] font-medium text-muted underline-offset-4 transition hover:text-ink hover:underline";

/** One document: the empty upload slot, or the uploaded file with its status. Accepts drag and drop anywhere on it. */
export default function DocSlot({ docType, label, record, owner, art = "documents", layout = "row", hint, inPerson, onUploaded, readOnly, children }: DocSlotProps) {
  const up = useUploader({ docType, owner, disabled: readOnly, onUploaded });
  const [open, setOpen] = useState(false);
  const [sure, setSure] = useState(false);
  const Art = ILLUSTRATIONS[art];
  const attention = record?.status === "needs_attention";
  const inProgress = record?.status === "uploaded" || record?.status === "checking";

  const actions = record ? (
    <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
      <button className={linkBtn} onClick={() => setOpen(true)}>
        View
      </button>
      {!readOnly && (
        <>
          <button className={attention ? "btn-ghost !px-4 !py-2 !text-[13.5px]" : linkBtn} onClick={up.choose} disabled={inProgress}>
            {attention ? "Upload a new one" : "Replace"}
          </button>
          {up.touch && attention && (
            <button className={`${linkBtn} inline-flex items-center gap-1.5`} onClick={up.camera}>
              <Camera size={14} /> Take a photo
            </button>
          )}
          {sure ? (
            <span className="inline-flex items-center gap-3 text-[13.5px]">
              <button className="font-semibold text-ink underline underline-offset-4" onClick={() => void removeDocument(record.id, owner)}>
                Yes, remove it
              </button>
              <button className={quietBtn} onClick={() => setSure(false)}>
                Keep it
              </button>
            </span>
          ) : (
            <button className={quietBtn} onClick={() => setSure(true)}>
              Remove
            </button>
          )}
        </>
      )}
    </div>
  ) : null;

  const emptyActions =
    !record && !readOnly ? (
      <div className="flex flex-wrap items-center gap-2.5">
        <button className="btn-ghost !px-4 !py-2 !text-[13.5px]" onClick={up.choose} disabled={up.busy}>
          {up.busy ? <Spinner /> : <Upload size={14} />} {layout === "card" ? "Choose file" : "Upload"}
        </button>
        {up.touch && (
          <button className="btn-ghost !px-4 !py-2 !text-[13.5px]" onClick={up.camera} disabled={up.busy}>
            <Camera size={14} /> Take a photo
          </button>
        )}
      </div>
    ) : null;

  const inPersonLine =
    !record && inPerson && !readOnly ? (
      inPerson.on ? (
        <p className="mt-1.5 flex flex-wrap items-center gap-x-3 text-[13.5px]">
          <StatusText tone="accent">You will bring the original</StatusText>
          <button className={quietBtn} onClick={inPerson.onToggle}>
            Undo
          </button>
        </p>
      ) : (
        <button className={`${quietBtn} mt-1 block text-left`} onClick={inPerson.onToggle}>
          I will bring the original to the appointment
        </button>
      )
    ) : null;

  const reason = attention && record?.reason ? <p className="mt-2 text-[14px] leading-snug text-ink">{record.reason}</p> : null;
  const err = up.error ? <p className="mt-2 text-[13.5px] text-ink">{up.error}</p> : null;
  const dragCls = up.drag ? "bg-accent-soft shadow-[inset_0_0_0_2px_var(--accent)]" : "";

  if (layout === "card") {
    return (
      <div {...up.dropProps} className={`rounded-[28px] p-4 transition duration-300 ${record ? "bg-card shadow-[var(--shadow-lift)]" : "bg-sunk/70"} ${dragCls}`}>
        {up.inputs}
        <div className="relative aspect-[4/3] overflow-hidden rounded-[20px] bg-gradient-to-br from-accent-soft to-transparent">
          {record ? (
            <button className="absolute inset-0 block text-left" onClick={() => setOpen(true)} aria-label={`Open ${label}`}>
              <DocThumb doc={record} size="fill" radius="rounded-none" />
            </button>
          ) : (
            <div className="grid h-full place-items-center">
              <motion.span animate={{ scale: up.drag ? 1.08 : 1 }} className="block opacity-60">
                <Art size={104} />
              </motion.span>
              <p className="absolute inset-x-0 bottom-3 text-center text-[13px] text-muted">{up.drag ? "Drop it here" : "Drop a photo or PDF here"}</p>
            </div>
          )}
        </div>
        <div className="mt-3.5 flex items-start justify-between gap-3">
          <h3 className={`text-[16px] font-semibold leading-snug tracking-[-0.02em] ${record ? "text-ink" : "text-ink-2"}`}>{label}</h3>
          {record ? <DocStatusText doc={record} className="mt-0.5" /> : <StatusText tone="idle" className="mt-0.5">To upload</StatusText>}
        </div>
        {record && (
          <p className="mt-1 truncate text-[13px] text-muted">
            {record.fileName}, {formatSize(record.size)}, {formatUploaded(record.uploadedAt)}
          </p>
        )}
        <CheckBar status={record?.status ?? "verified"} />
        {reason}
        {err}
        <div className="mt-3.5">{record ? actions : emptyActions}</div>
        {children}
        <DocViewer doc={open ? (record ?? null) : null} title={label} onClose={() => setOpen(false)} />
      </div>
    );
  }

  return (
    <div {...up.dropProps} className={`-mx-3 rounded-[24px] px-3 py-3 transition ${dragCls}`}>
      {up.inputs}
      <div className="flex items-center gap-4">
        {record ? (
          <button className="shrink-0" onClick={() => setOpen(true)} aria-label={`Open ${label}`}>
            <DocThumb doc={record} size={56} />
          </button>
        ) : (
          <IllustrationTile name={art} size={56} className="opacity-70" />
        )}
        <div className="min-w-0 flex-1">
          <p className="text-[15.5px] font-medium leading-snug text-ink">{label}</p>
          {record ? (
            <>
              <p className="mt-0.5 truncate text-[13px] text-muted">
                {record.fileName}, {formatSize(record.size)}
              </p>
              <div className="mt-1">
                <DocStatusText doc={record} />
              </div>
            </>
          ) : (
            <>
              <p className="mt-0.5 text-[13px] text-muted">{up.drag ? "Drop it here" : (hint ?? "Drop a photo or PDF here")}</p>
              {inPersonLine}
            </>
          )}
        </div>
        {!record && <div className="shrink-0">{emptyActions}</div>}
      </div>
      <div className="pl-[72px]">
        <CheckBar status={record?.status ?? "verified"} />
        <AnimatePresence initial={false}>
          {record && (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
              {reason}
              <div className="mt-2">{actions}</div>
            </motion.div>
          )}
        </AnimatePresence>
        {err}
      </div>
      <DocViewer doc={open ? (record ?? null) : null} title={label} onClose={() => setOpen(false)} />
    </div>
  );
}
