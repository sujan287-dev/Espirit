import { useSyncExternalStore } from "react";

const REDUCE = "(prefers-reduced-motion: reduce)";
const FINE = "(hover: hover) and (pointer: fine)";

const lists = new Map<string, MediaQueryList>();
const mql = (q: string) => {
  let list = lists.get(q);
  if (!list) lists.set(q, (list = window.matchMedia(q)));
  return list;
};
const matches = (q: string) => typeof window !== "undefined" && mql(q).matches;

/**
 * Live, cheap checks (each MediaQueryList is created once and read on every call), safe inside pointer handlers.
 */
export const prefersReducedMotion = () => matches(REDUCE);

/** Fine pointer with real hover: cursor-driven effects (tilt, magnet, lean) only run here. */
export const hasFinePointer = () => matches(FINE);

const subscribeReduce = (onChange: () => void) => {
  const list = mql(REDUCE);
  list.addEventListener("change", onChange);
  return () => list.removeEventListener("change", onChange);
};

/**
 * prefers-reduced-motion as React state that follows the OS setting while the page is open (Motion's own
 * useReducedMotion reads it once). `null` during server render and hydration, when it is not known yet.
 */
export function useReducedMotion(): boolean | null {
  return useSyncExternalStore(subscribeReduce, prefersReducedMotion, () => null);
}

/** Tells the pre-paint failsafe in layout.tsx that motion code is running, so the `.js-motion` hidden state stays. */
export const markMotionReady = () => {
  if (typeof window !== "undefined") (window as unknown as { __espritMotion?: boolean }).__espritMotion = true;
};
