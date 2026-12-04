import { chromium, test, expect } from "@playwright/test";

// ebből a három lépésből lehet összelegózni a böngészőt
test("Playwright böngésző összeállítása", async () => {
  const browser = await chromium.launch();
  const context = await browser.newContext();
  const page = await context.newPage();

  await page.goto("https://google.com");

  //Fix időtartamú várakozás: NE HASZNÁLJUK! (flaky teszt veszély)
  await page.waitForTimeout(2000);

  //manuális böngésző bezárás: nincs rá szükség általában, a playwright automatikusan bezárja
  await page.close();
});

// A playwright biztosítja a page fixture-t, ami egy rögtön használható böngészőoldal tulajdonképpen
test("Beépített page fixture használata", async ({ page }) => {
  await page.goto("https://playwright.dev/");
  await expect(page).toHaveURL("https://playwright.dev/");
  await expect(page).toHaveTitle(
    "Fast and reliable end-to-end testing for modern web apps | Playwright",
  );
});
