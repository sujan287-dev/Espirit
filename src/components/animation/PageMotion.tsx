"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { DURATION, EASE, markMotionReady } from "@/lib/animations";

gsap.registerPlugin(ScrollTrigger, SplitText);

const inView = (el: Element) => el.getBoundingClientRect().top < window.innerHeight;

/**
 * Site-wide scroll motion, re-run on every route. All opt-in by attribute:
 *  [data-animate]   text and panels rise 24px and fade in, staggered per batch (0.8s)
 *  [data-mask]      image frames open with a vertical clip (1.2s)
 *  [data-parallax]  inner image layer drifts ±6% while its section crosses the viewport (scrubbed)
 *  [data-ink]       headline words go from 45% to full as the heading climbs the screen (scrubbed)
 *  [data-rule]      hairlines draw in from the left when they enter
 *  [data-rise]      letters rise through a mask once (footer wordmark)
 *
 * Reveals start as soon as an element's top enters the viewport ("top bottom"), so nothing near the end of a
 * page can be stranded hidden, and a 2.5s safety pass shows anything in view that is still at opacity 0.
 * Under prefers-reduced-motion nothing is hidden (see globals.css) and none of this runs.
 */
export function PageMotion() {
  const pathname = usePathname();

  useEffect(() => {
    markMotionReady();
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const splits: SplitText[] = [];

      ScrollTrigger.batch("[data-animate]", {
        start: "top bottom",
        once: true,
        onEnter: (els) =>
          gsap.fromTo(els, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.8, ease: EASE.out, stagger: 0.1, overwrite: true }),
      });

      ScrollTrigger.batch("[data-mask]", {
        start: "top bottom",
        once: true,
        onEnter: (els) =>
          gsap.fromTo(els, { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: DURATION.slow, ease: EASE.out, stagger: 0.12 }),
      });

      ScrollTrigger.batch("[data-rule]", {
        start: "top bottom",
        once: true,
        onEnter: (els) => gsap.fromTo(els, { scaleX: 0 }, { scaleX: 1, duration: DURATION.slow, ease: EASE.out, stagger: 0.08 }),
      });

      gsap.utils.toArray<HTMLElement>("[data-parallax]").forEach((el) => {
        gsap.fromTo(el, { yPercent: -6 }, {
          yPercent: 6,
          ease: "none",
          scrollTrigger: { trigger: el.parentElement ?? el, start: "top bottom", end: "bottom top", scrub: 0.5 },
        });
      });

      gsap.utils.toArray<HTMLElement>("[data-ink]").forEach((el) => {
        const split = new SplitText(el, { type: "words", wordsClass: "hm-word" });
        splits.push(split);
        gsap.fromTo(
          split.words,
          { opacity: 0.45 },
          // clamp() keeps the end reachable for headings near the bottom of a page, so none stays half-lit
          { opacity: 1, stagger: 0.12, ease: "none", scrollTrigger: { trigger: el, start: "top 90%", end: "clamp(bottom 60%)", scrub: true } },
        );
      });

      gsap.utils.toArray<HTMLElement>("[data-rise]").forEach((el) => {
        if (inView(el)) return; // already on screen at load: leave it still
        const split = new SplitText(el, { type: "chars", charsClass: "hm-char" });
        splits.push(split);
        gsap.fromTo(
          split.chars,
          { yPercent: 110 },
          { yPercent: 0, duration: DURATION.slow, ease: EASE.out, stagger: 0.06, scrollTrigger: { trigger: el, start: "top bottom", once: true } },
        );
      });

      // safety: anything in view that is still hidden after the reveals had time to run gets shown
      const safety = window.setTimeout(() => {
        gsap.utils.toArray<HTMLElement>("[data-animate], [data-mask]").forEach((el) => {
          if (!inView(el)) return;
          const cs = getComputedStyle(el);
          if (cs.opacity === "0") gsap.to(el, { opacity: 1, y: 0, duration: 0.4 });
          if (cs.clipPath.startsWith("inset(100%")) gsap.to(el, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.6 });
        });
      }, 2500);

      // images and fonts change layout after first paint; also settle triggers right after a route change
      const refresh = () => ScrollTrigger.refresh();
      const raf = requestAnimationFrame(refresh);
      window.addEventListener("load", refresh, { once: true });
      document.fonts?.ready.then(refresh);
      return () => {
        window.clearTimeout(safety);
        cancelAnimationFrame(raf);
        window.removeEventListener("load", refresh);
        splits.forEach((s) => s.revert());
      };
    });
    return () => mm.revert();
  }, [pathname]);

  return null;
}
