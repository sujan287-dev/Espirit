"use client";

import { useLayoutEffect } from "react";
import type { ScrollTrigger as ScrollTriggerType } from "gsap/ScrollTrigger";
import { ease, gsap, loadScrollTrigger, SplitText } from "@/motion/gsap";
import { HERO_SEQUENCE as S } from "@/motion/hero";
import { inkWords } from "@/motion/scroll";
import { duration, offset, scrub, stagger } from "@/motion/tokens";
import { markMotionReady } from "@/motion/reduced";

const all = (sel: string) => gsap.utils.toArray<HTMLElement>(sel);
const hm = (k: string) => all(`[data-hm="${k}"]`);
const rv = (k: string) => all(`[data-reveal="${k}"]`);
const sc = (k: string) => all(`[data-scroll="${k}"]`);

/** Inset frames the room, visit and close photographs open from. */
const FRAME = {
  room: "inset(14% 16% 14% 16% round 14px)",
  close: "inset(10% 7% 10% 7% round 14px)",
  hidden: "inset(100% 0% 0% 0%)",
  open: "inset(0% 0% 0% 0%)",
};
/** One visit step (one photo opening), in scrubbed timeline units rather than seconds. */
const STEP = 1;
/** Share of one visit step the progress dots take to cross-fade (scrubbed timeline units, not seconds). */
const DOT_FADE = 0.2;

/**
 * Renders nothing. Owns the Home page's page-level motion (GSAP), in one place:
 *
 *  hero    entrance of the nav and calls to action around the headline (whose letters CSS raises from first
 *          paint), scroll-out (copy lifts, photo parallax)
 *  words   headings light up word by word as you scroll (scrubbed, never below INK_FLOOR)
 *  fade    sublines, body copy and links rise in once when they reach the screen, then stay put
 *  room    desktop: pinned; the photograph opens from an inset frame to the full column
 *  cards   stagger in once, drift, image parallax
 *  visit   each still wipes up over the last, with progress. Desktop: pinned. Phones: unpinned, as the card crosses
 *  close   photograph opens from an inset frame to full bleed
 *
 * Not here (Motion owns them, on their own elements): hero line pointer lean (HeroLine), magnetic CTAs
 * (Magnetic), card tilt (HomeTreatmentCard), the mobile menu and the nav indicator (Navigation).
 *
 * The entrance needs only GSAP core, which ships with the page. ScrollTrigger loads straight after, then the scroll
 * work is added to the same context. Nothing is hidden by CSS except the `.js-motion` / `.esprit-intro` flags set
 * before paint, and layout.tsx removes those after 5s if this never starts. Under prefers-reduced-motion nothing is
 * hidden and nothing moves. Everything lives inside gsap.matchMedia, so one revert undoes it all on route change.
 */
export function HomeMotion() {
  useLayoutEffect(() => {
    markMotionReady();
    const root = document.documentElement;
    const mm = gsap.matchMedia();

    mm.add(
      // GSAP calls this only while at least one condition matches. `reduce` and `motion` are complements, so one
      // always does; without `motion`, a narrow screen with motion allowed matches nothing, the entrance never runs
      // and the hero's nav and calls to action stay hidden.
      { reduce: "(prefers-reduced-motion: reduce)", motion: "(prefers-reduced-motion: no-preference)", desktop: "(min-width: 768px)" },
      (ctx) => {
        const { reduce, desktop } = ctx.conditions as Record<string, boolean>;

        if (reduce) {
          // final state immediately, no scroll choreography
          root.classList.remove("js-motion", "esprit-intro");
          return;
        }

        let active = true;
        const splits: SplitText[] = [];
        const cleanups: Array<() => void> = [];
        root.classList.add("js-motion", "esprit-intro"); // also covers client-side navigation back to Home

        /* ---------------- hero entrance (GSAP core only, runs at once) ---------------- */
        // The headline letters are not here: CSS raises them from first paint (home.css › .hm-rise), so the page's
        // main text never waits for this script. GSAP brings in the rest around them.
        gsap.ticker.lagSmoothing(0); // keep the entrance on real time even if the first frames are heavy
        const restoreLag = () => gsap.ticker.lagSmoothing(500, 33);
        gsap
          .timeline({
            defaults: { ease: ease.emphasized },
            onComplete: () => {
              restoreLag();
              root.classList.remove("esprit-intro"); // also tells HeroLine the lean may start
            },
          })
          .to(rv("background"), { opacity: 1, duration: S.background.dur, ease: ease.linear }, S.background.at)
          .fromTo(rv("nav"), { opacity: 0, y: -offset.md }, { opacity: 1, y: 0, duration: S.nav.dur }, S.nav.at)
          .fromTo(rv("support"), { opacity: 0, y: offset.md }, { opacity: 1, y: 0, duration: S.support.dur, stagger: S.support.stagger }, S.support.at);
        cleanups.push(restoreLag);

        /* ---------------- everything scroll-driven, once ScrollTrigger is here ---------------- */
        loadScrollTrigger().then((ScrollTrigger) => {
          if (active) ctx.add(() => scrollWork(ScrollTrigger, desktop, splits, cleanups, () => active));
        });

        return () => {
          active = false;
          cleanups.forEach((fn) => fn());
          splits.forEach((s) => s.revert());
          root.classList.remove("esprit-intro");
        };
      },
    );

    return () => mm.revert();
  }, []);

  return null;
}

function scrollWork(
  ScrollTrigger: typeof ScrollTriggerType,
  desktop: boolean,
  splits: SplitText[],
  cleanups: Array<() => void>,
  isActive: () => boolean,
) {
  // On touch screens the scrubs follow the finger 1:1: the 0.6s catch-up that makes a trackpad feel soft trails
  // behind a finger (and Safari's momentum scroll). Same timelines everywhere; only the lag differs.
  const touch = window.matchMedia("(hover: none) and (pointer: coarse)").matches;
  const follow = touch ? scrub.direct : scrub.smooth;

  /* ---------------- hero scroll-out ---------------- */
  const hero = document.getElementById("hero");
  if (hero) {
    gsap
      // 1:1 with the scroll everywhere: a catch-up here made the full-screen photo trail behind the page and read as
      // lag. Both layers are promoted (will-change in HeroMedia / HeroContent), so this is compositor-only work.
      .timeline({ defaults: { force3D: true }, scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: scrub.direct } })
      // copy drifts up with the scroll but keeps full opacity, so the buttons never dim
      .to(sc("copy"), { y: -80, ease: ease.linear }, 0)
      // the photo moves at a slower pace than the page (parallax) and dims into the next section
      .to(sc("scene"), { yPercent: 18, ease: ease.linear }, 0)
      .to(sc("scene"), { opacity: 0.35, ease: ease.accelerate }, 0.4);
  }

  /*
   * Headings and copy first, pins after: a trigger inside a pinned section must be measured before its pin, or
   * the pin's extra scroll length gets added to it (the room and visit headings sit inside their pins).
   */
  hm("words").forEach((el) => splits.push(inkWords(el)));

  const fades = hm("fade");
  if (fades.length) {
    gsap.set(fades, { opacity: 0, y: offset.lg });
    ScrollTrigger.batch(fades, {
      start: "top 92%",
      once: true,
      onEnter: (els) => gsap.to(els, { opacity: 1, y: 0, duration: duration.narrative, ease: ease.emphasized, stagger: stagger.loose, overwrite: true }),
    });
  }

  /* ---------------- the room ---------------- */
  const room = hm("room")[0];
  const roomImg = hm("room-img")[0];
  const roomInner = hm("room-img-inner")[0];
  if (room && roomImg) {
    const roomTl = gsap.timeline({
      scrollTrigger: desktop
        ? { trigger: room, start: "top top", end: "+=85%", pin: true, scrub: scrub.smooth, anticipatePin: 1 }
        : { trigger: roomImg, start: "top 88%", end: "top 38%", scrub: follow },
    });
    roomTl.fromTo(roomImg, { clipPath: FRAME.room }, { clipPath: "inset(0% 0% 0% 0% round 14px)", ease: ease.linear }, 0);
    if (roomInner) roomTl.fromTo(roomInner, { scale: 1.2 }, { scale: 1, ease: ease.linear }, 0);
  }

  /* ---------------- treatment cards ---------------- */
  const grid = hm("cards")[0];
  const cards = hm("card");
  if (grid && cards.length) {
    gsap.fromTo(
      cards,
      { opacity: 0, y: offset.xl },
      { opacity: 1, y: 0, duration: duration.narrative, ease: ease.emphasized, stagger: stagger.loose, scrollTrigger: { trigger: grid, start: "top 84%", once: true } },
    );
    if (desktop) {
      hm("card-drift").forEach((el, i) => {
        gsap.fromTo(
          el,
          { y: i % 2 ? 26 : 0 },
          { y: i % 2 ? -8 : 14, ease: ease.linear, scrollTrigger: { trigger: grid, start: "top bottom", end: "bottom top", scrub: scrub.direct } },
        );
      });
    }
    hm("card-img").forEach((el) => {
      gsap.fromTo(
        el,
        { yPercent: -6, scale: 1.14 },
        { yPercent: 6, scale: 1.14, ease: ease.linear, scrollTrigger: { trigger: el.parentElement ?? el, start: "top bottom", end: "bottom top", scrub: scrub.direct } },
      );
    });
  }

  /* ---------------- the visit: pinned scrub on desktop, an unpinned scroll scrub on phones ---------------- */
  // Phones used to play a 16s CSS crossfade while the progress line and dots stayed still, so the sequence looked
  // stuck. Now the stills, line and dots follow the scroll there too, as the card travels through the screen. No
  // pin on phones (a pin fights the collapsing address bar on iOS). The CSS crossfade remains the no-JavaScript
  // fallback; reduced motion never reaches this code and keeps the first still.
  const visit = hm("visit")[0];
  const frames = hm("visit-frame");
  if (visit && frames.length > 1) {
    visit.classList.add("hm-scrubbed");
    cleanups.push(() => visit.classList.remove("hm-scrubbed"));
    const inners = hm("visit-frame-inner");
    const dots = hm("visit-dot");
    const progress = hm("visit-progress");
    const steps = frames.length - 1;

    gsap.set(frames, { opacity: 1 });
    gsap.set(frames.slice(1), { clipPath: FRAME.hidden });
    gsap.set(dots, { opacity: 0.3 });
    if (dots[0]) gsap.set(dots[0], { opacity: 1 });

    const stage = hm("visit-stage")[0] ?? visit;
    const tl = gsap.timeline({
      scrollTrigger: desktop
        ? { trigger: visit, start: "top top", end: `+=${steps * 70}%`, pin: true, scrub: scrub.smooth, anticipatePin: 1 }
        : { trigger: stage, start: "top 70%", end: "bottom 30%", scrub: follow },
    });
    frames.slice(1).forEach((f, idx) => {
      const i = idx + 1;
      tl.fromTo(f, { clipPath: FRAME.hidden }, { clipPath: FRAME.open, ease: ease.linear, duration: STEP }, i - 1);
      if (inners[i]) tl.fromTo(inners[i], { scale: 1.14 }, { scale: 1, ease: ease.linear, duration: STEP }, i - 1);
      if (dots[i - 1]) tl.to(dots[i - 1], { opacity: 0.3, duration: DOT_FADE }, i - 0.5);
      if (dots[i]) tl.to(dots[i], { opacity: 1, duration: DOT_FADE }, i - 0.5);
    });
    if (progress.length) tl.fromTo(progress, { scaleX: 0.25 }, { scaleX: 1, ease: ease.linear, duration: steps }, 0);
  }

  /* ---------------- closing section ---------------- */
  const close = hm("close")[0];
  const media = hm("close-media")[0];
  const bg = hm("close-bg")[0];
  if (close && media) {
    gsap
      .timeline({ scrollTrigger: { trigger: close, start: "top 85%", end: "top 20%", scrub: follow } })
      .fromTo(media, { clipPath: FRAME.close }, { clipPath: "inset(0% 0% 0% 0% round 0px)", ease: ease.linear }, 0)
      .fromTo(bg ?? media, { scale: 1.16 }, { scale: 1, ease: ease.linear }, 0);
    if (bg) {
      gsap.fromTo(bg, { yPercent: -4 }, { yPercent: 4, ease: ease.linear, scrollTrigger: { trigger: close, start: "top bottom", end: "bottom top", scrub: scrub.direct } });
    }
  }

  /* ---------------- layout changes after first paint ---------------- */
  const refresh = () => {
    if (isActive()) ScrollTrigger.refresh();
  };
  if (document.readyState === "complete") requestAnimationFrame(refresh);
  else window.addEventListener("load", refresh, { once: true });
  document.fonts?.ready.then(refresh);
  cleanups.push(() => window.removeEventListener("load", refresh));
}
