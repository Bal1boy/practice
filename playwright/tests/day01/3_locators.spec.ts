import { test, expect } from "@playwright/test";

test("saucedemo oldalra bejelentkezés és kijelentkezés", async ({ page }) => {
  await page.goto("https://www.saucedemo.com/");

  await page.getByPlaceholder("Username").fill("standard_user");
  await page.waitForTimeout(1000);
  await page.getByPlaceholder("Password").fill("secret_sauce");
  await page.waitForTimeout(1000);
  await page.getByRole("button", { name: "Login" }).click();
  await page.waitForTimeout(1000);

  await expect(page).toHaveURL("https://www.saucedemo.com/inventory.html");

  await page.getByRole("button", { name: "Open Menu" }).click();
  await page.waitForTimeout(2000);

  await page.getByRole("button", { name: "Logout" }).click();
  await page.waitForTimeout(2000);

  await expect(page).toHaveURL("https://www.saucedemo.com/");
});
