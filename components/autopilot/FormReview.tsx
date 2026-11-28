"use client";

import { useState } from "react";
import { dateBounds, fieldError, type FieldDef, type RunField } from "@/lib/autopilot";

/** Pre-filled form as a clean review table: field, value, source. */
export default function FormReview({
  defs,
  values,
  editable,
  onChange,
}: {
  defs: FieldDef[];
  values: Record<string, RunField>;
  editable: boolean;
  onChange?: (key: string, value: string) => void;
}) {
  const [editing, setEditing] = useState<string | null>(null);
  return (
    <ul className="divide-y divide-line">
      {defs.map((d) => {
        const v = values[d.key];
        const empty = !v?.value?.trim();
        const missing = empty && d.required;
        const err = fieldError(d, v?.value);
        const bounds = dateBounds(d);
        const open = editable && (editing === d.key || empty || !!err);
        return (
          <li key={d.key} className="grid gap-1 px-4 py-3 sm:grid-cols-[200px_minmax(0,1fr)_auto] sm:items-center sm:gap-4">
            <label htmlFor={`f-${d.key}`} className="text-[12.5px] text-ink-3">
              {d.label}
              {d.required && <span className="text-stamp"> *</span>}
            </label>
            <div className="min-w-0">
              {open ? (
                <input
                  id={`f-${d.key}`}
                  type={d.type ?? "text"}
                  value={v?.value ?? ""}
                  placeholder={d.placeholder ?? (d.required ? "Required" : "Optional")}
                  onChange={(e) => onChange?.(d.key, e.target.value)}
                  onBlur={() => setEditing(null)}
                  min={bounds?.min}
                  max={bounds?.max}
                  aria-invalid={!!err}
                  aria-describedby={err ? `e-${d.key}` : undefined}
                  autoFocus={editing === d.key}
                  className={`w-full rounded-lg border bg-card px-3 py-2 text-[14px] outline-none focus-visible:border-accent ${missing || err ? "border-stamp/50" : "border-line"}`}
                />
              ) : (
                <p className="truncate text-[14px] font-semibold text-ink">{v?.value}</p>
              )}
              {err && <p id={`e-${d.key}`} role="alert" className="mt-1 text-[12px] text-stamp">{err}</p>}
              {open && !err && d.hint && <p className="mt-1 text-[11.5px] text-ink-3">{d.hint}</p>}
            </div>
            <div className="flex items-center gap-3 sm:justify-end">
              {!empty && <span className="font-mono text-[10.5px] text-ink-3">{v.source === "profile" ? "From your profile" : "You entered"}</span>}
              {missing && <span className="font-mono text-[10.5px] text-stamp">Needs you</span>}
              {editable && !empty && editing !== d.key && (
                <button className="font-mono text-[10.5px] text-accent underline underline-offset-2" onClick={() => setEditing(d.key)}>
                  Edit
                </button>
              )}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
