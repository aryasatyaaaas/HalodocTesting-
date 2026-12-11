const { chromium, expect } = require("@playwright/test");

(async () => {
  let browser;

  try {
    browser = await chromium.connectOverCDP("http://localhost:9222");

    const context = browser.contexts()[0];
    const page = context.pages().find((p) => p.url().includes("halodoc.com"));

    if (!page) {
      throw new Error("Halodoc tab not found.");
    }

    console.log("--------------------------------");
    console.log("TS07 HOMECARE SERVICE TEST");
    console.log("--------------------------------");

    console.log("Step 1: Opening Halodoc website...");

    await page.goto("https://www.halodoc.com/", {
      waitUntil: "domcontentloaded",
    });

    await page.waitForTimeout(3000);

    console.log("Step 2: Opening Homecare...");

    const homecareCard = page.locator(".hd-base-horizontal-card").filter({
      has: page
        .getByTestId("horizontal-card-title")
        .filter({ hasText: "Homecare" }),
    });

    await expect(homecareCard).toBeVisible({
      timeout: 15000,
    });

    await homecareCard.click();
    await page.waitForTimeout(3000);

    console.log("Homecare page opened.");

    await page.screenshot({
      path: "evidence/TS07-01-homecare-page.png",
      fullPage: true,
    });

    async function selectRandomService(categoryName, evidenceName) {
      console.log(`Selecting category: ${categoryName}`);

      const categoryCard = page
        .locator("#service-title")
        .filter({ hasText: categoryName });

      await expect(categoryCard).toBeVisible({
        timeout: 15000,
      });

      await categoryCard.click();
      await page.waitForTimeout(3000);

      console.log(`${categoryName} selected.`);

      const serviceCards = page.locator(".hd-base-horizontal-card").filter({
        has: page.locator('[data-testid*="price"], [class*="price"]'),
      });

      await expect(serviceCards.first()).toBeVisible({
        timeout: 15000,
      });

      const serviceCount = await serviceCards.count();

      if (serviceCount === 0) {
        throw new Error(`No services found in ${categoryName}.`);
      }

      console.log(`Available services: ${serviceCount}`);

      const randomIndex = Math.floor(Math.random() * serviceCount);

      const selectedService = serviceCards.nth(randomIndex);

      const serviceText = (await selectedService.innerText()).trim();

      const priceMatch = serviceText.match(/Rp\s?[\d.,]+/i);

      if (!priceMatch) {
        throw new Error(`Service price not found in ${categoryName}.`);
      }

      const serviceName = serviceText
        .replace(priceMatch[0], "")
        .replace(/\s+/g, " ")
        .trim();

      const servicePrice = priceMatch[0];

      expect(serviceName.length).toBeGreaterThan(0);
      expect(servicePrice).toMatch(/Rp/i);

      console.log(`Selected service: ${serviceName}`);
      console.log(`Service price: ${servicePrice}`);

      await page.screenshot({
        path: `evidence/${evidenceName}`,
        fullPage: true,
      });

      console.log(`${categoryName} service verification: PASSED`);

      return {
        serviceName,
        servicePrice,
        serviceCount,
      };
    }

    console.log("Step 3: Testing Paket Tes Lab...");

    const labResult = await selectRandomService(
      "Paket Tes Lab",
      "TS07-02-lab-test-service.png",
    );

    console.log("Step 4: Returning to Homecare page...");

    await page.goBack({
      waitUntil: "domcontentloaded",
    });

    await page.waitForTimeout(3000);

    console.log("Step 5: Testing Vaksin...");

    const vaccineResult = await selectRandomService(
      "Vaksin",
      "TS07-03-vaccine-service.png",
    );

    console.log("--------------------------------");
    console.log("TS07 HOMECARE SERVICE TEST RESULT");
    console.log("--------------------------------");

    console.log("CATEGORY: PAKET TES LAB");
    console.log(`Service: ${labResult.serviceName}`);
    console.log(`Price: ${labResult.servicePrice}`);
    console.log(`Available services: ${labResult.serviceCount}`);

    console.log("");

    console.log("CATEGORY: VAKSIN");
    console.log(`Service: ${vaccineResult.serviceName}`);
    console.log(`Price: ${vaccineResult.servicePrice}`);
    console.log(`Available services: ${vaccineResult.serviceCount}`);

    console.log("");
    console.log("Homecare service verification: PASSED");
    console.log("Evidence screenshots saved.");
    console.log("TS07 testing completed.");
    console.log("--------------------------------");
  } catch (error) {
    console.error("TS07 HOMECARE SERVICE TEST FAILED");
    console.error(error);

    if (browser) {
      const context = browser.contexts()[0];
      const page = context.pages().find((p) => p.url().includes("halodoc.com"));

      if (page) {
        await page.screenshot({
          path: "evidence/TS07-error.png",
          fullPage: true,
        });
      }
    }
  } finally {
    if (browser) {
      await browser.close();
    }
  }
})();
