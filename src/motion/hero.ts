/**
 * Home hero choreography. All timings are composed from tokens.
 *
 * The headline is the page's main content, so its entrance does not wait for JavaScript at all: CSS plays it from
 * first paint (home.css › .hm-rise, using the same tokens as `headline` below). The other beats are GSAP's and are
 * timed from the moment HomeMotion starts, so on a fast device they land around the headline as before.
 */
import { duration, stagger } from "./tokens";

const headlineAt = duration.instant;
const supportAt = headlineAt + duration.slow;

/** Seconds from the moment HomeMotion starts (`headline`: from first paint, played by CSS). */
export const HERO_SEQUENCE = {
  background: { at: 0, dur: duration.slow },
  headline: { at: headlineAt, dur: duration.narrative, stagger: stagger.tight },
  nav: { at: headlineAt + duration.fast, dur: duration.narrative },
  support: { at: supportAt + duration.instant, dur: duration.narrative, stagger: stagger.loose },
} as const;
