import { useId, type ReactNode } from "react";

type Style = "short" | "long" | "curly" | "afro" | "bun" | "bald" | "hijab" | "cap" | "wave";

type Face = { skin: string; hair: string; style: Style; shirt: string; bg: string; glasses?: boolean; beard?: boolean };

const SKIN = ["#f6d9c4", "#efc29f", "#d9a37c", "#c98f6c", "#a56b49", "#7a4a32", "#5a3524"];
const HAIR = ["#13155e", "#2b1a14", "#4a2a1a", "#b5651d", "#e0b65a", "#8a8fb5", "#1b1d4d"];
const SHIRT = ["#6a5cff", "#2330e8", "#3dd68c", "#13155e", "#9a8fff", "#c3c6f7", "#4a46d8"];
const BG = ["#e9ebff", "#dcd8ff", "#d5f6e6", "#cdd2ff", "#f1e7ff", "#e1e4ff"];

/** Twenty-two illustrated faces: varied skin tones, hair, glasses, headwear. Flat shapes in the Nomad palette. */
export const FACES: Face[] = [
  { skin: SKIN[3], hair: HAIR[1], style: "short", shirt: SHIRT[0], bg: BG[0], glasses: true },
  { skin: SKIN[1], hair: HAIR[3], style: "long", shirt: SHIRT[2], bg: BG[2] },
  { skin: SKIN[5], hair: HAIR[6], style: "afro", shirt: SHIRT[1], bg: BG[1] },
  { skin: SKIN[0], hair: HAIR[4], style: "wave", shirt: SHIRT[3], bg: BG[3] },
  { skin: SKIN[2], hair: HAIR[0], style: "hijab", shirt: SHIRT[4], bg: BG[4] },
  { skin: SKIN[4], hair: HAIR[1], style: "bald", shirt: SHIRT[0], bg: BG[5], beard: true },
  { skin: SKIN[1], hair: HAIR[6], style: "bun", shirt: SHIRT[5], bg: BG[0], glasses: true },
  { skin: SKIN[6], hair: HAIR[6], style: "curly", shirt: SHIRT[2], bg: BG[3] },
  { skin: SKIN[2], hair: HAIR[2], style: "cap", shirt: SHIRT[1], bg: BG[2] },
  { skin: SKIN[0], hair: HAIR[5], style: "short", shirt: SHIRT[6], bg: BG[1], glasses: true, beard: true },
  { skin: SKIN[3], hair: HAIR[0], style: "long", shirt: SHIRT[4], bg: BG[4], glasses: true },
  { skin: SKIN[5], hair: HAIR[1], style: "short", shirt: SHIRT[3], bg: BG[5] },
  { skin: SKIN[1], hair: HAIR[1], style: "bun", shirt: SHIRT[0], bg: BG[2] },
  { skin: SKIN[4], hair: HAIR[6], style: "hijab", shirt: SHIRT[2], bg: BG[0] },
  { skin: SKIN[0], hair: HAIR[3], style: "curly", shirt: SHIRT[1], bg: BG[3], glasses: true },
  { skin: SKIN[2], hair: HAIR[1], style: "wave", shirt: SHIRT[5], bg: BG[1] },
  { skin: SKIN[6], hair: HAIR[6], style: "bald", shirt: SHIRT[6], bg: BG[4], glasses: true },
  { skin: SKIN[3], hair: HAIR[2], style: "cap", shirt: SHIRT[0], bg: BG[5], beard: true },
  { skin: SKIN[1], hair: HAIR[4], style: "long", shirt: SHIRT[3], bg: BG[0] },
  { skin: SKIN[5], hair: HAIR[6], style: "afro", shirt: SHIRT[4], bg: BG[2], glasses: true },
  { skin: SKIN[2], hair: HAIR[5], style: "short", shirt: SHIRT[2], bg: BG[3], beard: true },
  { skin: SKIN[0], hair: HAIR[1], style: "wave", shirt: SHIRT[1], bg: BG[4] },
];

export const FACE_COUNT = FACES.length;

function hairBack(f: Face): ReactNode {
  switch (f.style) {
    case "long":
      return <path d="M19.5 30c0-14 5-20 12.5-20s12.5 6 12.5 20v17h-6V32H25.500v15h-6z" fill={f.hair} />;
    case "curly":
      return (
        <g fill={f.hair}>
          {[[22, 23, 6], [27, 15.5, 6.5], [37, 15.5, 6.5], [42, 23, 6], [32, 17, 7.5], [20.500, 31, 4], [43.500, 31, 4]].map(([x, y, r], i) => (
            <circle key={i} cx={x} cy={y} r={r} />
          ))}
        </g>
      );
    case "afro":
      return <circle cx={32} cy={23} r={17.5} fill={f.hair} />;
    case "bun":
      return <circle cx={32} cy={9.500} r={5.500} fill={f.hair} />;
    case "hijab":
      return <path d="M17.500 31c0-15 6-22 14.500-22s14.500 7 14.500 22c0 9-3 15-6 19H23.500c-3-4-6-10-6-19z" fill={f.hair} />;
    default:
      return null;
  }
}

function hairFront(f: Face): ReactNode {
  switch (f.style) {
    case "short":
    case "bun":
      return <path d="M21.500 26.500c-.5-9.500 4-14.500 10.500-14.500s11 5 10.500 14.500c-2.500-4.500-6-6.500-10.500-6.500s-8 2-10.500 6.500z" fill={f.hair} />;
    case "wave":
      return <path d="M21 28c-1-11 4-16.500 11-16.500 8 0 12.500 6 10.500 17-1-5-3.500-8-8-8.500-5 3-9 5-13.500 8z" fill={f.hair} />;
    case "long":
      return <path d="M21.500 28c-1-10 4-16 10.500-16s11.500 6 10.500 16c-3-5.500-6-8-10.500-8s-7.500 2.500-10.500 8z" fill={f.hair} />;
    case "curly":
    case "afro":
      return <path d="M23 24c3-5 6-6 9-6s6 1 9 6c-3-1.500-6-2-9-2s-6 .5-9 2z" fill={f.hair} />;
    case "hijab":
      return <path d="M22 28c.5-7 4.500-11 10-11s9.500 4 10 11c-3-4-6-5.500-10-5.500S25 24 22 28z" fill={f.hair} />;
    case "cap":
      return (
        <g fill={f.hair}>
          <path d="M20.500 24c0-9 5-13 11.500-13s11.500 4 11.500 13z" />
          <path d="M31 22.500h17a1.500 1.500 0 0 1 0 3H31z" opacity=".85" />
        </g>
      );
    default:
      return null;
  }
}

/** One illustrated face, circular. `idx` wraps around the set. `size` may be a number (px) or any CSS length. */
export function FaceAvatar({ idx = 0, size = 48, className = "" }: { idx?: number; size?: number | string; className?: string }) {
  const f = FACES[((idx % FACE_COUNT) + FACE_COUNT) % FACE_COUNT];
  const hijab = f.style === "hijab";
  const cid = "fc" + useId().replace(/:/g, "");
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" className={className} aria-hidden fill="none">
      <circle cx={32} cy={32} r={32} fill={f.bg} />
      <g clipPath={`url(#${cid})`}>
        <path d="M8 66c0-13 10-19 24-19s24 6 24 19z" fill={f.shirt} />
        <path d="M24 48c2 3 5 4.500 8 4.500s6-1.500 8-4.500c-2 1-5 1.500-8 1.500s-6-.5-8-1.500z" fill="#fff" opacity=".25" />
        {hairBack(f)}
        {!hijab && <rect x={28} y={36} width={8} height={11} rx={3} fill={f.skin} />}
        {!hijab && <rect x={28} y={39} width={8} height={4} fill="#13155e" opacity=".1" />}
        <ellipse cx={32} cy={28.500} rx={10.500} ry={12} fill={f.skin} />
        <ellipse cx={21.500} cy={29.500} rx={1.800} ry={2.600} fill={f.skin} />
        <ellipse cx={42.500} cy={29.500} rx={1.800} ry={2.600} fill={f.skin} />
        {f.beard && <path d="M22 30c.8 8 4.500 12.500 10 12.500S41.200 38 42 30c-2.200 3-5 4.200-10 4.200S24.200 33 22 30z" fill={f.hair} />}
        {hairFront(f)}
        <circle cx={27.500} cy={29} r={1.300} fill="#1b1d4d" />
        <circle cx={36.500} cy={29} r={1.300} fill="#1b1d4d" />
        <path d="M28.500 34.500c2.200 2.200 4.800 2.200 7 0" stroke={f.beard ? "#fff" : "#1b1d4d"} strokeOpacity={f.beard ? 0.85 : 0.7} strokeWidth="1.200" strokeLinecap="round" />
        {f.glasses && (
          <g stroke="#13155e" strokeWidth="1.100" strokeOpacity=".85">
            <circle cx={27.500} cy={29} r={4.200} />
            <circle cx={36.500} cy={29} r={4.200} />
            <path d="M31.700 29h.6" />
          </g>
        )}
      </g>
      <defs>
        <clipPath id={cid}>
          <circle cx={32} cy={32} r={32} />
        </clipPath>
      </defs>
    </svg>
  );
}
