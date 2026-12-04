import { test, expect } from "@playwright/test";

test.describe("Kosár funkciók", () => {
    test("Termék hozzáadása @kosar", async ({ page }) => {
        // teszt
        expect(1 + 1).toBe(2);
    });

    test("Termék törlése", { tag: "@kosar"}, async ({ page }) => {
        // teszt
        expect(2 + 2).toBe(4);
    });
});

test.describe("User funkciók", () => {
    test("User hozzáadása @smoke", async ({ page }) => {
        expect(3 + 3).toBe(6);
    });
})

test.describe("Termék lista funkciók", () => {
    test("Termékek listázása @smoke @kosar", async ({ page}) => {
        expect(4 + 4).toBe(8);
    });

    test.skip("Ezt most skippeljük", async ({ page }) => {
        expect(1 + 1).toBe(2);
    });

    test.fixme("Ezt javítani kell", async ({ page }) => {
        expect(2 + 2).toBe(4);
    });

    test.fail("Ennek el kell buknia", async ({ page }) => {
        expect(3 + 3).toBe(0);
    });

    /* test.only("Csak ez fut le", async ({ page }) => {
        expect(4 + 4).toBe(8);
    }); */

    test("Lassú slow nélkül", async ({ page }) => {
        test.setTimeout(1000);
        await new Promise((r) => setTimeout(r, 1500));
    });

    test("Lassú futás", async ({ page }) => {
        test.setTimeout(1000);
        test.slow();
        await new Promise((r) => setTimeout(r, 1500));
    });

    test("csak chromium", async ({ page, browserName }) => {
        test.skip(browserName !== "webkit", "Csak chromiumban kell futtatni");
        test.skip(process.env.STAGE === "Prod", "Csak nem prodon futtatjuk");
        expect(2 + 2).toBe(4);
    })
})