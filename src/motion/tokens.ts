/**
 * Esprit motion tokens: the only source of durations, easings, springs and staggers.
 *
 * Who reads what:
 *  - GSAP (page-level load and scroll choreography) reads the numbers here, in seconds, through src/motion/gsap.ts.
 *  - Motion (React UI and gestures) reads `tween()` / `spring` here.
 *  - CSS (hover, focus and press styling) reads the mirrored custom properties in src/styles/esprit-tokens.css
 *    (--esprit-dur-*, --esprit-ease-*, --esprit-ambient-*). tests/unit/motion-tokens.test.ts fails if the two drift.
 *
 * When to use which (see HANDOFF.md › Motion tokens):
 *  instant   100ms  state flips that must feel immediate (pressed, toggled)
 *  fast      160ms  small hover/focus feedback, exits
 *  base      240ms  most hover/press transitions, menus and alerts entering
 *  slow      420ms  component transitions (card hover, field shake, label roll)
 *  narrative 700ms  entrances and reveals that tell the page's story (hero, scroll reveals)
 */

export const duration = { instant: 0.1, fast: 0.16, base: 0.24, slow: 0.42, narrative: 0.7 } as const;
export type DurationToken = keyof typeof duration;

/** Same values in milliseconds, for CSS and Web APIs. */
export const durationMs = {
  instant: 100,
  fast: 160,
  base: 240,
  slow: 420,
  narrative: 700,
} as const satisfies Record<DurationToken, number>;

type Bezier = readonly [number, number, number, number];

/**
 * standard     most UI state changes
 * emphasized   Esprit's signature curve (fast start, long soft landing): entrances, reveals, hover lifts
 * decelerate   things arriving (menus opening, alerts entering)
 * accelerate   things leaving (menus closing)
 */
export const easing = {
  standard: [0.2, 0, 0, 1],
  emphasized: [0.22, 1, 0.36, 1],
  decelerate: [0, 0, 0, 1],
  accelerate: [0.3, 0, 1, 1],
} as const satisfies Record<string, Bezier>;
export type EasingToken = keyof typeof easing;

export const easingCss = Object.fromEntries(
  Object.entries(easing).map(([k, [x1, y1, x2, y2]]) => [k, `cubic-bezier(${x1}, ${y1}, ${x2}, ${y2})`]),
) as Record<EasingToken, string>;

/**
 * Springs for user-driven, interruptible motion (Motion `useSpring` / `transition: { type: "spring" }`).
 *  subtle      settles without overshoot: card tilt
 *  responsive  quick and firm: magnetic CTA
 *  playful     visible overshoot. Not used on Esprit (too lively for the brand); kept for completeness.
 *  heavy       slow, weighty follow: hero headline lean
 */
export const spring = {
  subtle: { stiffness: 220, damping: 26, mass: 1 },
  responsive: { stiffness: 420, damping: 34, mass: 0.8 },
  playful: { stiffness: 380, damping: 15, mass: 0.9 },
  heavy: { stiffness: 120, damping: 22, mass: 1.6 },
} as const satisfies Record<string, { stiffness: number; damping: number; mass: number }>;
export type SpringToken = keyof typeof spring;

/** Seconds between siblings: tight for characters, base for short lists, loose for blocks and cards. */
export const stagger = { tight: 0.03, base: 0.05, loose: 0.08 } as const;

/** Travel distances in px for things that move into place (reveal rise, menu drop, alert nudge, card stagger). */
export const offset = { xs: 4, sm: 8, md: 16, lg: 24, xl: 48 } as const;

/** Scroll-linked motion has no duration: it follows the scrollbar. `smooth` adds a short catch-up lag. */
export const scrub = { smooth: 0.6, direct: true } as const;

/**
 * Slow ambient loops, outside the UI ranges on purpose (they run while nothing is being interacted with,
 * and all of them stop under reduced motion). Seconds.
 */
export const ambient = {
  orbTurn: 22, // glass orb: one full turn
  orbFloat: 6, // glass orb: one float cycle
  glowDrift: 11, // hero glow: one drift leg
  sequenceLoop: 16, // Home "What to expect" crossfade on small screens (4 stills)
  lightDrift: 14, // inner-page hero light
} as const;

/** A Motion tween from tokens: `transition={tween("base", "decelerate")}`. */
export const tween = (d: DurationToken, e: EasingToken = "standard") => ({ duration: duration[d], ease: easing[e] });

/**
 * Reduced-motion variants. Under prefers-reduced-motion nothing travels: either the final state appears at once,
 * or (when a change must still be noticed, such as an alert appearing) a short opacity fade.
 */
export const reduced = {
  instant: { duration: 0 },
  fade: { duration: duration.fast, ease: easing.standard },
} as const;
