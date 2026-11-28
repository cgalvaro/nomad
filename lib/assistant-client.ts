import { offlineAnswer, type AssistantRequest, type AssistantResponse } from "./assistant-offline";
import { IS_STATIC, withBase } from "./base-path";

/**
 * Asks the server assistant (/api/assistant). When the API is not available (static GitHub Pages build, 404, network
 * error, non-JSON reply) it answers in the browser with the offline keyword assistant. Same response shape either way.
 */
export async function askAssistantClient(req: AssistantRequest): Promise<AssistantResponse> {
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
