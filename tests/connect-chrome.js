const { chromium } = require("@playwright/test");

async function main() {
  const browser = await chromium.connectOverCDP("http://localhost:9222");

  const context = browser.contexts()[0];

  const page = context.pages().find((p) => p.url().includes("halodoc.com"));

  if (!page) {
    console.log("Tab Halodoc tidak ditemukan.");
    return;
  }

  console.log("Title:", await page.title());
  console.log("URL:", page.url());

  await page.screenshot({
    path: "evidence/TS01-04-home-after-login.png",
    fullPage: true,
  });

  console.log("Screenshot berhasil disimpan.");

  await browser.close();
}

main().catch(console.error);
