const { chromium, expect } = require("@playwright/test");

async function main() {
  const browser = await chromium.connectOverCDP("http://localhost:9222");

  const context = browser.contexts()[0];

  const page = context.pages().find((p) => p.url().includes("halodoc.com"));

  if (!page) {
    await browser.close();
    throw new Error("Tab Halodoc tidak ditemukan.");
  }

  try {
    const validKeyword = "vitamin C";
    const invalidKeyword = "xyzqwe123";

    console.log("Current URL:", page.url());

    console.log("Step 1: Opening Health Store...");

    if (!page.url().includes("/obat-dan-vitamin")) {
      const healthStoreCard = page.locator(".hd-base-horizontal-card").filter({
        has: page
          .getByTestId("horizontal-card-title")
          .filter({ hasText: "Toko Kesehatan" }),
      });

      await healthStoreCard.waitFor({
        state: "visible",
        timeout: 30000,
      });

      await healthStoreCard.click();

      await page.waitForURL("**/obat-dan-vitamin");
    }

    console.log("Health Store opened.");

    console.log("Step 2: Finding search input...");

    const searchInput = page.locator(".pd-search-bar__input input");

    const searchButton = page.locator("#search-btn-pd");

    await searchInput.waitFor({
      state: "visible",
      timeout: 30000,
    });

    console.log("Search input found.");

    console.log("Step 3: Searching valid keyword...");

    await searchInput.fill(validKeyword);

    await expect(searchButton).toBeEnabled({
      timeout: 10000,
    });

    await searchButton.click();

    await page.waitForTimeout(3000);

    const productCards = page.locator(".hd-base-product-search-card");

    await expect(productCards.first()).toBeVisible({
      timeout: 15000,
    });

    const validProductCount = await productCards.count();

    console.log("Valid keyword:", validKeyword);
    console.log("Products found:", validProductCount);

    if (validProductCount === 0) {
      throw new Error("No products found for valid keyword: " + validKeyword);
    }

    await page.screenshot({
      path: "evidence/TS05-01-valid-search.png",
      fullPage: true,
    });

    console.log("Valid product search passed.");

    console.log("Step 4: Searching invalid keyword...");

    await searchInput.fill(invalidKeyword);

    await expect(searchButton).toBeEnabled({
      timeout: 10000,
    });

    await searchButton.click();

    await page.waitForTimeout(3000);

    const invalidProductCount = await productCards.count();

    const pageContent = await page.locator("body").innerText();

    console.log("Invalid keyword:", invalidKeyword);
    console.log("Products found:", invalidProductCount);

    await page.screenshot({
      path: "evidence/TS05-02-invalid-search.png",
      fullPage: true,
    });

    if (invalidProductCount > 0) {
      throw new Error("Products were displayed for an invalid keyword.");
    }

    const noResultMessages = [
      "tidak ditemukan",
      "produk tidak ditemukan",
      "tidak ada produk",
      "no results",
      "no products found",
    ];

    const noResultFound = noResultMessages.some((message) =>
      pageContent.toLowerCase().includes(message),
    );

    if (!noResultFound) {
      throw new Error("No explicit no-results message was detected.");
    }

    console.log("Invalid product search passed.");

    console.log("Step 5: Test summary...");

    console.log("--------------------------------");
    console.log("TS05 SEARCH PRODUCT TEST RESULT");
    console.log("--------------------------------");
    console.log("Valid keyword:", validKeyword);
    console.log("Valid products found:", validProductCount);
    console.log("Valid search: PASSED");
    console.log("Invalid keyword:", invalidKeyword);
    console.log("Invalid products found:", invalidProductCount);
    console.log("Invalid search: PASSED");
    console.log("--------------------------------");

    console.log("Evidence screenshots saved.");
    console.log("TS05 testing completed.");
  } catch (error) {
    console.error("Testing failed:", error);

    await page
      .screenshot({
        path: "evidence/TS05-error.png",
        fullPage: true,
      })
      .catch(() => {});
  } finally {
    await browser.close();
  }
}

main().catch(console.error);
