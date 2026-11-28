"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { Search, ShieldAlert, Star, UtensilsCrossed } from "lucide-react";
import { getDestination } from "@/lib/content";
import { useApp } from "@/lib/store";
import { Reveal } from "@/components/motion";
import { IllustrationTile } from "@/components/illustrations";
import { Tabs } from "@/components/ui";
import type { Place } from "@/lib/types";

// Leaflet touches `window`: keep it client-only.
const CityMap = dynamic(() => import("@/components/CityMap"), {
  ssr: false,
  loading: () => (
    <div className="grid h-[360px] w-full animate-pulse place-items-center rounded-[28px] bg-sunk lg:h-[520px]" role="status">
      <span className="text-[14px] text-muted">Loading city map</span>
    </div>
  ),
});

type F = "All" | "Housing" | "Transport" | "Leisure" | "Food";

const DOT: Record<Place["type"], string> = {
  University: "bg-accent",
  Housing: "bg-stamp",
  Transport: "bg-ink",
  Leisure: "bg-ok",
  Food: "bg-faint",
};
const TYPE_LABEL: Record<Place["type"], string> = {
  University: "Campus",
  Housing: "Neighbourhoods",
  Transport: "Offices and transport",
  Leisure: "Leisure",
  Food: "Food",
};
const ILL: Partial<Record<Place["type"], "university" | "keys" | "metro" | "plane">> = { University: "university", Housing: "keys", Transport: "metro", Leisure: "plane" };
const ORDER: Place["type"][] = ["University", "Transport", "Housing", "Leisure", "Food"];
const FILTERS: F[] = ["All", "Housing", "Transport", "Leisure", "Food"];

const sentence = (s: string) => (/[.!?]$/.test(s.trim()) ? s.trim() : `${s.trim()}.`);

export default function City() {
  const { profile, log } = useApp();
  const [f, setF] = useState<F>("All");
  const [q, setQ] = useState("");
  const [reported, setReported] = useState(false);
  if (!profile) return null;
  const dest = getDestination(profile.destinationId);
  const places = dest.places.filter((p) => (f === "All" || p.type === f || p.type === "University") && (p.name + p.note).toLowerCase().includes(q.toLowerCase()));
  const groups = ORDER.map((t) => ({ type: t, items: places.filter((p) => p.type === t) })).filter((g) => g.items.length);
  const recommended = dest.places.filter((p) => p.rating).sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0));
  const [headline, ...rest] = dest.housingAlert;
  const hood = profile.neighbourhood && profile.neighbourhood !== "—" ? profile.neighbourhood : null;

  return (
    <main className="pb-10">
      <header className="px-4 pb-8 pt-8 sm:px-5 lg:pb-12 lg:pt-12">
        <div className="relative z-10">
          <p className="eyebrow">{dest.country}</p>
          <h1 className="display mt-2 text-[40px] sm:text-[52px] lg:text-[64px]">{dest.city}, as a local sees it</h1>
          <p className="mt-3 max-w-[56ch] text-[16px] leading-relaxed text-ink-2">
            Where the offices, campuses and neighbourhoods are{hood ? `, with ${hood} in focus` : ""}. Travel times are approximate, by public transport.
          </p>
        </div>
      </header>

      <div className="space-y-12 px-4 sm:px-5 lg:grid lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:items-start lg:gap-14 lg:space-y-0">
        <div className="space-y-5 lg:sticky lg:top-6">
          <label className="field-soft flex items-center gap-2.5 px-4 py-3 focus-within:shadow-[0_0_0_2px_var(--accent)]">
            <Search size={16} className="text-muted" />
            <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search places" aria-label="Search places" className="flex-1 bg-transparent text-[15px] outline-none" />
          </label>
          <Tabs<F> options={FILTERS} value={f} onChange={setF} />

          <CityMap center={dest.center} places={places} label={`${dest.city} map`} className="h-[360px] w-full lg:h-[520px]" />
          <ul className="flex flex-wrap gap-x-5 gap-y-2 px-1" aria-label="Map legend">
            {ORDER.filter((t) => dest.places.some((p) => p.type === t)).map((t) => (
              <li key={t} className="flex items-center gap-2 text-[13px] text-muted">
                <span className={`h-2.5 w-2.5 rounded-full ${DOT[t]}`} />
                {TYPE_LABEL[t]}
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-12">
          {(f === "All" || f === "Housing") && headline && (
            <Reveal>
              <section aria-label="Housing scam alert" className="flex gap-4">
                <ShieldAlert size={22} strokeWidth={1.7} className="mt-1 shrink-0 text-stamp" aria-hidden />
                <div>
                  <h2 className="font-display text-[22px] font-semibold leading-tight tracking-[-0.03em] text-ink">{headline}</h2>
                  {rest.length > 0 && <p className="mt-2 text-[15px] leading-[1.7] text-ink-2">{rest.map(sentence).join(" ")}</p>}
                  <button
                    type="button"
                    className="mt-3 text-[14.5px] font-semibold text-accent underline-offset-4 hover:underline"
                    onClick={() => {
                      setReported(true);
                      log("scam_report_click", { city: dest.id });
                    }}
                  >
                    {reported ? "Noted. This is a demo, so nothing was sent." : "Report a suspicious offer"}
                  </button>
                </div>
              </section>
            </Reveal>
          )}

          {groups.map((g) => (
            <Reveal key={g.type}>
              <section>
                <div className="flex items-center gap-4">
                  {ILL[g.type] ? (
                    <IllustrationTile name={ILL[g.type]} size={60} />
                  ) : (
                    <span className="grid h-[60px] w-[60px] shrink-0 place-items-center rounded-[28%] bg-gradient-to-br from-accent-soft to-sunk text-accent">
                      <UtensilsCrossed size={24} strokeWidth={1.6} />
                    </span>
                  )}
                  <div>
                    <h2 className="font-display text-[24px] font-semibold leading-none tracking-[-0.035em] text-ink">{TYPE_LABEL[g.type]}</h2>
                    <p className="mt-1.5 text-[13.5px] text-muted">{g.items.length === 1 ? "1 place" : `${g.items.length} places`}</p>
                  </div>
                </div>
                <ul className="mt-3">
                  {g.items.map((p) => (
                    <li key={p.id} className="border-b border-line py-4 last:border-0">
                      <p className="text-[16px] font-semibold leading-snug tracking-[-0.01em] text-ink">{p.name}</p>
                      <p className="mt-1 text-[14.5px] leading-relaxed text-ink-2">{p.note}</p>
                      {p.transit && <p className="mt-1 text-[13.5px] leading-snug text-muted">{p.transit}</p>}
                    </li>
                  ))}
                </ul>
              </section>
            </Reveal>
          ))}
          {groups.length === 0 && <p className="py-6 text-[15px] text-muted">No places match your search.</p>}

          {recommended.length > 0 && (
            <Reveal>
              <section>
                <h2 className="font-display text-[24px] font-semibold leading-none tracking-[-0.035em] text-ink">Recommended by students</h2>
                <ul className="mt-3">
                  {recommended.map((p) => (
                    <li key={p.id} className="flex items-center gap-3 border-b border-line py-3.5 last:border-0">
                      <span className="min-w-0 flex-1 truncate text-[15.5px] font-medium text-ink">{p.name}</span>
                      <span className="tnum flex items-center gap-1.5 text-[14px] font-semibold text-ink">
                        <Star size={14} className="text-[#6a5cff]" fill="currentColor" /> {p.rating?.toFixed(1)}
                      </span>
                    </li>
                  ))}
                </ul>
                <p className="mt-2 text-[13px] text-muted">These are sample community ratings for the demo.</p>
              </section>
            </Reveal>
          )}
        </div>
      </div>
    </main>
  );
}
