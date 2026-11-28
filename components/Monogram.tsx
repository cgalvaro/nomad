// Quiet tonal avatars: soft fills with matching text, hairline ring.
const TONES = ["bg-sunk text-ink", "bg-accent-soft text-accent", "bg-stamp-soft text-stamp", "bg-ok-soft text-ok", "bg-hover text-ink-2"];

export default function Monogram({ name, size = 44, seed = 0 }: { name: string; size?: number; seed?: number }) {
  const initials = name
    .replace(/[^A-Za-zÀ-ÿ ]/g, "")
    .split(" ")
    .filter(Boolean)
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
  return (
    <span
      className={`grid shrink-0 place-items-center rounded-full font-display font-semibold tracking-[-0.02em] shadow-[inset_0_0_0_1px_var(--line)] ${TONES[seed % TONES.length]}`}
      style={{ width: size, height: size, fontSize: size * 0.38 }}
      aria-hidden
    >
      {initials}
    </span>
  );
}
