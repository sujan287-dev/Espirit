# Esprit: launch handoff

This covers how the site is built, how to change it safely, and what to check before and after launch. Design and motion rules are in [DESIGN.md](DESIGN.md). Decisions the client still has to make are in [LAUNCH.md](LAUNCH.md).

## 1. Architecture

- **Next.js 15 App Router.** Every page is static (prerendered at build time) and there is no server code. The booking form posts from the browser to whatever `NEXT_PUBLIC_BOOKING_ENDPOINT` points at.
- **Content.** Every visible string is in `src/content/copy.ts`. The one exception is the Home hero, whose copy is inline in `components/hero/HeroContent.tsx`. Sentences containing a `[placeholder]` are hidden at render by `src/lib/live.ts`.
- **Styling.** Tailwind v4 is configured CSS-first: the tokens are in `src/styles/esprit-tokens.css` and are mapped into Tailwind in `src/app/globals.css`. Home-only lighting is in `src/styles/home.css`.
- **Motion.** There are four systems, each with its own territory (see section 2). All motion code loads after first paint.
- **3D.** The hero glass orb (`components/hero/GlassOrb.tsx`) is React Three Fiber with drei's MeshTransmissionMaterial. It loads only when all of these hold:
  - the browser is idle,
  - WebGL is available (software rendering counts: it gets the lighter software tier),
  - motion is allowed,
  - Save-Data is off.

  Otherwise a CSS still of the orb is shown, and that still is always underneath the live orb anyway. The still floats slowly (`.hm-orb-float`, off under reduced motion), so the hero never sits frozen.
- **Hero on phones.** One screen tall (`100svh`, floor 600px); the orb fills the space under the buttons and the still matches its size (61% of the scene height). Held sideways (`short:` variant in `globals.css`: landscape, height ≤ 520px) the copy sits left and the orb right. On touch screens the hero, room and closing scrubs follow the finger 1:1 (`scrub.direct`); mouse and trackpad keep the 0.6s catch-up.
- **Rive.** Not used. The site has no stateful vector asset, and none was commissioned. See section 4 if one is added later.

```
src/
  app/               routes, layout, error.tsx, global-error.tsx, not-found.tsx, dev/ui (development only), SEO files
  content/copy.ts    all copy
  motion/            tokens.ts · gsap.ts · scroll.ts · hero.ts · ui.ts · pointer.ts · usePointerEffect.ts · reduced.ts
  components/
    animation/PageMotion   site-wide scroll reveals (GSAP)
    home/HomeMotion        Home choreography (GSAP)
    hero/                  Hero, HeroContent, HeroLine, HeroScene, GlassOrb, OrbErrorBoundary
    layout/                Navigation, Footer, Container
    sections/              PageHero, SplitFeature, Section, Heading, StepItem, CloseCTA, StatusPage
    ui/                    Button, TextLink, Field, Card
    motion/Magnetic, media/RevealImage, contact/BookingForm
  lib/               booking, live, site, contrast, cn
tests/unit, tests/e2e
```

## 2. Motion system map

| System | Where | Owns |
|---|---|---|
| GSAP + ScrollTrigger | `HomeMotion`, `PageMotion` (both load GSAP after first paint) | Hero entrance of the nav, orb and calls to action, hero scroll-out, the two desktop pins (the room, the visit), card stagger and parallax, reveals (`data-animate`, `data-mask`, `data-rule`, `data-hm="fade"`), ink headings, footer wordmark rise |
| Motion (`motion/mini` and the vanilla `springValue`) | `motion/ui.ts`, `motion/pointer.ts` | Mobile menu enter and exit, the nav indicator glide, form feedback (field shake, alert, confirmation), and the fine-pointer gestures: card tilt, magnetic CTAs and hero line lean. The gesture code downloads only on fine-pointer devices. |
| CSS | token variables | Hover, focus and press states, the frosted nav, card glare and image zoom, the roll label, two slow ambient loops, and the Home headline letter rise (`.hm-rise` in `home.css`). The rise plays from first paint so the page's main text never waits for JavaScript. |
| R3F | `GlassOrb` | The orb's render loop. It reads `orbState` (GSAP tweens it) through refs and makes no React state updates per frame. It stops rendering when off screen. |

**Rule:** each element/property pair has exactly one owner. Where two systems meet, they work on nested elements. For example, GSAP moves `[data-hm="card"]` while Motion tilts the `.hm-card` inside it.

**Reduced motion:** the page renders in its final state.
- GSAP does nothing.
- Motion helpers jump straight to the end or use a short fade.
- Gestures are not attached.
- The live orb unmounts. This is checked live, so turning the OS setting on mid-visit takes effect.
- CSS loops stop.

### Motion tokens (`src/motion/tokens.ts`)

| Token | Value | Use it for |
|---|---|---|
| `duration.instant` | 100ms | State flips: pressed, toggled, small offsets in a sequence |
| `duration.fast` | 160ms | Exits, colour and border changes, alerts appearing |
| `duration.base` | 240ms | Component transitions: menu open, hover colour |
| `duration.slow` | 420ms | Larger moves: nav indicator glide, card glare, field shake, safety reveals |
| `duration.narrative` | 700ms | Scroll reveals and the hero entrance, never for UI feedback |
| `easing.standard` | (0.2, 0, 0, 1) | Things that move on screen and stay on screen |
| `easing.emphasized` | (0.22, 1, 0.36, 1) | The house curve: reveals and entrances |
| `easing.decelerate` / `accelerate` | | Entering / leaving |
| `spring.subtle` / `responsive` / `heavy` | | Card tilt / magnetic CTA / hero lean (`playful` is available, unused) |
| `stagger.tight` / `base` / `loose` | 30 / 50 / 80ms | Letters / rules / blocks |
| `ambient.*` | 6–22s | Slow background loops only (orb turn and float, glow drift, crossfade) |

CSS copies of these values are `--esprit-dur-*` and `--esprit-ease-*`, used from Tailwind as `duration-(--esprit-dur-base) ease-standard`. A unit test fails if the CSS and TS values drift apart. **Never write a raw millisecond value or a bezier in a component**: pick a token, or add one to `tokens.ts` and to `esprit-tokens.css` together.

## 3. Editing guide

| Change | Where | Notes |
|---|---|---|
| Copy | `src/content/copy.ts` | Keep it word for word with copy.md. Filling a `[placeholder]` makes its sentence appear with no other change. `npm run placeholders` lists the ones left. |
| Home hero copy | `components/hero/HeroContent.tsx` (`HEADLINE` and the paragraph) | The h1's accessible name comes from `HEADLINE`. |
| Images | `public/images/b/*.webp` | Keep the same file name to swap a photo. Use WebP at 2× the largest display size, ideally ≤ 120 KB. `next/image` serves AVIF and WebP. Images are decorative (`alt=""`); give one an `alt` if it carries information. |
| CTAs | `CTA` and `ROUTES` in `copy.ts` | "Book a treatment" goes to `ROUTES.book` (`/contact#book`). |
| Navigation | `NAV` in `copy.ts` | The indicator follows whichever link matches the current path. |
| Booking delivery | env `NEXT_PUBLIC_BOOKING_ENDPOINT` | See LAUNCH.md §1. The logic is in `src/lib/booking.ts`. |
| Motion timing | `src/motion/tokens.ts` + `src/styles/esprit-tokens.css` | Change both. Run `npm run test:unit`. |
| Hero entrance order | `HERO_SEQUENCE` in `src/motion/hero.ts` | Composed from tokens. |
| Orb behaviour | `ORB_MOTION` in `src/motion/hero.ts` | Rotation and float periods, pointer tilt, scroll lift. |
| Orb look and cost | `GlassOrb.tsx`: the colours at the top and `QUALITY` (high, low and software tiers) | Low tier: viewport < 768px, ≤ 4 cores or ≤ 4 GB memory, or a measured drop below 45 fps. Software tier: WebGL drawn on the CPU. Raising `samples`, `resolution` or `segments` costs GPU time on every frame. |
| Colours | `esprit-tokens.css` | Check contrast in `/dev/ui` (run `npm run dev`, then open http://localhost:3000/dev/ui). |
| UI primitives | `components/ui/*` | All states, live: `/dev/ui`. |

## 4. Adding a Rive asset later

1. Put the `.riv` file in `public/rive/`. Install `@rive-app/react-canvas-lite`.
2. Make a client component that loads the runtime with `next/dynamic` (`ssr: false`) only once the component is near the viewport.
3. Drive the state machine from React state through `useStateMachineInput`. Do not let GSAP or Motion animate the Rive canvas element.
4. Show a static SVG or image until Rive has loaded, and keep showing it when loading fails or `useReducedMotion()` (from `@/motion/reduced`) is true.
5. If the asset carries meaning, give it a text alternative. Otherwise give it `aria-hidden`.

## 5. Performance

Budget: initial JS ≤ 170 KB gzip per route, 3D ≤ 300 KB gzip (loaded lazily). `npm run bundle` enforces both after `npm run build:verify`.

| Route | Before (KB gz) | After (KB gz) |
|---|---|---|
| / | 173.6 | 166.4 |
| /contact | 172.1 | 131.7 |
| /about, /services, /your-visit | 168.8 | 127.7 |
| 3D (lazy, hardware GPU only) | not measured | 257 |

How the savings were made:
- GSAP and ScrollTrigger load after first paint.
- Motion ships only the small WAAPI build, plus a spring module on fine-pointer devices.
- CustomEase was dropped (the eases are bezier functions).
- Unused font weights were removed.

Lab comparison against the pre-work checkpoint (`3aa82f4`). Conditions: headless Chromium, 390×844 mobile, no network throttle. Each column is the median of interleaved runs on the same machine, at the same time.

| Route | LCP before → after (CPU 4×) | TBT before → after (CPU 4×) | TBT after (CPU 1×) | CLS |
|---|---|---|---|---|
| / | 6.1 s (and **no LCP at all** in 2 of 5 runs) → **2.4 s**, at first paint | 12.4 s → 3.3 s | 161 ms | 0 |
| /contact | 5.9 s → **2.3 s**, at first paint | 4.0 s → 3.6 s | 37 ms | 0 |

Read the absolute 4× numbers with care. This machine's 4× throttle inflates blocking time about 20× compared with 1×, much more than real throttling, so the lab TBT target (≤ 200 ms at 4×) can't be judged here. Confirm it with Lighthouse on the deployed site. The before/after gaps are reliable.

`tests/e2e/perf.spec.ts` prints LCP, CLS and TBT on every run. It fails if a page records no LCP at all, which is how Home behaved before.

The orb on low-power devices:
- Software WebGL (no usable GPU, or hardware acceleration off) starts on its own lighter `software` tier (0.75x pixels, 2 glass samples) instead of being refused. Refusing it, and setting `failIfMajorPerformanceCaveat`, left the orb frozen as the still on ordinary Windows machines that Chrome flags as slow. Shader compile can still block the main thread for a moment there, after the headline has already risen.
- The low tier halves transmission samples and buffer size.
- drei's `PerformanceMonitor` drops to the low tier if the frame rate falls under 45 fps.

**Field monitoring (owner choice, not installed):** Vercel Speed Insights, or `web-vitals` reporting to your analytics. Targets: p75 LCP ≤ 2.5 s, CLS ≤ 0.05, INP ≤ 200 ms on mobile.

**Profiling:** open Chrome DevTools > Performance, set CPU 4× slowdown and a mid-tier mobile preset, record Home while you scroll through both pins, hover the cards and open the menu, then look for long tasks and layout or paint during the scrub. All scroll motion is transform, opacity or clip-path.

## 6. Accessibility

Checked automatically on every route, desktop and mobile:
- axe-core WCAG 2.1 A/AA: zero violations.
- Keyboard: the skip link is the first stop; the mobile menu opens with Enter, closes on Escape and returns focus.
- The form announces errors (`role="alert"`), marks invalid fields with an icon as well as colour, ties hints and errors to their fields, focuses the first invalid field, and moves focus to the confirmation.
- No horizontal overflow at 360, 768, 1280 or 1920 px.
- Reduced motion shows everything at once.

Contrast: ivory ≥ 9.4:1 and muted ≥ 7.8:1 on every ground. Ink headings never drop below 3.9:1 (large text) while they light up.

Known limits:
- The decorative orb and photos are hidden from assistive tech.
- No screen-reader pass has been done on real devices yet. Do a quick VoiceOver (iOS) and NVDA (Windows) run before launch.

## 7. Deployment checklist

1. Set the env vars on the host: `NEXT_PUBLIC_SITE_URL` (no trailing slash) and `NEXT_PUBLIC_BOOKING_ENDPOINT`.
2. Build with `npm run build`, start with `npm start`. On Vercel, use the defaults: framework Next.js, output `.next`.
3. Check a preview deployment:
   - all five pages plus a bad URL (expect 404)
   - the form, with a real test request reaching the inbox
   - `/sitemap.xml` and `/robots.txt` showing the real domain
4. Optional security headers in `next.config.ts` (`headers()`): `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`. Add a CSP only after the booking endpoint is known, because it must be allowed in `connect-src`.
5. Promote to production. Submit the sitemap in Search Console. Run Lighthouse on the live Home and Contact pages.
6. Analytics and error monitoring are the owner's choice; neither is installed. If you add one, check its script size against the budget.

## 8. Maintenance

- Run before every change is merged: `npm run typecheck && npm run lint && npm test && npm run bundle`.
- Upgrades: GSAP, Motion and three/R3F/drei change APIs between majors. Re-run the e2e suite, which covers pins, reveals, the orb fallbacks and the menu, after any upgrade.
- `npm audit` reports two advisories (one rated high) in the PostCSS copy bundled inside Next. That copy only runs at build time on the site's own CSS, so visitors are not exposed. Next 16 fixes it, which is a major upgrade to plan rather than force (`npm audit fix --force` would do it blindly).
- Use npm, not pnpm. pnpm 12 reinstalls `node_modules` in its own layout before running any script, which breaks the npm build. If that happens, delete `pnpm-lock.yaml` and run `npm ci`.

### Decisions log

- Motion was added only as `motion/mini` plus lazily loaded springs. The full component build costs about 50 KB gz because its projection engine is always included, and the site doesn't use layout animation.
- GSAP is loaded dynamically. A 5 s failsafe in `layout.tsx` shows everything if it never arrives.
- The Home headline letters are rendered on the server and raised by CSS, not split by GSAP. When the rise waited for JavaScript, the page's LCP waited for hydration (about 7 s in the throttled lab run). The look and timing tokens are unchanged. The hero paragraph has no entrance: it is read first.
- `data-hm="fade"` copy reveals once instead of scrubbing, so text never rests half transparent.
- The orb keeps its particles (fewer on the low tier) at the owner's request.
- The orb runs on software rendering too (software tier), and no longer sets `failIfMajorPerformanceCaveat`: refusing those machines froze the hero for real visitors.
