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
    const promoCode = "COBABELIOBATNEW";

    const preferredProducts = [
      "Actifed Plus Cough Supressant Sirup 60 ml (Merah)",
      "Vicks Formula 44 Sirup 27 ml",
    ];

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

    console.log("Step 2: Opening Cough and Flu category...");

    if (!page.url().includes("/batuk-dan-flu")) {
      const categories = page.locator("#service-title");

      await categories.first().waitFor({
        state: "visible",
        timeout: 30000,
      });

      const medicineCategory = categories.nth(3);

      const categoryImage = await medicineCategory
        .locator("source")
        .first()
        .getAttribute("srcset");

      if (!categoryImage || !categoryImage.includes("42753")) {
        throw new Error("Medicine and Care category not verified.");
      }

      await medicineCategory.click();

      const coughFluCategory = page.locator(
        "#category-card-child-681a46ff-b9c1-4a31-8d73-19ce1ca1e497-btn",
      );

      await coughFluCategory.waitFor({
        state: "visible",
        timeout: 30000,
      });

      await coughFluCategory.click();

      await page.waitForURL("**/batuk-dan-flu*");
    } else {
      console.log("Already on Cough and Flu page.");
    }

    console.log("Step 3: Loading product list...");

    const products = page.locator(".hd-base-product-search-card");

    await products.first().waitFor({
      state: "visible",
      timeout: 30000,
    });

    await page.waitForTimeout(2000);

    const productCount = await products.count();

    console.log("Total products found:", productCount);

    const availableProducts = [];

    for (let i = 0; i < productCount; i++) {
      const currentProduct = products.nth(i);

      const name = (
        await currentProduct
          .getByTestId("product-search-card-title")
          .innerText()
          .catch(() => "")
      ).trim();

      const price = (
        await currentProduct
          .getByTestId("product-search-card-price")
          .innerText()
          .catch(() => "")
      ).trim();

      console.log(`Product ${i + 1}: ${name}`);
      console.log(`Price: ${price}`);

      availableProducts.push({
        name,
        price,
        locator: currentProduct,
      });
    }

    console.log("Step 4: Selecting available product...");

    let selectedProduct = null;

    for (const preferredName of preferredProducts) {
      selectedProduct = availableProducts.find(
        (product) => product.name === preferredName,
      );

      if (selectedProduct) {
        break;
      }
    }

    if (!selectedProduct) {
      await page.screenshot({
        path: "evidence/TS03-product-not-found.png",
        fullPage: true,
      });

      console.log("No preferred product is currently available.");

      throw new Error("No approved product found. Update preferredProducts.");
    }

    console.log("Selected product:", selectedProduct.name);
    console.log("Selected price:", selectedProduct.price);

    await page.screenshot({
      path: "evidence/TS03-03-product-list.png",
      fullPage: true,
    });

    console.log("Step 5: Adding selected product...");

    const productCard = selectedProduct.locator;

    const addButton = productCard.getByRole("button", {
      name: "Tambah",
    });

    await addButton.waitFor({
      state: "visible",
      timeout: 15000,
    });

    await addButton.click();

    console.log("Product added to cart.");

    console.log("Step 6: Opening cart...");

    const viewCartButton = page.getByRole("button", {
      name: "Lihat Keranjang",
    });

    await viewCartButton.waitFor({
      state: "visible",
      timeout: 15000,
    });

    await viewCartButton.click();

    console.log("Cart opened.");

    console.log("Step 7: Confirming delivery address...");

    const confirmAddressButton = page.getByTestId(
      "address-setter-container-confirm-btn",
    );

    if (await confirmAddressButton.isVisible().catch(() => false)) {
      await confirmAddressButton.click();
      console.log("Address confirmation completed.");
    } else {
      console.log("Address already confirmed.");
    }

    console.log("Step 8: Waiting for cart page...");

    const promoInput = page.locator(
      'hd-base-text-input[name="promoCode"] input',
    );

    await promoInput.waitFor({
      state: "visible",
      timeout: 30000,
    });

    console.log("Cart page opened.");

    const subtotal = await page
      .getByTestId("pd-order-summary-item-total")
      .innerText()
      .catch(() => "Subtotal not found");

    const totalPayment = await page
      .getByTestId("pd-order-summary-to-pay-value")
      .innerText()
      .catch(() => "Total payment not found");

    console.log("Subtotal:", subtotal);
    console.log("Total payment:", totalPayment);

    await page.screenshot({
      path: "evidence/TS03-04-cart-page.png",
      fullPage: true,
    });

    console.log("Step 9: Applying promo code...");

    await promoInput.fill(promoCode);

    const applyPromoButton = page.getByRole("button", {
      name: "Terapkan",
    });

    await expect(applyPromoButton).toBeEnabled({
      timeout: 10000,
    });

    await applyPromoButton.click();

    console.log("Promo code submitted:", promoCode);

    await page.waitForTimeout(3000);

    const appliedCoupons = await page
      .locator(".order-summary__applied-coupons")
      .innerText()
      .catch(() => "");

    const finalPageContent = await page.locator("body").innerText();

    const finalSubtotal = await page
      .getByTestId("pd-order-summary-item-total")
      .innerText()
      .catch(() => "Subtotal not found");

    const finalPayment = await page
      .getByTestId("pd-order-summary-to-pay-value")
      .innerText()
      .catch(() => "Total payment not found");

    console.log("Applied coupon information:", appliedCoupons);
    console.log("Final subtotal:", finalSubtotal);
    console.log("Final payment:", finalPayment);

    console.log("Promo result:", finalPageContent.substring(0, 5000));

    await page.screenshot({
      path: "evidence/TS03-05-promo-result.png",
      fullPage: true,
    });

    console.log("Screenshot saved.");
    console.log("Promo application inspection completed.");
    console.log("Stopped before checkout or payment.");
  } catch (error) {
    console.error("Testing failed:", error);

    await page
      .screenshot({
        path: "evidence/TS03-error.png",
        fullPage: true,
      })
      .catch(() => {});
  } finally {
    await browser.close();
  }
}

main().catch(console.error);
