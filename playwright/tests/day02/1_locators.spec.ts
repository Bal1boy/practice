import { test, expect, Page } from "@playwright/test";

test("Lokátor típusok a hotel oldalon", async ({ page }) => {
  await page.goto("http://hotel-v3.progmasters.hu/");
  const regLink = page.getByText("Regisztráció", { exact: true });
  await regLink.click(); // action
  await expect(regLink).toBeVisible(); // assert
});

test("Szöveges keresés role", async ({ page }) => {
  await page.goto("http://hotel-v3.progmasters.hu/");
  const regLink = page.getByText("Bejelentkezés");
  await regLink.click(); // action
});
