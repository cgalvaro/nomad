"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { ArrowRight } from "lucide-react";
import { AuthShell, FIELD, FormError, LABEL } from "@/components/auth/AuthShell";
import { saveSpaceProfile, spaceInfo, updateSession, useSession, type MentorOffer, type Session } from "@/lib/session";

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
  if (space === "mentor") return <MentorSetup session={session} />;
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

const OFFERS: { id: MentorOffer; label: string; body: string; role: string }[] = [
  { id: "mentor", label: "Mentor", body: "Guide students who make the move you made.", role: "Mentor" },
  { id: "ambassador", label: "Campus ambassador", body: "Bring students from your campus into Nomad.", role: "Campus ambassador" },
  { id: "both", label: "Both", body: "Guide students and refer them.", role: "Mentor and campus ambassador" },
];
const LANGS = ["Spanish", "English", "French", "Portuguese", "German", "Italian", "Arabic", "Mandarin", "Hindi"];
const YEARS = Array.from({ length: 8 }, (_, i) => String(2026 - i));

/** Setup for the Mentor space: who you are, the move you made, and what you want to do. */
function MentorSetup({ session }: { session: Session }) {
  const router = useRouter();
  const [name, setName] = useState(session.userName);
  const [from, setFrom] = useState("");
  const [city, setCity] = useState("Madrid");
  const [uni, setUni] = useState("");
  const [year, setYear] = useState(YEARS[1]);
  const [langs, setLangs] = useState<string[]>(["English"]);
  const [other, setOther] = useState("");
  const [offer, setOffer] = useState<MentorOffer>("both");
  const [error, setError] = useState("");

  const toggle = (l: string) => setLangs((cur) => (cur.includes(l) ? cur.filter((x) => x !== l) : [...cur, l]));

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (name.trim().length < 2) return setError("Enter your name.");
    if (from.trim().length < 2) return setError("Enter the country you moved from.");
    if (city.trim().length < 2) return setError("Enter the city you moved to.");
    if (uni.trim().length < 2) return setError("Enter your university.");
    const languages = [...langs, ...other.split(",").map((x) => x.trim()).filter(Boolean)];
    if (languages.length === 0) return setError("Choose at least one language.");
    const chosen = OFFERS.find((o) => o.id === offer)!;
    const profile = { orgName: uni.trim(), userName: name.trim(), role: chosen.role, mentor: { fromCountry: from.trim(), city: city.trim(), university: uni.trim(), year, languages, offer } };
    saveSpaceProfile(session.email, "mentor", profile);
    updateSession({ ...profile, needsSetup: false });
    router.push("/mentor");
  }

  return (
    <AuthShell space="mentor" back={{ href: "/", label: "Cancel" }}>
      <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: [0.2, 0.7, 0.2, 1] }}>
        <h1 className="display text-[36px] sm:text-[46px]">Tell us about your move</h1>
        <p className="mt-3 text-[16.5px] text-ink-2">Students are matched with you by passport and city, so the more exact this is, the better the match.</p>
        <form onSubmit={submit} className="mt-8 space-y-5" noValidate>
          <div>
            <label htmlFor="name" className={LABEL}>
              Your name
            </label>
            <input id="name" className={FIELD} value={name} onChange={(e) => setName(e.target.value)} placeholder="First and last name" autoComplete="name" required />
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="from" className={LABEL}>
                Country you moved from
              </label>
              <input id="from" className={FIELD} value={from} onChange={(e) => setFrom(e.target.value)} placeholder="Mexico" required />
            </div>
            <div>
              <label htmlFor="city" className={LABEL}>
                City you moved to
              </label>
              <input id="city" className={FIELD} value={city} onChange={(e) => setCity(e.target.value)} placeholder="Madrid" required />
            </div>
          </div>
          <div className="grid gap-5 sm:grid-cols-[minmax(0,1fr)_120px]">
            <div>
              <label htmlFor="uni" className={LABEL}>
                University
              </label>
              <input id="uni" className={FIELD} value={uni} onChange={(e) => setUni(e.target.value)} placeholder="Universidad Pontificia Comillas" autoComplete="organization" required />
            </div>
            <div>
              <label htmlFor="year" className={LABEL}>
                Year of the move
              </label>
              <select id="year" className={FIELD} value={year} onChange={(e) => setYear(e.target.value)}>
                {YEARS.map((y) => (
                  <option key={y}>{y}</option>
                ))}
              </select>
            </div>
          </div>
          <fieldset>
            <legend className={LABEL}>Languages you can help in</legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {LANGS.map((l) => {
                const on = langs.includes(l);
                return (
                  <button key={l} type="button" aria-pressed={on} onClick={() => toggle(l)} className={`rounded-full px-4 py-2 text-[14px] font-semibold transition ${on ? "bg-accent-soft text-ink shadow-[inset_0_0_0_2px_var(--accent)]" : "bg-sunk text-ink-2 hover:bg-hover hover:text-ink"}`}>
                    {l}
                  </button>
                );
              })}
            </div>
            <input className={FIELD} value={other} onChange={(e) => setOther(e.target.value)} placeholder="Other languages, separated by commas" aria-label="Other languages" />
          </fieldset>
          <fieldset>
            <legend className={LABEL}>What would you like to do</legend>
            <div className="mt-2 grid gap-2 sm:grid-cols-3" role="radiogroup">
              {OFFERS.map((o) => (
                <button key={o.id} type="button" role="radio" aria-checked={offer === o.id} onClick={() => setOffer(o.id)} className={`rounded-2xl px-4 py-3.5 text-left transition ${offer === o.id ? "bg-accent-soft shadow-[inset_0_0_0_2px_var(--accent)]" : "bg-sunk hover:bg-hover"}`}>
                  <span className="block text-[15px] font-semibold text-ink">{o.label}</span>
                  <span className="mt-0.5 block text-[13px] leading-snug text-ink-2">{o.body}</span>
                </button>
              ))}
            </div>
          </fieldset>
          <FormError>{error}</FormError>
          <button type="submit" className="btn-primary w-full !py-4 text-[16px]">
            Open my space <ArrowRight size={17} />
          </button>
        </form>
      </motion.div>
    </AuthShell>
  );
}
