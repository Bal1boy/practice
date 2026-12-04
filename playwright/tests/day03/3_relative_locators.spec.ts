// http://hotel-v3.progmasters.hu/
//
// Day 03: relatív lokátor. Ez a fájl az órai végállapot, magyarázó kommentekkel.
//   "Relativ teszt" -> egy kártyát nem a szövege, hanem a benne lévő kép alapján keresünk meg: filter({ has })
// Elmélet: day03.md (ugyanebben a mappában), 6. fejezet.
//
// Futtatás:
//   npx playwright test tests/day03/3_relative_locators.spec.ts

// A keresett kép címe:
//https://res.cloudinary.com/doaywchwk/image/upload/c_fill,h_200,w_280/qhgdhmumvwn2pulbqbvr

import { test, expect } from "@playwright/test";

test("Relativ teszt", async ({ page }) => {
    await page.goto("http://hotel-v3.progmasters.hu/");

    // filter({ hasText }): az a kártya, amelyikben benne van a szöveg (Day 02, Airport Hotel)
    // filter({ has }):     az a kártya, amelyikben van ilyen elem
    // img[src*=...]: CSS attribútum-szelektor; a *= azt jelenti, hogy az src TARTALMAZZA a szöveget.
    // A képeken nincs alt szöveg, ezért marad az src.
    const hoBarCard = page.locator(".card").filter({ has: page.locator('img[src*=hmumvwn2pulbqbvr]') });

    // Innen a kártyán belül keresünk, ugyanúgy, mint a Day 02-n
    const name = hoBarCard.getByText("HoBar Hostel Budapest");
    await expect(name).toBeVisible();

    const price = hoBarCard.getByText("4700 Ft/fő/éj");
    await expect(price).toBeVisible();

    const badge = hoBarCard.locator(".badge-primary");
    await expect(badge).toHaveText("9.7");
})
