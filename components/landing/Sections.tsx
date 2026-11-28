"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Reveal } from "@/components/motion";

/** Dusk hero: lavender glow, violet haze, deep navy. `visual` sits behind the copy. */
export function HeroShell({ children, visual, aside, tall = true }: { children: React.ReactNode; visual?: React.ReactNode; aside?: React.ReactNode; tall?: boolean }) {
  return (
    <section className={`navy relative isolate flex items-center overflow-hidden ${tall ? "min-h-[100svh]" : "min-h-[84svh]"}`} style={{ background: "radial-gradient(70% 55% at 80% 10%, rgba(106,92,255,.55) 0%, transparent 60%), radial-gradient(60% 50% at 10% 100%, rgba(35,48,232,.45) 0%, transparent 60%), linear-gradient(180deg, #1a1d7a 0%, #0f1148 55%, #0a0b2e 100%)" }}>
      {visual}
      <div className="relative z-10 mx-auto grid w-full max-w-[1200px] items-center gap-12 px-5 pb-40 pt-40 sm:px-8 md:pt-32 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:gap-8">
        <div className="[text-shadow:0_2px_24px_rgba(10,11,46,.55)]">{children}</div>
        {aside && <div className="flex justify-center lg:justify-end">{aside}</div>}
      </div>
    </section>
  );
}

export function Closing({ title, line, primary, secondary }: { title: string; line: string; primary: { label: string; href: string }; secondary?: { label: string; href: string } }) {
  return (
    <section className="navy relative isolate overflow-hidden" style={{ background: "radial-gradient(80% 90% at 50% 120%, rgba(106,92,255,.6) 0%, transparent 65%), linear-gradient(180deg, #0f1148 0%, #0a0b2e 100%)" }}>
      <div className="mx-auto w-full max-w-[1200px] px-5 py-28 sm:px-8 sm:py-36">
        <Reveal>
          <h2 className="display max-w-[14ch] text-[48px] text-white sm:text-[84px]">{title}</h2>
          <p className="mt-5 max-w-[34ch] font-display text-[24px] font-semibold leading-tight tracking-[-0.03em] text-[#dcdcfb] sm:text-[34px]">{line}</p>
          <div className="mt-10 flex flex-wrap items-center gap-3">
            <Link href={primary.href} className="btn-light !px-7 !py-4 text-[16px]">
              {primary.label} <ArrowRight size={18} />
            </Link>
            {secondary && (
              <Link href={secondary.href} className="px-4 py-4 text-[15px] font-semibold text-white/85 transition hover:text-white">
                {secondary.label}
              </Link>
            )}
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/** Large quiet statement with a gradient phrase. */
export function Statement({ children }: { children: React.ReactNode }) {
  return <p className="max-w-[26ch] font-display text-[30px] font-semibold leading-[1.12] tracking-[-0.035em] text-ink sm:text-[46px]">{children}</p>;
}
