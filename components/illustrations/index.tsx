import type { ComponentType } from "react";
import type { IllProps } from "./kit";
import { ApprovedStamp, BankCard, Company, Contract, Documents, HealthCard, Keys, MadridSkyline, Mentors, MetroCard, Padron, Passport, PhoneSim, PlaneRoute, ResidenceCard, SocialSecurity, University, Visa } from "./objects";

export { HeroScene } from "./scenes";
export { FaceAvatar, FACES, FACE_COUNT } from "./faces";
export type { IllProps } from "./kit";
export { ApprovedStamp, BankCard, Company, Contract, Documents, HealthCard, Keys, MadridSkyline, Mentors, MetroCard, Padron, Passport, PhoneSim, PlaneRoute, ResidenceCard, SocialSecurity, University, Visa };

export type IllustrationName =
  | "passport" | "visa" | "residence-card" | "padron" | "keys" | "bank-card" | "phone" | "metro" | "health" | "contract"
  | "social-security" | "documents" | "approved" | "mentors" | "university" | "company" | "plane" | "madrid";

/** Name -> component. Every component takes `{ size?, className?, title? }`. */
export const ILLUSTRATIONS: Record<IllustrationName, ComponentType<IllProps>> = {
  passport: Passport,
  visa: Visa,
  "residence-card": ResidenceCard,
  padron: Padron,
  keys: Keys,
  "bank-card": BankCard,
  phone: PhoneSim,
  metro: MetroCard,
  health: HealthCard,
  contract: Contract,
  "social-security": SocialSecurity,
  documents: Documents,
  approved: ApprovedStamp,
  mentors: Mentors,
  university: University,
  company: Company,
  plane: PlaneRoute,
  madrid: MadridSkyline,
};

const BY_ID: Record<string, IllustrationName> = {
  "student-visa": "visa",
  "health-insurance": "health",
  "criminal-record": "documents",
  legalisation: "documents",
  accommodation: "keys",
  empadronamiento: "padron",
  "padron-baja": "padron",
  tie: "residence-card",
  "eu-registration": "residence-card",
  "stay-renewal": "residence-card",
  bank: "bank-card",
  phone: "phone",
  transport: "metro",
  "student-work": "contract",
  "study-to-work": "contract",
  "social-security": "social-security",
};

const BY_CATEGORY: Record<string, IllustrationName> = {
  Insurance: "health",
  Bank: "bank-card",
  Registration: "padron",
  Accommodation: "keys",
  Documents: "documents",
  Visa: "visa",
  "Tax ID": "documents",
  Phone: "phone",
  "Social security": "social-security",
  Transport: "metro",
  Leisure: "plane",
  Travel: "plane",
  Residence: "residence-card",
  "Work permit": "contract",
};

export function illustrationNameForTask(task: string | { id?: string; category?: string } | null | undefined): IllustrationName {
  if (!task) return "documents";
  const id = typeof task === "string" ? task : task.id;
  const cat = typeof task === "string" ? undefined : task.category;
  return (id && BY_ID[id]) || (cat && BY_CATEGORY[cat]) || (typeof task === "string" && BY_CATEGORY[task]) || "documents";
}

/** The illustration component for a task (by id first, then category). Render: `const Art = illustrationForTask(task); <Art size={64} />` */
export function illustrationForTask(task: string | { id?: string; category?: string } | null | undefined): ComponentType<IllProps> {
  return ILLUSTRATIONS[illustrationNameForTask(task)];
}

/** Illustration on a soft tinted disc: the replacement for icon-in-a-box in rows and headers. */
export function IllustrationTile({ name, task, size = 64, className = "" }: { name?: IllustrationName; task?: Parameters<typeof illustrationForTask>[0]; size?: number; className?: string }) {
  const Art = name ? ILLUSTRATIONS[name] : illustrationForTask(task);
  return (
    <span className={`relative grid shrink-0 place-items-center rounded-[28%] bg-gradient-to-br from-accent-soft to-sunk ${className}`} style={{ width: size, height: size }}>
      <Art size={Math.round(size * 0.92)} />
    </span>
  );
}
