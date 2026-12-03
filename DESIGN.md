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
  display: { fontFamily: "Cormorant Garamond", weights: [400, 500, 600], italic: true }
  body: { fontFamily: Manrope, weights: [400, 500, 600] }
  ui: { fontFamily: Inter, weights: [400, 500, 600] }
  hero: "clamp(54px, 7.2vw, 120px) / 0.96, -0.03em"
  section: "clamp(40px, 4.4vw, 64px) / 1.02, -0.02em"
  support: "clamp(28px, 2.9vw, 42px) / 1.08"
  subline: "display italic clamp(20px, 1.7vw, 24px) / 1.4, champagne"
  body-text: "clamp(15px, 1.18vw, 17px) / 1.8, muted"
  label: "ui 12px 500, tracking 0.08–0.12em"
rounded: { sm: 4px, md: 6px, lg: 8px, frame: 14px, pill: 9999px }
motion:
  ease: "cubic-bezier(0.22, 1, 0.36, 1)  (GSAP expo.out)"
  durations: { fast: 0.3s, normal: 0.6s, slow: 1.2s }
---

# Esprit design system

Tokens live in `src/styles/esprit-tokens.css` and are exposed to Tailwind in `src/app/globals.css` (`bg-esprit-obsidian`, `text-esprit-champagne`, `font-display`, `ease-esprit`…). Home-only lighting and motion styles are in `src/styles/home.css`.

## Colour rules

- Dark theme, by decision. Grounds go obsidian → black-cherry → the lit burgundy band, always melting into each other (no hard edges between sections).
- **One warm glow per section**: a single champagne/burgundy radial. Never stack several.
- Champagne is for CTA fills, italic sublines and small labels. Inside `.esprit-lit` / `.esprit-warm` it is automatically lifted 12% toward pearl: plain champagne on the lit peak measures 4.48:1, the lifted one 5.07:1.
- Measured contrast (WCAG): ivory ≥ 9.4:1 and muted ≥ 7.8:1 on every ground; obsidian on champagne 6.55:1 (7.4:1 lifted).
- No new hues: anything else is a `color-mix` of palette tokens.

## Motion rules

Two owners: `HomeMotion` (Home only) and `PageMotion` (every route). Both run inside `gsap.matchMedia` and revert on route change.

| Hook | Behaviour |
|---|---|
| `data-animate` | rise 24px + fade, batched, starts when the top enters the viewport |
| `data-mask` | image frame opens upward (clip-path) |
| `data-parallax` | inner image layer drifts ±6%, scrubbed |
| `data-ink` | headline words go from 45% to full opacity as the heading climbs (scrubbed; end clamped so it always completes) |
| `data-rule` | hairline draws in from the left |
| `data-rise` | letters rise through a mask once (footer wordmark) |
| `data-nav-tone="photo"` | the nav drops its glass fill over this photo band |
| `data-hm="…"` | Home-only choreography (hero entrance, pinned room, pinned visit, close) |

- Under `prefers-reduced-motion: reduce` nothing is hidden and nothing moves (CSS hides content only under `.js-motion`, which is never set in that case).
- Never `scrub` and `toggleActions` on one trigger. No pinning below 768px.
- Cursor effects (treatment card tilt, magnetic CTA, hero lean) run only on `(hover: hover) and (pointer: fine)`.
- Safety: reveals start at `top bottom`, and a 2.5s pass shows anything still hidden in view. `layout.tsx` drops the hidden state after 5s if GSAP never starts.

## Content rules

- Every string comes from `src/content/copy.ts`, word for word from copy.md. Do not edit wording there without changing copy.md first.
- `[placeholders]` stay in copy.ts and are hidden at render by `src/lib/live.ts` (see LAUNCH.md).
- No invented contact details, addresses or prices.

## Signature patterns (and where they came from)

Patterns were re-implemented from MIT-licensed references (see CREDITS.md); no template file was copied.

- Ink headings and drawn rules: `PageMotion` (after Overstory / Teal Treasury manifesto blocks).
- Frosted nav, giant rising footer wordmark: `Navigation.tsx`, `Footer.tsx` (after Teal Treasury).
- Rolling submit label and field shake: `BookingForm.tsx` (after Oriel / Lilac Meadow).
