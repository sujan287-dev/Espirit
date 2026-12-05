import { expect, test } from "@playwright/test";
import { scrollThrough, settle } from "./helpers";

test("desktop: the scroll story reverses fully when you scroll back up", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await settle(page);
  await expect(page.locator(".pin-spacer")).toHaveCount(2); // the room and the visit
  await scrollThrough(page, true);

  const copy = await page.locator('[data-scroll="copy"]').evaluate((el) => getComputedStyle(el).transform);
  expect(["none", "matrix(1, 0, 0, 1, 0, 0)"]).toContain(copy);
  await expect(page.locator('[data-scroll="scene"]')).toHaveCSS("opacity", "1");
  await expect(page.locator("h1")).toBeInViewport();
});

test("mobile: nothing is pinned, scrolling stays native", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await settle(page);
  await scrollThrough(page);
  await expect(page.locator(".pin-spacer")).toHaveCount(0);
});

test("mobile: the visit stills, progress line and dots follow the scroll (no pin)", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await settle(page);
  await scrollThrough(page); // ScrollTrigger is in and every trigger measured

  const stage = page.locator('[data-hm="visit-stage"]');
  const range = await stage.evaluate((el) => {
    const r = el.getBoundingClientRect();
    const top = r.top + scrollY;
    return { start: top - 0.7 * innerHeight, end: top + r.height - 0.3 * innerHeight };
  });
  const at = async (t: number) => {
    await page.evaluate((y) => scrollTo(0, y), range.start + t * (range.end - range.start));
    await page.waitForTimeout(1200); // no touch here, so the scrub has its 0.6s catch-up (phones follow 1:1)
    return page.evaluate(() => ({
      progress: new DOMMatrix(getComputedStyle(document.querySelector('[data-hm="visit-progress"]')!).transform).a,
      lit: [...document.querySelectorAll('[data-hm="visit-dot"]')].map((d) => Number(getComputedStyle(d).opacity) > 0.9),
    }));
  };

  const first = await at(0);
  expect(first.progress).toBeCloseTo(0.25, 2);
  expect(first.lit).toEqual([true, false, false, false]);
  const last = await at(1);
  expect(last.progress).toBeCloseTo(1, 2);
  expect(last.lit).toEqual([false, false, false, true]);
  await expect(page.locator('[data-hm="visit-frame"]').first()).toHaveCSS("animation-name", "none"); // the timed loop is off
  await expect(page.locator(".pin-spacer")).toHaveCount(0);
});
