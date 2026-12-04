/**
 * Motion's small WAAPI `animate` (motion/mini, a few KB), for UI feedback that must be ready on first paint:
 * menus, alerts, the form's confirmation and the nav indicator. Each helper animates transform and opacity only,
 * commits its end state, and stops cleanly when interrupted (the next call starts from wherever it was).
 * Under prefers-reduced-motion nothing travels: a short fade, or the end state at once.
 * Spring-driven pointer gestures live in pointer.ts, loaded on demand.
 */
import { animate } from "motion/mini";
import { offset, reduced, tween, type DurationToken } from "./tokens";
import { prefersReducedMotion } from "./reduced";

type Move = { y?: number; dur?: DurationToken };

/** Put an element in its "before entering" state, before it paints (call from useLayoutEffect). */
export function startHidden(el: HTMLElement, y: number = offset.sm) {
  el.style.opacity = "0";
  el.style.transform = prefersReducedMotion() ? "none" : `translateY(${y}px)`;
}

/** Fade and settle into place: things arriving (decelerate). */
export function show(el: Element, { dur = "base" }: Move = {}) {
  return prefersReducedMotion()
    ? animate(el, { opacity: 1, transform: "none" }, reduced.fade)
    : animate(el, { opacity: 1, transform: "translateY(0px)" }, tween(dur, "decelerate"));
}

/** Fade and drift away: things leaving (accelerate, shorter than the entrance). */
export function hide(el: Element, { y = offset.sm, dur = "fast" }: Move = {}) {
  return prefersReducedMotion()
    ? animate(el, { opacity: 0 }, reduced.fade)
    : animate(el, { opacity: 0, transform: `translateY(${y}px)` }, tween(dur, "accelerate"));
}

/** Slide an indicator to a new place and size (a FLIP move, transform only). */
export function glide(el: Element, transform: string) {
  return prefersReducedMotion()
    ? animate(el, { transform, opacity: 1 }, reduced.instant)
    : animate(el, { transform, opacity: 1 }, tween("slow", "emphasized"));
}

/** A short horizontal shake: "this needs another look". Skipped under reduced motion (the icon and text remain). */
export function shake(els: Element[]) {
  if (!els.length || prefersReducedMotion()) return;
  animate(
    els,
    { transform: ["translateX(0px)", "translateX(-6px)", "translateX(5px)", "translateX(-3px)", "translateX(0px)"] },
    tween("slow", "emphasized"),
  );
}
