// https://letcode.in/dropdowns
//
// Day 03: legördülő listák (select) kezelése. Ez a fájl az órai végállapot, magyarázó kommentekkel.
//   "Dropdown es multiselect" -> selectOption value, label és index alapján; multiselect tömbbel; toHaveValues
// Elmélet és puska: day03.md (ugyanebben a mappában), 2. és 3. fejezet.
//
// Futtatás:
//   npx playwright test tests/day03/1_select.spec.ts
//   npx playwright test tests/day03/1_select.spec.ts --ui

import { test, expect } from "@playwright/test";


test('Dropdown es multiselect', async ({ page }) => {
    await page.goto("https://letcode.in/dropdowns");

    // A sima select szerepe combobox. Az oldalon három is van, ezért kell a név:
    // név nélkül az expect strict mode hibával bukna el.
    const fruitSelector = page.getByRole("combobox", { name: "Select the apple using visible text" });
    //const fruitSelector = page.getByRole("combobox");
    await expect(fruitSelector).toBeVisible();

    // 1. VALUE alapján: a "3" nem a harmadik elem, hanem az, amelyiknek value="3" (Banana)
    await fruitSelector.selectOption("3");

    // Az oldal visszajelzése: a p elemek közül az, amelyikben benne van a szöveg
    const selectLocator = page.locator("p").filter({ "hasText": "You have selected" });
    await expect(selectLocator).toHaveText("You have selected Banana");

    // 2. LABEL alapján: a szöveg, amit a felhasználó lát
    await fruitSelector.selectOption({ "label": "Apple" });

    await expect(selectLocator).toHaveText("You have selected Apple");

    // 3. INDEX alapján: nullától számol, és a fejléc ("Select Fruit") a nulladik
    await fruitSelector.selectOption({ "index": 0 });

    // Egyszeres vagy többszörös választó? A multiple attribútum dönti el.
    // Ha az attribútum nincs az elemen, a getAttribute null-t ad vissza.
    const isMultiple = await fruitSelector.getAttribute("multiple");
    expect(isMultiple).toBeNull();

    // MULTISELECT (a szerepe listbox)
    const heroSelector = page.locator("#superheros");

    // Az expect(lokátor) elé mindig kell await: nélküle a teszt akkor is zöld,
    // ha az elvárás nem teljesül, mert nem várjuk meg az eredményt.
    await expect(heroSelector).toHaveAttribute("multiple");

    await expect(heroSelector).toBeVisible();

    // Több elem index alapján: [0, 2, 4, 6, 8, 10]
    const selectArr: number[] = [];
    for (let i = 0; i <= 10; i += 2) {
        selectArr.push(i);
    }

    // A számokból { index: szám } objektumokat készítünk: [{ index: 0 }, { index: 2 }, ...]
    // Két hiba volt az első próbálkozásban:
    //   - nyílfüggvényben a "=> {" a függvény törzsét nyitja, nem objektumot;
    //     objektumot visszaadni kerek zárójellel lehet: => ({ ... })
    //   - az index szám, nem string
    //const input = selectArr.map((idx) => {index: idx.toString()});
    const input = selectArr.map((idx) => ({ index: idx }));

    await heroSelector.selectOption(input);
    await expect(heroSelector.getByRole("option", { selected: true })).toHaveCount(6);

    // Minden selectOption hívás LECSERÉLI az addigi kijelölést:
    // a hat elemből egy marad (Hellboy), aztán megint egy (Aquaman).
    await heroSelector.selectOption([{ label: "Hellboy" }]);

    await heroSelector.selectOption("Aquaman");
    await expect(heroSelector.getByRole("option", { selected: true })).toHaveCount(1);

    // Több elem egyszerre: egy hívás, tömbbel (itt value alapján)
    await heroSelector.selectOption(["aq", "bt", "bw"]);

    // toHaveValues: a kijelölt opciók value-i, tömbben
    await expect(heroSelector).toHaveValues(["aq", "bt", "bw"]);
})
