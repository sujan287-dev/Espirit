# Esprit launch checklist

The site builds and passes the checks below. These items need a decision or real content from the client before (or soon after) going live.

## 1. Must do before launch

- [ ] **Set the domain.** In the host's environment, set `NEXT_PUBLIC_SITE_URL=https://<real domain>` (no trailing slash), then rebuild. Canonical links, the sitemap, robots.txt, Open Graph URLs and the structured data all read it. Without it they point at `http://localhost:3000`.
- [ ] **Choose how booking requests are delivered.** All sending goes through `src/lib/booking.ts`:
  - Set `NEXT_PUBLIC_BOOKING_ENDPOINT` to a URL that accepts a JSON POST: a Formspree form URL, an n8n/Make webhook, or a future `/api/book` route that emails via Resend. The form then shows its success copy only when the endpoint answers 2xx.
  - With no endpoint set, the form opens the visitor's email app with the request pre-filled to `info@ojasstudio.co`, and shows the success copy. That copy ("We have your request…") is only fully true once the visitor presses send, so set an endpoint before launch.
  - The form also has a honeypot field: bots that fill it see success and nothing is sent.
- [ ] **Confirm the inbox.** The site publishes `info@ojasstudio.co` and `ojasstudio.co` as Esprit's contact details (Contact page, footer, structured data). Confirm that is intended for the live spa site.

## 2. Content still hidden (placeholders)

Every `[placeholder]` in `src/content/copy.ts` stays word for word in the file but is **hidden on the live site** by `src/lib/live.ts`. A sentence with a placeholder is dropped whole, and so are list items. Fill a value in `copy.ts` and its sentence appears again with no code change.

Run `npm run placeholders` for the current list. As of this commit (21 lines):

| Page | Missing | What visitors see meanwhile |
|---|---|---|
| Home, Services | `[duration]`, `[price]` for every treatment | Treatment rows without duration/price |
| Home, Services close | `[email or phone]` | "Tell us the treatment and a time that suits you." / "Choose a treatment and a time." |
| About › In Dubai | `[address]`, area line | The "In Dubai." heading and photo only |
| Your visit › steps | `[email]`, `[email or phone]`, `[arrival time]`, `[address]`, `[phone]` | Those sentences dropped; the rest of each step stays |
| Your visit › notes | Cancellation, Children, Gift vouchers, Payment policies | Only Late arrival, Health and Phones are listed |
| Contact › form | `[response time]` | The "After you send this…" line is hidden |

## 3. Copy decisions to request (copy.md)

- [ ] **Real treatment menu.** `SERVICES.hero.body` and `HOME.treatments.label/note` say the menu is an example. They are not rendered, but the treatments shown are still the example menu.
- [ ] **404 and error page lines.** copy.md has no copy for these. The 404 page shows "404", the page list and "Book a treatment". The error page (shown if a page crashes) shows the wordmark, the same list and the CTA. Add a line for each if wanted (`components/sections/StatusPage.tsx` takes it).
- [ ] **Social proof.** The site has no testimonials or press. About › "Who you will meet" was marked [PROOF NEEDED]. Add real quotes or names when there are some; none will be invented.
- [ ] **Analytics and error monitoring.** None installed. Pick a vendor (for example Vercel Analytics and Speed Insights, or Plausible), then add it within the JS budget (HANDOFF.md §5).
- [ ] **Privacy note.** The form says "We use this only to plan your visit." Decide whether a short privacy page is needed for collecting names, phones and emails (UAE PDPL).
- [ ] **Address, phone and hours** for structured data (`src/app/layout.tsx` › `JSON_LD`) and Google Business Profile, once known.

## 4. Verified in this build

All of the following are automated. Run them with `npm run typecheck`, `npm run lint`, `npm test` (unit tests plus end-to-end tests against a production build) and `npm run bundle`. HANDOFF.md has the details.

- Every route returns 200; an unknown route returns 404; `/dev/ui` is not served in production. There are no console errors.
- At 360, 768, 1280 and 1920 px, on all five routes: no horizontal overflow, no bracket text, and nothing left hidden after scrolling down and back up.
- axe-core WCAG 2.1 AA: zero violations on every route, desktop and mobile.
- Reduced motion: everything is visible at once and the live orb never starts.
- Keyboard: the skip link comes first, the mobile menu opens, closes on Escape and returns focus, and the nav marks the current page.
- Booking form: an empty send shows the alert and an icon on each failing field, and focuses the first one. A complete request shows the confirmation and moves focus to it.
- Orb: with no WebGL, software-only WebGL or a lost GPU context, the still orb stays and the page keeps working.
- With every JavaScript bundle blocked, the Home headline still rises and stands, and everything else appears after 5 seconds.
- Every page records its Largest Contentful Paint at first paint. Before this work, Home sometimes recorded none.
- Initial JS per route is under 170 KB gzip; the lazy 3D bundle is under 300 KB.

## 5. After launch

- Submit the sitemap in Google Search Console.
- Run Lighthouse on the live domain (Home and Contact).
- Delete `.claude-brief.md` (an untracked working note) if it is not needed.
