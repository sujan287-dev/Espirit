import { expect, test } from "@playwright/test";
import { ROUTES, hiddenReveals, scrollThrough, settle } from "./helpers";

const WIDTHS = [360, 768, 1280, 1920];

for (const width of WIDTHS) {
  test.describe(`${width}px`, () => {
    test.use({ viewport: { width, height: width < 768 ? 780 : 900 } });

    for (const route of ROUTES) {
      test(`${route}: no overflow, no placeholder text, nothing left hidden`, async ({ page }) => {
        await page.goto(route);
        await settle(page);
        await scrollThrough(page, true);

        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
        expect(overflow, "horizontal overflow in px").toBeLessThanOrEqual(0);

        const text = await page.locator("body").innerText();
        expect(text, "bracketed placeholder visible").not.toMatch(/[[\]]/);

        expect(await hiddenReveals(page)).toEqual([]);
      });
    }
  });
}
