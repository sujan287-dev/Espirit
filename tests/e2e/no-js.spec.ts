import { expect, test } from "@playwright/test";
import { REVEALS } from "./helpers";

/**
 * The page's main text must not depend on JavaScript bundles. Here every bundle is blocked (a slow phone, a failed
 * CDN, a script blocker): the Home headline still rises and stands on its own (CSS), and the failsafe in layout.tsx
 * reveals everything else after 5s.
 */
test("Home without its JavaScript bundles: the headline stands, and the failsafe shows the rest", async ({ page }) => {
  await page.route("**/_next/static/chunks/**", (route) => route.abort());
  await page.goto("/");

  await page.waitForTimeout(2500); // the CSS entrance (instant + narrative + staggers) is over by then
  const unsettled = await page.locator("#hero .hm-rise").evaluateAll((els) =>
    els.filter((el) => !["none", "matrix(1, 0, 0, 1, 0, 0)"].includes(getComputedStyle(el).transform)).length,
  );
  expect(unsettled, "headline letters still out of place").toBe(0);
  await expect(page.locator("h1")).toBeInViewport();

  await page.waitForFunction(() => !document.documentElement.classList.contains("js-motion"), null, { timeout: 8000 });
  const hidden = await page.evaluate((selector) => {
    const els = Array.from(document.querySelectorAll<HTMLElement>(`${selector}, [data-reveal]`));
    return els.filter((el) => el.offsetWidth > 0 && parseFloat(getComputedStyle(el).opacity) < 0.1).map((el) => el.outerHTML.slice(0, 100));
  }, REVEALS);
  expect(hidden).toEqual([]);
});
