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
