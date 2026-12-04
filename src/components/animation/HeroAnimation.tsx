"use client";

import { useLayoutEffect } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { DURATION, EASE, HERO_SEQUENCE as S, orbState } from "@/lib/animations";

gsap.registerPlugin(ScrollTrigger);

/**
 * Renders nothing. Owns the hero entrance (GSAP) and the scroll-out (ScrollTrigger).
 * Idle motion stays in GlassOrb's frame loop; GSAP only hands it numbers via orbState.
 */
export function HeroAnimation() {
  useLayoutEffect(() => {
    const root = document.documentElement;
    const q = (k: string) => gsap.utils.toArray<HTMLElement>(`[data-reveal="${k}"]`);
    const part = (k: string) => gsap.utils.toArray<HTMLElement>(`[data-scroll="${k}"]`);
    const mm = gsap.matchMedia();
    // Safari's toolbar changes the visual height while you scroll. Refreshing on that
    // resize moves the scrub's end point mid-gesture, so the fade jumps or sticks.
    ScrollTrigger.config({ ignoreMobileResize: true });

    mm.add(
      {
        motion: "(prefers-reduced-motion: no-preference)",
        reduce: "(prefers-reduced-motion: reduce)",
        mobile: "(max-width: 767px)",
      },
      (ctx) => {
        if (ctx.conditions?.reduce) {
          // reduced motion: final state immediately, no scroll choreography
          root.classList.remove("js-motion", "esprit-intro");
          Object.assign(orbState, { intro: 1, scroll: 0, idle: 0 });
          return;
        }

        orbState.intro = 0;
        orbState.idle = 0;

        // keep the entrance on real time even if the first WebGL frames are heavy; restore afterwards
        gsap.ticker.lagSmoothing(0);
        const tl = gsap.timeline({ defaults: { ease: EASE.out }, onComplete: () => gsap.ticker.lagSmoothing(500, 33) });
        tl.to(q("background"), { opacity: 1, duration: S.background.dur, ease: "none" }, S.background.at)
          .fromTo(q("nav"), { opacity: 0, y: -12 }, { opacity: 1, y: 0, duration: S.nav.dur }, S.nav.at)
          .fromTo(q("headline"), { opacity: 0, yPercent: 40 }, { opacity: 1, yPercent: 0, duration: S.headline.dur, stagger: S.headline.stagger }, S.headline.at)
          .to(q("orb"), { opacity: 1, duration: S.orb.dur }, S.orb.at)
          .to(orbState, { intro: 1, duration: S.orb.dur }, S.orb.at)
          .fromTo(q("support"), { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: S.support.dur, stagger: S.support.stagger }, S.support.at)
          .to(orbState, { idle: 1, duration: DURATION.slow, ease: EASE.inOut }, S.idleFrom);

        // scroll-out: orb rises and shrinks, copy fades, hero settles into burgundy.
        // Same timeline on every screen. Phones scrub 1:1 so the fade stays with the finger;
        // the 0.6s smoothing on desktop is what makes a trackpad feel soft, and on Safari it lags.
        const hero = document.getElementById("hero");
        if (hero) {
          const scrub = ctx.conditions?.mobile ? true : 0.6;
          gsap.timeline({ scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub } })
            .to(orbState, { scroll: 1, ease: "none" }, 0)
            .to(part("copy"), { opacity: 0, y: -40, ease: "none", force3D: true }, 0)
            .to(part("scene"), { opacity: 0, ease: "power1.in", force3D: true }, 0.35)
            .to(q("background"), { filter: "brightness(1.15) saturate(1.1)", ease: "none" }, 0);
        }

        return () => {
          gsap.ticker.lagSmoothing(500, 33);
          root.classList.remove("esprit-intro"); // keep js-motion: other pages' reveals rely on it
          gsap.set("[data-reveal], [data-scroll]", { clearProps: "all" });
        };
      },
    );

    return () => mm.revert();
  }, []);

  return null;
}
