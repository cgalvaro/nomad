// Nomad text assistant: answers ONLY from the verified knowledge base the app sends (the user's checklist).
// Uses Claude when ANTHROPIC_API_KEY is set, otherwise OpenAI (OPENAI_API_KEY). The app maps the cited task ids
// to official sources + last-verified dates itself, so the model never writes sources.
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

const NO_SOURCE = "I don't have a verified official source for this yet.";
const SYSTEM = `You are the 24/7 assistant of Nomad, an app that handles the paperwork of moving abroad for students, interns and first-time workers. Nomad prepares the procedures; the user always approves and signs, and nothing is submitted without their OK.

Rules (non-negotiable):
- Answer ONLY from the KNOWLEDGE BASE in the user turn. Do not use outside knowledge for requirements, deadlines, fees, offices or legal facts.
- Every factual claim must come from a task you list in citedTaskIds. The app shows each cited task's official source and last-verified date, so do not write URLs or verification dates yourself.
- If a task has verificationStatus "todo" or the knowledge base does not cover the question, say clearly: "${NO_SOURCE}" Then say what the app does know (if anything), set suggestAdvisor true and covered false.
- Explain the ORDER: if a step depends on another (dependsOn), say what must be done first.
- When the user asks what they need, list in missingTaskIds the tasks not completed yet (see statuses) that are relevant to the question, and say "I've marked what's missing in your checklist".
- Keep official local names in the original language with an English explanation. Never offer to submit anything yourself: Nomad prepares it and the user approves.
- Always answer in English, 2-6 short sentences, plain text. Never invent numbers, prices or statistics.`;

const SCHEMA = {
  type: "object",
  additionalProperties: false,
  properties: {
    answer: { type: "string" },
    covered: { type: "boolean" },
    citedTaskIds: { type: "array", items: { type: "string" } },
    missingTaskIds: { type: "array", items: { type: "string" } },
    suggestAdvisor: { type: "boolean" },
  },
  required: ["answer", "covered", "citedTaskIds", "missingTaskIds", "suggestAdvisor"],
};

type Msg = { role: "user" | "assistant"; text: string };

async function viaClaude(key: string, user: string, history: Msg[]) {
  const r = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "x-api-key": key, "anthropic-version": "2023-06-01", "content-type": "application/json" },
    body: JSON.stringify({
      model: Deno.env.get("ANTHROPIC_MODEL") || "claude-sonnet-5-5",
      max_tokens: 1500,
      system: SYSTEM,
      tools: [{ name: "answer", description: "Return the answer to show the user.", input_schema: SCHEMA }],
      tool_choice: { type: "tool", name: "answer" },
      messages: [...history.map((m) => ({ role: m.role, content: m.text })), { role: "user", content: user }],
    }),
  });
  const j = await r.json();
  if (!r.ok) throw new Error(j.error?.message || `anthropic ${r.status}`);
  const block = (j.content ?? []).find((b: { type: string }) => b.type === "tool_use");
  if (!block) throw new Error("no structured answer");
  return block.input;
}

async function viaOpenAI(key: string, user: string, history: Msg[]) {
  const r = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model: Deno.env.get("OPENAI_TEXT_MODEL") || "gpt-4.1-mini",
      messages: [{ role: "system", content: SYSTEM }, ...history.map((m) => ({ role: m.role, content: m.text })), { role: "user", content: user }],
      response_format: { type: "json_schema", json_schema: { name: "answer", strict: true, schema: SCHEMA } },
    }),
  });
  const j = await r.json();
  if (!r.ok) throw new Error(j.error?.message || `openai ${r.status}`);
  return JSON.parse(j.choices[0].message.content);
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors(req) });
  if (req.method !== "POST") return json(req, { error: "POST only" }, 405);
  if (!okOrigin(req)) return json(req, { error: "origin not allowed" }, 403);
  let body: { question?: string; knowledgeBase?: unknown; statuses?: unknown; history?: Msg[] };
  try {
    body = await req.json();
  } catch {
    return json(req, { error: "invalid JSON" }, 400);
  }
  const question = body.question;
  if (!question || typeof question !== "string" || question.length > 2000) return json(req, { error: "question required (max 2000 chars)" }, 400);
  const kb = JSON.stringify(body.knowledgeBase ?? {});
  if (kb.length > 200_000) return json(req, { error: "knowledge base too large" }, 413);
  const history = (Array.isArray(body.history) ? body.history : [])
    .filter((m) => (m?.role === "user" || m?.role === "assistant") && typeof m?.text === "string")
    .slice(-8)
    .map((m) => ({ role: m.role, text: m.text.slice(0, 2000) }));
  const user = `KNOWLEDGE BASE (verified content, JSON):\n${kb}\n\nTASK STATUSES: ${JSON.stringify(body.statuses ?? {})}\n\nQUESTION: ${question}`;

  const anthropic = Deno.env.get("ANTHROPIC_API_KEY");
  const openai = Deno.env.get("OPENAI_API_KEY");
  if (!anthropic && !openai) return json(req, { error: "no model key set" }, 503);
  try {
    const out = anthropic ? await viaClaude(anthropic, user, history) : await viaOpenAI(openai!, user, history);
    return json(req, { ...out, model: anthropic ? "claude" : "openai" });
  } catch (e) {
    return json(req, { error: String(e) }, 502);
  }
});
