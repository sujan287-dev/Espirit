"use client";

import { useLayoutEffect } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { DURATION, EASE, HERO_SEQUENCE as S, markMotionReady, orbState } from "@/lib/animations";

gsap.registerPlugin(ScrollTrigger, SplitText);

const all = (sel: string) => gsap.utils.toArray<HTMLElement>(sel);
const hm = (k: string) => all(`[data-hm="${k}"]`);
const rv = (k: string) => all(`[data-reveal="${k}"]`);
const sc = (k: string) => all(`[data-scroll="${k}"]`);

/**
 * Renders nothing. Owns every motion on the Home page, in one place:
 *
 *  hero         entrance (SplitText characters rise through a mask), orb intro, idle, scroll-out, pointer lean
 *  words        headings light up word by word as you scroll (scrub)
 *  fade         sublines and body copy scrub in
 *  room         desktop: pinned; the photograph opens from an inset frame to the full column
 *  cards        stagger in once, drift, image parallax (the tilt itself lives in HomeTreatmentCard, CSS-variable driven)
 *  visit        desktop: pinned; each still wipes up over the last, with progress. Mobile: the CSS crossfade
 *  close        photograph opens from an inset frame to full bleed
 *
 * Rules: nothing is hidden by CSS except the `.js-motion` / `.esprit-intro` flags set before paint, and layout.tsx
 * removes those after 5s if this never starts. Under prefers-reduced-motion nothing is hidden and nothing moves.
 * Everything is created inside gsap.matchMedia, so one revert undoes it all on route change.
 */
export function HomeMotion() {
  useLayoutEffect(() => {
    markMotionReady();
    const root = document.documentElement;
    const mm = gsap.matchMedia();

    mm.add(
      {
        reduce: "(prefers-reduced-motion: reduce)",
        desktop: "(min-width: 768px)",
        fine: "(hover: hover) and (pointer: fine)",
      },
      (ctx) => {
        const { reduce, desktop, fine } = ctx.conditions as Record<string, boolean>;

        if (reduce) {
          // final state immediately, no scroll choreography
          root.classList.remove("js-motion", "esprit-intro");
          Object.assign(orbState, { intro: 1, scroll: 0, idle: 0 });
          return;
        }

        const splits: SplitText[] = [];
        const cleanups: Array<() => void> = [];
        root.classList.add("js-motion", "esprit-intro"); // also covers client-side navigation back to Home
        orbState.intro = 0;
        orbState.idle = 0;
        orbState.scroll = 0;

        /* ---------------- hero entrance ---------------- */
        const lines = hm("hero-line");
        const heroSplit = lines.length ? new SplitText(lines, { type: "words,chars", wordsClass: "hm-word", charsClass: "hm-char" }) : null;
        if (heroSplit) splits.push(heroSplit);
        const chars = heroSplit?.chars ?? [];
        if (chars.length) gsap.set(chars, { yPercent: 115 });

        gsap.ticker.lagSmoothing(0); // keep the entrance on real time even if the first WebGL frames are heavy
        const intro = gsap.timeline({
          defaults: { ease: EASE.out },
          onComplete: () => {
            gsap.ticker.lagSmoothing(500, 33);
            root.classList.remove("esprit-intro");
          },
        });
        intro
          .to(rv("background"), { opacity: 1, duration: S.background.dur, ease: "none" }, S.background.at)
          .fromTo(rv("nav"), { opacity: 0, y: -12 }, { opacity: 1, y: 0, duration: S.nav.dur }, S.nav.at)
          .set(rv("headline"), { opacity: 1 }, S.headline.at)
          .fromTo(chars, { yPercent: 115 }, { yPercent: 0, duration: S.headline.dur + 0.3, stagger: 0.028 }, S.headline.at)
          .to(rv("orb"), { opacity: 1, duration: S.orb.dur }, S.orb.at)
          .to(orbState, { intro: 1, duration: S.orb.dur }, S.orb.at)
          .fromTo(rv("support"), { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: S.support.dur, stagger: S.support.stagger }, S.support.at)
          .to(orbState, { idle: 1, duration: DURATION.slow, ease: EASE.inOut }, S.idleFrom);
        cleanups.push(() => gsap.ticker.lagSmoothing(500, 33));

        /* ---------------- hero scroll-out ---------------- */
        const hero = document.getElementById("hero");
        if (hero) {
          gsap
            .timeline({ scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: 0.6 } })
            .to(orbState, { scroll: 1, ease: "none" }, 0)
            // copy drifts up with the scroll but keeps full opacity, so the buttons never dim
            .to(sc("copy"), { y: -80, ease: "none" }, 0)
            .to(sc("scene"), { opacity: 0, ease: "power1.in" }, 0.35);
        }

        /* ---------------- hero extras: glow drift, pointer lean, magnetic CTA ---------------- */
        const glow = hm("hero-glow");
        if (glow.length) {
          // transform-only drift (no blur filter, no scale), and it rests whenever the hero is off screen
          const drift = gsap.to(glow, { x: -28, y: 18, duration: 11, ease: "sine.inOut", repeat: -1, yoyo: true, force3D: true });
          if (hero) {
            ScrollTrigger.create({
              trigger: hero,
              start: "top bottom",
              end: "bottom top",
              onToggle: (self) => (self.isActive ? drift.play() : drift.pause()),
            });
          }
        }

        if (fine) {
          if (hero && lines.length) {
            const xTo = lines.map((l) => gsap.quickTo(l, "x", { duration: 0.9, ease: "power3.out" }));
            const yTo = lines.map((l) => gsap.quickTo(l, "y", { duration: 0.9, ease: "power3.out" }));
            const onMove = (e: PointerEvent) => {
              if (intro.isActive()) return;
              const nx = e.clientX / window.innerWidth - 0.5;
              const ny = e.clientY / window.innerHeight - 0.5;
              lines.forEach((_, i) => {
                xTo[i](nx * (i % 2 ? 14 : 8));
                yTo[i](ny * 5);
              });
            };
            hero.addEventListener("pointermove", onMove);
            cleanups.push(() => hero.removeEventListener("pointermove", onMove));
          }

          const magnets = hm("magnet").map((el) => ({
            el,
            x: gsap.quickTo(el, "x", { duration: 0.6, ease: "power3.out" }),
            y: gsap.quickTo(el, "y", { duration: 0.6, ease: "power3.out" }),
          }));
          if (magnets.length) {
            const onMove = (e: PointerEvent) => {
              for (const m of magnets) {
                const r = m.el.getBoundingClientRect();
                const dx = e.clientX - (r.left + r.width / 2);
                const dy = e.clientY - (r.top + r.height / 2);
                const near = Math.hypot(dx, dy) < Math.max(r.width, 140);
                m.x(near ? dx * 0.22 : 0);
                m.y(near ? dy * 0.22 : 0);
              }
            };
            window.addEventListener("pointermove", onMove, { passive: true });
            cleanups.push(() => window.removeEventListener("pointermove", onMove));
          }
        }

        /* ---------------- words light up with scroll ---------------- */
        hm("words").forEach((el) => {
          const split = new SplitText(el, { type: "words", wordsClass: "hm-word" });
          splits.push(split);
          gsap.fromTo(
            split.words,
            { opacity: 0.45 },
            { opacity: 1, stagger: 0.12, ease: "none", scrollTrigger: { trigger: el, start: "top 88%", end: "bottom 52%", scrub: true } },
          );
        });

        /* ---------------- sublines and body copy ---------------- */
        hm("fade").forEach((el) => {
          gsap.fromTo(
            el,
            { opacity: 0, y: 28 },
            { opacity: 1, y: 0, ease: "none", scrollTrigger: { trigger: el, start: "top 92%", end: "top 66%", scrub: true } },
          );
        });

        /* ---------------- the room ---------------- */
        const room = hm("room")[0];
        const roomImg = hm("room-img")[0];
        const roomInner = hm("room-img-inner")[0];
        if (room && roomImg) {
          const roomTl = gsap.timeline({
            scrollTrigger: desktop
              ? { trigger: room, start: "top top", end: "+=85%", pin: true, scrub: 0.6, anticipatePin: 1 }
              : { trigger: roomImg, start: "top 88%", end: "top 38%", scrub: 0.6 },
          });
          roomTl.fromTo(roomImg, { clipPath: "inset(14% 16% 14% 16% round 14px)" }, { clipPath: "inset(0% 0% 0% 0% round 14px)", ease: "none" }, 0);
          if (roomInner) roomTl.fromTo(roomInner, { scale: 1.2 }, { scale: 1, ease: "none" }, 0);
        }

        /* ---------------- treatment cards ---------------- */
        const grid = hm("cards")[0];
        const cards = hm("card");
        if (grid && cards.length) {
          gsap.fromTo(
            cards,
            { opacity: 0, y: 56 },
            { opacity: 1, y: 0, duration: DURATION.slow, ease: EASE.out, stagger: 0.12, scrollTrigger: { trigger: grid, start: "top 84%", once: true } },
          );
          if (desktop) {
            hm("card-drift").forEach((el, i) => {
              gsap.fromTo(
                el,
                { y: i % 2 ? 26 : 0 },
                { y: i % 2 ? -8 : 14, ease: "none", scrollTrigger: { trigger: grid, start: "top bottom", end: "bottom top", scrub: true } },
              );
            });
          }
          hm("card-img").forEach((el) => {
            gsap.fromTo(
              el,
              { yPercent: -6, scale: 1.14 },
              { yPercent: 6, scale: 1.14, ease: "none", scrollTrigger: { trigger: el.parentElement ?? el, start: "top bottom", end: "bottom top", scrub: true } },
            );
          });
        }

        /* ---------------- the visit: pinned scrub on desktop, CSS crossfade on mobile ---------------- */
        const visit = hm("visit")[0];
        const frames = hm("visit-frame");
        if (desktop && visit && frames.length > 1) {
          visit.classList.add("hm-scrubbed");
          cleanups.push(() => visit.classList.remove("hm-scrubbed"));
          const inners = hm("visit-frame-inner");
          const dots = hm("visit-dot");
          const progress = hm("visit-progress");
          const steps = frames.length - 1;

          gsap.set(frames, { opacity: 1 });
          gsap.set(frames.slice(1), { clipPath: "inset(100% 0% 0% 0%)" });
          gsap.set(dots, { opacity: 0.3 });
          if (dots[0]) gsap.set(dots[0], { opacity: 1 });

          const tl = gsap.timeline({
            scrollTrigger: { trigger: visit, start: "top top", end: `+=${steps * 70}%`, pin: true, scrub: 0.6, anticipatePin: 1 },
          });
          frames.slice(1).forEach((f, idx) => {
            const i = idx + 1;
            tl.fromTo(f, { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", ease: "none", duration: 1 }, i - 1);
            if (inners[i]) tl.fromTo(inners[i], { scale: 1.14 }, { scale: 1, ease: "none", duration: 1 }, i - 1);
            if (dots[i - 1]) tl.to(dots[i - 1], { opacity: 0.3, duration: 0.2 }, i - 0.5);
            if (dots[i]) tl.to(dots[i], { opacity: 1, duration: 0.2 }, i - 0.5);
          });
          if (progress.length) tl.fromTo(progress, { scaleX: 0.25 }, { scaleX: 1, ease: "none", duration: steps }, 0);
        }

        /* ---------------- closing section ---------------- */
        const close = hm("close")[0];
        const media = hm("close-media")[0];
        const bg = hm("close-bg")[0];
        if (close && media) {
          gsap
            .timeline({ scrollTrigger: { trigger: close, start: "top 85%", end: "top 20%", scrub: 0.6 } })
            .fromTo(media, { clipPath: "inset(10% 7% 10% 7% round 14px)" }, { clipPath: "inset(0% 0% 0% 0% round 0px)", ease: "none" }, 0)
            .fromTo(bg ?? media, { scale: 1.16 }, { scale: 1, ease: "none" }, 0);
          if (bg) {
            gsap.fromTo(bg, { yPercent: -4 }, { yPercent: 4, ease: "none", scrollTrigger: { trigger: close, start: "top bottom", end: "bottom top", scrub: true } });
          }
        }

        /* ---------------- layout changes after first paint ---------------- */
        const refresh = () => ScrollTrigger.refresh();
        window.addEventListener("load", refresh, { once: true });
        document.fonts?.ready.then(refresh);
        cleanups.push(() => window.removeEventListener("load", refresh));

        return () => {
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
