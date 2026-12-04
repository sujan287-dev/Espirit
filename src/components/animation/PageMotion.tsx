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
    // See HeroAnimation: ignore the Safari toolbar resize so scrubs don't jump.
    ScrollTrigger.config({ ignoreMobileResize: true });

    const bind = (scrub: boolean | number) => {
      ScrollTrigger.batch("[data-animate]", {
        start: "top 92%",
        once: true,
        onEnter: (els) =>
          gsap.fromTo(
            els,
            { opacity: 0, y: 24 },
            { opacity: 1, y: 0, duration: 0.8, ease: EASE.out, stagger: 0.1, overwrite: true, force3D: true },
          ),
      });

      ScrollTrigger.batch("[data-mask]", {
        start: "top 92%",
        once: true,
        onEnter: (els) =>
          gsap.fromTo(
            els,
            { clipPath: "inset(100% 0% 0% 0%)" },
            { clipPath: "inset(0% 0% 0% 0%)", duration: DURATION.slow, ease: EASE.out, stagger: 0.12 },
          ),
      });

      // Same ±6% drift. Phones link it 1:1; desktop keeps the short smoothing.
      gsap.utils.toArray<HTMLElement>("[data-parallax]").forEach((el) => {
        gsap.fromTo(el, { yPercent: -6 }, {
          yPercent: 6,
          ease: "none",
          force3D: true,
          scrollTrigger: { trigger: el.parentElement ?? el, start: "top bottom", end: "bottom top", scrub },
        });
      });

      const refresh = () => ScrollTrigger.refresh();
      window.addEventListener("load", refresh, { once: true });
      document.fonts?.ready.then(refresh);
      return () => window.removeEventListener("load", refresh);
    };

    mm.add("(prefers-reduced-motion: no-preference) and (max-width: 767px)", () => bind(true));
    mm.add("(prefers-reduced-motion: no-preference) and (min-width: 768px)", () => bind(0.5));
    return () => mm.revert();
  }, [pathname]);

  return null;
}
