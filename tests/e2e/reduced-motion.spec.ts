import { expect, test } from "@playwright/test";
import { REVEALS, ROUTES, settle } from "./helpers";

test.use({ contextOptions: { reducedMotion: "reduce" } });

for (const route of ROUTES) {
  test(`${route}: everything visible at once, nothing hidden for motion`, async ({ page }) => {
    await page.goto(route);
    await settle(page);
    const flags = await page.evaluate(() => document.documentElement.className);
    expect(flags).not.toMatch(/js-motion|esprit-intro/);
    const hidden = await page.evaluate((selector) => {
      const opacity = (el: HTMLElement) => parseFloat(getComputedStyle(el).opacity);
      const shown = (el: HTMLElement) => el.offsetWidth > 0;
      // reveal targets rest fully opaque; [data-reveal] hero parts keep their designed opacity (the scroll line is 0.6)
      return [
        ...Array.from(document.querySelectorAll<HTMLElement>(selector)).filter((el) => shown(el) && opacity(el) < 0.99),
        ...Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]")).filter((el) => shown(el) && opacity(el) < 0.1),
      ].map((el) => el.outerHTML.slice(0, 100));
    }, REVEALS);
    expect(hidden).toEqual([]);
  });
}

test("Home shows the still orb and never starts WebGL", async ({ page }) => {
  await page.goto("/");
  await page.waitForTimeout(2500); // past the idle start the live orb would use
  await expect(page.locator("#hero canvas")).toHaveCount(0);
  await expect(page.locator(".hm-orb-still")).toHaveCSS("opacity", "1");
});
