import { expect, test } from "@playwright/test";
import { ROUTES, settle, watchErrors } from "./helpers";

for (const route of ROUTES) {
  test(`${route} renders with one h1, a title and no errors`, async ({ page }) => {
    const errors = watchErrors(page);
    const res = await page.goto(route);
    expect(res?.status()).toBe(200);
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.locator("h1")).toBeVisible();
    await expect(page).toHaveTitle(/Esprit/);
    await expect(page.locator("main#main")).toHaveCount(1);
    await expect(page.locator("header nav[aria-label='Primary']")).toHaveCount(1);
    await expect(page.locator("footer")).toHaveCount(1);
    await settle(page);
    expect(errors).toEqual([]);
  });
}

test("unknown routes answer 404 with a way back", async ({ page }) => {
  const res = await page.goto("/no-such-page");
  expect(res?.status()).toBe(404);
  await expect(page.locator("h1")).toHaveText("404");
  await expect(page.getByRole("navigation", { name: "Pages" }).getByRole("link")).toHaveCount(5);
});

test("the dev UI preview is not served in production", async ({ page }) => {
  const res = await page.goto("/dev/ui");
  expect(res?.status()).toBe(404);
});
