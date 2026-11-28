import type { IllustrationName } from "@/components/illustrations";

const at = (iso: string) => new Date(iso.length > 10 ? iso : iso + "T12:00:00");
const part = (d: Date, o: Intl.DateTimeFormatOptions) => d.toLocaleDateString("en-GB", o);

/** "25 January" */
export function dayMonth(iso: string) {
  const d = at(iso);
  return `${d.getDate()} ${part(d, { month: "long" })}`;
}
/** "Monday, 25 January" (adds the year when it is not this year) */
export function longDate(iso: string) {
  const d = at(iso);
  const y = d.getFullYear() === new Date().getFullYear() ? "" : ` ${d.getFullYear()}`;
  return `${part(d, { weekday: "long" })}, ${d.getDate()} ${part(d, { month: "long" })}${y}`;
}
/** Whole days from today to the date (negative when past). */
export function daysUntil(iso: string) {
  const a = at(iso).getTime();
  const b = new Date(new Date().toISOString().slice(0, 10) + "T12:00:00").getTime();
  return Math.round((a - b) / 86400000);
}
/** "in 12 days", "tomorrow", "today", "3 days ago" */
export function relativeDays(iso: string) {
  const n = daysUntil(iso);
  if (n === 0) return "today";
  if (n === 1) return "tomorrow";
  if (n === -1) return "yesterday";
  return n > 0 ? `in ${n} days` : `${-n} days ago`;
}
export const weekdayShort = (iso: string) => part(at(iso), { weekday: "short" });
export const dayNum = (iso: string) => String(at(iso).getDate());
export const monthShort = (iso: string) => part(at(iso), { month: "short" });
export const monthLong = (iso: string) => part(at(iso), { month: "long", year: "numeric" });

/** Illustration for a wallet document, by what it is called. */
export function docIllustration(label: string): IllustrationName {
  const s = label.toLowerCase();
  if (/passport|pasaporte/.test(s)) return "passport";
  if (/visa/.test(s)) return "visa";
  if (/tie|residence card|tarjeta/.test(s)) return "residence-card";
  if (/padr[oó]n|empadron/.test(s)) return "padron";
  if (/insurance|seguro|health/.test(s)) return "health";
  if (/lease|rental|accommodation|address|housing|host|keys/.test(s)) return "keys";
  if (/bank|funds|financial|statement/.test(s)) return "bank-card";
  if (/employment|contract|job offer/.test(s)) return "contract";
  if (/admission|enrol|degree|diploma|university|acceptance/.test(s)) return "university";
  if (/social security/.test(s)) return "social-security";
  return "documents";
}

const WORDS = ["No things", "One thing", "Two things", "Three things", "Four things", "Five things", "Six things", "Seven things", "Eight things", "Nine things", "Ten things"];
/** "Two things", "11 things": the count is always derived from the list it describes. */
export function thingsCount(n: number) {
  return n <= 10 ? WORDS[Math.max(0, n)] : `${n} things`;
}
