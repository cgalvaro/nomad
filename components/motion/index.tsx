"use client";

import { createContext, useContext, useEffect, useRef, useState } from "react";
import { animate, motion, useReducedMotion, useScroll, useTransform, type HTMLMotionProps } from "motion/react";
import { usePathname } from "next/navigation";

export { motion, useReducedMotion };

const EASE = [0.2, 0.7, 0.2, 1] as const;
const GroupCtx = createContext<{ y: number } | null>(null);

/** Fade/slide in when scrolled into view. Inside a RevealGroup it joins the stagger. */
export function Reveal({
  children,
  delay = 0,
  y = 24,
  className,
  once = true,
  ...rest
}: { children: React.ReactNode; delay?: number; y?: number; className?: string; once?: boolean } & Omit<HTMLMotionProps<"div">, "children">) {
  const reduce = useReducedMotion();
  const group = useContext(GroupCtx);
  if (reduce) return <div className={className}>{children}</div>;
  const variants = { hidden: { opacity: 0, y: group?.y ?? y }, show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: EASE, delay } } };
  if (group) return <motion.div variants={variants} className={className} {...rest}>{children}</motion.div>;
  return (
    <motion.div initial="hidden" whileInView="show" viewport={{ once, margin: "0px 0px -12% 0px" }} variants={variants} className={className} {...rest}>
      {children}
    </motion.div>
  );
}

/** Container that staggers its `Reveal` children. */
export function RevealGroup({ children, className, stagger = 0.09, y = 24 }: { children: React.ReactNode; className?: string; stagger?: number; y?: number }) {
  const reduce = useReducedMotion();
  if (reduce) return <div className={className}>{children}</div>;
  return (
    <GroupCtx.Provider value={{ y }}>
      <motion.div
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: "0px 0px -12% 0px" }}
        variants={{ hidden: {}, show: { transition: { staggerChildren: stagger } } }}
        className={className}
      >
        {children}
      </motion.div>
    </GroupCtx.Provider>
  );
}

/** Number that counts up when it enters the viewport. */
export function CountUp({
  to,
  from = 0,
  duration = 1.4,
  decimals = 0,
  prefix = "",
  suffix = "",
  className,
}: {
  to: number;
  from?: number;
  duration?: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const reduce = useReducedMotion();
  /* Always start from the real value, so prerendered HTML, off-screen counters and readers never see a stale 0.
     The count-up only plays when the number is on screen at mount. */
  const [v, setV] = useState(to);
  const played = useRef(false);
  useEffect(() => {
    if (reduce || played.current) {
      setV(to);
      return;
    }
    const el = ref.current;
    const r = el?.getBoundingClientRect();
    if (!r || r.bottom < 0 || r.top > window.innerHeight || from === to) {
      setV(to);
      return;
    }
    played.current = true;
    setV(from);
    const c = animate(from, to, { duration, ease: EASE, onUpdate: setV, onComplete: () => setV(to) });
    return () => {
      c.stop();
      setV(to);
    };
  }, [reduce, from, to, duration]);
  return (
    <span ref={ref} className={`tnum ${className ?? ""}`}>
      {prefix}
      {v.toFixed(decimals)}
      {suffix}
    </span>
  );
}

/** Enter animation keyed by route. Wrap page content with it. */
export function PageTransition({ children, className }: { children: React.ReactNode; className?: string }) {
  const path = usePathname();
  const reduce = useReducedMotion();
  if (reduce) return <div className={className}>{children}</div>;
  return (
    <motion.div key={path} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease: EASE }} className={className}>
      {children}
    </motion.div>
  );
}

/** Gently floating element, with optional scroll parallax (`depth` px shifted across the viewport pass). */
export function FloatingCard({
  children,
  className,
  amplitude = 8,
  duration = 6,
  depth = 0,
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  amplitude?: number;
  duration?: number;
  depth?: number;
  delay?: number;
}) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const py = useTransform(scrollYProgress, [0, 1], [depth, -depth]);
  if (reduce) return <div className={className}>{children}</div>;
  return (
    <motion.div ref={ref} style={{ y: py }} className={className}>
      <motion.div animate={{ y: [0, -amplitude, 0] }} transition={{ duration, repeat: Infinity, ease: "easeInOut", delay }}>
        {children}
      </motion.div>
    </motion.div>
  );
}
