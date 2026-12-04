// https://letcode.in/dropdowns
//
// Day 03: adatvezérelt teszt. Ugyanaz a lépéssor több adattal, az adatok külön JSON-fájlban.
// Az órán nem fért bele, ez a kidolgozott változat. Három fájl tartozik össze:
//   1. helpers/dropdowns.ts               -> selectAndVerify: "válassz, majd ellenőrizz" egy függvényben
//                                            (a projekt gyökerében, a tests mappán KÍVÜL, mert nem teszt)
//   2. tests/test-data/dropdown-data.json -> a tesztadatok: mit válasszunk, és mit várunk
//   3. ez a fájl                          -> végigmegy az adatokon
// Elmélet: day03.md (ugyanebben a mappában), 7. és 8. fejezet.
//
// Az import útvonala relatív, a .. egy mappával feljebb lép:
//   tests/day03 -> ..    -> tests          -> test-data
//   tests/day03 -> ../.. -> projekt gyökér -> helpers
// A JSON-fájl egészben jön be, ezért nincs kapcsos zárójel. A helpert névvel exportáltuk, ott van.
// A JSON importhoz a tsconfig.json-ben kell a "resolveJsonModule": true sor.
//
// Futtatás:
//   npx playwright test tests/day03/4_dropdowns.spec.ts

import { test } from "@playwright/test";
import testData from "../test-data/dropdown-data.json";
import { selectAndVerify } from "../../helpers/dropdowns";

test("Dropdown adatvezérelten", async ({ page }) => {
  await page.goto("https://letcode.in/dropdowns");

  const fruits = page.getByRole("combobox", { name: "Select the apple using visible text" });
  const result = page.locator("p").filter({ hasText: "You have selected" });

  // Ha új eset kell, a JSON-ba írunk egy új sort; a teszt kódja nem változik.
  for (const data of testData) {
    // test.step: a riportban és a UI módban külön lépésként látszik, a JSON leírásával
    await test.step(data.description, async () => {
      await selectAndVerify(fruits, result, data.opt, data.expected);
    });
  }
});
