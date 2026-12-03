/**
 * Esprit motion constants. One source for GSAP (entrance + scroll) and the
 * R3F frame loop (idle motion), so timing never drifts between the two.
 */
export const EASE = {
  /** cubic-bezier(0.22, 1, 0.36, 1) expressed for GSAP */
  out: "expo.out",
  css: "cubic-bezier(0.22, 1, 0.36, 1)",
  inOut: "sine.inOut",
} as const;

export const DURATION = { fast: 0.3, normal: 0.6, slow: 1.2 } as const;

/** Hero entrance, seconds from first paint (Sujan's sequence) */
export const HERO_SEQUENCE = {
  background: { at: 0, dur: 0.4 },
  nav: { at: 0.4, dur: 0.6 },
  headline: { at: 0.7, dur: 0.8, stagger: 0.12 },
  orb: { at: 0.9, dur: 0.9 },
  support: { at: 1.5, dur: 0.7, stagger: 0.1 },
  idleFrom: 2.2,
} as const;

/** Orb behaviour, read by GlassOrb's frame loop */
export const ORB_MOTION = {
  introScaleFrom: 0.65,
  rotationPeriod: 22, // seconds per full turn (spec 15–25s)
  floatAmplitude: 0.08,
  floatPeriod: 6,
  pointerTilt: 0.18, // radians at screen edge
  pointerDamping: 3,
  scrollLift: 1.1, // world units the orb rises over the hero scroll
  scrollScaleTo: 0.72,
} as const;

/**
 * Mutable bridge between GSAP and the WebGL loop. GSAP tweens these numbers;
 * the frame loop reads them each frame. No React re-renders involved.
 */
export const orbState = { intro: 0, scroll: 0, idle: 0 };

export const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Tells the pre-paint failsafe in layout.tsx that GSAP took over, so `.js-motion` hiding stays. */
export const markMotionReady = () => {
  if (typeof window !== "undefined") (window as unknown as { __espritMotion?: boolean }).__espritMotion = true;
};
