# Esprit site: all five pages

Next.js App Router · TypeScript · Tailwind v4 · React Three Fiber + Drei · GSAP ScrollTrigger · clsx + tailwind-merge.
All code is original and written to Sujan's specs. Copy is word for word from /workspace/esprit-spa/copy.md.

    npm install && npm run dev      # http://localhost:3000
    npm run typecheck && npm run build

Folder name note: this lives in build-src/ rather than build/ because /workspace/**/build folders are wiped when the box is refreshed.

## Structure
- src/content/copy.ts: every string on the site, word for word from copy.md (single source)
- src/styles/esprit-tokens.css: design tokens (--esprit-*)
- src/app/: layout (fonts, nav, footer, PageMotion), page (Home), services, about, your-visit, contact
- components/layout: Navigation (route-aware, glass on scroll, mobile menu), Container, Footer
- components/hero: approved Home hero (Hero, HeroContent, HeroScene, GlassOrb, ScrollIndicator)
- components/sections: Section, Heading, PageHero, SplitFeature, StepItem, CloseCTA
- components/home: Home-only sections and HomeMotion (hero, pinned room and visit, interactive treatment cards)
- components/media/RevealImage: framed image with clip reveal + parallax hooks
- components/contact/BookingForm: client validation per copy.md (name, phone or email, date), honeypot; sends through src/lib/booking.ts
- components/ui: Button, TextLink
- src/lib/live.ts: hides [placeholder] sentences at render (copy.ts keeps them); `npm run placeholders` lists them
- src/lib/site.ts: site URL, per-page metadata; app/ also has sitemap, robots, manifest, icons, OG image, not-found
- components/animation: PageMotion (site-wide reveals, ink headings, drawn rules, footer wordmark)
- public/images/b: burgundy image set (WebP); see /workspace/esprit-spa/image-list.md
- scripts-render.py: full-page renders to /workspace/esprit-spa/renders (desktop, mobile, reduced motion)

Routes: / · /services · /about · /your-visit · /contact. "Book a treatment" goes to /contact#book (the form).
Booking delivery is set by env (NEXT_PUBLIC_BOOKING_ENDPOINT); see LAUNCH.md for that, the domain (NEXT_PUBLIC_SITE_URL) and hidden placeholders. Design rules: DESIGN.md.
