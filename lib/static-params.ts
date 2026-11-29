import { destinations } from "./content";
import { mentors } from "./mentors";

/** Ids used by generateStaticParams of the dynamic routes (static export on GitHub Pages). */
export const taskIds = (): string[] => [...new Set(destinations.flatMap((d) => d.tasks.map((t) => t.id)))];
export const mentorIds = (): string[] => mentors.map((m) => m.id);
// Seeded thread ids from lib/chats.ts (threadsFor) plus one mentor thread per mentor.
export const SEEDED_THREAD_IDS = ["intl-office", "accommodation", "jobs", "students", "advisor"];
// `expert-<taskId>` is the thread with the Nomad expert of a procedure (lib/expert-messages).
export const threadIds = (): string[] => [...SEEDED_THREAD_IDS, ...mentors.map((m) => `mentor-${m.id}`), ...taskIds().map((id) => `expert-${id}`)];
