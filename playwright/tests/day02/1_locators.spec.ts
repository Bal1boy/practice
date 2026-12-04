// http://hotel-v3.progmasters.hu/
//
// Day 02: hogyan találjuk meg az elemet az oldalon. Ez a fájl az órai végállapot, magyarázó kommentekkel.
//   1. "Lokatorok hasznalata" -> getByRole, getByText, getByLabel, Pick locator, CSS, strict mode, nth
//   2. "airport kereses"      -> a kártya minta: filter({ hasText }) és keresés a kártyán belül (láncolás)
//   3. codegen példa          -> a rögzítő által generált kód, test.skip-pel (lásd a megjegyzést fölötte)
// Elmélet és puska: day02.md (ugyanebben a mappában), 2. és 7. fejezet.
//
// Az órán nem fért bele, a day02.md 2. fejezetéből önállóan kipróbálható:
//   szövegegyezés szabályai (részleges / exact: true / regex), getByTestId, filter({ has }).
//
// Futtatás:
//   npx playwright test tests/day02/1_locators.spec.ts
//   npx playwright test tests/day02/1_locators.spec.ts -g "airport"
//   npx playwright test tests/day02/1_locators.spec.ts --ui      (UI mód: idővonal, Pick locator, watch)

import { test, expect } from "@playwright/test";

test("Lokatorok hasznalata", async ({ page }) => {
  await page.goto("http://hotel-v3.progmasters.hu/");

  // ROLE ALAPJÁN keresés
  // A szerepet nem találgatjuk: F12, Ctrl+Shift+C, egér a mező fölé -> a tooltip Role sora.
  // A "Vendégek száma" mező type="number", ezért a szerepe spinbutton, nem textbox.
  const spinbutton = page.getByRole("spinbutton", { name: "Vendégek száma:" });
  await expect(spinbutton).toBeVisible();

  // TEXT ALAPJÁN keresés
  // A lokátor önmagában nem keres semmit: elgépelt szöveggel ("Regisztráció2") is zöld maradna a teszt.
  // Csak az expect (vagy egy művelet, pl. click) fordul ténylegesen az oldalhoz.
  const regbtn = page.getByText("Regisztráció");
  await expect(regbtn).toBeVisible();

  // LABEL ALAPJÁN keresés
  // Az "Utazás időpontja:" felirat nincs összekötve a dátummezővel (a dátumválasztó saját mezőt rajzol),
  // ezért a getByLabel nem találja meg: az expect 5 másodperc után időtúllépéssel elbukik.
  //const dateField = page.getByLabel("Utazás időpontja:");

  // A "Vendégek száma:" felirat össze van kötve a mezővel, ott működik.
  const guestsFiled = page.getByLabel("Vendégek száma:");
  await expect(guestsFiled).toBeVisible();

  // A dátummezőt a Pick locator találta meg (UI módban vagy codegenben): a placeholder szövege a neve.
  const dateField = page.getByRole("textbox", { name: "Válasz időpontot!" });
  await expect(dateField).toBeVisible();

  // CSS ALAPJÁN keresés: # az id, . az osztály
  // A .btn-outline-primary osztály egyetlen gombon van, ez önmagában is elég:
  //const openList = page.locator(".btn-outline-primary");

  // A .btn osztály két gombon is rajta van. Ha így írunk rá expectet vagy műveletet,
  // strict mode violation hibát kapunk: a Playwright nem választ helyettünk.
  // Feloldás: szűkebb lokátor, vagy megmondjuk, hányadik kell. Az nth nullától számol.
  const openList = page.locator(".btn").nth(1);
  await expect(openList).toBeVisible();
});

test("airport kereses", async ({ page }) => {
  // Enélkül a sor nélkül üres lapon keresnénk, és minden expect időtúllépéssel bukna el.
  await page.goto("http://hotel-v3.progmasters.hu/");

  // A KÁRTYA MINTA
  // A .card kilenc elemet talál (strict mode). A filter({ hasText }) azt az egyet tartja meg,
  // amelyikben benne van a szöveg.
  const airportHotel = page
    .locator(".card")
    .filter({ hasText: "Airport Hotel Budapest" });
  await expect(airportHotel).toBeVisible();

  // Láncolás: innen nem a page-en, hanem a kártyán belül keresünk.
  // Így biztos, hogy az ár és az értékelés ehhez a hotelhez tartozik, nem egy másikhoz.
  const name = airportHotel.getByText("Airport Hotel Budapest");
  await expect(name).toBeVisible();

  // Két tanulság ebből a próbálkozásból:
  //   "h6 .card-text"  (szóközzel) = a h6-on BELÜLI .card-text elem -> ilyen nincs
  //   "h6.card-text"   (szóköz nélkül) = h6, aminek card-text az osztálya -> kettő is van, strict mode hiba
  //const price = airportHotel.locator("h6.card-text");
  //await expect(price).toContainText("5100 Ft/fő/éj");

  const price = airportHotel.getByText("5100 Ft/fő/éj");
  await expect(price).toBeVisible();

  // toHaveText: a teljes szövegnek egyeznie kell. toContainText: elég, ha tartalmazza.
  const badge = airportHotel.locator(".badge-primary");
  await expect(badge).toHaveText("9.8");
});

// CODEGEN: npx playwright codegen http://hotel-v3.progmasters.hu/
// Az alábbi kódot a rögzítő írta, miközben kézzel regisztráltunk. Kiindulásnak jó, de át kell nézni:
//   - minden fill elé fölösleges click kerül,
//   - nincs benne egyetlen expect sem, tehát semmit nem ellenőriz,
//   - újrafuttatva elbukik, mert ez az email cím már regisztrálva van.
// Ezért áll rajta test.skip: példának marad itt, de nem fut le.
test.skip("codegen altal generalt regisztracio", async ({ page }) => {
  await page.goto("http://hotel-v3.progmasters.hu/");
  await page.getByText("Regisztráció").click();
  await page.getByText("Vendég", { exact: true }).click();
  await page.getByRole("textbox", { name: "Vezetéknév *" }).click();
  await page.getByRole("textbox", { name: "Vezetéknév *" }).fill("ABC");
  await page.getByRole("textbox", { name: "Utónév *" }).click();
  await page.getByRole("textbox", { name: "Utónév *" }).fill("ABC");
  await page.getByRole("textbox", { name: "Cím *", exact: true }).click();
  await page.getByRole("textbox", { name: "Cím *", exact: true }).fill("cim");
  await page.getByRole("textbox", { name: "Email cím *" }).click();
  await page.getByRole("textbox", { name: "Email cím *" }).fill("a@a.hu");
  await page.getByRole("textbox", { name: "Jelszó *" }).click();
  await page.getByRole("textbox", { name: "Jelszó *" }).fill("1234567");
  await page.getByRole("button", { name: "Mentés" }).click();
  await page.getByRole("spinbutton", { name: "Vendégek száma:" }).click();
  await page.getByRole("spinbutton", { name: "Vendégek száma:" }).fill("1");
  await page.getByRole("spinbutton", { name: "Vendégek száma:" }).click();
  await page.getByRole("spinbutton", { name: "Vendégek száma:" }).fill("2");
  await page.getByRole("spinbutton", { name: "Vendégek száma:" }).dblclick();
  await page.getByRole("textbox", { name: "Válasz időpontot!" }).click();
  await page
    .getByRole("textbox", { name: "Válasz időpontot!" })
    .fill("2026-12-08");
});
