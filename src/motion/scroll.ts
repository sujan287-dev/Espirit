/**
 * Scroll patterns shared by PageMotion (every route) and HomeMotion (Home), so each effect has one implementation.
 * GSAP-only module: import it from code that already loaded src/motion/gsap.ts.
 */
import type { ScrollTrigger } from "gsap/ScrollTrigger";
import { gsap, SplitText } from "./gsap";

/**
 * Lowest opacity a word of an "ink" heading rests at before it lights up. 0.55 keeps the unlit words at 3.9:1 on
 * the darkest section background, so a heading is readable (large text, WCAG AA) at every scroll position.
 */
export const INK_FLOOR = 0.55;

/**
 * Headline words go from INK_FLOOR to full opacity as the heading climbs the screen (scrubbed, reversible).
 * The heading itself is never hidden. Returns the split so the caller can revert it.
 */
export function inkWords(el: HTMLElement, trigger: ScrollTrigger.Vars = {}) {
  const split = new SplitText(el, { type: "words", wordsClass: "hm-word" });
  gsap.fromTo(
    split.words,
    { opacity: INK_FLOOR },
    {
      opacity: 1,
      stagger: 0.12, // share of the scroll range per word, not seconds: the effect follows the scrollbar
      ease: "none",
      // clamp() keeps the end reachable for headings near the bottom of a page, so none stays half-lit
      scrollTrigger: { trigger: el, start: "top 90%", end: "clamp(bottom 60%)", scrub: true, ...trigger },
    },
  );
  return split;
}
