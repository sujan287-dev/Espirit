"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { DURATION, EASE } from "@/lib/animations";

gsap.registerPlugin(ScrollTrigger);

/**
 * Site-wide scroll motion, re-run on every route. Three behaviours, all opt-in by attribute:
 *  [data-animate]   text and panels rise 24px and fade in, staggered per batch (0.8s)
 *  [data-mask]      image frames open with a vertical clip (1.2s)
 *  [data-parallax]  inner image layer drifts ±6% while its section crosses the viewport (scrubbed)
 * Under prefers-reduced-motion nothing is hidden (see globals.css) and none of this runs.
 */
export function PageMotion() {
  const pathname = usePathname();

  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      ScrollTrigger.batch("[data-animate]", {
        start: "top 92%",
        once: true,
        onEnter: (els) =>
          gsap.fromTo(els, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.8, ease: EASE.out, stagger: 0.1, overwrite: true }),
      });

      ScrollTrigger.batch("[data-mask]", {
        start: "top 92%",
        once: true,
        onEnter: (els) =>
          gsap.fromTo(els, { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: DURATION.slow, ease: EASE.out, stagger: 0.12 }),
      });

      gsap.utils.toArray<HTMLElement>("[data-parallax]").forEach((el) => {
        gsap.fromTo(el, { yPercent: -6 }, {
          yPercent: 6,
          ease: "none",
          scrollTrigger: { trigger: el.parentElement ?? el, start: "top bottom", end: "bottom top", scrub: 0.5 },
        });
      });

      // images and fonts change layout after first paint
      const refresh = () => ScrollTrigger.refresh();
      window.addEventListener("load", refresh, { once: true });
      document.fonts?.ready.then(refresh);
      return () => window.removeEventListener("load", refresh);
    });
    return () => mm.revert();
  }, [pathname]);

  return null;
}
