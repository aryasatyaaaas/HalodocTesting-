
const { chromium, expect } = require("@playwright/test");
const fs = require("fs");

(async () => {
  const browser = await chromium.connectOverCDP(
    "http://localhost:9222"
  );

  const context = browser.contexts()[0];

  const page = context.pages().find((p) =>
    p.url().includes("halodoc.com")
  );

  if (!page) {
    throw new Error("Halodoc page tidak ditemukan.");
  }

  fs.mkdirSync("evidence", { recursive: true });

  const screenshot = async (filename) => {
    await page.screenshot({
      path: `evidence/${filename}`,
      fullPage: true,
    });
  };

  const randomIndex = (length) =>
    Math.floor(Math.random() * length);

  const getPrice = (text) =>
    Number(text.replace(/[^\d]/g, ""));

  try {
    console.log("--------------------------------");
    console.log("TS06 CART QUANTITY TEST");
    console.log("--------------------------------");

    console.log("Step 1: Opening Health Store...");

    await page.goto("https://www.halodoc.com/obat-dan-vitamin");
    await page.waitForLoadState("domcontentloaded");
    await page.waitForTimeout(4000);

    console.log("Step 2: Selecting random main category...");

    const categoryCards = page.locator(
      ".slider-container__wrapper .card__content"
    );

    await expect(categoryCards.first()).toBeVisible({
      timeout: 15000,
    });

    const categoryCount = await categoryCards.count();

    const selectedCategory = categoryCards.nth(
      randomIndex(categoryCount)
    );

    const categoryName = (
      await selectedCategory.locator(".card__name").innerText()
    ).trim();

    console.log("Selected category:", categoryName);

    await selectedCategory.click();
    await page.waitForTimeout(3000);

    console.log("Step 3: Selecting random subcategory...");

    const subcategories = page.locator(
      ".category-card__child__text"
    );

    await expect(subcategories.first()).toBeVisible({
      timeout: 15000,
    });

    const subcategoryCount = await subcategories.count();

    const selectedSubcategory = subcategories.nth(
      randomIndex(subcategoryCount)
    );

    const subcategoryName = (
      await selectedSubcategory.innerText()
    ).trim();

    console.log("Selected subcategory:", subcategoryName);

    await selectedSubcategory.click();
    await page.waitForTimeout(4000);

    await screenshot("TS06-01-product-list.png");

    console.log("Step 4: Selecting random product...");

    const products = page.locator(".item-card");

    await expect(products.first()).toBeVisible({
      timeout: 15000,
    });

    const productCount = await products.count();

    const selectedProduct = products.nth(
      randomIndex(productCount)
    );

    const productName = (
      await selectedProduct
        .getByTestId("product-search-card-title")
        .innerText()
    ).trim();

    const productPrice = (
      await selectedProduct
        .getByTestId("product-search-card-price")
        .innerText()
    ).trim();

    console.log("Available products:", productCount);
    console.log("Selected product:", productName);
    console.log("Displayed price:", productPrice);

    console.log("Step 5: Adding product to cart...");

    await selectedProduct
      .getByRole("button", { name: "Tambah" })
      .click();

    await page.waitForTimeout(2000);

    console.log("Step 6: Opening cart...");

    await page.getByRole("button", {
      name: "Lihat Keranjang",
    }).click();

    await page.waitForTimeout(3000);

    console.log("Step 7: Finding selected product in cart...");

    const cartProduct = page
      .locator(".order-item-container__list-item")
      .filter({ hasText: productName })
      .first();

    await expect(cartProduct).toBeVisible({
      timeout: 15000,
    });

    const quantityLocator = cartProduct.locator(
      ".order-item-container__qty-item-text"
    );

    const increaseButton = cartProduct.getByTestId(
      "order-item-increase-qty-btn"
    );

    const itemPriceLocator = cartProduct.locator(
      ".order-item-container__item-price-text"
    );

    await expect(quantityLocator).toHaveText("1");

    await expect(itemPriceLocator).toBeVisible();

    const initialQuantity = Number(
      (await quantityLocator.innerText()).trim()
    );

    const initialItemPriceText =
      await itemPriceLocator.innerText();

    const initialItemPrice = getPrice(
      initialItemPriceText
    );

    console.log("Product:", productName);
    console.log("Initial quantity:", initialQuantity);
    console.log("Initial item subtotal:", initialItemPriceText);

    await screenshot("TS06-02-cart-quantity-1.png");

    console.log("Step 8: Checking increase quantity button...");

    await expect(increaseButton).toBeVisible();

    const isDisabled = await increaseButton.isDisabled();

    if (isDisabled) {
      throw new Error(
        `Product "${productName}" is unavailable or cannot increase quantity.`
      );
    }

    console.log("Increase button is enabled.");

    console.log("Step 9: Increasing product quantity...");

    await increaseButton.click();

    await page.waitForTimeout(1000);

    const updatedQuantity = Number(
      (await quantityLocator.innerText()).trim()
    );

    console.log("Quantity after clicking +:", updatedQuantity);

    expect(updatedQuantity).toBe(2);

    await screenshot("TS06-03-quantity-before-update.png");

    console.log("Step 10: Updating cart...");

    const updateCartButton = page.getByTestId(
      "cart-checkout-container-button-2"
    );

    await expect(updateCartButton).toBeVisible({
      timeout: 10000,
    });

    await expect(updateCartButton).toHaveText(
      "Berikutnya"
    ).catch(async () => {
      await expect(updateCartButton).toContainText(
        "Perbarui Keranjang"
      );
    });

    await updateCartButton.click();

    await page.waitForTimeout(3000);

    console.log("Cart updated successfully.");

    console.log("Step 11: Verifying updated quantity...");

    await expect(quantityLocator).toHaveText("2");

    const newQuantity = Number(
      (await quantityLocator.innerText()).trim()
    );

    console.log("New quantity:", newQuantity);

    console.log("Step 12: Verifying new subtotal...");

    const newItemPriceText =
      await itemPriceLocator.innerText();

    const newItemPrice = getPrice(
      newItemPriceText
    );

    const expectedSubtotal = initialItemPrice * 2;

    console.log("Initial subtotal:", initialItemPrice);
    console.log("New subtotal:", newItemPrice);
    console.log("Expected subtotal:", expectedSubtotal);

    await screenshot("TS06-04-cart-quantity-2.png");

    expect(newQuantity).toBe(2);
    expect(newItemPrice).toBe(expectedSubtotal);

    console.log("--------------------------------");
    console.log("TS06 CART QUANTITY TEST RESULT");
    console.log("--------------------------------");
    console.log("Main category:", categoryName);
    console.log("Subcategory:", subcategoryName);
    console.log("Product:", productName);
    console.log("Quantity:", initialQuantity, "->", newQuantity);
    console.log("Initial subtotal:", initialItemPrice);
    console.log("New subtotal:", newItemPrice);
    console.log("Expected subtotal:", expectedSubtotal);
    console.log("Cart quantity test: PASSED");
    console.log("--------------------------------");

  } catch (error) {
    console.error("--------------------------------");
    console.error("TS06 CART QUANTITY TEST FAILED");
    console.error("--------------------------------");
    console.error(error);

    await page.screenshot({
      path: "evidence/TS06-error.png",
      fullPage: true,
    });

  } finally {
    await browser.close();
  }
})();
