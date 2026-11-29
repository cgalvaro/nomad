"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "motion/react";
import { Minus, Plus, X } from "lucide-react";
import { formatSize, formatUploaded, useDocumentUrl, type DocRecord } from "@/lib/documents";
import { DocStatusText } from "./parts";

/** Full-screen viewer: photos zoom in and out, PDFs open in the browser's own viewer. */
export default function DocViewer({ doc, title, onClose }: { doc: DocRecord | null; title?: string; onClose: () => void }) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  useEffect(() => {
    if (!doc) return;
    const key = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", key);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", key);
      document.body.style.overflow = prev;
    };
  }, [doc, onClose]);
  if (!mounted) return null;
  return createPortal(<AnimatePresence>{doc && <Panel key={doc.id} doc={doc} title={title} onClose={onClose} />}</AnimatePresence>, document.body);
}

function Panel({ doc, title, onClose }: { doc: DocRecord; title?: string; onClose: () => void }) {
  const url = useDocumentUrl(doc.id);
  const [zoom, setZoom] = useState(1);
  const isImg = doc.mime.startsWith("image/");
  const isPdf = doc.mime === "application/pdf" || /\.pdf$/i.test(doc.fileName);
  const step = (d: number) => setZoom((z) => Math.min(4, Math.max(1, +(z + d).toFixed(2))));
  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label={doc.fileName}
      className="fixed inset-0 z-[100] flex flex-col bg-[#0a0b2e]/90 backdrop-blur-md"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      onClick={onClose}
    >
      <div className="flex items-center gap-4 px-4 py-3 text-white sm:px-6" onClick={(e) => e.stopPropagation()}>
        <div className="min-w-0 flex-1">
          <p className="truncate text-[15px] font-semibold">{title ?? doc.docType.replace(/^proof:/, "Proof: ")}</p>
          <p className="mt-0.5 flex flex-wrap items-center gap-x-4 gap-y-0.5 text-[13px] text-[#c3c6f7]">
            <span className="truncate">{doc.fileName}</span>
            <span>
              {formatSize(doc.size)}, uploaded {formatUploaded(doc.uploadedAt)}
            </span>
            <span className="[&_.status-text]:text-[#e6e7fb]">
              <DocStatusText doc={doc} />
            </span>
          </p>
        </div>
        {isImg && url && (
          <div className="flex items-center gap-1 rounded-full bg-white/10 p-1">
            <button className="grid h-8 w-8 place-items-center rounded-full transition hover:bg-white/15 disabled:opacity-40" onClick={() => step(-0.5)} disabled={zoom <= 1} aria-label="Zoom out">
              <Minus size={16} />
            </button>
            <button className="tnum min-w-[46px] text-[13px] font-semibold" onClick={() => setZoom(1)} aria-label="Reset zoom">
              {Math.round(zoom * 100)}%
            </button>
            <button className="grid h-8 w-8 place-items-center rounded-full transition hover:bg-white/15 disabled:opacity-40" onClick={() => step(0.5)} disabled={zoom >= 4} aria-label="Zoom in">
              <Plus size={16} />
            </button>
          </div>
        )}
        <button autoFocus className="grid h-10 w-10 place-items-center rounded-full bg-white/10 transition hover:bg-white/20" onClick={onClose} aria-label="Close">
          <X size={18} />
        </button>
      </div>
      <div className="min-h-0 flex-1 overflow-auto px-4 pb-6 sm:px-8" onClick={(e) => e.stopPropagation()}>
        {url === undefined && <p className="mt-24 text-center text-[15px] text-[#c3c6f7]">Opening the file...</p>}
        {url === null && <p className="mx-auto mt-24 max-w-[44ch] text-center text-[15px] leading-relaxed text-[#c3c6f7]">There is no preview for this file. {doc.hasFile === false ? "It was too large to keep on this device." : "Upload it again to see it here."}</p>}
        {url && isImg && (
          <div className="mx-auto" style={{ width: `${zoom * 100}%`, maxWidth: zoom === 1 ? "1100px" : "none" }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={url} alt={doc.fileName} onClick={() => setZoom((z) => (z > 1 ? 1 : 2))} className={`block w-full rounded-2xl bg-white shadow-[0_30px_80px_-30px_rgba(0,0,0,.7)] ${zoom > 1 ? "cursor-zoom-out" : "cursor-zoom-in"}`} />
          </div>
        )}
        {url && isPdf && !isImg && <iframe title={doc.fileName} src={url} className="mx-auto block h-full min-h-[70vh] w-full max-w-5xl rounded-2xl bg-white" />}
        {url && !isImg && !isPdf && (
          <p className="mx-auto mt-24 max-w-[44ch] text-center text-[15px] leading-relaxed text-[#c3c6f7]">
            Nomad cannot show this type of file.{" "}
            <a className="font-semibold text-white underline underline-offset-4" href={url} download={doc.fileName}>
              Download it
            </a>
            .
          </p>
        )}
        {doc.status === "needs_attention" && doc.reason && <p className="mx-auto mt-5 max-w-[60ch] text-center text-[14.5px] text-white">{doc.reason}</p>}
        {doc.specimen && <p className="mx-auto mt-4 max-w-[60ch] text-center text-[13px] text-[#9a9dc9]">A generated demo document, marked as a specimen.</p>}
      </div>
    </motion.div>
  );
}
