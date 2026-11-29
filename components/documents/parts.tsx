"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { DragEvent } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Check, FileText, Loader2 } from "lucide-react";
import { StatusText } from "@/components/ui";
import { ACCEPT, uploadDocument, type DocRecord } from "@/lib/documents";

/** Status of an uploaded file as plain text with a small dot (never a tinted pill). */
export function DocStatusText({ doc, className = "" }: { doc: DocRecord; className?: string }) {
  const reduce = useReducedMotion();
  if (doc.status === "uploaded") return <StatusText tone="accent" className={className}>Uploading</StatusText>;
  if (doc.status === "checking")
    return (
      <motion.span className="inline-flex" animate={reduce ? undefined : { opacity: [1, 0.45, 1] }} transition={{ duration: 1.3, repeat: Infinity, ease: "easeInOut" }}>
        <StatusText tone="accent" className={className}>
          Nomad is checking it
        </StatusText>
      </motion.span>
    );
  if (doc.status === "verified")
    return (
      <StatusText tone="ok" className={className}>
        {doc.reviewedBy ? "Checked by an expert" : "Verified"}
      </StatusText>
    );
  return (
    <StatusText tone="warn" className={className}>
      Needs a new file
    </StatusText>
  );
}

/** Thin bar: fills while the file is "uploaded", sweeps while Nomad is checking it. Renders nothing otherwise. */
export function CheckBar({ status }: { status: DocRecord["status"] }) {
  const reduce = useReducedMotion();
  if (status !== "uploaded" && status !== "checking") return null;
  return (
    <span className="meter mt-2.5 !h-1" role="progressbar" aria-label={status === "uploaded" ? "Uploading" : "Checking"}>
      {status === "uploaded" ? (
        <motion.i initial={{ width: "0%" }} animate={{ width: "78%" }} transition={{ duration: 0.8, ease: [0.2, 0.7, 0.2, 1] }} />
      ) : (
        <motion.i style={{ width: "34%" }} initial={{ x: "-100%" }} animate={reduce ? { x: "80%" } : { x: ["-100%", "300%"] }} transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }} />
      )}
    </span>
  );
}

/** Thumbnail of an uploaded file with the status shown on it (scan line while checking, tick when verified). */
export function DocThumb({ doc, size = 56, className = "", radius = "rounded-[18px]" }: { doc: DocRecord; size?: number | "fill"; className?: string; radius?: string }) {
  const reduce = useReducedMotion();
  const n = size === "fill" ? 200 : size;
  const small = n <= 72;
  return (
    <span className={`relative block shrink-0 overflow-hidden bg-sunk ${radius} ${size === "fill" ? "h-full w-full" : ""} ${className}`} style={size === "fill" ? undefined : { width: size, height: size }}>
      {doc.thumb ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={doc.thumb} alt="" className="h-full w-full object-cover" draggable={false} />
      ) : (
        <span className="grid h-full w-full place-items-center text-muted">
          <FileText size={Math.round(n * 0.4)} />
        </span>
      )}
      {doc.status === "checking" && (
        <motion.span aria-hidden className="absolute inset-x-0 h-1/3 bg-gradient-to-b from-transparent via-violet/45 to-transparent" initial={{ top: "-33%" }} animate={reduce ? { top: "30%" } : { top: ["-33%", "100%"] }} transition={{ duration: 1.4, repeat: Infinity, ease: "linear" }} />
      )}
      {doc.status === "uploaded" && <span aria-hidden className="absolute inset-0 bg-card/45" />}
      {(doc.status === "verified" || doc.status === "needs_attention") && (
        <motion.span
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 500, damping: 20 }}
          className={`absolute bottom-1 right-1 grid place-items-center rounded-full ring-2 ring-[var(--bg)] ${small ? "h-[18px] w-[18px]" : "h-6 w-6"} ${doc.status === "verified" ? "bg-mint text-[#0a0b2e]" : "bg-[#ff9a5c] text-[#0a0b2e]"}`}
        >
          {doc.status === "verified" ? <Check size={small ? 10 : 13} strokeWidth={3.4} /> : <span className={`font-bold leading-none ${small ? "text-[11px]" : "text-[14px]"}`}>!</span>}
        </motion.span>
      )}
    </span>
  );
}

export function Spinner({ size = 14 }: { size?: number }) {
  return <Loader2 size={size} className="animate-spin" aria-hidden />;
}

interface UploaderOpts {
  docType: string;
  owner?: string;
  disabled?: boolean;
  onUploaded?: (rec: DocRecord) => void;
}

/** Drag and drop, "Choose file" and (on phones) "Take a photo" for one document. Spread `dropProps` on the target and render `inputs` once. */
export function useUploader({ docType, owner, disabled, onUploaded }: UploaderOpts) {
  const [drag, setDrag] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [touch, setTouch] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const camRef = useRef<HTMLInputElement>(null);
  const cb = useRef(onUploaded);
  useEffect(() => {
    cb.current = onUploaded;
  });
  useEffect(() => {
    try {
      setTouch(window.matchMedia("(pointer: coarse)").matches);
    } catch {}
  }, []);

  const handle = useCallback(
    async (files: FileList | null) => {
      const f = files?.[0];
      if (!f || disabled) return;
      setError(null);
      setBusy(true);
      try {
        const rec = await uploadDocument(docType, f, owner);
        cb.current?.(rec);
      } catch {
        setError("Could not save the file. Try again.");
      } finally {
        setBusy(false);
      }
    },
    [docType, owner, disabled],
  );

  const dropProps = {
    onDragOver: (e: DragEvent) => {
      if (disabled || !e.dataTransfer?.types?.includes("Files")) return;
      e.preventDefault();
      setDrag(true);
    },
    onDragLeave: (e: DragEvent) => {
      if (!(e.currentTarget as Node).contains(e.relatedTarget as Node | null)) setDrag(false);
    },
    onDrop: (e: DragEvent) => {
      if (disabled) return;
      e.preventDefault();
      setDrag(false);
      void handle(e.dataTransfer.files);
    },
  };

  const inputs = (
    <>
      <input
        ref={fileRef}
        type="file"
        accept={ACCEPT}
        className="hidden"
        tabIndex={-1}
        aria-hidden
        onChange={(e) => {
          void handle(e.target.files);
          e.target.value = "";
        }}
      />
      <input
        ref={camRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        tabIndex={-1}
        aria-hidden
        onChange={(e) => {
          void handle(e.target.files);
          e.target.value = "";
        }}
      />
    </>
  );

  return { drag, error, busy, touch, dropProps, inputs, choose: () => fileRef.current?.click(), camera: () => camRef.current?.click() };
}
