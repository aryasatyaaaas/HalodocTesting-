const { test, expect } = require("@playwright/test");

test.describe("TS08 Compatibility Performance Test", () => {
  test.setTimeout(30000);

  test("Homepage and Health Store load within 5 seconds", async ({
    page,
  }, testInfo) => {
    console.log("--------------------------------");
    console.log("TS08 COMPATIBILITY PERFORMANCE");
    console.log(`Project: ${testInfo.project.name}`);
    console.log("--------------------------------");

    console.log("Step 1: Opening Halodoc homepage...");

    const homepageStart = Date.now();

    await page.goto("https://www.halodoc.com/", {
      waitUntil: "domcontentloaded",
      timeout: 5000,
    });

    const homecareCard = page.locator(".hd-base-horizontal-card").filter({
      has: page
        .getByTestId("horizontal-card-title")
        .filter({ hasText: "Toko Kesehatan" }),
    });

    await expect(homecareCard).toBeVisible({
      timeout: 5000,
    });

    const homepageLoadTime = Date.now() - homepageStart;

    console.log(`Homepage load time: ${homepageLoadTime} ms`);

    expect(homepageLoadTime).toBeLessThan(5000);

    console.log("Homepage verification: PASSED");

    await page.screenshot({
      path: `evidence/TS08-${testInfo.project.name}-homepage.png`,
      fullPage: true,
    });

    console.log("Step 2: Opening Toko Kesehatan...");

    const storeStart = Date.now();

    await Promise.all([
      page.waitForURL(/obat-dan-vitamin/, {
        timeout: 5000,
      }),
      homecareCard.click(),
    ]);

    await expect(page.locator(".pd-search-bar__input input")).toBeVisible({
      timeout: 5000,
    });

    const storeLoadTime = Date.now() - storeStart;

    console.log(`Health Store load time: ${storeLoadTime} ms`);

    expect(storeLoadTime).toBeLessThan(5000);

    console.log("Health Store verification: PASSED");

    await page.screenshot({
      path: `evidence/TS08-${testInfo.project.name}-health-store.png`,
      fullPage: true,
    });

    console.log("--------------------------------");
    console.log("TS08 TEST RESULT");
    console.log(`Project: ${testInfo.project.name}`);
    console.log(`Homepage: ${homepageLoadTime} ms`);
    console.log(`Health Store: ${storeLoadTime} ms`);
    console.log("Compatibility test: PASSED");
    console.log("--------------------------------");
  });
});
