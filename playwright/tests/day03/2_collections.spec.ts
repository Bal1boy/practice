// http://hotel-v3.progmasters.hu/
//
// Day 03: sok elem kezelése egyszerre. Ez a fájl az órai végállapot, magyarázó kommentekkel.
//   1. "Sok elem kezelése"       -> count(), nth(), all(), for...of ciklus, check() és toBeChecked()
//   2. "Egész lista ellenőrzése" -> toHaveCount és toHaveText tömbbel (az órán nem fért bele, pótlásnak)
// Elmélet és puska: day03.md (ugyanebben a mappában), 4. és 5. fejezet.
//
// Futtatás (a console.log sorok a terminálban jelennek meg):
//   npx playwright test tests/day03/2_collections.spec.ts

import { test, expect } from "@playwright/test";

test("Sok elem kezelése", async ({ page }) => {
    await page.goto("http://hotel-v3.progmasters.hu/");

    // Egy lokátor több elemet is jelenthet. Megszámolni szabad, ettől nincs strict mode hiba.
    const images = page.locator("img");

    // A count() egyszer megszámolja, ami MOST az oldalon van; nem vár.
    // Ha a képek később töltődnének be, kevesebbet kapnánk. A biztos változat:
    await expect(images).toHaveCount(9);

    const countImages = await images.count();

    console.log(`Talalt kepek szama ${countImages}`);

    expect(countImages).toBe(9);

    // Az nth nullától számol: nth(4) az ötödik kép
    const fifthImage = images.nth(4);

    await expect(fifthImage).toHaveAttribute("src", /.*qhgdhmumvwn2pulbqbvr/);

    await page.getByRole("button", { name: "Megnézem a teljes listát" }).click();

    const checkboxes = page.getByRole("checkbox");

    // A NAP LEGFONTOSABB BUKTATÓJA
    // A lista a kattintás után egy pillanattal jelenik meg. Ha itt rögtön számolnánk,
    // a count() nullát adna, az all() üres tömböt, a ciklus egyszer sem futna le,
    // és a teszt ZÖLD lenne, pedig semmit nem csinált. Ezért előbb várunk.
    //await expect(checkboxes.nth(0)).toBeVisible();

    await checkboxes.nth(0).waitFor({ state: "visible" });

    const cntCheckboxes = await checkboxes.count();

    console.log(`A checkboxok száma ${cntCheckboxes}`);

    // for...of kell, nem forEach: a forEach nem várja meg a benne lévő await-eket
    const allCheckboxes = await checkboxes.all();
    for (const checkbox of allCheckboxes) {
        await checkbox.check();
        await expect(checkbox).toBeChecked();
    }

    // Negatív ellenőrzés: a gomb a teljes listán már nincs ott.
    // Azért ér valamit, mert fent rákattintottunk, tehát a lokátor bizonyítottan jó.
    await expect(page.getByRole("button", { name: "Megnézem a teljes listát" })).toHaveCount(0);

})

test("Egész lista ellenőrzése", async ({ page }) => {
    // page.setContent: saját HTML-t adunk az oldalnak, nem kell hozzá külső weboldal
    await page.setContent("<ul><li>Alma</li><li>Körte</li><li>Szilva</li></ul>");

    const items = page.locator("li");

    await expect(items).toHaveCount(3);

    // Tömbbel az egész listát egy lépésben ellenőrzi: a darabszám és a sorrend is számít, és vár.
    // Próbáld ki: írd át a "Körte" szót "Barack"-ra, és olvasd el a hibaüzenetet.
    await expect(items).toHaveText(["Alma", "Körte", "Szilva"]);

    // Ha nem ellenőrizni akarsz, hanem dolgozni a szövegekkel: allTextContents(). Ez nem vár.
    const texts = await items.allTextContents();
    console.log(texts);
})
