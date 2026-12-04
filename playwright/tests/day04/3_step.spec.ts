import { test, expect } from "@playwright/test";

test("test", async ({ page }) => {
    await test.step("Navigacio az oldalra", async () => {
        await page.goto('https://react-shopping-cart-67954.firebaseapp.com/');
    });

    await test.step("Termeket a kosarba tesszük", async () => {
        await page.getByRole('button', { name : "Add to cart"}).first().click();
        await expect(page.getByText("Quantity: 1")).toBeVisible();
    })
});