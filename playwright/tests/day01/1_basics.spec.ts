import { test, expect, chromium } from "@playwright/test";

test("Playwright folyamat felépítése", async () => {
  const browser = await chromium.launch();

  const context = await browser.newContext();

  const page = await context.newPage();

  await page.goto("https://playwright.dev/");

  // soha ne hazsnáljuk!
  await page.waitForTimeout(2000);

  await browser.close();
});

// valós életszerű példa
test("Beépített fixture használata", async ({ page }) => {
  await page.goto("https://playwright.dev/");

  await expect(page).toHaveURL("https://playwright.dev/");
  await expect(page).toHaveTitle(
    "Fast and reliable end-to-end testing for modern web apps | Playwright",
  );
});
