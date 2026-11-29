"use client";

import type { ReactNode } from "react";
import { motion } from "motion/react";
import { Camera, Upload } from "lucide-react";
import { ILLUSTRATIONS, type IllustrationName } from "@/components/illustrations";
import type { DocRecord } from "@/lib/documents";
import DocSlot from "./DocSlot";
import { Spinner, useUploader } from "./parts";

/**
 * A large drop zone for one file (proof of a step, a document requested from an employee).
 * Once a file exists it turns into the uploaded file row with its status, preview, replace and remove.
 */
export default function UploadZone({
  docType,
  label,
  owner,
  record,
  art = "documents",
  title = "Drop a photo or PDF here",
  hint,
  disabled,
  onUploaded,
  children,
}: {
  docType: string;
  label: string;
  owner?: string;
  record?: DocRecord;
  art?: IllustrationName;
  title?: string;
  hint?: ReactNode;
  disabled?: boolean;
  onUploaded?: (rec: DocRecord) => void;
  children?: ReactNode;
}) {
  const up = useUploader({ docType, owner, disabled, onUploaded });
  if (record) return <DocSlot docType={docType} label={label} owner={owner} record={record} art={art} onUploaded={onUploaded} readOnly={disabled} />;
  const Art = ILLUSTRATIONS[art];
  return (
    <motion.div
      {...up.dropProps}
      animate={{ scale: up.drag ? 1.015 : 1 }}
      className={`rounded-[28px] px-6 py-8 text-center transition-colors duration-300 ${up.drag ? "bg-accent-soft shadow-[inset_0_0_0_2px_var(--accent)]" : "bg-sunk/70"} ${disabled ? "opacity-55" : ""}`}
    >
      {up.inputs}
      <span className="mx-auto block w-fit">
        <Art size={92} />
      </span>
      <p className="mt-3 text-[16px] font-semibold tracking-[-0.015em] text-ink">{up.drag ? "Drop it here" : title}</p>
      {hint && <p className="mx-auto mt-1 max-w-[44ch] text-[14px] leading-relaxed text-muted">{hint}</p>}
      <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
        <button className="btn-primary" onClick={up.choose} disabled={disabled || up.busy}>
          {up.busy ? <Spinner /> : <Upload size={15} />} Choose file
        </button>
        {up.touch && (
          <button className="btn-ghost" onClick={up.camera} disabled={disabled || up.busy}>
            <Camera size={15} /> Take a photo
          </button>
        )}
      </div>
      {up.error && <p className="mt-3 text-[13.5px] text-ink">{up.error}</p>}
      {children}
    </motion.div>
  );
}
