---
version: 1
name: "Esprit"
description: "A quiet spa in Dubai. Night-dark burgundy rooms, one warm champagne light, slow serif type."
colors:
  obsidian: "#160D12"        # page ground
  black-cherry: "#351522"    # section ground
  burgundy: "#762D43"        # glow, tints, gradients
  lit: "color-mix(black-cherry 55%, burgundy)"   # brightest band (.esprit-lit peak)
  champagne: "#C18B72"       # CTA fill, sublines, small labels
  champagne-on-lit: "color-mix(champagne 88%, pearl)"  # champagne inside .esprit-lit / .esprit-warm (AA)
  ivory: "#E9D8C8"           # primary type
  muted: "#D6C6BB"           # body copy (lifted from #B6A49A)
  pearl: "#F6EEE7"           # highlights only
typography:
  display: { fontFamily: "Cormorant Garamond", weights: [400], italic: true }
  body: { fontFamily: Manrope, weights: [400] }
  ui: { fontFamily: Inter, weights: [400, 500, 600] }
  hero: "clamp(54px, 7.2vw, 120px) / 0.96, -0.03em"
  section: "clamp(40px, 4.4vw, 64px) / 1.02, -0.02em"
  support: "clamp(28px, 2.9vw, 42px) / 1.08"
  subline: "display italic clamp(20px, 1.7vw, 24px) / 1.4, champagne"
  body-text: "clamp(15px, 1.18vw, 17px) / 1.8, muted"
  label: "ui 12px 500, tracking 0.08–0.12em"
rounded: { sm: 4px, md: 6px, lg: 8px, frame: 14px, pill: 9999px }
motion:   # src/motion/tokens.ts, mirrored as --esprit-dur-* / --esprit-ease-* in esprit-tokens.css
  durations: { instant: 100ms, fast: 160ms, base: 240ms, slow: 420ms, narrative: 700ms }
  easings:
    standard: "cubic-bezier(0.2, 0, 0, 1)"
    emphasized: "cubic-bezier(0.22, 1, 0.36, 1)   # the house curve (--esprit-ease)"
    decelerate: "cubic-bezier(0, 0, 0, 1)"
    accelerate: "cubic-bezier(0.3, 0, 1, 1)"
  springs: { subtle: 220/26/1, responsive: 420/34/0.8, playful: 380/15/0.9, heavy: 120/22/1.6 }   # stiffness/damping/mass
  staggers: { tight: 30ms, base: 50ms, loose: 80ms }
---

# Esprit design system

Tokens live in `src/styles/esprit-tokens.css` and are exposed to Tailwind in `src/app/globals.css` (`bg-esprit-obsidian`, `text-esprit-champagne`, `font-display`, `ease-emphasized`, `duration-(--esprit-dur-base)`…). Motion tokens live in `src/motion/tokens.ts`; a unit test keeps the CSS copies identical. Home-only lighting and motion styles are in `src/styles/home.css`. Primitives: `components/ui` (Button, TextLink, Field, Card). A live preview of every primitive state, the palette with measured contrast and the motion tokens runs at `/dev/ui` in development.

## Colour rules

- Dark theme, by decision. Grounds go obsidian → black-cherry → the lit burgundy band, always melting into each other (no hard edges between sections).
- **One warm glow per section**: a single champagne/burgundy radial. Never stack several.
- Champagne is for CTA fills, italic sublines and small labels. Inside `.esprit-lit` / `.esprit-warm` it is automatically lifted 12% toward pearl: plain champagne on the lit peak measures 4.48:1, the lifted one 5.07:1.
- Measured contrast (WCAG): ivory ≥ 9.4:1 and muted ≥ 7.8:1 on every ground; obsidian on champagne 6.55:1 (7.4:1 lifted).
- No new hues: anything else is a `color-mix` of palette tokens.

## Motion rules

**One owner per element and property.** Never animate the same property of the same element from two systems.

| System | Owns | May animate |
|---|---|---|
| **GSAP + ScrollTrigger** (`HomeMotion`, `PageMotion`) | page-level load and scroll choreography: hero entrance of the nav, orb and calls to action, pins, scrubs, reveals, parallax, ink headings | transform, opacity, clip-path; the orb's `orbState` numbers |
| **Motion** (`src/motion/ui.ts`, `src/motion/pointer.ts`) | React UI and gestures: mobile menu enter/exit, nav indicator glide, form feedback (shake, alert, confirmation), card tilt, magnetic CTAs, hero line lean | transform, opacity |
| **CSS** (token variables) | static state styling: hover, focus, press, the frosted nav, the card glare and image zoom, the roll label, two slow ambient loops; and one entrance, the Home headline letters (`.hm-rise`), which must not wait for JavaScript because they are the page's Largest Contentful Paint | colour, border, shadow; transform/opacity only on elements nothing else animates |
| **React Three Fiber** (`GlassOrb`) | the orb's render loop (reads `orbState` through refs; no React state per frame) | the WebGL scene |

Hand-offs: GSAP moves wrappers (`[data-hm="card"]`, `[data-scroll="copy"]`); Motion moves the element inside (`.hm-card`, a `Magnetic` span, a `HeroLine`). CSS raises the hero letters (rendered as spans on the server) from first paint; Motion leans the line that holds them, after the entrance ends. GSAP tweens `orbState`; R3F reads it.

| Hook | Behaviour |
|---|---|
| `data-animate` | rise 24px + fade (narrative, emphasized), batched, starts when the top enters the viewport |
| `data-mask` | image frame opens upward (clip-path) |
| `data-parallax` | inner image layer drifts ±6%, scrubbed |
| `data-ink` / `data-hm="words"` | headline words go from 55% to full opacity as the heading climbs (scrubbed; never below 3.9:1 contrast) |
| `data-hm="fade"` | Home sublines and body copy rise in once, then stay (never tied to scroll position, so text never rests half-transparent) |
| `data-rule` | hairline draws in from the left |
| `data-rise` | letters rise through a mask once (footer wordmark) |
| `data-nav-tone="photo"` | the nav drops its glass fill over this photo band |
| `data-hm="…"` | Home-only choreography (hero entrance, pinned room, pinned visit, close) |

- Durations: micro-interactions `instant`–`base` (100–240ms), component transitions `base`–`slow` (240–420ms), entrances and reveals `narrative` (700ms). Exits are shorter than entrances.
- Under `prefers-reduced-motion: reduce` nothing is hidden and nothing travels: GSAP skips everything, Motion helpers fade or jump to the end, pointer gestures rest, the live orb unmounts (checked live), CSS loops stop.
- Never `scrub` and `toggleActions` on one trigger. No pinning below 768px. A trigger inside a pinned section is created before its pin.
- Cursor effects run only on `(hover: hover) and (pointer: fine)`, and their code is only downloaded there.
- Safety: reveals start at `top bottom`, and a safety pass (2.5s after load, and again whenever scrolling stops) shows anything still hidden in view. `layout.tsx` drops the hidden state after 5s if motion code never starts.

## Content rules

- Every string comes from `src/content/copy.ts`, word for word from copy.md. Do not edit wording there without changing copy.md first.
- `[placeholders]` stay in copy.ts and are hidden at render by `src/lib/live.ts` (see LAUNCH.md).
- No invented contact details, addresses or prices.

## Signature patterns (and where they came from)

Patterns were re-implemented from MIT-licensed references (see CREDITS.md); no template file was copied.

- Ink headings and drawn rules: `PageMotion` (after Overstory / Teal Treasury manifesto blocks).
- Frosted nav, giant rising footer wordmark: `Navigation.tsx`, `Footer.tsx` (after Teal Treasury).
- Rolling submit label and field shake: `BookingForm.tsx` (after Oriel / Lilac Meadow).
