const GRADS = [
  "linear-gradient(135deg,var(--blue),var(--violet))",
  "linear-gradient(135deg,var(--violet),var(--lavender))",
  "linear-gradient(135deg,var(--ink),var(--violet))",
  "linear-gradient(135deg,var(--blue),var(--mint))",
];

/** Gradient initials avatar. The gradient is picked deterministically from the name. */
export default function Mono({ name, size = 36 }: { name: string; size?: number }) {
  const initials = name
    .replace(/[^A-Za-zÀ-ÿ ]/g, "")
    .split(" ")
    .filter(Boolean)
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
  let h = 0;
  for (const c of name) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return (
    <span
      className="grid shrink-0 place-items-center rounded-full font-display font-semibold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.3)]"
      style={{ width: size, height: size, fontSize: Math.round(size * 0.38), background: GRADS[h % GRADS.length] }}
      aria-hidden
    >
      {initials}
    </span>
  );
}

/** "Same passport", "Same city", "Got the TIE in Oct 2025" -> "Same passport, same city and got the TIE in Oct 2025." */
export function naturalReasons(reasons: string[]): string {
  const parts = reasons.map((r, i) => (i === 0 ? r : r.charAt(0).toLowerCase() + r.slice(1)));
  if (parts.length <= 1) return parts.join("") + (parts.length ? "." : "");
  return `${parts.slice(0, -1).join(", ")} and ${parts[parts.length - 1]}.`;
}
