import { useId } from "react";

export type LogoVariant = "color" | "white" | "navy";

/** The Nomad mark: squircle with a route-shaped "n" and a mint destination dot. */
export function LogoMark({ size = 32, variant = "color", className }: { size?: number; variant?: LogoVariant; className?: string }) {
  const id = useId().replace(/:/g, "");
  const bg = variant === "color" ? `url(#${id})` : variant === "white" ? "#ffffff" : "#13155E";
  const fg = variant === "white" ? "#13155E" : "#ffffff";
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" fill="none" aria-hidden className={`shrink-0 ${className ?? ""}`}>
      {variant === "color" && (
        <defs>
          <linearGradient id={id} x1="0" y1="0" x2="100" y2="100" gradientUnits="userSpaceOnUse">
            <stop stopColor="#2330E8" />
            <stop offset="1" stopColor="#6A5CFF" />
          </linearGradient>
        </defs>
      )}
      <rect width="100" height="100" rx="28" fill={bg} />
      <path d="M31 74V47a19 19 0 0 1 38 0v9" stroke={fg} strokeWidth="12" strokeLinecap="round" fill="none" />
      <circle cx="69" cy="74.5" r="7.4" fill="#3DD68C" />
    </svg>
  );
}

/** Mark + lowercase wordmark. `size` is the wordmark font size; the mark is slightly larger. */
export function Logo({ size = 20, variant = "color", mark = true, className }: { size?: number; variant?: LogoVariant; mark?: boolean; className?: string }) {
  const text = variant === "white" ? "#ffffff" : variant === "navy" ? "#13155E" : "var(--ink)";
  return (
    <span className={`inline-flex items-center gap-2 ${className ?? ""}`}>
      {mark && <LogoMark size={Math.round(size * 1.45)} variant={variant} />}
      <span className="font-display font-bold lowercase tracking-[-0.045em]" style={{ fontSize: size * 1.15, color: text, lineHeight: 1 }}>
        nomad
      </span>
    </span>
  );
}
