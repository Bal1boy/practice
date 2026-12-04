// Önálló gyakorlat: űrlap kitöltése (kidolgozott megoldás)
// Oldal: https://www.tutorialspoint.com/selenium/practice/selenium_automation_practice.php
//
// Feladat: töltsd ki az űrlap mezőit (a képfeltöltést hagyd ki), és ellenőrizd, amit beírtál:
//   1. Name, Email, Mobile, Date of Birth, Subjects: fill, majd toHaveValue
//   2. Gender: az egyik rádiógomb kiválasztása, majd toBeChecked
//   3. Current Address: ez nem input, hanem textarea
//   4. State, majd City: a harmadik elem kiválasztása a legördülő listából
//   5. Hobbies: az összes checkbox bepipálása ciklussal, és mindegyik ellenőrzése
//
// Az órán a 4. pontig jutottunk; az 5-6. pont és a bónusz a házi feladat megoldása.
//
// Futtatás, látható böngészővel:
//   npx playwright test tests/day03/practice/form_practice.spec.ts --headed

import { test, expect } from "@playwright/test";

const URL = "https://www.tutorialspoint.com/selenium/practice/selenium_automation_practice.php";

test("Űrlap kitöltése és ellenőrzése", async ({ page }) => {
  // 1. navigálás
  await page.goto(URL);

  // 2. szöveges mezők
  // A lokátort változóba tesszük, így a kitöltéshez és az ellenőrzéshez is ugyanazt használjuk.
  const nameInput = page.getByRole('textbox', { name: 'Name:' });
  const emailInput = page.getByRole('textbox', { name: 'Email:' });
  const mobileInput = page.getByRole('textbox', { name: 'Mobile(10 Digits):' });
  const dobInput = page.getByRole('textbox', { name: 'Date of Birth:' });
  const subjectsInput = page.getByRole('textbox', { name: 'Subjects:' });

  await nameInput.fill("John");
  await emailInput.fill("a@a.a");
  await mobileInput.fill("123456789");
  await dobInput.fill("2000-01-01");
  await subjectsInput.fill("Maths");

  // Beviteli mezőnél toHaveValue kell. A toHaveText az elem szövegét nézi,
  // a beírt érték viszont nem szöveg, hanem a mező értéke: toHaveText("John") itt elbukik.
  await expect(nameInput).toHaveValue("John");
  await expect(emailInput).toHaveValue("a@a.a");
  await expect(mobileInput).toHaveValue("123456789");
  await expect(dobInput).toHaveValue("2000-01-01");
  await expect(subjectsInput).toHaveValue("Maths");

  // 3. rádiógomb: check(), nem click(). Az nth nullától számol, ez a harmadik (Other).
  const otherRadio = page.getByRole('radio').nth(2);
  await otherRadio.check();
  await expect(otherRadio).toBeChecked();

  // 4. cím (textarea): a szerepe ugyanúgy textbox. A felirat elírása ("Currend") az oldalon van így.
  const addressInput = page.getByRole('textbox', { name: 'Currend Address' });
  await addressInput.fill("Budapest");
  await expect(addressInput).toHaveValue("Budapest");

  // 5. State és City: a City lista addig üres, amíg nincs State kiválasztva, ezért a sorrend számít.
  // Az index a fejlécet ("Choose State") is számolja: { index: 2 } a második valódi elem.
  const stateSelect = page.locator("#state");
  const citySelect = page.locator("#city");

  await stateSelect.selectOption({ index: 2 });
  await expect(stateSelect).toHaveValue("Uttar Pradesh");

  await citySelect.selectOption({ label: "Lucknow" });
  await expect(citySelect).toHaveValue("Lucknow");

  // 6. checkboxok: előbb megvárjuk, hogy mind a három ott legyen (az all() nem vár),
  // utána megyünk végig rajtuk.
  const checkboxes = page.getByRole("checkbox");
  await expect(checkboxes).toHaveCount(3);

  for (const checkbox of await checkboxes.all()) {
    await checkbox.check();
    await expect(checkbox).toBeChecked();
  }
});

test("Bónusz: az email mező beépített ellenőrzése", async ({ page }) => {
  await page.goto(URL);

  const emailInput = page.getByRole('textbox', { name: 'Email:' });

  // Az evaluate a böngészőben futtat egy függvényt az elemen.
  // A validity.valid a böngésző saját válasza arra, hogy a mező értéke elfogadható-e.
  await emailInput.fill("valid@example.com");
  const validEmail = await emailInput.evaluate((el: HTMLInputElement) => el.validity.valid);
  expect(validEmail).toBe(true);

  await emailInput.fill("teszter@");
  const invalidEmail = await emailInput.evaluate((el: HTMLInputElement) => el.validity.valid);
  expect(invalidEmail).toBe(false);
});

test("Bónusz: több rádiógomb is kiválasztható egyszerre", async ({ page }) => {
  await page.goto(URL);

  const radios = page.getByRole('radio');
  await expect(radios).toHaveCount(3);

  for (const radio of await radios.all()) {
    await radio.check();
  }

  // Egy rádiógomb-csoportból egyszerre csak egy lehetne kiválasztva.
  // Ezen az oldalon mind a három bejelölve marad: ez az oldal hibája, hibajegyet érdemel.
  // A teszt a JELENLEGI működést rögzíti; ha az oldalt kijavítják, itt 1-et kell várni.
  await expect(page.getByRole('radio', { checked: true })).toHaveCount(3);
});
