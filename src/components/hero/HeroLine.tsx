"use client";

import { usePointerEffect } from "@/motion/usePointerEffect";

/**
 * One line of the hero headline. Its letters rise in with CSS from first paint (home.css › .hm-rise); this component
 * lets the whole line lean a few pixels toward the cursor on a heavy spring (Motion, motion/pointer.ts) once the
 * entrance is over. The letters and the line are different elements, so the two never compete.
 * Mouse only; still under reduced motion.
 */
export function HeroLine({ children, className, depth }: { children: React.ReactNode; className?: string; depth: number }) {
  const ref = usePointerEffect<HTMLSpanElement>((fx, el) => {
    const hero = el.closest("section") ?? document.body;
    const root = document.documentElement;
    return fx.lean(el, hero, depth, () => !root.classList.contains("esprit-intro"));
  });
  return (
    <span ref={ref} className={className}>
      {children}
    </span>
  );
}
