/**
 * Home hero choreography and the bridge to the WebGL orb. All timings are composed from tokens.
 *
 * The headline is the page's main content, so its entrance does not wait for JavaScript at all: CSS plays it from
 * first paint (home.css › .hm-rise, using the same tokens as `headline` below). The other beats are GSAP's and are
 * timed from the moment HomeMotion starts, so on a fast device they land around the headline as before.
 */
import { ambient, duration, stagger } from "./tokens";

const headlineAt = duration.instant;
const orbAt = headlineAt + duration.slow;

/** Seconds from the moment HomeMotion starts (`headline`: from first paint, played by CSS). */
export const HERO_SEQUENCE = {
  background: { at: 0, dur: duration.slow },
  headline: { at: headlineAt, dur: duration.narrative, stagger: stagger.tight },
  nav: { at: headlineAt + duration.fast, dur: duration.narrative },
  orb: { at: orbAt, dur: duration.narrative },
  support: { at: orbAt + duration.instant, dur: duration.narrative, stagger: stagger.loose },
  idle: { at: orbAt + duration.narrative, dur: duration.narrative },
} as const;

/** Orb behaviour, read by GlassOrb's frame loop. Distances are world units, angles radians. */
export const ORB_MOTION = {
  introScaleFrom: 0.65,
  rotationPeriod: ambient.orbTurn,
  floatAmplitude: 0.08,
  floatPeriod: ambient.orbFloat,
  pointerTilt: 0.18, // at the screen edge
  pointerDamping: 3, // THREE.MathUtils.damp lambda
  scrollLift: 1.1, // how far the orb rises over the hero scroll
  scrollScaleTo: 0.72,
} as const;

/**
 * Mutable bridge between GSAP and the WebGL loop: GSAP tweens these numbers, the frame loop reads them each frame.
 * No React state is involved, so nothing re-renders per frame.
 */
export const orbState = { intro: 0, scroll: 0, idle: 0 };
