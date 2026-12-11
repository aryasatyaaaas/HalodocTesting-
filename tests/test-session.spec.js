const { test, expect } = require("@playwright/test");

test.use({
  storageState: "playwright/.auth/user.json",
});

test("TS01 - Reuse Halodoc Login Session", async ({ page }) => {
  test.setTimeout(120000);

  await page.goto("https://www.halodoc.com/", {
    waitUntil: "domcontentloaded",
    timeout: 60000,
  });

  await expect(page).toHaveTitle(/Halodoc/i);

  console.log("Title:", await page.title());
  console.log("URL:", page.url());

  await page.screenshot({
    path: "evidence/TS01-05-session-reuse.png",
    fullPage: true,
  });

  console.log("Browser tetap terbuka untuk pemeriksaan.");

  await page.pause();
});
