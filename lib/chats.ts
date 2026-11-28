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
export function mentorReply(text: string, m: Mentor, first = false): string {
  const t = text.toLowerCase();
  const n = firstName(m);
  const did = (id: string) => m.procedures.find((p) => p.id === id);
  const list = m.procedures.map((p) => p.label.toLowerCase()).join(", ");
  const sign = ` — ${n}`;

  // First message: a greeting that references the shared move, not an answer.
  if (first || /nomad matched us|couple of questions/.test(t))
    return `Hi, nice to meet you. I'm ${n}: ${m.move}. I went through ${list}, so we are in the same boat. Ask me anything about those; tell me where you are now and what worries you most, and I'll start there.${sign}`;

  if (/study.?to.?work|work permit|job|employer|hr|contract|ex-?26|ex-?10/.test(t)) {
    const p = did("study-to-work");
    return p
      ? `I did the study-to-work switch in ${p.when}. The key was starting with the employer: HR needs the signed contract and your documents before the file can go in, and the filing window is tied to when your student stay ends. Check the exact form, fee and deadline on the official source in your Nomad checklist. Then ask me anything about the order of steps.${sign}`
      : `I haven't done the switch to a work permit myself (I did ${list}), so I won't guess. The Nomad checklist has the study-to-work step with its official source and date, and the verified assistant can answer from it (/chat/assistant).${sign}`;
  }
  if (/tie|huella|fingerprint|cita|appointment/.test(t)) {
    const p = did("tie");
    return p
      ? `On the TIE (I got mine in ${p.when}): book the cita previa for the fingerprints (toma de huellas) as soon as you have your empadronamiento. Bring the EX-17 form, the Modelo 790 código 012 receipt, passport, photo and your enrolment letter. Slots go fast, so check early in the morning. Confirm the current list on the official page in the app.${sign}`
      : `I haven't done the TIE myself. The checklist step has the form (EX-17), the fee (Modelo 790 código 012) and the official source; the verified assistant can walk you through it (/chat/assistant).${sign}`;
  }
  if (/padr[oó]n|empadron/.test(t)) {
    const p = did("empadronamiento");
    return p
      ? `I registered on the padrón in ${p.when}. You need a rental contract or a letter from the landlord, plus passport, and you book at your district's Oficina de Atención al Ciudadano. Some landlords say they can't register you, but they have to allow it, so ask in writing before signing.${sign}`
      : `The padrón wasn't one of my steps, so I'd rather not guess. Your checklist has empadronamiento with its official source and date.${sign}`;
  }
  if (/bank|banco|account|iban|santander|bbva/.test(t)) {
    const p = did("bank");
    return p
      ? `I opened my account in ${p.when}. Go with passport, admission letter and ideally your NIE/TIE receipt. Some banks open a non-resident account on a passport alone and convert it later. Compare monthly fees: several have free student accounts.${sign}`
      : `I didn't open a Spanish bank account as one of my steps, so I can't tell you what worked. The checklist lists what banks usually ask for.${sign}`;
  }
  if (/flat|piso|room|deposit|fianza|scam|rent|landlord|airbnb|housing|accommodation/.test(t)) {
    const p = did("accommodation");
    return `${p ? `I found my flat in ${p.when}. ` : ""}Never pay a deposit before a live viewing (video is fine) and a signed contract. A normal deposit in Spain is one or two months, and it should appear in the contract. If the "owner" is abroad and asks for a transfer first, walk away. Paste a listing here and I'll tell you what looks off.${sign}`;
  }
  if (/visa|consulate|vfs|apostille|criminal/.test(t)) {
    const p = did("student-visa");
    return p
      ? `I got my student visa in ${p.when}. Start with the criminal record and legalisation as early as you can: they take the longest and can't be rushed. Then book the consulate appointment. Check each requirement on the official source in your checklist.${sign}`
      : `The visa wasn't one of my steps. The checklist has it with the official source and last-verified date.${sign}`;
  }
  if (/social security|seguridad social|niss/.test(t)) {
    const p = did("social-security");
    if (p) return `I got my Social Security number in ${p.when}, after the work permit came through; the company registered me. Confirm the steps on the official source in your checklist.${sign}`;
  }
  return `That one is outside what I went through (${list}), so I'd rather not guess. The Nomad verified assistant answers with an official source and date (/chat/assistant). If it's still unclear, tell me where you're stuck and I'll share what I did.${sign}`;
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
export function scheduleReply(userText: string, mentorId: string, delayMs = 3500, first = false): { at: number; text: string } | undefined {
  const m = getMentor(mentorId);
  if (!m) return undefined;
  return { at: Date.now() + delayMs, text: mentorReply(userText, m, first) };
}
