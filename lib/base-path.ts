/** Prefix for hard-coded absolute URLs (public assets, API). Empty locally; "/proyecto" on GitHub Pages. */
export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
/** True on the static GitHub Pages build (no API routes). */
export const IS_STATIC = process.env.NEXT_PUBLIC_STATIC_EXPORT === "1";
export const withBase = (path: string) => `${BASE_PATH}${path}`;
/** Supabase Edge Functions base (voice session + AI assistant) for builds without API routes, e.g. GitHub Pages. */
export const FUNCTIONS_URL = process.env.NEXT_PUBLIC_FUNCTIONS_URL ?? "";
