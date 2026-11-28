"use client";

import { useState } from "react";
import { Pencil } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { dateBounds, fieldError, type FieldDef, type RunField } from "@/lib/autopilot";
import { ApprovedStamp } from "@/components/illustrations";

/**
 * The application as a paper sheet. Values the agent took from your profile are highlighted as they are filled in,
 * things you typed are marked in mint, and missing fields are open inputs that say what is missing.
 * The sheet is always white (it is a document), in light and dark.
 */
export default function FormReview({
  defs,
  values,
  editable,
  onChange,
  formCode,
  formName,
  authority,
  signedBy,
  stamped,
}: {
  defs: FieldDef[];
  values: Record<string, RunField>;
  editable: boolean;
  onChange?: (key: string, value: string) => void;
  formCode?: string;
  formName?: string;
  authority?: string;
  signedBy?: string;
  stamped?: boolean;
}) {
  const [editing, setEditing] = useState<string | null>(null);
  const reduce = useReducedMotion();
  return (
    <div className="relative overflow-hidden rounded-[22px] bg-white text-[#13155e] shadow-[0_2px_4px_rgba(19,21,94,.06),0_30px_60px_-28px_rgba(19,21,94,.45)]">
      <div className="h-1.5 bg-gradient-to-r from-blue to-violet" aria-hidden />
      <div className="flex items-start justify-between gap-4 px-5 pb-4 pt-5 sm:px-8 sm:pt-7">
        <div className="min-w-0">
          {authority && <p className="text-[12.5px] leading-snug text-[#767999]">{authority}</p>}
          <h3 className="font-display mt-1 break-words text-[19px] font-semibold leading-tight tracking-[-0.03em] sm:text-[22px]">{formName}</h3>
          {formCode && <p className="mt-1 text-[13.5px] text-[#767999]">{formCode}</p>}
        </div>
      </div>

      <dl className="grid grid-cols-1 gap-x-8 gap-y-5 px-5 pb-6 sm:grid-cols-2 sm:px-8">
        {defs.map((d, i) => {
          const v = values[d.key];
          const empty = !v?.value?.trim();
          const missing = empty && d.required;
          const err = fieldError(d, v?.value);
          const bounds = dateBounds(d);
          const open = editable && (editing === d.key || empty || !!err);
          const wide = d.key === "street" || d.key === "area" || d.key === "fullName";
          return (
            <div key={d.key} id={`field-${d.key}`} className={`min-w-0 scroll-mt-28 ${wide ? "sm:col-span-2" : ""}`}>
              <div className="flex items-baseline justify-between gap-3">
                <dt className="min-w-0">
                  <label htmlFor={`f-${d.key}`} className="text-[12.5px] text-[#767999]">
                    {d.label}
                    {!d.required && <span className="text-[#a3a5c0]"> (optional)</span>}
                  </label>
                </dt>
                {editable && !empty && editing !== d.key && (
                  <button className="inline-flex items-center gap-1 text-[12px] font-medium text-[#5b4cf0] opacity-80 transition hover:opacity-100" onClick={() => setEditing(d.key)} aria-label={`Edit ${d.label}`}>
                    <Pencil size={11} /> Edit
                  </button>
                )}
              </div>
              <dd className="mt-1 min-w-0">
                {open ? (
                  <motion.div animate={missing && !reduce ? { boxShadow: ["0 0 0 0 rgba(106,92,255,.0)", "0 0 0 5px rgba(106,92,255,.18)", "0 0 0 0 rgba(106,92,255,.0)"] } : undefined} transition={{ duration: 2.2, repeat: Infinity }} className="rounded-xl">
                    <input
                      id={`f-${d.key}`}
                      type={d.type ?? "text"}
                      value={v?.value ?? ""}
                      placeholder={d.placeholder ?? (d.required ? "Needs you" : "Optional")}
                      onChange={(e) => onChange?.(d.key, e.target.value)}
                      onBlur={() => setEditing(null)}
                      min={bounds?.min}
                      max={bounds?.max}
                      aria-invalid={!!err}
                      aria-describedby={err ? `e-${d.key}` : undefined}
                      autoFocus={editing === d.key}
                      className="w-full rounded-xl bg-[#eeeef9] px-3.5 py-2.5 text-[15px] font-medium text-[#13155e] outline-none placeholder:font-normal placeholder:text-[#8b8dac] focus-visible:bg-white focus-visible:shadow-[0_0_0_2px_#6a5cff]"
                    />
                  </motion.div>
                ) : (
                  <p className="min-h-[34px] min-w-0 break-words border-b border-[#13155e]/12 pb-1.5 text-[15.5px] font-medium [overflow-wrap:anywhere]">
                    <motion.span
                      className="rounded-[5px] px-1 [box-decoration-break:clone]"
                      style={{ backgroundImage: `linear-gradient(${v?.source === "you" ? "rgba(61,214,140,.28)" : "rgba(106,92,255,.16)"},${v?.source === "you" ? "rgba(61,214,140,.28)" : "rgba(106,92,255,.16)"})`, backgroundRepeat: "no-repeat" }}
                      initial={reduce ? { backgroundSize: "100% 100%" } : { backgroundSize: "0% 100%" }}
                      animate={{ backgroundSize: "100% 100%" }}
                      transition={{ duration: 0.6, delay: reduce ? 0 : 0.25 + i * 0.12, ease: [0.2, 0.7, 0.2, 1] }}
                    >
                      {v?.value}
                    </motion.span>
                  </p>
                )}
                {open && (err || missing) && (
                  <p id={`e-${d.key}`} role="alert" className="mt-1.5 flex items-center gap-1.5 text-[13px] font-medium text-[#13155e]">
                    <i className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#ff9a5c]" aria-hidden />
                    {err ?? `Add your ${d.label.charAt(0).toLowerCase() + d.label.slice(1).replace(/ \(.*\)$/, "")}.`}
                  </p>
                )}
                {open && !err && !missing && d.hint && <p className="mt-1.5 text-[12.5px] text-[#767999]">{d.hint}</p>}
                {open && missing && !err && d.hint && <p className="mt-0.5 pl-3 text-[12.5px] text-[#767999]">{d.hint}</p>}
              </dd>
            </div>
          );
        })}
      </dl>

      <div className="mx-5 flex items-end justify-between gap-4 border-t border-dashed border-[#13155e]/20 pb-6 pt-5 sm:mx-8">
        <div className="min-w-0 flex-1">
          <p className="text-[12.5px] text-[#767999]">Applicant signature</p>
          {signedBy ? (
            <div className="relative mt-1 h-12">
              <motion.p
                initial={reduce ? false : { clipPath: "inset(0 100% 0 0)" }}
                animate={{ clipPath: "inset(0 0% 0 0)" }}
                transition={{ duration: 1.2, delay: 0.5, ease: "easeOut" }}
                className="absolute inset-0 truncate text-[30px] italic leading-[48px] text-blue"
                style={{ fontFamily: '"Segoe Script","Bradley Hand","Snell Roundhand","Brush Script MT",cursive' }}
              >
                {signedBy}
              </motion.p>
            </div>
          ) : (
            <p className="mt-3 text-[13.5px] text-[#a3a5c0]">Added when you approve and sign.</p>
          )}
        </div>
      </div>

      {stamped && (
        <motion.div
          className="pointer-events-none absolute bottom-6 right-4 sm:right-10"
          initial={reduce ? false : { scale: 2.2, opacity: 0, rotate: -24 }}
          animate={{ scale: 1, opacity: 1, rotate: -9 }}
          transition={{ type: "spring", stiffness: 240, damping: 16, delay: 0.9 }}
        >
          <ApprovedStamp size={132} title="Approved" />
        </motion.div>
      )}
    </div>
  );
}
