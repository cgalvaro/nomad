import type { Destination } from "./types";
import { firstName, getMentor, type Mentor } from "./mentors";
import type { MentorThread } from "./b2b";

export type ChatFilter = "All" | "Mentors" | "Uni" | "City" | "Work";

export interface Thread {
  id: string;
  name: string;
  role: string;
  group: Exclude<ChatFilter, "All">;
  time: string;
  unread?: number;
  messages: { from: "them" | "me"; text: string }[];
}

/** Sample conversations (fictional, for the demo). Mentor threads live in lib/b2b storage. */
export function threadsFor(d: Destination, institution: string): Thread[] {
  const italy = d.country === "Italy";
  const spain = d.country === "Spain";
  return [
    {
      id: "intl-office",
      name: "International Office",
      role: institution,
      group: "Uni",
      time: "09:12",
      unread: 1,
      messages: [
        { from: "them", text: `Welcome to ${d.city}! Please check in with us during your first week with your passport or ID and your admission letter.` },
        { from: "me", text: "Thanks! Can I book the check-in online?" },
        { from: "them", text: "Yes, through the student portal. If you get stuck, reply here." },
      ],
    },
    {
      id: "accommodation",
      name: "Housing desk",
      role: "Accommodation",
      group: "City",
      time: "Mon",
      messages: [
        { from: "them", text: "I saw you're looking for a room. Before you pay anything, go through the scam checklist in the app." },
        { from: "me", text: "Someone asked me for the deposit before a viewing…" },
        { from: "them", text: "That's a red flag. Ask for a live video viewing and a contract first." },
      ],
    },
    {
      id: "jobs",
      name: `${d.city} job board`,
      role: "Part-time jobs & internships",
      group: "Work",
      time: "Sun",
      messages: [
        {
          from: "them",
          text: spain
            ? "New this week: 3 student jobs and 1 internship. If you are on a student stay, check your work-hours limit before accepting."
            : "New this week: 3 student jobs and 1 internship. Check the requirements for your nationality before applying.",
        },
      ],
    },
    {
      id: "students",
      name: italy && d.id === "turin" ? "PoliTo Students" : "Incoming students",
      role: "Community",
      group: "Uni",
      time: "Sat",
      messages: [
        { from: "them", text: "Welcome drinks on Friday at 19:00." },
        { from: "them", text: "Which insurance did people choose? Share your experience here." },
      ],
    },
    {
      id: "advisor",
      name: "Paperwork advisor",
      role: "Partner advisor",
      group: "Work",
      time: "Fri",
      messages: italy
        ? [
            { from: "them", text: "For the permesso di soggiorno, keep your codice fiscale certificate with your other documents; I can review your file before the appointment." },
            { from: "me", text: "Great, thanks." },
          ]
        : [{ from: "them", text: "I can review your documents before your appointment. Send me what you have." }],
    },
  ];
}

/** Scripted, keyword-based mentor reply. Honest: it is simulated and says to confirm with official sources. */
export function mentorReply(text: string, m: Mentor): string {
  const t = text.toLowerCase();
  const n = firstName(m);
  if (/\btie\b|huella|fingerprint|cita|appointment/.test(t))
    return `On the TIE: book the cita previa for the fingerprints (toma de huellas) as soon as you have your empadronamiento. Bring the EX-17 form, the Modelo 790 código 012 receipt, passport, photo and your enrolment letter. In my case it was ${m.procedures.find((p) => p.id === "tie")?.when ?? "a few weeks after arrival"}. Slots go fast, so check early in the morning. Confirm the current list on the official page in the app. — ${n}`;
  if (/padr[oó]n|empadron/.test(t))
    return `For the padrón you need a rental contract or a letter from your landlord, plus passport. Book at your district's Oficina de Atención al Ciudadano. Many landlords say they can't register you, but they have to allow it, so ask in writing before signing. — ${n}`;
  if (/bank|banco|account|iban|santander|bbva/.test(t))
    return `For the bank, go with passport, your admission letter and ideally your NIE/TIE receipt. Some banks open a non-resident account on a passport alone, then convert it later. Compare monthly fees: several have free student accounts under 26. — ${n}`;
  if (/flat|piso|room|deposit|fianza|scam|rent|landlord|airbnb/.test(t))
    return `Never pay a deposit before a live viewing (video is fine) and a signed contract. A normal deposit in Spain is one or two months, and it should appear in the contract. If the "owner" is abroad and asks for a transfer first, walk away. Happy to look at a listing if you paste it. — ${n}`;
  return `Thanks for the question. I haven't hit that exact case, but I'd start with the step in your checklist and check the official source shown there. For a verified answer with a source and date, the Nomad assistant is the fastest route (/chat/assistant). If it's still unclear, tell me where you're stuck and I'll share what I did. — ${n}`;
}

/** Deliver simulated replies whose time has come. Pure: returns the same object when nothing is due. */
export function deliverDue(threads: Record<string, MentorThread>, now = Date.now()): Record<string, MentorThread> {
  let changed = false;
  const next: Record<string, MentorThread> = {};
  for (const [id, t] of Object.entries(threads)) {
    if (t.pending && t.pending.at <= now) {
      changed = true;
      next[id] = {
        ...t,
        pending: undefined,
        unread: t.unread + 1,
        updated: new Date().toISOString(),
        messages: [...t.messages, { from: "them", text: t.pending.text, ts: new Date().toISOString() }],
      };
    } else next[id] = t;
  }
  return changed ? next : threads;
}

/** Build the scripted reply text for a pending message. */
export function scheduleReply(userText: string, mentorId: string, delayMs = 3500): { at: number; text: string } | undefined {
  const m = getMentor(mentorId);
  if (!m) return undefined;
  return { at: Date.now() + delayMs, text: mentorReply(userText, m) };
}
