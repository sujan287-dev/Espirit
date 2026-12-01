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
- components/sections: Section, Heading, PageHero, SplitFeature, TreatmentCard + TiltCard, VisitSequence, StepItem, CloseCTA
- components/media/RevealImage: framed image with clip reveal + parallax hooks
- components/contact/BookingForm: client validation per copy.md (name, phone or email, date); success/error copy
- components/ui: Button, TextLink, Eyebrow, Annotation / PlaceholderTag (design-comp notes the copy asks to keep visible)
- components/animation: HeroAnimation (Home entrance), PageMotion (site-wide scroll reveals)
- public/images/b: burgundy image set (WebP); see /workspace/esprit-spa/image-list.md
- scripts-render.py: full-page renders to /workspace/esprit-spa/renders (desktop, mobile, reduced motion)

Routes: / · /services · /about · /your-visit · /contact. "Book a treatment" goes to /contact#book (the form).
The booking form has no backend yet; submit shows the success copy only.
