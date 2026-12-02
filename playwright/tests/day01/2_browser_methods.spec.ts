import { test, expect } from "@playwright/test";

test("page fixture gyakoribb metódusai", async ({ page }) => {
  await page.goto("https://playwright.dev/");

  console.log(
    "Jelenlegi URL, nem vár rá a playwright, nem aszinkron",
    page.url(),
  );

  // ezt a formát használjuk
  await expect(page).toHaveURL("https://playwright.dev/");
  await expect(page).toHaveTitle(
    "Fast and reliable end-to-end testing for modern web apps | Playwright",
  );

  await page.goto("http://hotel-v3.progmasters.hu/");

  await expect(page).toHaveURL("http://hotel-v3.progmasters.hu/");

  // screenshot készítés
  await page.screenshot({
    path: "screens/hotel_lathato_resz.png",
  });

  await page.screenshot({
    path: "screens/hotel_full_kepernyo.png",
    fullPage: true,
  });

  // böngésző vissza gomb
  await page.goBack();

  await expect(page).toHaveURL("https://playwright.dev/");

  // böngésző előre gomb
  await page.goForward();
  await expect(page).toHaveURL("http://hotel-v3.progmasters.hu/");

  // böngésző frissítése
  await page.reload();
  await expect(page).toHaveURL("http://hotel-v3.progmasters.hu/");
});
