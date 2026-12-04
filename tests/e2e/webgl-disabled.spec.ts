import { expect, test } from "@playwright/test";
import { watchErrors } from "./helpers";

// a browser with no WebGL at all (its own worker: launch options apply to the whole file)
test.use({ launchOptions: { args: ["--disable-webgl", "--disable-3d-apis"] } });

test("WebGL disabled: Home keeps the still orb and runs without errors", async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto("/");
  await page.waitForTimeout(2500);
  await expect(page.locator("#hero canvas")).toHaveCount(0);
  await expect(page.locator(".hm-orb-still")).toHaveCSS("opacity", "1");
  await expect(page.locator("h1")).toBeVisible();
  expect(errors).toEqual([]);
});
