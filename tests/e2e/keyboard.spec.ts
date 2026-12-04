import { expect, test } from "@playwright/test";

test("the skip link is the first stop and jumps to the main content", async ({ page }) => {
  await page.goto("/about");
  await page.keyboard.press("Tab");
  const skip = page.getByRole("link", { name: "Skip to content" });
  await expect(skip).toBeFocused();
  const box = await skip.boundingBox();
  expect(box && box.width > 40 && box.height > 20, "skip link is visible when focused").toBeTruthy();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/#main$/);
});

test("the current page is marked, and the indicator glides to the next page", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/about");
  const nav = page.getByRole("navigation", { name: "Primary" });
  await expect(nav.getByRole("link", { name: "About" })).toHaveAttribute("aria-current", "page");
  const indicator = nav.locator("li[aria-hidden] span");
  await expect(indicator).toHaveCSS("opacity", "1");

  const offsetOf = (name: string) =>
    nav.getByRole("link", { name }).evaluate((a) => (a as HTMLElement).offsetLeft);
  const indicatorX = () => indicator.evaluate((el) => new DOMMatrix(getComputedStyle(el).transform).m41);

  expect(Math.abs((await indicatorX()) - (await offsetOf("About")))).toBeLessThan(1);
  await nav.getByRole("link", { name: "Services" }).click();
  await expect(page).toHaveURL(/\/services$/);
  await expect.poll(async () => Math.abs((await indicatorX()) - (await offsetOf("Services")))).toBeLessThan(1);
});

test("the mobile menu opens from the keyboard, closes on Escape and returns focus", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/services");
  const toggle = page.getByRole("button", { name: "Menu" });
  await toggle.focus();
  await page.keyboard.press("Enter");
  await expect(toggle).toHaveAttribute("aria-expanded", "true");
  const menu = page.getByRole("navigation", { name: "Mobile" });
  await expect(menu).toBeVisible();
  await expect(menu).toHaveCSS("opacity", "1");
  await page.keyboard.press("Tab");
  await expect(menu.getByRole("link").first()).toBeFocused();

  await page.keyboard.press("Escape");
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await expect(toggle).toBeFocused();
  await expect(menu).toHaveCount(0); // removed once its exit has played
});
