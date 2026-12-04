// Önálló gyakorlat: kalkulátor összeadás tesztelése
// Oldal: https://testsheepnz.github.io/BasicCalculator.html  (nézd meg előbb kézzel!)
//
// Feladat: írd meg a checkAddition(n1, n2) aszinkron függvény törzsét, amely
//   1. navigál az oldalra,
//   2. kitölti az első és a második számmezőt a paraméterként kapott számokkal,
//   3. kiválasztja az "Add" műveletet a legördülő listából,
//   4. megnyomja a Calculate gombot,
//   5. ellenőrzi, hogy az eredménymezőben a két szám matematikai összege áll.
//
// Hintek:
//   - A mezők azonosítóit DevToolsban nézd meg (Ctrl+Shift+C, hover tooltip).
//   - A fill() csak stringet fogad: n1.toString()
//   - A legördülő listához: selectOption()
//   - Az eredmény egy input mező, tehát toHaveValue kell, nem toHaveText.
//   - Az oldalon lévő "Build" választót hagyd az alapértéken (Prototype): a többi szándékosan hibás verzió.
//
// Órai állapot (Day 02): a test.fixme lekerült, az 1. és a 2. lépés kész.
// Figyelem: a teszt így ZÖLD, pedig még semmit nem ellenőriz (nincs benne expect).
// A 3-5. lépés házi feladat; a Day 03 elején közösen fejezzük be.
//
// Amit az órán megtanultunk belőle: a getByLabel('First number') nem találta meg a mezőt,
// és mivel a fill művelet, nem expect, nem 5 másodpercig várt, hanem a teljes teszt idejéig:
// "Test timeout of 30000ms exceeded". Az id-s CSS lokátor (#number1Field) működik.
//
// Futtatás, látható böngészővel:
//   npx playwright test tests/day02/practice/calculator.spec.ts --headed

import { test, expect } from "@playwright/test";

test("Kalkulátor összeadás ellenőrzése", async ({ page }) => {
  async function checkAddition(n1: number, n2: number) {
    // 1. navigálás
    await page.goto("https://testsheepnz.github.io/BasicCalculator.html");
    // 2. a két szám beírása
    const num1Input = page.locator("#number1Field");
    await num1Input.fill(n1.toString());

    const num2Input = page.locator("#number2Field");
    await num2Input.fill(n2.toString());

    // INNEN FOLYTATJUK
    // 3. "Add" művelet kiválasztása
    // 4. Calculate gomb
    // 5. az eredmény ellenőrzése
  }

  await checkAddition(15, 27);
  await checkAddition(-5, 10);
});
