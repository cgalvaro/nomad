"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { Bus, Building2, GraduationCap, Search, ShieldAlert, Star, TreePine, UtensilsCrossed } from "lucide-react";
import { cityCode, getDestination } from "@/lib/content";
import { useApp } from "@/lib/store";
import { Header, Section } from "@/components/ui";
import type { Place } from "@/lib/types";

// Leaflet touches `window`: keep it client-only.
const CityMap = dynamic(() => import("@/components/CityMap"), {
  ssr: false,
  loading: () => (
    <div className="grid h-80 w-full animate-pulse place-items-center bg-sunk lg:h-[420px]" role="status">
      <span className="eyebrow">Loading city map…</span>
    </div>
  ),
});

type F = "All" | "Housing" | "Transport" | "Leisure" | "Food";
type Icon = React.ComponentType<{ size?: number; className?: string; strokeWidth?: number }>;

const ICON: Record<Place["type"], Icon> = {
  University: GraduationCap,
  Housing: Building2,
  Transport: Bus,
  Leisure: TreePine,
  Food: UtensilsCrossed,
};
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
  Transport: "Offices & transport",
  Leisure: "Leisure",
  Food: "Food",
};
const ORDER: Place["type"][] = ["University", "Transport", "Housing", "Leisure", "Food"];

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

  return (
    <main>
      <Header
        eyebrow={`${cityCode[dest.id] ?? dest.city} · ${dest.country}`}
        title={`${dest.city} city guide`}
        subtitle={`Where the offices, campuses and neighbourhoods are${profile.neighbourhood && profile.neighbourhood !== "—" ? `. You are looking at ${profile.neighbourhood}` : ""}. Approximate travel times by public transport.`}
      />

      <div className="space-y-6 px-4 sm:px-5 lg:grid lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:items-start lg:gap-10 lg:space-y-0">
        <div className="space-y-4 lg:sticky lg:top-6">
          <label className="flex items-center gap-2 rounded-[10px] border border-line-2 bg-card px-3.5 py-2.5 focus-within:border-accent">
            <Search size={15} className="text-muted" />
            <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search places" aria-label="Search places" className="flex-1 bg-transparent text-[14px] outline-none" />
          </label>
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter places">
            {(["All", "Housing", "Transport", "Leisure", "Food"] as F[]).map((o) => (
              <button
                key={o}
                type="button"
                aria-pressed={f === o}
                onClick={() => setF(o)}
                className={`rounded-full border px-3.5 py-1.5 text-[13px] font-semibold transition ${f === o ? "border-ink bg-ink text-paper" : "border-line text-ink-2 hover:border-line-2 hover:bg-hover"}`}
              >
                {o}
              </button>
            ))}
          </div>

          <div className="card overflow-hidden">
            <CityMap center={dest.center} places={places} label={`${dest.city} map`} className="h-80 w-full lg:h-[420px]" />
            <ul className="flex flex-wrap gap-x-4 gap-y-1.5 border-t border-line bg-bg-2 px-4 py-2.5" aria-label="Map legend">
              {ORDER.filter((t) => dest.places.some((p) => p.type === t)).map((t) => (
                <li key={t} className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.06em] text-muted">
                  <span className={`h-2 w-2 rounded-full ${DOT[t]}`} />
                  {TYPE_LABEL[t]}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="space-y-8">
          {(f === "All" || f === "Housing") && (
            <section className="rounded-2xl border border-stamp/30 bg-stamp-soft p-4 sm:p-5" aria-label="Housing scam alert">
              <div className="flex items-center gap-2 text-stamp">
                <ShieldAlert size={15} />
                <p className="eyebrow !text-stamp">Housing scam alert</p>
              </div>
              <p className="mt-2.5 text-[15px] font-semibold leading-snug tracking-[-0.01em] text-ink">{headline}</p>
              <ul className="mt-3 space-y-2 text-[13.5px] leading-relaxed text-ink-2">
                {rest.map((a) => (
                  <li key={a} className="flex gap-2.5">
                    <span className="mt-[9px] h-px w-3 shrink-0 bg-stamp/60" aria-hidden />
                    {a}
                  </li>
                ))}
              </ul>
              <button
                type="button"
                className="btn-ghost mt-4 !px-3 !py-2 !text-[13px]"
                onClick={() => {
                  setReported(true);
                  log("scam_report_click", { city: dest.id });
                }}
              >
                {reported ? "Noted. This is a demo, nothing was sent." : "Report a suspicious offer"}
              </button>
            </section>
          )}

          {groups.map((g) => {
            const I = ICON[g.type];
            return (
              <Section key={g.type} title={TYPE_LABEL[g.type]} aside={<span className="tnum font-mono text-[11px] text-muted">{g.items.length}</span>}>
                <ul className="card divide-y divide-line overflow-hidden">
                  {g.items.map((p) => (
                    <li key={p.id} className="flex items-start gap-3 px-4 py-3.5">
                      <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-sunk text-ink-2">
                        <I size={15} strokeWidth={1.8} />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-[14px] font-semibold leading-snug text-ink">{p.name}</span>
                        <span className="mt-0.5 block text-[12.5px] leading-relaxed text-muted">{p.note}</span>
                        {p.transit && <span className="mt-1.5 block font-mono text-[11px] leading-snug text-accent">{p.transit}</span>}
                      </span>
                    </li>
                  ))}
                </ul>
              </Section>
            );
          })}
          {groups.length === 0 && <p className="card p-5 text-[14px] text-muted">No places match your search.</p>}

          {recommended.length > 0 && (
            <Section title="Recommended by students">
              <ul className="card divide-y divide-line overflow-hidden">
                {recommended.map((p) => (
                  <li key={p.id} className="flex items-center gap-3 px-4 py-3">
                    <span className="min-w-0 flex-1 truncate text-[14px] font-medium text-ink">{p.name}</span>
                    <span className="tnum flex items-center gap-1 font-mono text-[12px] text-ink-2">
                      <Star size={11} className="text-accent" fill="currentColor" /> {p.rating?.toFixed(1)}
                    </span>
                  </li>
                ))}
              </ul>
              <p className="mt-2 px-1 text-[12px] text-muted">Sample community ratings for the demo.</p>
            </Section>
          )}
        </div>
      </div>
    </main>
  );
}
