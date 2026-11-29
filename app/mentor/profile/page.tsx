"use client";

import { Page, PageHead, H2, fieldCls } from "@/components/b2b/kit";
import { Avatar } from "@/components/mentor/bits";
import { avatarFor, MAX_MENTEES, PROC_LABEL, useMentorSpace } from "@/lib/mentor-space";
import { getMentor } from "@/lib/mentors";

export default function Profile() {
  const { model: m, session, state, update } = useMentorSpace();
  if (!m || !session) return <Page />;
  const camila = m.isDemo ? getMentor("camila-herrera") : undefined;
  const p = m.mentor;
  const first = session.userName.split(" ")[0];
  const bio = state.profile.bio ?? camila?.bio ?? "";
  const open = state.profile.open ?? true;
  const procs = state.profile.procedures ?? camila?.procedures.map((x) => x.id) ?? [];
  const full = m.activeMentees.length >= MAX_MENTEES;
  const accepting = open && !full;
  const set = (patch: Partial<typeof state.profile>) => update((s) => ({ ...s, profile: { ...s.profile, ...patch } }));
  const toggleProc = (id: string) => set({ procedures: procs.includes(id) ? procs.filter((x) => x !== id) : [...procs, id] });
  const when = (id: string) => camila?.procedures.find((x) => x.id === id)?.when;
  const move = camila?.move ?? [p.fromCountry && p.city ? `${p.fromCountry} to ${p.city}` : "", p.university, p.year].filter(Boolean).join(", ");
  const title = m.offers.mentoring ? (camila ? `${camila.nationalityLabel} in ${camila.city}` : `From ${p.fromCountry || "abroad"}, in ${p.city || "your city"}`) : `Campus ambassador at ${p.university || session.orgName}`;

  return (
    <Page>
      <PageHead title="Profile" lead="This is how students see you in Nomad. Change it on the left and the preview updates." />
      <div className="grid gap-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
        <div className="min-w-0 space-y-8">
          <div>
            <label htmlFor="bio" className="text-[14px] font-medium text-ink-2">
              About you
            </label>
            <textarea id="bio" rows={5} maxLength={280} value={bio} onChange={(e) => set({ bio: e.target.value })} placeholder="What you did, and what you would do differently." className={`${fieldCls} mt-1.5 resize-none`} />
            <p className="mt-1.5 text-[13px] text-muted">{bio.length} of 280 characters.</p>
          </div>
          {m.offers.mentoring && (
            <>
              <fieldset>
                <legend className="text-[14px] font-medium text-ink-2">Procedures you went through</legend>
                <div className="mt-2 flex flex-wrap gap-2">
                  {Object.entries(PROC_LABEL).map(([id, label]) => {
                    const on = procs.includes(id);
                    return (
                      <button key={id} type="button" aria-pressed={on} onClick={() => toggleProc(id)} className={`rounded-full px-4 py-2 text-[14px] font-semibold transition ${on ? "bg-accent-soft text-ink shadow-[inset_0_0_0_2px_var(--accent)]" : "bg-sunk text-ink-2 hover:bg-hover hover:text-ink"}`}>
                        {label}
                      </button>
                    );
                  })}
                </div>
              </fieldset>
              <div className="flex items-start justify-between gap-6">
                <div>
                  <p className="text-[15px] font-semibold text-ink">Open to new mentees</p>
                  <p className="mt-0.5 max-w-[40ch] text-[13.5px] leading-relaxed text-muted">Turn it off to stop receiving requests, for example during exams. Your current mentees stay.</p>
                </div>
                <button type="button" role="switch" aria-checked={open} aria-label="Open to new mentees" onClick={() => set({ open: !open })} className={`relative h-8 w-14 shrink-0 rounded-full transition ${open ? "bg-[#0b8a60]" : "bg-sunk"}`}>
                  <span className={`absolute top-1 h-6 w-6 rounded-full bg-white shadow transition-all ${open ? "left-7" : "left-1"}`} />
                </button>
              </div>
            </>
          )}
        </div>

        <section className="min-w-0" aria-label="Public profile preview">
          <H2>What students see</H2>
          <article className="rounded-[28px] bg-card p-6 shadow-[var(--shadow-lift)] sm:p-8">
            <div className="flex items-center gap-5">
              <Avatar idx={avatarFor(session.userName)} size={88} />
              <div className="min-w-0">
                <h3 className="font-display text-[28px] font-semibold leading-tight tracking-[-0.035em] text-ink">{session.userName}</h3>
                <p className="mt-0.5 text-[14.5px] text-muted">{title}</p>
              </div>
            </div>
            {m.offers.mentoring && <p className="mt-5 text-[16px] leading-snug text-ink">{move}</p>}
            {bio.trim() && <p className="mt-3 text-[15.5px] leading-relaxed text-ink-2">{bio}</p>}
            {m.offers.mentoring && procs.length > 0 && (
              <div className="mt-6">
                <p className="text-[14px] font-medium text-ink-2">Went through the same steps as you</p>
                <ul className="mt-2 space-y-1.5">
                  {procs.map((id) => (
                    <li key={id} className="text-[15px] text-ink">
                      {PROC_LABEL[id] ?? id}
                      {when(id) && <span className="text-muted">, {when(id)}</span>}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <p className="mt-6 text-[14px] text-muted">
              {p.languages.length > 0 ? `Speaks ${p.languages.join(", ")}. ` : ""}
              {m.offers.mentoring ? (camila?.response ?? "Replies within a day") : ""}
            </p>
            {m.offers.mentoring && (
              <div className="mt-6 flex items-center gap-4">
                <span aria-disabled className={`inline-flex rounded-full px-6 py-3 text-[15px] font-semibold ${accepting ? "bg-gradient-to-r from-[#0b8a60] to-[#2fc57f] text-white" : "bg-sunk text-muted"}`}>
                  {accepting ? `Ask ${first} for a match` : `${first} is not taking new mentees`}
                </span>
              </div>
            )}
          </article>
        </section>
      </div>
    </Page>
  );
}
