"use client";

import { useState } from "react";
import { getDestination, progressOf, purposeLabel } from "@/lib/content";
import { statusOf, useApp } from "@/lib/store";
import { Ring, Tabs } from "@/components/ui";
import { CountUp, Reveal } from "@/components/motion";
import { MadridSkyline } from "@/components/illustrations";
import DependencyMap from "@/components/DependencyMap";

type F = "All" | "To do" | "Done" | "Autopilot";

export default function Tasks() {
  const { profile, checklist, statuses, runs, highlighted } = useApp();
  const [f, setF] = useState<F>("All");
  if (!profile) return null;
  const dest = getDestination(profile.destinationId);
  const prog = progressOf(checklist, statuses);
  const later = checklist.filter((t) => t.phase === "return").length;

  const keep = (id: string) => {
    const st = statusOf(statuses, id);
    return f === "All" ? true : f === "Done" ? st === "completed" : f === "To do" ? st !== "completed" : !!runs[id];
  };
  const shown = checklist.filter((t) => keep(t.id));

  return (
    <main className="pb-28 lg:pb-14">
      <div className="mx-auto max-w-6xl px-4 pt-6 sm:px-5 lg:pt-10">
        <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-14">
          <div>
            <p className="eyebrow">
              {profile.nationalityLabel} passport, {purposeLabel[profile.purpose].toLowerCase()} in {dest.city}
            </p>
            <h1 className="display mt-2 text-[40px] sm:text-[52px] lg:text-[64px]">Your route to {dest.city}.</h1>
            <p className="mt-4 max-w-[54ch] text-[16px] leading-relaxed text-ink-2">Built for your passport, in the order that works.</p>

            <div className="mt-8 lg:hidden">
              <div className="flex items-center gap-4">
                <Ring value={prog.pct} size={72} stroke={8} label={`${prog.pct}% done`}>
                  <span className="fig text-[16px]">{prog.pct}%</span>
                </Ring>
                <div>
                  <p className="fig text-[40px] leading-none">
                    <CountUp to={prog.done} />
                    <span className="text-faint">/{prog.total}</span>
                  </p>
                  <p className="mt-1 text-[14px] text-ink-2">procedures done</p>
                </div>
              </div>
            </div>

            <div className="mt-8 max-w-md">
              <Tabs<F> options={["All", "To do", "Done", "Autopilot"]} value={f} onChange={setF} />
            </div>

            <div className="mt-12">
              {shown.length > 0 ? (
                <DependencyMap tasks={shown} all={checklist} statuses={statuses} runs={runs} highlighted={highlighted} />
              ) : (
                <div className="flex flex-col items-start gap-3 py-6">
                  <MadridSkyline size={180} />
                  <p className="text-[16px] text-ink-2">{f === "Autopilot" ? "Nothing is running on Autopilot yet." : f === "Done" ? "Nothing is done yet. Your first stop is waiting." : "Nothing here."}</p>
                </div>
              )}
              {later > 0 && f === "All" && <p className="mt-10 pl-14 text-[13.5px] text-muted sm:pl-16">{later} more waiting for when you leave {dest.city}.</p>}
            </div>
          </div>

          <aside className="hidden lg:block">
            <Reveal className="sticky top-8">
              <div className="rounded-[28px] bg-card p-7 shadow-[var(--shadow)]">
                <div className="flex items-center gap-5">
                  <Ring value={prog.pct} size={96} stroke={10} label={`${prog.pct}% done`}>
                    <span className="fig text-[20px]">{prog.pct}%</span>
                  </Ring>
                  <div>
                    <p className="fig text-[48px] leading-none">
                      <CountUp to={prog.done} />
                      <span className="text-faint">/{prog.total}</span>
                    </p>
                    <p className="mt-1.5 text-[14.5px] text-ink-2">procedures done</p>
                  </div>
                </div>
                <div className="mt-6 -mb-2 flex justify-center">
                  <MadridSkyline size={220} />
                </div>
              </div>
            </Reveal>
          </aside>
        </div>
      </div>
    </main>
  );
}
