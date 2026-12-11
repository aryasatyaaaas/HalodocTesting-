
const { chromium } = require("@playwright/test");
const fs = require("fs");

async function main() {
  const browser = await chromium.connectOverCDP(
    "http://localhost:9222"
  );

  const context = browser.contexts()[0];

  fs.mkdirSync("playwright/.auth", {
    recursive: true
  });

  await context.storageState({
    path: "playwright/.auth/user.json"
  });

  console.log("Login session berhasil disimpan.");

  await browser.close();
}

main().catch(console.error);
