import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { ROUTES, scrollThrough, settle } from "./helpers";

for (const [label, viewport] of [["desktop", { width: 1280, height: 900 }], ["mobile", { width: 390, height: 844 }]] as const) {
  test.describe(label, () => {
    test.use({ viewport });
    for (const route of ROUTES) {
      test(`${route} has no WCAG 2.1 AA violations`, async ({ page }) => {
        await page.goto(route);
        await settle(page);
        await scrollThrough(page, true); // reveals finished, so contrast is measured on the resting page
        const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
        const summary = violations.map((v) => `${v.id} (${v.impact}): ${v.nodes.length} × ${v.nodes[0]?.target.join(" ")}`);
        expect(summary).toEqual([]);
      });
    }
  });
}
