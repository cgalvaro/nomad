const GRADS = [
  "linear-gradient(135deg,#2330e8,#6a5cff)",
  "linear-gradient(135deg,#6a5cff,#b09cff)",
  "linear-gradient(135deg,#13155e,#4a46d8)",
  "linear-gradient(135deg,#2fc57f,#2330e8)",
  "linear-gradient(135deg,#ff9a5c,#6a5cff)",
  "linear-gradient(135deg,#2330e8,#7ff0bd)",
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
