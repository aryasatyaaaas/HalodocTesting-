const { test, expect } = require("@playwright/test");

test("TS01 - Halodoc Login OTP", async ({ page }) => {
  await page.goto("https://www.halodoc.com/");

  await expect(page).toHaveTitle(/Halodoc/i);

  await page.screenshot({
    path: "evidence/TS01-01-homepage.png",
    fullPage: true,
  });

  await page.getByRole("button", { name: "Masuk" }).click();

  const loginModal = page.locator("hd-base-login > .login-modal");
  const phoneInput = loginModal.locator("input");

  await expect(loginModal).toBeVisible();
  await expect(phoneInput).toBeVisible();

  await phoneInput.fill("08551027360");

  await page.screenshot({
    path: "evidence/TS01-02-login-form.png",
    fullPage: true,
    mask: [phoneInput],
  });
});
