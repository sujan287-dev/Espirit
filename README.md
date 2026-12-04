# Esprit site: all five pages

Next.js 15 App Router · React 19 · TypeScript (strict) · Tailwind v4 · GSAP + ScrollTrigger · Motion · React Three Fiber + Drei.
All code is original and written to Sujan's specs. Copy is word for word from copy.md (kept in `src/content/copy.ts`).

    npm install
    npm run dev            # http://localhost:3000

| Script | What it does |
|---|---|
| `npm run typecheck` | TypeScript, no emit |
| `npm run lint` | ESLint (next/core-web-vitals + next/typescript) |
| `npm run build` | production build into `.next` (what the host runs) |
| `npm run build:verify` / `start:verify` | the same build into `.next-verify`, served on :3123, so a running `npm run dev` is never disturbed |
| `npm test` | unit tests (Vitest) then end-to-end tests (Playwright + axe; builds and serves `.next-verify` itself) |
| `npm run test:unit` / `test:e2e` | either half on its own |
| `npm run bundle` | initial JavaScript per route and the lazy 3D total, against the budget (after `build:verify`) |
| `npm run placeholders` | lists the `[placeholder]` lines still hidden on the live site |

First e2e run: `npx playwright install chromium`. Use npm (the lockfile is `package-lock.json`): `pnpm <script>` makes pnpm 12 reinstall `node_modules` in its own layout, which breaks the build.

## Structure
- `src/content/copy.ts`: every string on the site (single source)
- `src/styles/esprit-tokens.css`: design tokens (`--esprit-*`), including the CSS copies of the motion tokens
- `src/motion/`: motion tokens (`tokens.ts`), GSAP setup (`gsap.ts`), shared scroll patterns (`scroll.ts`), hero choreography and the orb bridge (`hero.ts`), Motion UI helpers (`ui.ts`), pointer gestures loaded on demand (`pointer.ts`, `usePointerEffect.ts`), reduced-motion checks (`reduced.ts`)
- `src/app/`: layout (fonts, nav, footer, PageMotion), Home, services, about, your-visit, contact, error pages, `dev/ui` (development-only preview)
- `components/layout`: Navigation, Container, Footer
- `components/hero`: Home hero (Hero, HeroContent, HeroLine, HeroScene, GlassOrb, OrbErrorBoundary, ScrollIndicator)
- `components/home`: Home sections and HomeMotion (hero entrance, pinned room and visit, treatment cards)
- `components/sections`: Section, Heading, PageHero, SplitFeature, StepItem, CloseCTA, StatusPage
- `components/ui`: Button (link or button), TextLink, Field, Card
- `components/motion/Magnetic`, `components/media/RevealImage`, `components/contact/BookingForm`, `components/animation/PageMotion`
- `src/lib/`: booking (validation and sending), live (placeholder guard), site (URL and metadata), contrast, cn
- `tests/unit`, `tests/e2e`: Vitest and Playwright suites
- `public/images/b`: the burgundy image set (WebP)

Routes: / · /services · /about · /your-visit · /contact. "Book a treatment" goes to /contact#book (the form).

More: [HANDOFF.md](HANDOFF.md) (architecture, editing guide, budgets, deployment), [DESIGN.md](DESIGN.md) (design and motion rules), [LAUNCH.md](LAUNCH.md) (what the client still needs to decide).
