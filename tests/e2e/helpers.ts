import type { Page } from "@playwright/test";

export const ROUTES = ["/", "/services", "/about", "/your-visit", "/contact"] as const;

/** Elements that start hidden and are revealed by scroll motion; none may stay hidden once scrolled past. */
// The Home hero entrance (nav, background, orb, calls to action) is listed too: left out, a phone-width hero that
// never ran its entrance passed every check. The scroll indicator is not: it rests at 60% opacity by design.
const HERO_REVEALS = '[data-reveal="nav"], [data-reveal="background"], [data-reveal="orb"], [data-scroll="copy"] [data-reveal]';
export const REVEALS = `[data-animate], [data-mask], [data-rule], [data-hm="fade"], [data-hm="card"], ${HERO_REVEALS}`;

/** Waits until the page has loaded and its motion code is running (or has decided not to run). */
export async function settle(page: Page) {
  await page.waitForLoadState("load");
  await page.waitForFunction(() => (window as unknown as { __espritMotion?: boolean }).__espritMotion === true, null, { timeout: 15_000 });
  await page.waitForTimeout(300);
}

/** Collects uncaught page errors and console errors. `ignore` filters known, harmless messages. */
export function watchErrors(page: Page, ignore: RegExp[] = []) {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`));
  page.on("console", (m) => {
    if (m.type() !== "error") return;
    const text = m.text();
    if (!ignore.some((r) => r.test(text))) errors.push(`console: ${text}`);
  });
  return errors;
}

/** Scrolls the whole page in viewport-sized steps (so every scroll trigger fires), then waits for reveals to end. */
export async function scrollThrough(page: Page, back = false) {
  await page.evaluate(async () => {
    const step = Math.round(window.innerHeight * 0.6);
    const pause = () => new Promise((r) => setTimeout(r, 90));
    for (let y = 0; y <= document.documentElement.scrollHeight; y += step) {
      window.scrollTo(0, y);
      await pause();
    }
    window.scrollTo(0, document.documentElement.scrollHeight);
    await pause();
  });
  if (back) {
    await page.evaluate(async () => {
      const step = Math.round(window.innerHeight * 0.6);
      for (let y = window.scrollY; y >= 0; y -= step) {
        window.scrollTo(0, y);
        await new Promise((r) => setTimeout(r, 90));
      }
      window.scrollTo(0, 0);
    });
  }
  await page.waitForTimeout(1500); // longest reveal (narrative 700ms + stagger) and scrub catch-up
}

/** Reveal elements that are rendered but still hidden (opacity 0, clipped shut, or collapsed). */
export function hiddenReveals(page: Page) {
  return page.evaluate((selector) => {
    return Array.from(document.querySelectorAll<HTMLElement>(selector))
      .filter((el) => el.offsetWidth > 0 && el.offsetHeight > 0)
      .filter((el) => {
        const cs = getComputedStyle(el);
        return parseFloat(cs.opacity) < 0.99 || cs.clipPath.startsWith("inset(100%") || /matrix\(0,/.test(cs.transform);
      })
      .map((el) => el.outerHTML.slice(0, 120));
  }, REVEALS);
}
