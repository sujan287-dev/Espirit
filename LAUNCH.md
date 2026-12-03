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
- [ ] **404 headline.** copy.md has no not-found copy, so `/404` shows the number, the navigation and "Book a treatment". Add a line if wanted.
- [ ] **Privacy note.** The form says "We use this only to plan your visit." Decide whether a short privacy page is needed for collecting names, phones and emails (UAE PDPL).
- [ ] **Address, phone and hours** for structured data (`src/app/layout.tsx` › `JSON_LD`) and Google Business Profile, once known.

## 4. Verified in this build

- `npm run typecheck` and `npm run build`: clean.
- Headless Chromium at 1440×900 and 390×844, motion on and `prefers-reduced-motion: reduce`, on all 5 routes plus a 404: no in-view `[data-animate]`/`[data-mask]`/`[data-rule]` element left hidden at load or at the page end; no bracket text in the visible page.
- `/sitemap.xml`, `/robots.txt`, `/manifest.webmanifest`, `/opengraph-image`, `/apple-icon`, `/icon.svg` return 200. Each page has canonical, Open Graph (with image) and Twitter tags.
- Booking: an empty submit marks fields, shakes them, shows the alert and focuses the first field.

## 5. After launch

- Submit the sitemap in Google Search Console.
- Run Lighthouse on the live domain (Home and Contact).
- Delete the `.claude-brief.md` and `scripts-*.py` helpers from the repo if they are not needed.
