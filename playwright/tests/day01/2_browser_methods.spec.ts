import { test, expect } from "@playwright/test";

test("page fixture (böngésző) metódusok", async ({ page }) => {
  await page.goto("https://playwright.dev/");

  const pageURL = page.url(); // nem vár az url-re, csak kiolvassa, amit ott talál ebben a pillanatban
  console.log(pageURL);

  await expect(page).toHaveURL("https://playwright.dev/"); //megvárja, amíg lesz rendes url

  await page.screenshot({ path: "./screenshots/page.png" });

  await page.goto("https://google.com/");

  await page.goBack();

  await page.goForward();

  await page.reload(); //oldal frissítése (újra betölti)
});
