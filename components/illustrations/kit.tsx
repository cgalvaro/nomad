import { useId } from "react";

export type IllProps = { size?: number; className?: string; title?: string };
export type Ref = (name: string) => string;

/**
 * Shared frame for every illustration: 200x200 viewBox, common gradients, a soft blur filter.
 * Light comes from the top left everywhere: highlights top-left, shadows bottom-right.
 * Children receive `r(name)` -> url(#id) for: blue, violet, lav, navy, mint, paper, sheen, shade, soft.
 */
export function Frame({ size = 160, className, title, viewBox = "0 0 200 200", children }: IllProps & { viewBox?: string; children: (r: Ref) => React.ReactNode }) {
  const u = useId().replace(/:/g, "");
  const r: Ref = (n) => (n === "soft" ? `url(#${u}soft)` : `url(#${u}${n})`);
  const [, , w, h] = viewBox.split(" ").map(Number);
  return (
    <svg width={size} height={(size * h) / w} viewBox={viewBox} fill="none" className={className} role={title ? "img" : undefined} aria-label={title} aria-hidden={title ? undefined : true}>
      <defs>
        <linearGradient id={`${u}blue`} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#2f3cf0" /><stop offset="1" stopColor="#7a6dff" /></linearGradient>
        <linearGradient id={`${u}violet`} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#9a8fff" /><stop offset="1" stopColor="#6a5cff" /></linearGradient>
        <linearGradient id={`${u}lav`} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#eceeff" /><stop offset="1" stopColor="#c3c6f7" /></linearGradient>
        <linearGradient id={`${u}navy`} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#2b2f9a" /><stop offset="1" stopColor="#13155e" /></linearGradient>
        <linearGradient id={`${u}mint`} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#7ff0bd" /><stop offset="1" stopColor="#2fc57f" /></linearGradient>
        <linearGradient id={`${u}paper`} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#ffffff" /><stop offset="1" stopColor="#e9ebff" /></linearGradient>
        <linearGradient id={`${u}sheen`} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#fff" stopOpacity=".55" /><stop offset=".55" stopColor="#fff" stopOpacity="0" /></linearGradient>
        <linearGradient id={`${u}shade`} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#13155e" stopOpacity="0" /><stop offset="1" stopColor="#13155e" stopOpacity=".28" /></linearGradient>
        <filter id={`${u}soft`} x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="5" /></filter>
      </defs>
      {children(r)}
    </svg>
  );
}

/** Soft contact shadow under an object. */
export function Ground({ cx = 100, cy = 176, rx = 62, ry = 9, r }: { cx?: number; cy?: number; rx?: number; ry?: number; r: Ref }) {
  return <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="#13155e" opacity=".22" filter={r("soft")} />;
}

/** Soft drop shadow for a rounded rect, offset down-right. */
export function Drop({ x, y, w, h, rx, r, o = 0.22 }: { x: number; y: number; w: number; h: number; rx: number; r: Ref; o?: number }) {
  return <rect x={x + 3} y={y + 9} width={w} height={h} rx={rx} fill="#13155e" opacity={o} filter={r("soft")} />;
}
