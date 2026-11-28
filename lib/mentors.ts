import type { Task, TaskStatus, UserProfile } from "./types";

export interface MentorProc {
  id: string;
  label: string;
  when: string; // e.g. "Oct 2025"
}

export interface Mentor {
  id: string;
  name: string;
  nationalityLabel: string;
  country: string;
  destinationId: string;
  city: string;
  university: string;
  move: string;
  purpose: "study" | "work";
  procedures: MentorProc[];
  languages: string[];
  response: string;
  bio: string;
}

/** Fictional mentors for the demo. Names and stories are invented. */
export const mentors: Mentor[] = [
  {
    id: "camila-herrera",
    name: "Camila Herrera",
    nationalityLabel: "Mexican",
    country: "Mexico",
    destinationId: "madrid",
    city: "Madrid",
    university: "Universidad Pontificia Comillas – ICAI",
    move: "Mexico → Madrid, Master's at Comillas ICAI, 2025",
    purpose: "study",
    procedures: [
      { id: "student-visa", label: "Student visa", when: "Jun 2025" },
      { id: "empadronamiento", label: "Empadronamiento", when: "Sep 2025" },
      { id: "tie", label: "TIE", when: "Oct 2025" },
      { id: "bank", label: "Bank account", when: "Sep 2025" },
    ],
    languages: ["Spanish", "English"],
    response: "Replies within a few hours",
    bio: "Second-year Master's student. I did the visa at the Mexican consulate and the TIE with no agency. Happy to share what I would do differently.",
  },
  {
    id: "rohan-mehta",
    name: "Rohan Mehta",
    nationalityLabel: "Indian",
    country: "India",
    destinationId: "madrid",
    city: "Madrid",
    university: "IE University",
    move: "India → Madrid, Master's at IE University, 2025",
    purpose: "study",
    procedures: [
      { id: "student-visa", label: "Student visa", when: "Jul 2025" },
      { id: "health-insurance", label: "Health insurance", when: "Jul 2025" },
      { id: "tie", label: "TIE", when: "Oct 2025" },
      { id: "bank", label: "Bank account", when: "Oct 2025" },
    ],
    languages: ["English", "Hindi", "Basic Spanish"],
    response: "Replies within a day",
    bio: "Moved with a flat found from India, so I know the deposit traps. Can walk you through the VFS visa steps and the first month in Madrid.",
  },
  {
    id: "li-na-zhou",
    name: "Li Na Zhou",
    nationalityLabel: "Chinese",
    country: "China",
    destinationId: "madrid",
    city: "Madrid",
    university: "Universidad Politécnica de Madrid",
    move: "China → Madrid, Master's at UPM, 2024; first job 2026",
    purpose: "work",
    procedures: [
      { id: "tie", label: "TIE", when: "Nov 2024" },
      { id: "empadronamiento", label: "Empadronamiento", when: "Oct 2024" },
      { id: "study-to-work", label: "Study-to-work switch", when: "Jul 2026" },
      { id: "social-security", label: "Social Security number", when: "Aug 2026" },
    ],
    languages: ["Mandarin", "English", "Spanish"],
    response: "Replies within a day",
    bio: "Finished my Master's and switched to a work permit with my first employer. I can tell you which documents my company asked for and how long each step took.",
  },
  {
    id: "santiago-pardo",
    name: "Santiago Pardo",
    nationalityLabel: "Colombian",
    country: "Colombia",
    destinationId: "madrid",
    city: "Madrid",
    university: "Universidad Carlos III de Madrid",
    move: "Colombia → Madrid, Master's at UC3M, 2025",
    purpose: "study",
    procedures: [
      { id: "criminal-record", label: "Criminal record + legalisation", when: "May 2025" },
      { id: "student-visa", label: "Student visa", when: "Jun 2025" },
      { id: "empadronamiento", label: "Empadronamiento", when: "Sep 2025" },
      { id: "tie", label: "TIE", when: "Oct 2025" },
    ],
    languages: ["Spanish", "English"],
    response: "Replies within a day",
    bio: "The apostille and criminal record took me longest. Ask me about order of steps before you book anything non-refundable.",
  },
  {
    id: "aisha-bello",
    name: "Aisha Bello",
    nationalityLabel: "Nigerian",
    country: "Nigeria",
    destinationId: "madrid",
    city: "Madrid",
    university: "Universidad Pontificia Comillas – ICAI",
    move: "Nigeria → Madrid, Master's at Comillas ICAI, 2025",
    purpose: "study",
    procedures: [
      { id: "student-visa", label: "Student visa", when: "Aug 2025" },
      { id: "accommodation", label: "Flat search", when: "Aug 2025" },
      { id: "empadronamiento", label: "Empadronamiento", when: "Sep 2025" },
      { id: "tie", label: "TIE", when: "Oct 2025" },
    ],
    languages: ["English", "Yoruba", "Basic Spanish"],
    response: "Replies within a few hours",
    bio: "I arrived late and still made the TIE window. Happy to help you plan the first 30 days after landing.",
  },
  {
    id: "daniela-rojas",
    name: "Daniela Rojas",
    nationalityLabel: "Argentine",
    country: "Argentina",
    destinationId: "madrid",
    city: "Madrid",
    university: "Universidad Autónoma de Madrid",
    move: "Argentina → Madrid, Master's at UAM, 2024",
    purpose: "study",
    procedures: [
      { id: "student-visa", label: "Student visa", when: "Jul 2024" },
      { id: "tie", label: "TIE", when: "Oct 2024" },
      { id: "stay-renewal", label: "Stay renewal", when: "Sep 2025" },
      { id: "bank", label: "Bank account", when: "Oct 2024" },
    ],
    languages: ["Spanish", "English"],
    response: "Replies within two days",
    bio: "I have renewed my student stay once, so I can tell you what the second year looks like.",
  },
  {
    id: "mariana-souza",
    name: "Mariana Souza",
    nationalityLabel: "Brazilian",
    country: "Brazil",
    destinationId: "madrid",
    city: "Madrid",
    university: "Universidad Pontificia Comillas – ICAI",
    move: "Brazil → Madrid, Master's at Comillas ICAI, 2024; first job 2026",
    purpose: "work",
    procedures: [
      { id: "tie", label: "TIE", when: "Oct 2024" },
      { id: "study-to-work", label: "Study-to-work switch", when: "Jun 2026" },
      { id: "social-security", label: "Social Security number", when: "Jul 2026" },
    ],
    languages: ["Portuguese", "Spanish", "English"],
    response: "Replies within a day",
    bio: "Switched from student to worker after my Master's. Ask me what HR needs from you and when to start.",
  },
  {
    id: "valeria-quispe",
    name: "Valeria Quispe",
    nationalityLabel: "Peruvian",
    country: "Peru",
    destinationId: "madrid",
    city: "Madrid",
    university: "Universidad Carlos III de Madrid",
    move: "Peru → Madrid, Master's at UC3M, 2025",
    purpose: "study",
    procedures: [
      { id: "student-visa", label: "Student visa", when: "Jun 2025" },
      { id: "empadronamiento", label: "Empadronamiento", when: "Sep 2025" },
      { id: "tie", label: "TIE", when: "Nov 2025" },
      { id: "phone", label: "Phone plan", when: "Sep 2025" },
    ],
    languages: ["Spanish", "English", "Quechua"],
    response: "Replies within a day",
    bio: "My TIE appointment was in November because of the queue. I can share how I found slots.",
  },
  {
    id: "arjun-nair",
    name: "Arjun Nair",
    nationalityLabel: "Indian",
    country: "India",
    destinationId: "turin",
    city: "Turin",
    university: "Politecnico di Torino",
    move: "India → Turin, Master's at PoliTo, 2025",
    purpose: "study",
    procedures: [
      { id: "student-visa", label: "Study visa", when: "Jul 2025" },
      { id: "permesso", label: "Permesso di soggiorno", when: "Oct 2025" },
      { id: "codice-fiscale", label: "Codice fiscale", when: "Sep 2025" },
    ],
    languages: ["English", "Hindi", "Italian (B1)"],
    response: "Replies within a day",
    bio: "Did the permesso at the post office kit route. Can tell you what the questura appointment really looks like.",
  },
  {
    id: "salma-benali",
    name: "Salma Benali",
    nationalityLabel: "Moroccan",
    country: "Morocco",
    destinationId: "munich",
    city: "Munich",
    university: "Technical University of Munich",
    move: "Morocco → Munich, Master's at TUM, 2025",
    purpose: "study",
    procedures: [
      { id: "student-visa", label: "National visa", when: "Jun 2025" },
      { id: "anmeldung", label: "Anmeldung", when: "Oct 2025" },
      { id: "residence-permit", label: "Residence permit", when: "Nov 2025" },
    ],
    languages: ["French", "Arabic", "English", "German (B1)"],
    response: "Replies within two days",
    bio: "The Munich flat market is hard; I can share what worked for the Anmeldung and the blocked account.",
  },
];

export function getMentor(id: string): Mentor | undefined {
  return mentors.find((m) => m.id === id);
}

export function firstName(m: Mentor): string {
  return m.name.split(" ")[0];
}

const STOP = new Set(["universidad", "university", "universita", "pontificia", "technical", "politecnico", "madrid", "de", "di", "the"]);
function institutionTokens(s: string): string[] {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length > 3 && !STOP.has(w));
}

/** Natural per-procedure phrasing for match reasons ("Got the TIE in Oct 2025"). Neutral wording, no pronouns. */
export function doneAs(p: MentorProc): string {
  const w = p.when;
  switch (p.id) {
    case "student-visa": return `Got the student visa in ${w}`;
    case "health-insurance": return `Sorted health insurance in ${w}`;
    case "criminal-record": return `Did the criminal record and legalisation in ${w}`;
    case "legalisation": return `Legalised documents in ${w}`;
    case "accommodation": return `Found a flat in ${w}`;
    case "empadronamiento": return `Registered on the padrón in ${w}`;
    case "tie": return `Got the TIE in ${w}`;
    case "eu-registration": return `Registered as an EU citizen in ${w}`;
    case "bank": return `Opened a bank account in ${w}`;
    case "phone": return `Set up a phone plan in ${w}`;
    case "transport": return `Got a transport pass in ${w}`;
    case "student-work": return `Started student work in ${w}`;
    case "stay-renewal": return `Renewed the student stay in ${w}`;
    case "study-to-work": return `Switched from student to work permit in ${w}`;
    case "social-security": return `Got a Social Security number in ${w}`;
    case "padron-baja": return `Deregistered from the padrón in ${w}`;
    default: return `${p.label} done in ${w}`;
  }
}

export interface MentorMatch {
  mentor: Mentor;
  score: number;
  reasons: string[];
}

/** Rank mentors for a profile: same passport > same city > same institution > same purpose. */
export function rankMentors(profile: UserProfile | null, checklist: Task[] = [], statuses: Record<string, TaskStatus> = {}): MentorMatch[] {
  const mine = profile ? institutionTokens(profile.institution) : [];
  const out = mentors.map((mentor) => {
    const reasons: string[] = [];
    let score = 0;
    if (profile) {
      const sameCountry = profile.nationalityLabel.toLowerCase() === mentor.nationalityLabel.toLowerCase() || profile.passport.toLowerCase().includes(mentor.country.toLowerCase());
      if (sameCountry) {
        score += 100;
        reasons.push("Same passport");
      }
      if (profile.destinationId === mentor.destinationId) {
        score += 40;
        reasons.push("Same city");
      }
      const theirs = institutionTokens(mentor.university);
      if (mine.some((t) => theirs.includes(t))) {
        score += 20;
        reasons.push("Same university");
      }
      const myPurpose = profile.purpose === "work" ? "work" : "study";
      if (myPurpose === mentor.purpose) {
        score += 5;
        reasons.push(myPurpose === "work" ? "Same path: study to work" : "Same purpose: study");
      }
      const ids = new Set(checklist.map((t) => t.id));
      const open = mentor.procedures.filter((p) => ids.has(p.id) && statuses[p.id] !== "completed");
      const shared = open[0] ?? mentor.procedures.filter((p) => ids.has(p.id))[0];
      if (shared) {
        score += 3;
        reasons.push(doneAs(shared));
      }
    }
    return { mentor, score, reasons };
  });
  return out.sort((a, b) => b.score - a.score || a.mentor.name.localeCompare(b.mentor.name));
}

export function defaultIntro(profile: UserProfile | null, m: Mentor): string {
  const me = profile?.name.split(" ")[0] ?? "there";
  const dest = profile ? profile.destinationId : m.destinationId;
  const city = dest === m.destinationId ? m.city : "my new city";
  const tail = profile ? ` I'm coming from the same country as you and moving to ${city}${profile.institution ? ` for ${profile.institution}` : ""}.` : "";
  return `Hi ${firstName(m)}, I'm ${me}.${tail} Nomad matched us and I'd love to hear what you'd do differently on the paperwork. Could I ask you a couple of questions?`;
}
