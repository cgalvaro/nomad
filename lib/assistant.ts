import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import { z } from "zod";
import { buildChecklist, documentsFor, getDestination, knowledgeBase } from "./content";
import type { Nationality, Purpose, Task } from "./types";

export const NO_SOURCE = "I don't have a verified official source for this yet.";

export interface AssistantRequest {
  question: string;
  destinationId: string;
  nationality: Nationality;
  purpose: Purpose;
  statuses?: Record<string, string>;
  history?: { role: "user" | "assistant"; text: string }[];
}

export interface AssistantSource {
  taskId: string;
  name: string;
  url: string | null;
  lastVerified: string | null;
  verificationStatus: string;
}

export interface AssistantResponse {
  answer: string;
  covered: boolean;
  sources: AssistantSource[];
  missingTaskIds: string[];
  suggestAdvisor: boolean;
  offline: boolean;
}

const Answer = z.object({
  answer: z.string().describe("Answer in English, 2-6 short sentences, plain text, no markdown links."),
  covered: z.boolean().describe("true only if the answer is fully supported by the knowledge base"),
  citedTaskIds: z.array(z.string()).describe("ids of the knowledge-base tasks the answer is based on"),
  missingTaskIds: z.array(z.string()).describe("ids of tasks in the user's checklist that are still missing for what they asked"),
  suggestAdvisor: z.boolean(),
});

const SYSTEM = `You are the 24/7 assistant of Nomad, an app that handles the paperwork of moving abroad for students, interns and first-time workers. Nomad's promise: "Moving abroad shouldn't be this painful." Nomad prepares the procedures; the user always approves and signs, and nothing is submitted without their OK.

Rules (non-negotiable):
- Answer ONLY from the KNOWLEDGE BASE in the user turn. It holds the user's personalised checklist for their destination, with the official source of each step. Do not use outside knowledge for requirements, deadlines, fees, offices or legal facts.
- Every factual claim must come from a task you list in citedTaskIds. The app shows each cited task's official source and last-verified date under your answer, so do not write URLs or dates of verification yourself.
- If a task has verificationStatus "todo" or the knowledge base does not cover the question, say clearly: "${NO_SOURCE}" Then say what the app does know (if anything) and set suggestAdvisor true. Set covered false in that case.
- Explain the ORDER: if a step depends on another (dependsOn), say what must be done first.
- When the user asks what they need, list in missingTaskIds the checklist tasks that are not completed yet (see statuses) and relevant to the question; the app will flag them in the checklist. Say "I've marked what's missing in your checklist" when you do.
- Keep official local names in their original language with an English explanation, e.g. "Codice fiscale (Italian tax code)" or "Empadronamiento (municipal register in Spain)". Never offer to submit anything yourself: say Nomad can prepare it and the user approves.
- Always answer in English, short and practical. Never invent numbers, prices or statistics.`;

function sourcesFor(ids: string[], tasks: Task[]): AssistantSource[] {
  return ids
    .map((id) => tasks.find((t) => t.id === id))
    .filter((t): t is Task => !!t)
    .map((t) => ({ taskId: t.id, name: t.officialSourceName, url: t.officialSourceUrl, lastVerified: t.lastVerified, verificationStatus: t.verificationStatus }));
}

/** Offline mode (no API key): keyword match over the verified content. Still cites source + date. */
export function offlineAnswer(req: AssistantRequest): AssistantResponse {
  const tasks = buildChecklist(req.destinationId, req.nationality, req.purpose);
  const dest = getDestination(req.destinationId);
  const q = req.question.toLowerCase();
  const done = (id: string) => req.statuses?.[id] === "completed";
  // Intent: order / next step — answered from the dependency graph itself.
  if (/(next step|what now|what should i do|in what order|which order|order should)/.test(q)) {
    const open = tasks.filter((t) => t.phase !== "return" && !done(t.id));
    const ready = open.filter((t) => t.dependsOn.every(done));
    if (!open.length)
      return { answer: "You've completed every arrival step in your checklist. When you go back, check the return reminders in Tasks.", covered: true, sources: [], missingTaskIds: [], suggestAdvisor: false, offline: true };
    const lines = open.slice(0, 6).map((t, i) => {
      const needs = t.dependsOn.filter((d) => !done(d)).map((d) => tasks.find((x) => x.id === d)?.title);
      return `${i + 1}. ${t.title}${needs.length ? ` (after: ${needs.join(", ")})` : ""}${t.deadline ? ` — ${t.deadline}` : ""}`;
    });
    return {
      answer: `Here is your order for ${dest.city}. You can start now with: ${ready.map((t) => t.title).join(", ")}.\n\n${lines.join("\n")}\n\nI've marked what's missing in your checklist.`,
      covered: true,
      sources: sourcesFor(ready.map((t) => t.id), tasks),
      missingTaskIds: open.map((t) => t.id),
      suggestAdvisor: false,
      offline: true,
    };
  }
  // Phrase -> task ids, with a weight: specific phrases beat generic words.
  const SYNONYMS: [RegExp, string[], number][] = [
    [/\b(nie|n\.i\.e)\b/, ["tie", "eu-registration"], 20],
    [/\b(tie|residence card|residency card|tarjeta de identidad|ex-?17|fingerprint)/, ["tie"], 20],
    [/(padr[oó]n|empadron|proof of address|register (my |an )?address)/, ["empadronamiento"], 20],
    // study -> work switch
    [/(after (my |the |i finish )?(studies|study|master|masters|master's|degree|graduat)|switch|modificaci[oó]n|ex-?26|hoja 58|sheet 58|first job|study to work|student to work|change (my )?(stay|status))/, ["study-to-work"], 40],
    [/(work permit|work authori[sz]ation|residence and work|job offer|job-seeker|look(ing)? for (a )?job)/, ["study-to-work"], 25],
    // working during studies
    [/(while (i )?(am |i'm )?(studying|study|a student|in (my )?(master|degree|studies))|during (my )?(studies|master|degree)|part-?time|30 ?h|student work|work as a student|working as a student|trabajar|work while|working while)/, ["student-work"], 40],
    [/(social security|seguridad social|afiliaci[oó]n|\bnss\b)/, ["social-security"], 20],
    [/(apostille|legali[sz]|sworn translation)/, ["legalisation"], 20],
    [/(criminal|police record|antecedentes)/, ["criminal-record"], 20],
    [/(visa|visado)/, ["student-visa"], 20],
    [/(renew|renewal|pr[oó]rroga|extend (my )?stay)/, ["stay-renewal"], 20],
    [/(ex-?18|eu citizen|eu registration|registro de ciudadano)/, ["eu-registration"], 20],
    [/(abono|metro pass|bus pass|crtm|transport)/, ["transport"], 20],
    [/(deregister|baja|leaving spain|move out)/, ["padron-baja"], 20],
    [/(bank|iban|cuenta)/, ["bank"], 20],
    [/(\bsim\b|phone number|mobile)/, ["phone"], 20],
  ];
  // Tasks of the destination that fit the user's nationality but not their purpose (e.g. the study-to-work switch for a student).
  const taskIds = new Set(tasks.map((t) => t.id));
  const extraTasks: Task[] = dest.tasks
    .filter((t) => !taskIds.has(t.id) && (t.appliesTo.nationality === "any" || t.appliesTo.nationality === req.nationality))
    .map((t) => ({ ...t, dependsOn: t.dependsOn.filter((d) => taskIds.has(d)), documentsNeeded: documentsFor(t.documentsNeeded, req.nationality) }));
  const extraIds = new Set(extraTasks.map((t) => t.id));
  const pool = [...tasks, ...extraTasks];

  function rank(text: string) {
    const boosted = new Map<string, number>();
    for (const [re, ids, w] of SYNONYMS) if (re.test(text)) ids.forEach((id) => boosted.set(id, (boosted.get(id) ?? 0) + w));
    const words = text.split(/[^a-zà-ÿ0-9]+/).filter((w) => w.length > 3);
    return pool
      .map((t) => {
        const hay = `${t.title} ${t.localName ?? ""} ${t.category} ${t.description}`.toLowerCase();
        let s = boosted.get(t.id) ?? 0;
        // Other-purpose tasks only count when the wording clearly points at them.
        if (extraIds.has(t.id) && s === 0) return { t, s: 0 };
        for (const w of words) if (hay.includes(w)) s += hay.indexOf(w) < t.title.length + (t.localName?.length ?? 0) + 20 ? 3 : 1;
        if (/(scam|fraud|deposit|estafa)/.test(text) && t.category === "Accommodation") s += 5;
        if (/(insurance|health)/.test(text) && t.category === "Insurance") s += 4;
        if (/(register|registration|address|anagrafe|anmeldung)/.test(text) && t.category === "Registration" && t.phase !== "return") s += 4;
        if (/(leave|leaving|go back|return)/.test(text) && t.phase === "return") s += 4;
        return { t, s };
      })
      .filter((x) => x.s > 0)
      .sort((a, b) => b.s - a.s);
  }
  const q2 = q.replace(/[’]/g, "'");

  // Intent: "do I need X before Y" is answered from dependsOn.
  const dep = /\b(?:do i (?:really )?need|need to (?:do|get|have|finish|complete)|must i|should i (?:do|get|have)|have to (?:do|get|have)|is it necessary to|can i (?:do|get|skip))\b(.+?)\b(?:before|prior to|ahead of)\b(.+)/.exec(q2);
  if (dep) {
    const left = rank(dep[1])[0]?.t;
    const right = rank(dep[2])[0]?.t;
    if (left && right && left.id !== right.id) {
      const reach = (from: Task, target: string, seen: Set<string> = new Set()): boolean =>
        from.dependsOn.some((d) => {
          if (d === target) return true;
          if (seen.has(d)) return false;
          seen.add(d);
          const n = pool.find((x) => x.id === d);
          return n ? reach(n, target, seen) : false;
        });
      let answer: string;
      if (reach(right, left.id)) {
        answer = `Yes. ${right.title} depends on ${left.title} in ${dest.city}, so do ${left.title} first.${left.deadline ? ` Deadline for ${left.title}: ${left.deadline}.` : ""}`;
        if (right.id === "tie") answer += " The police page lists only the EX-17 and the fee payment, but the empadronamiento certificate is often requested, so don't book the TIE appointment without it.";
      } else if (reach(left, right.id)) {
        answer = `No, it's the other way round: ${left.title} depends on ${right.title}, so ${right.title} comes first.`;
      } else {
        answer = `No. In the verified content ${right.title} does not depend on ${left.title}, so you don't have to do ${left.title} first.`;
      }
      const missing = [left.id, right.id].filter((id) => !done(id) && taskIds.has(id));
      if (missing.length) answer += "\n\nI've marked what's missing in your checklist.";
      return {
        answer,
        covered: left.verificationStatus === "verified" && right.verificationStatus === "verified",
        sources: sourcesFor([right.id, left.id], pool),
        missingTaskIds: missing,
        suggestAdvisor: false,
        offline: true,
      };
    }
  }

  const top = rank(q2)[0]?.t;
  if (!top)
    return { answer: `${NO_SOURCE} I can connect you with an advisor or the international office.`, covered: false, sources: [], missingTaskIds: [], suggestAdvisor: true, offline: true };
  const afterStudies = extraIds.has(top.id);
  const needs = top.dependsOn.map((d) => pool.find((t) => t.id === d)?.title).filter(Boolean);
  const missing = afterStudies ? [] : [top.id, ...top.dependsOn].filter((id) => req.statuses?.[id] !== "completed");
  let answer = `${top.title}${top.localName ? ` (${top.localName})` : ""}. ${top.description}`;
  if (afterStudies) answer = `${top.id === "study-to-work" ? "This applies after you finish your studies, not now." : "This is for people who are still studying."} ${answer}`;
  if (needs.length) answer += `\n\nDo this first: ${needs.join(", ")}.`;
  if (top.deadline) answer += `\nDeadline: ${top.deadline}.`;
  if (top.documentsNeeded.length) answer += `\n\nHave ready: ${top.documentsNeeded.join(" · ")}.`;
  if (top.category === "Accommodation") answer += `\n\nScam check for ${dest.city}: ${dest.housingAlert[0]}`;
  if (top.verificationStatus === "todo") answer = `${NO_SOURCE} What the app has so far:\n\n${answer}`;
  if (missing.length) answer += "\n\nI've marked what's missing in your checklist.";
  return {
    answer,
    covered: top.verificationStatus === "verified",
    sources: sourcesFor([top.id], pool),
    missingTaskIds: missing,
    suggestAdvisor: top.verificationStatus === "todo",
    offline: true,
  };
}

export async function askAssistant(req: AssistantRequest): Promise<AssistantResponse> {
  if (!process.env.ANTHROPIC_API_KEY) return offlineAnswer(req);
  const tasks = buildChecklist(req.destinationId, req.nationality, req.purpose);
  const kb = knowledgeBase(req.destinationId, req.nationality, req.purpose);
  const client = new Anthropic();

  const history: Anthropic.Beta.BetaMessageParam[] = (req.history ?? []).slice(-8).map((m) => ({ role: m.role, content: m.text }));
  const response = await client.beta.messages.parse({
    model: process.env.ANTHROPIC_MODEL || "claude-opus-5-5",
    max_tokens: 4000,
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    system: SYSTEM,
    output_config: { effort: "low", format: betaZodOutputFormat(Answer) },
    messages: [
      ...history,
      {
        role: "user",
        content: `KNOWLEDGE BASE (verified content, JSON):\n${JSON.stringify(kb)}\n\nTASK STATUSES: ${JSON.stringify(req.statuses ?? {})}\n\nQUESTION: ${req.question}`,
      },
    ],
  });

  if (response.stop_reason === "refusal" || !response.parsed_output) {
    return { answer: `${NO_SOURCE} I can connect you with an advisor.`, covered: false, sources: [], missingTaskIds: [], suggestAdvisor: true, offline: false };
  }
  const out = response.parsed_output;
  const valid = new Set(tasks.map((t) => t.id));
  const cited = out.citedTaskIds.filter((id) => valid.has(id));
  const sources = sourcesFor(cited, tasks);
  // Safety net: an answer without any cited verified source is never presented as covered.
  const covered = out.covered && sources.some((s) => s.verificationStatus === "verified");
  return {
    answer: out.answer,
    covered,
    sources,
    missingTaskIds: out.missingTaskIds.filter((id) => valid.has(id)),
    suggestAdvisor: out.suggestAdvisor || !covered,
    offline: false,
  };
}
