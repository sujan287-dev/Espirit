import { expect, test } from "@playwright/test";

test("an empty request is stopped with a visible, announced and non-colour cue", async ({ page }) => {
  await page.goto("/contact");
  const form = page.locator("form");
  await form.locator('button[type="submit"]').click();

  const alert = form.getByRole("alert");
  await expect(alert).toHaveText("Please check the marked fields and send again.");
  await expect(form.locator("[data-invalid-icon]")).toHaveCount(4); // name, phone, email, date
  const name = form.getByLabel("Name");
  await expect(name).toBeFocused();
  await expect(name).toHaveAttribute("aria-invalid", "true");
  const describedBy = (await name.getAttribute("aria-describedby")) ?? "";
  expect(describedBy.split(" ")).toContain(await alert.getAttribute("id"));
  await expect(name).toHaveCSS("font-size", "16px"); // no zoom on focus in iOS Safari
});

test("a complete request shows the confirmation and moves focus to it", async ({ page }) => {
  await page.goto("/contact");
  const form = page.locator("form");
  await form.getByLabel("Name").fill("Test Visitor");
  await form.getByLabel("Email").fill("visitor@example.com");
  await form.getByLabel("Preferred date").fill("Next Friday");
  await form.locator('button[type="submit"]').click();

  // with no endpoint configured the request is handed to the email app; the page then confirms
  const status = page.getByRole("status");
  await expect(status).toContainText("Thank you. We have your request.");
  await expect(status).toBeFocused();
  await expect(page.locator("form")).toHaveCount(0);
});
