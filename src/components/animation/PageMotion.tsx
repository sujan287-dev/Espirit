"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { duration, durationMs, offset, stagger } from "@/motion/tokens";
import { markMotionReady } from "@/motion/reduced";

const inView = (el: Element) => el.getBoundingClientRect().top < window.innerHeight;

/** How long reveals get before the safety pass steps in: a narrative reveal plus a long stagger, with room to spare. */
const SAFETY_AFTER_LOAD_MS = 2500;
const SAFETY_AFTER_SCROLL_MS = durationMs.narrative * 2;

/** GSAP and the scroll helpers, fetched after first paint so no route carries them in its initial JavaScript. */
const loadGsap = () =>
  Promise.all([import("@/motion/gsap"), import("@/motion/scroll")]).then(async ([g, s]) => ({
    ...g,
    ...s,
    ScrollTrigger: await g.loadScrollTrigger(),
  }));

/**
 * Site-wide scroll motion (GSAP), re-run on every route. All opt-in by attribute:
 *  [data-animate]   text and panels rise and fade in, staggered per batch (narrative)
 *  [data-mask]      image frames open with a vertical clip (narrative)
 *  [data-parallax]  inner image layer drifts ±6% while its section crosses the viewport (scrubbed)
 *  [data-ink]       headline words go from INK_FLOOR to full as the heading climbs the screen (scrubbed)
 *  [data-rule]      hairlines draw in from the left when they enter (narrative)
 *  [data-rise]      letters rise through a mask once (footer wordmark)
 *
 * Reveals start as soon as an element's top enters the viewport ("top bottom"), so nothing near the end of a
 * page can be stranded hidden, and a safety pass (after load, and again whenever scrolling stops) shows anything in
 * view that is still hidden.
 * If GSAP arrives after layout.tsx's 5s failsafe already showed everything, nothing is hidden again.
 * Under prefers-reduced-motion nothing is hidden (see globals.css) and none of this runs.
 */
export function PageMotion() {
  const pathname = usePathname();

  useEffect(() => {
    let active = true;
    let revert: (() => void) | undefined;

    loadGsap().then(({ gsap, ease, inkWords, ScrollTrigger, SplitText }) => {
      if (!active) return;
      markMotionReady();
      const root = document.documentElement;
      const mm = gsap.matchMedia();
      revert = () => mm.revert();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const splits: InstanceType<typeof SplitText>[] = [];
        const reveals = root.classList.contains("js-motion"); // false once the failsafe has shown everything

        if (reveals) {
          ScrollTrigger.batch("[data-animate]", {
            start: "top bottom",
            once: true,
            onEnter: (els) =>
              gsap.fromTo(els, { opacity: 0, y: offset.lg }, { opacity: 1, y: 0, duration: duration.narrative, ease: ease.emphasized, stagger: stagger.loose, overwrite: true }),
          });
          ScrollTrigger.batch("[data-mask]", {
            start: "top bottom",
            once: true,
            onEnter: (els) =>
              gsap.fromTo(els, { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: duration.narrative, ease: ease.emphasized, stagger: stagger.loose }),
          });
          ScrollTrigger.batch("[data-rule]", {
            start: "top bottom",
            once: true,
            onEnter: (els) => gsap.fromTo(els, { scaleX: 0 }, { scaleX: 1, duration: duration.narrative, ease: ease.emphasized, stagger: stagger.base }),
          });
        }

        gsap.utils.toArray<HTMLElement>("[data-parallax]").forEach((el) => {
          gsap.fromTo(el, { yPercent: -6 }, {
            yPercent: 6,
            ease: ease.linear,
            scrollTrigger: { trigger: el.parentElement ?? el, start: "top bottom", end: "bottom top", scrub: true },
          });
        });

        gsap.utils.toArray<HTMLElement>("[data-ink]").forEach((el) => splits.push(inkWords(el)));

        gsap.utils.toArray<HTMLElement>("[data-rise]").forEach((el) => {
          if (!reveals || inView(el)) return; // already on screen: leave it still
          // the wordmark sits in a link that already has an accessible name, so the letters are hidden from assistive tech
          const split = new SplitText(el, { type: "chars", charsClass: "hm-char", aria: "hidden" });
          splits.push(split);
          gsap.fromTo(
            split.chars,
            { yPercent: 110 },
            { yPercent: 0, duration: duration.narrative, ease: ease.emphasized, stagger: stagger.loose, scrollTrigger: { trigger: el, start: "top bottom", once: true } },
          );
        });

        // safety: anything in view that is still hidden once the reveals have had time to run gets shown
        const rescue = () => {
          const show = { duration: duration.slow, ease: ease.standard };
          gsap.utils.toArray<HTMLElement>("[data-animate], [data-mask], [data-rule]").forEach((el) => {
            if (!inView(el)) return;
            const cs = getComputedStyle(el);
            if (cs.opacity === "0") gsap.to(el, { opacity: 1, y: 0, ...show });
            if (cs.clipPath.startsWith("inset(100%")) gsap.to(el, { clipPath: "inset(0% 0% 0% 0%)", ...show });
            if (cs.transform.startsWith("matrix(0,")) gsap.to(el, { scaleX: 1, ...show });
          });
        };
        const safety = window.setTimeout(rescue, SAFETY_AFTER_LOAD_MS);
        let settled = 0;
        const onScrollEnd = () => {
          window.clearTimeout(settled);
          settled = window.setTimeout(rescue, SAFETY_AFTER_SCROLL_MS);
        };
        if (reveals) ScrollTrigger.addEventListener("scrollEnd", onScrollEnd);

        // images and fonts change layout after first paint; also settle triggers right after a route change
        const refresh = () => {
          if (active) ScrollTrigger.refresh();
        };
        const raf = requestAnimationFrame(refresh);
        window.addEventListener("load", refresh, { once: true });
        document.fonts?.ready.then(refresh);
        return () => {
          window.clearTimeout(safety);
          window.clearTimeout(settled);
          ScrollTrigger.removeEventListener("scrollEnd", onScrollEnd);
          cancelAnimationFrame(raf);
          window.removeEventListener("load", refresh);
          splits.forEach((s) => s.revert());
        };
      });
    });

    return () => {
      active = false;
      revert?.();
    };
  }, [pathname]);

  return null;
}
