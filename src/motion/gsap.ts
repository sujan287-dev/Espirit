/**
 * GSAP setup, in one place. SplitText is registered once, and the token easings are handed to GSAP as functions
 * built by Motion's cubicBezier, so GSAP, Motion and CSS all run the same four curves from src/motion/tokens.ts.
 *
 * ScrollTrigger is loaded on demand (loadScrollTrigger): it is only needed once the page can scroll, and keeping it
 * out of the first bundle keeps every route's initial JavaScript inside the budget (HANDOFF.md › Performance).
 */
import { gsap } from "gsap";
import { SplitText } from "gsap/SplitText";
import type { ScrollTrigger as ScrollTriggerType } from "gsap/ScrollTrigger";
import { cubicBezier } from "motion";
import { easing, type EasingToken } from "./tokens";

gsap.registerPlugin(SplitText);

const curve = (t: EasingToken) => {
  const [x1, y1, x2, y2] = easing[t];
  return cubicBezier(x1, y1, x2, y2);
};

/** GSAP eases for the token curves, plus the two non-UI eases: linear (scrubbed) and ambient (slow loops). */
export const ease = {
  standard: curve("standard"),
  emphasized: curve("emphasized"),
  decelerate: curve("decelerate"),
  accelerate: curve("accelerate"),
  linear: "none",
  ambient: "sine.inOut",
} satisfies Record<EasingToken | "linear" | "ambient", gsap.EaseString | gsap.EaseFunction>;

let scrollTrigger: Promise<typeof ScrollTriggerType> | null = null;

/** Loads and registers ScrollTrigger once; every caller shares the same promise. */
export function loadScrollTrigger() {
  scrollTrigger ??= import("gsap/ScrollTrigger").then(({ ScrollTrigger }) => {
    gsap.registerPlugin(ScrollTrigger);
    // the mobile address bar showing/hiding resizes the viewport; do not recompute every trigger for that
    ScrollTrigger.config({ ignoreMobileResize: true });
    return ScrollTrigger;
  });
  return scrollTrigger;
}

export { gsap, SplitText };
