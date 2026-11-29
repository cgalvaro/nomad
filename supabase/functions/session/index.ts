// Nomad voice agent: mints a short-lived OpenAI Realtime key for the browser (same as app/api/session).
// The secret OPENAI_API_KEY lives only in Supabase (Edge Function secrets). Optional: REALTIME_MODEL, REALTIME_VOICE.
// Deployed with "Verify JWT" off; only the published app and local dev origins are accepted.

const ALLOWED = [/^https:\/\/glendambo25\.github\.io$/, /^http:\/\/localhost:\d+$/, /^http:\/\/127\.0\.0\.1:\d+$/];
const okOrigin = (req: Request) => ALLOWED.some((r) => r.test(req.headers.get("origin") ?? ""));
const cors = (req: Request) => ({
  "Access-Control-Allow-Origin": okOrigin(req) ? req.headers.get("origin")! : "https://glendambo25.github.io",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "content-type, authorization, apikey, x-client-info",
  Vary: "Origin",
});
const json = (req: Request, body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors(req), "Content-Type": "application/json", "Cache-Control": "no-store" } });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors(req) });
  if (req.method !== "POST") return json(req, { error: "POST only" }, 405);
  if (!okOrigin(req)) return json(req, { error: "origin not allowed" }, 403);
  const key = Deno.env.get("OPENAI_API_KEY");
  if (!key) return json(req, { error: "OPENAI_API_KEY not set" }, 503);
  try {
    const r = await fetch("https://api.openai.com/v1/realtime/client_secrets", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        session: {
          type: "realtime",
          model: Deno.env.get("REALTIME_MODEL") || "gpt-realtime",
          audio: { output: { voice: Deno.env.get("REALTIME_VOICE") || "marin" } },
        },
      }),
    });
    const j = await r.json();
    if (!r.ok) return json(req, { error: j.error?.message || "openai error" }, r.status);
    return json(req, { value: j.value });
  } catch (e) {
    return json(req, { error: String(e) }, 500);
  }
});
