## Legördülő listák, elemhalmazok és adatvezérelt tesztek

Gyakorló oldalak:
- `https://letcode.in/dropdowns` (legördülő listák)
- `http://hotel-v3.progmasters.hu/` (elemhalmazok, kártyák)
- `https://www.tutorialspoint.com/selenium/practice/selenium_automation_practice.php` (űrlap, önálló gyakorlat)

### 1. Ránézni vagy megvárni: `isVisible()` és `toBeVisible()`

A Day 01-en láttuk: a `page.url()` azt adja vissza, ami abban a pillanatban igaz, az `expect(page).toHaveURL()` viszont vár. Elemeknél ugyanez a két fajta létezik.

```ts
const guestInput = page.getByRole("spinbutton", { name: "Vendégek száma:" });

const latszik = await guestInput.isVisible();   // egyszer ránéz: true vagy false, nem vár
await expect(guestInput).toBeVisible();         // újra és újra megnézi, legfeljebb 5 másodpercig
```

| | `isVisible()` | `expect(...).toBeVisible()` |
|---|---|---|
| Mit ad vissza | `true` / `false` | semmit: vagy átmegy, vagy elbuktatja a tesztet |
| Vár-e | nem | igen, alapból 5 másodpercig |
| Mire való | elágazás (`if`) | ellenőrzés |

**Szabály:** ellenőrzéshez mindig az `expect(...)` változat kell. Ez a különbség ma még egyszer előjön a `count()`-nál.

### 2. A `select` elem

```html
<select id="fruits">
  <option>Select Fruit</option>
  <option value="0">Apple</option>
  <option value="1">Mango</option>
  <option value="2">Orange</option>
</select>
```

Egy opciót háromféleképpen lehet megnevezni:

| Mód | Mit jelent | Példa |
|---|---|---|
| **label** | a szöveg, amit a felhasználó lát | `Mango` |
| **value** | a `value` attribútum a HTML-ben | `"1"` |
| **index** | hányadik a listában, nullától számolva | `2` |

A szerepek (`getByRole`-hoz), ahogy a DevTools tooltipje mutatja:
- sima `select` → `combobox`
- `select multiple` (több elem is kijelölhető) → `listbox`

Ha az oldalon több `combobox` van, a név nélküli `page.getByRole("combobox")` több elemet talál, és az első művelet vagy `expect` strict mode hibával elbukik. Adj meg nevet: `{ name: "..." }`.

A `selectOption` csak valódi `select` elemen működik. Ha a „legördülő” `div`-ekből van összerakva (például a hotel oldal Regisztráció menüje), ott kattintani kell.

#### Kiválasztás

```ts
const fruits = page.getByRole("combobox", { name: "Select the apple using visible text" });

await fruits.selectOption("Mango");              // sima string: value-ra vagy label-re illeszt
await fruits.selectOption({ label: "Mango" });   // egyértelműen label
await fruits.selectOption("4");                  // itt a "4" value: Pine Apple
await fruits.selectOption({ index: 1 });         // index: Apple
```

Buktatók:
- A sima string value-ra és label-re is illeszthet. A `"4"` nem a negyedik elem, hanem az, amelyiknek `value="4"`. Ha egyértelmű akarsz lenni: `{ label: ... }` vagy `{ index: ... }`.
- Az index a fejléc opciót („Select Fruit”) is számolja: az a nulladik, az Apple az első.
- Olyan opcióra, ami nincs a listában, a Playwright időtúllépésig vár, és csak utána bukik el.

#### Ellenőrzés

```ts
await expect(page.getByText("You have selected Mango")).toBeVisible();  // az oldal visszajelzése
await expect(fruits).toHaveValue("1");                                  // a kiválasztott opció value-ja
```

A `toHaveText` a `select`-en az összes opció szövegét nézi, nem a kiválasztottét. A kiválasztott értékre `toHaveValue` kell.

### 3. Multiselect

```ts
const heroes = page.getByRole("listbox", { name: "Select your super hero's" });

await heroes.selectOption("Aquaman");
await heroes.selectOption("Batman");               // FELÜLÍRJA az előzőt: csak Batman marad kijelölve

await heroes.selectOption(["Aquaman", "Batman"]);  // több elem: egy hívás, tömbbel
await expect(heroes).toHaveValues(["aq", "bt"]);   // a kijelölt opciók value-i
```

- Minden `selectOption` hívás az egész kijelölést lecseréli. Több elemhez tömb kell.
- `toHaveValue` (egy érték) és `toHaveValues` (tömb) két külön ellenőrzés.
- `expect(heroes).toHaveCount(2)` nem a kijelölt opciókat számolja, hanem azt, hogy a lokátor hány elemet talál (itt egyet, magát a listát).

### 4. Sok elem kezelése

Egy lokátor több elemet is jelenthet. Amíg csak megszámoljuk vagy kiválasztunk közülük, ez nem hiba.

| Metódus | Mit ad | Vár-e |
|---|---|---|
| `locator.count()` | hány elemet talál most | nem |
| `locator.first()`, `last()`, `nth(i)` | egy elemre szűkített lokátor (az `nth` nullától számol) | lokátor, még nem keres |
| `locator.all()` | lokátorok tömbje, ciklushoz | nem |
| `locator.allTextContents()` | az elemek szövege tömbben | nem |
| `expect(locator).toHaveCount(n)` | ellenőrzés | igen |

```ts
const images = page.locator("img");
console.log(await images.count());                                        // 9
await expect(images.nth(3)).toHaveAttribute("src", /szesawtf4ckwayrxx9a7/);
```

#### Ciklus az elemeken

```ts
const checkboxes = page.locator('input[type="checkbox"]');

for (const cb of await checkboxes.all()) {
  await cb.check();
  await expect(cb).toBeChecked();
}
```

`for...of` kell, nem `forEach`: a `forEach` nem várja meg a benne lévő `await`-eket, a teszt továbbmenne, mielőtt a pipálás megtörténik.

#### A nap legfontosabb buktatója: a `count()` és az `all()` nem vár

```ts
await page.getByRole("button", { name: "Megnézem a teljes listát" }).click();
const checkboxes = page.locator('input[type="checkbox"]');

console.log(await checkboxes.count());       // 0, mert a lista még nem töltődött be
for (const cb of await checkboxes.all()) {   // üres tömb: a ciklus egyszer sem fut le
  await cb.check();
}
// a teszt ZÖLD, pedig semmit nem csinált
```

Az `await` itt csak annyit jelent, hogy megvárjuk a választ a kérdésre: „most hány van?”. A válasz nulla, mert a lista a kattintás után egy pillanattal jelenik meg. Hamis zöld: rosszabb, mint egy piros teszt, mert nem vesszük észre.

Megoldás: előbb várunk, utána számolunk.

```ts
await expect(checkboxes).toHaveCount(10);                    // vár, és ellenőriz is
// vagy, ha nem tudjuk előre, hány lesz:
await checkboxes.first().waitFor({ state: "visible" });      // megvárja az elsőt
```

### 5. Egész lista ellenőrzése egy lépésben

```ts
const items = page.locator("li");

await expect(items).toHaveCount(3);
await expect(items).toHaveText(["Alma", "Körte", "Szilva"]);   // darabszám és sorrend is számít, és vár
```

Ha nem ellenőrizni akarsz, hanem dolgozni a szövegekkel (rendezés, keresés), akkor `await items.allTextContents()`. Ez nem vár.

### 6. Relatív lokátor: `filter({ has })`

A Day 02-n a kártyát a szövege alapján találtuk meg:

```ts
page.locator(".card").filter({ hasText: "Airport Hotel Budapest" });
```

Ha szöveg helyett egy belső elem azonosítja a kártyát, a `has` kell:

```ts
const hobarCard = page.locator(".card").filter({
  has: page.locator('img[src*="qhgdhmumvwn2pulbqbvr"]'),
});
await expect(hobarCard.locator("span.badge-primary")).toHaveText("9.7");
```

- `hasText`: az a kártya, amelyikben benne van ez a szöveg.
- `has`: az a kártya, amelyikben van ilyen elem.
- `img[src*="..."]`: CSS attribútum-szelektor; a `*=` azt jelenti, hogy az attribútum értéke tartalmazza a szöveget.
- A hotel képein nincs `alt` szöveg (ez akadálymentességi hiány), ezért itt az `src` marad.

### 7. Helper függvény: ismétlődő lépések kiszervezése

Ha ugyanazt a két-három sort többször írjuk le más-más adattal, érdemes függvénybe tenni. A helper nem teszt, ezért:
- a `tests` mappán **kívül** van: `helpers/dropdowns.ts`,
- a neve `.ts`, nem `.spec.ts` (a Playwright a `.spec.ts` fájlokat futtatja tesztként).

```ts
// helpers/dropdowns.ts
import { expect, Locator } from "@playwright/test";

export async function selectAndVerify(
  dropdown: Locator,
  output: Locator,
  option: string | { label?: string; index?: number },
  expected: string,
) {
  await dropdown.selectOption(option);
  await expect(output).toHaveText(expected);
}
```

- `Locator`: a Playwright típusa, a paraméter típusának megadásához importáljuk.
- `string | { label?: string; index?: number }`: union típus (TypeScript I.). A paraméter lehet string vagy objektum, a `?` pedig azt jelzi, hogy a mező elhagyható.
- `export`: enélkül másik fájl nem tudja importálni.

Ugyanez nyílfüggvénnyel is írható, a kettő ugyanúgy hívható:

```ts
export const selectAndVerify = async (dropdown: Locator, /* ... */) => { /* ... */ };
```

### 8. Adatvezérelt teszt JSON-ből

Az adatok külön fájlba kerülnek, a teszt végigmegy rajtuk.

```json
[
  { "opt": { "label": "Banana" }, "expected": "You have selected Banana", "description": "Kiválasztás címke alapján" },
  { "opt": "2",                   "expected": "You have selected Orange", "description": "Kiválasztás value alapján" },
  { "opt": { "index": 1 },        "expected": "You have selected Apple",  "description": "Kiválasztás index alapján" }
]
```

```ts
// tests/day03/4_dropdowns.spec.ts
import { test, expect } from "@playwright/test";
import testData from "../test-data/dropdown-data.json";
import { selectAndVerify } from "../../helpers/dropdowns";

test("Dropdown adatvezérelten", async ({ page }) => {
  await page.goto("https://letcode.in/dropdowns");

  const fruits = page.getByRole("combobox", { name: "Select the apple using visible text" });
  const result = page.locator("p").filter({ hasText: "You have selected" });

  for (const data of testData) {
    await selectAndVerify(fruits, result, data.opt, data.expected);
  }
});
```

- A fájl elérési útja relatív: a `..` egy mappával feljebb lép. A `tests/day03`-ból a `tests/test-data` egy szinttel, a gyökérben lévő `helpers` két szinttel van feljebb.
- A JSON-fájl egészben jön be, ezért nincs kapcsos zárójel az importban. A helpert névvel exportáltuk, ott van.
- Ha a VS Code pirossal aláhúzza a JSON importot: a `tsconfig.json` `compilerOptions` részébe kell a `"resolveJsonModule": true` sor.

## 📋 Day 03 PUSKA

```ts
// SELECT
await select.selectOption("Mango");                 // value vagy label
await select.selectOption({ label: "Mango" });
await select.selectOption({ index: 1 });            // nullától, a fejléc is számít
await multi.selectOption(["Aquaman", "Batman"]);    // több elem: tömb
await expect(select).toHaveValue("1");
await expect(multi).toHaveValues(["aq", "bt"]);

// SOK ELEM
await locator.count();                              // NEM vár
locator.first(); locator.last(); locator.nth(2);
for (const el of await locator.all()) { /* await ... */ }   // NEM vár, előtte toHaveCount vagy waitFor
await expect(locator).toHaveCount(10);              // vár
await expect(locator).toHaveText(["a", "b", "c"]);  // vár, a sorrend is számít
await locator.allTextContents();                    // NEM vár

// SZŰRÉS
page.locator(".card").filter({ hasText: "szöveg" });
page.locator(".card").filter({ has: page.locator("img[src*='reszlet']") });

// CHECKBOX, RÁDIÓGOMB
await cb.check(); await cb.uncheck();
await expect(cb).toBeChecked();
```

| Ami vár (ellenőrzéshez) | Ami nem vár (pillanatfelvétel) |
|---|---|
| `expect(l).toBeVisible()` | `l.isVisible()` |
| `expect(l).toHaveCount(n)` | `l.count()`, `l.all()` |
| `expect(l).toHaveText([...])` | `l.allTextContents()` |
| `expect(l).toHaveValue(v)` | `l.inputValue()` |
| `expect(page).toHaveURL(u)` | `page.url()` |

### Házi feladat

1. **Kalkulátor adatvezérelten:** készíts `tests/test-data/calculator-data.json` fájlt a négy művelettel (két szám, művelet, elvárt eredmény), és írj tesztet, ami végigmegy rajtuk. Kiindulás: `tests/day02/practice/calculator.spec.ts`.
2. **Űrlap:** fejezd be a `tests/day03/practice/form_practice.spec.ts` feladatot, a bónusszal együtt.
3. **Másik hotel:** ha a Day 02 házija nem készült el, ellenőrizd egy másik hotel kártyáján a nevet, az árat és az értékelést.
