import { offlineAnswer, sourcesFor, type AssistantRequest, type AssistantResponse } from "./assistant-offline";
import { FUNCTIONS_URL, IS_STATIC, withBase } from "./base-path";
import { buildChecklist, knowledgeBase } from "./content";

/**
 * Asks the AI assistant and always returns the same response shape:
 * 1. Supabase Edge Function `assistant` when FUNCTIONS_URL is set (GitHub Pages build): the app sends the user's
 *    verified checklist, the model answers from it, and the cited ids are mapped here to official source + date.
 * 2. Otherwise the server route /api/assistant (local / server deploys).
 * 3. Any failure (no key, network, error) falls back to the offline keyword assistant in the browser.
 */
export async function askAssistantClient(req: AssistantRequest): Promise<AssistantResponse> {
  if (FUNCTIONS_URL) {
    try {
      return await viaEdge(req);
    } catch (e) {
      console.warn("[assistant] edge function unavailable, answering offline:", (e as Error).message);
      return offlineAnswer(req);
    }
  }
  if (!IS_STATIC) {
    try {
      const r = await fetch(withBase("/api/assistant"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(req),
      });
      const type = r.headers.get("content-type") ?? "";
      if (r.ok && type.includes("json")) return (await r.json()) as AssistantResponse;
      // A real JSON error from the server is surfaced; 404 / HTML / anything else falls back to offline.
      if (type.includes("json") && r.status !== 404) {
        const j = await r.json().catch(() => null);
        throw new Error(j?.error || "error");
      }
    } catch (e) {
      if (e instanceof Error && e.message !== "Failed to fetch" && !(e instanceof TypeError) && !(e instanceof SyntaxError)) throw e;
    }
  }
  return offlineAnswer(req);
}

async function viaEdge(req: AssistantRequest): Promise<AssistantResponse> {
  const r = await fetch(`${FUNCTIONS_URL}/assistant`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      question: req.question,
      knowledgeBase: knowledgeBase(req.destinationId, req.nationality, req.purpose),
      statuses: req.statuses ?? {},
      history: (req.history ?? []).slice(-8),
    }),
  });
  const j = await r.json();
  if (!r.ok) throw new Error(j?.error || `status ${r.status}`);
  const tasks = buildChecklist(req.destinationId, req.nationality, req.purpose);
  const valid = new Set(tasks.map((t) => t.id));
  const sources = sourcesFor((j.citedTaskIds ?? []).filter((id: string) => valid.has(id)), tasks);
  // Safety net: an answer without any cited verified source is never presented as covered.
  const covered = Boolean(j.covered) && sources.some((s) => s.verificationStatus === "verified");
  return {
    answer: String(j.answer ?? ""),
    covered,
    sources,
    missingTaskIds: (j.missingTaskIds ?? []).filter((id: string) => valid.has(id)),
    suggestAdvisor: Boolean(j.suggestAdvisor) || !covered,
    offline: false,
  };
}
