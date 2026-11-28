"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { ArrowRight } from "lucide-react";
import { AuthShell, FIELD, FormError, LABEL } from "@/components/auth/AuthShell";
import { saveSpaceProfile, spaceInfo, updateSession, useSession } from "@/lib/session";

const SPECIALITIES = [
  { id: "lawyer", label: "Lawyer", role: "Immigration lawyer" },
  { id: "gestor", label: "Gestor", role: "Gestor" },
  { id: "mentor", label: "Mentor", role: "Mentor" },
] as const;

const COPY = {
  university: { title: "Set up your University space", lead: "Three details and your international office is ready.", org: "University", orgPh: "Universidad Pontificia Comillas", role: "International Office" },
  company: { title: "Set up your Company space", lead: "Three details and your HR workspace is ready.", org: "Company", orgPh: "Lumen Labs Madrid", role: "HR director" },
  expert: { title: "Tell us about you", lead: "Two details and your review queue is ready.", org: "", orgPh: "", role: "" },
} as const;

/** Short setup for partner spaces, shown the first time an account enters one. */
export default function Setup() {
  const router = useRouter();
  const { session, ready } = useSession();
  const [org, setOrg] = useState("");
  const [name, setName] = useState("");
  const [role, setRole] = useState("");
  const [count, setCount] = useState("");
  const [spec, setSpec] = useState<(typeof SPECIALITIES)[number]["id"]>("lawyer");
  const [error, setError] = useState("");

  const space = session?.space;
  useEffect(() => {
    if (!ready) return;
    if (!session) router.replace("/signin");
    else if (session.space === "traveller") router.replace("/onboarding");
    else if (!session.needsSetup) router.replace(spaceInfo(session.space).href);
  }, [ready, session, router]);
  useEffect(() => {
    if (session?.userName) setName((n) => n || session.userName);
  }, [session?.userName]);

  if (!session || space === "traveller" || !space || !session.needsSetup) return <div className="min-h-dvh bg-paper" />;
  const c = COPY[space];

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!session || !space) return;
    if (space !== "expert" && org.trim().length < 2) return setError(`Enter the name of your ${c.org.toLowerCase()}.`);
    if (name.trim().length < 2) return setError("Enter your name.");
    const n = count.trim() ? Math.max(0, Math.round(Number(count))) : undefined;
    const orgName = space === "expert" ? "Nomad Expert Console" : org.trim();
    const roleText = space === "expert" ? SPECIALITIES.find((s) => s.id === spec)!.role : role.trim() || c.role;
    const profile = { orgName, userName: name.trim(), role: roleText, ...(space === "company" && n !== undefined && !Number.isNaN(n) ? { foreignEmployees: n } : {}) };
    saveSpaceProfile(session.email, space, profile);
    updateSession({ ...profile, needsSetup: false });
    router.push(spaceInfo(space).href);
  }

  return (
    <AuthShell space={space} back={{ href: "/", label: "Cancel" }}>
      <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: [0.2, 0.7, 0.2, 1] }}>
        <h1 className="display text-[36px] sm:text-[46px]">{c.title}</h1>
        <p className="mt-3 text-[16.5px] text-ink-2">{c.lead}</p>
        <form onSubmit={submit} className="mt-8 space-y-5" noValidate>
          {space !== "expert" && (
            <div>
              <label htmlFor="org" className={LABEL}>
                {c.org} name
              </label>
              <input id="org" className={FIELD} value={org} onChange={(e) => setOrg(e.target.value)} placeholder={c.orgPh} autoComplete="organization" required />
            </div>
          )}
          <div>
            <label htmlFor="name" className={LABEL}>
              Your name
            </label>
            <input id="name" className={FIELD} value={name} onChange={(e) => setName(e.target.value)} placeholder="First and last name" autoComplete="name" required />
          </div>
          {space !== "expert" ? (
            <div>
              <label htmlFor="role" className={LABEL}>
                Your role
              </label>
              <input id="role" className={FIELD} value={role} onChange={(e) => setRole(e.target.value)} placeholder={c.role} autoComplete="organization-title" />
            </div>
          ) : (
            <fieldset>
              <legend className={LABEL}>Speciality</legend>
              <div className="mt-2 grid grid-cols-3 gap-2" role="radiogroup">
                {SPECIALITIES.map((s) => (
                  <button key={s.id} type="button" role="radio" aria-checked={spec === s.id} onClick={() => setSpec(s.id)} className={`rounded-2xl px-4 py-3.5 text-[15px] font-semibold transition ${spec === s.id ? "bg-accent-soft text-ink shadow-[inset_0_0_0_2px_var(--accent)]" : "bg-sunk text-ink-2 hover:bg-hover hover:text-ink"}`}>
                    {s.label}
                  </button>
                ))}
              </div>
            </fieldset>
          )}
          {space === "company" && (
            <div>
              <label htmlFor="count" className={LABEL}>
                Foreign employees today (optional)
              </label>
              <input id="count" type="number" min={0} inputMode="numeric" className={FIELD} value={count} onChange={(e) => setCount(e.target.value)} placeholder="12" />
            </div>
          )}
          <FormError>{error}</FormError>
          <button type="submit" className="btn-primary w-full !py-4 text-[16px]">
            Open my workspace <ArrowRight size={17} />
          </button>
        </form>
      </motion.div>
    </AuthShell>
  );
}
