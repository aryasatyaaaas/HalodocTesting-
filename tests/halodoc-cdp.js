const { chromium } = require("@playwright/test");

async function main() {
  const browser = await chromium.connectOverCDP("http://localhost:9222");

  const context = browser.contexts()[0];

  const page = context.pages().find((p) => p.url().includes("halodoc.com"));

  if (!page) {
    throw new Error("Halodoc tab tidak ditemukan.");
  }

  console.log("Halodoc berhasil diakses.");
  console.log("Title:", await page.title());

  await page.screenshot({
    path: "evidence/TS01-05-authenticated-session.png",
    fullPage: true,
  });

  console.log("Testing berhasil.");

  await browser.close();
}

main().catch(console.error);
