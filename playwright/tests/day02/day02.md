## Web elemek kezelése Playwright-tal

### 1. Elemek azonosítása

A Playwright-ban a `page` objektumon keresztül érjük el az elemeket. Nem kell külön import a lokátorokhoz, az alapvető Playwright importtal minden elérhető:

```typescript
import { test, expect, Page } from "@playwright/test";
```

---

### 2. Lokátorok (Locators)

A Playwright **lokátor**-okkal azonosítjuk a weblapon található elemeket. A Playwright lokátorai automatikus újrapróbálkozást és várakozást biztosítanak.

#### Alapvető lokátorok

**Role alapú (ajánlott)**

```typescript
const button = page.getByRole("button", { name: "Submit" });
const heading = page.getByRole("heading", { name: "Welcome" });
const link = page.getByRole("link", { name: "Click here" });

// Partial match (alapértelmezett)
const logoutLink = page.getByRole("link", { name: "Logout" }); // Megtalálja a "Logout most" szöveget is

// Exact match
const exactLink = page.getByRole("link", { name: "Logout", exact: true }); // Csak pontosan "Logout"
```

**Text alapú**

```typescript
const element = page.getByText("exact text");
const elementPartial = page.getByText("partial", { exact: false });
```

**Label alapú (form elemekhez)**

```typescript
const emailInput = page.getByLabel("Email");
const passwordInput = page.getByLabel("Password");
```

**Placeholder alapú**

```typescript
const searchInput = page.getByPlaceholder("Search...");
```

**Alt text alapú (képekhez)**

```typescript
const logo = page.getByAltText("Company logo");
```

**Title alapú**

```typescript
const tooltip = page.getByTitle("More information");
```

**Test ID alapú (ajánlott tesztekhez)**

```typescript
// HTML: <div data-testid="username">John</div>
const username = page.getByTestId("username");
```

---

#### Tradícionális CSS és XPath lokátorok

**CSS selector**

```typescript
const elementById = page.locator("#id");
const elementByClass = page.locator(".class-name");
const elementByAttribute = page.locator('input[name="email"]');
const combinedSelector = page.locator("#id .class");

// Nth elem kiválasztása (modern stílus)
const nthElement = page.locator("li").nth(2);
```

_DevTools/Console kereséshez kifejezés: `$$('selector')`_

**XPath**

```typescript
const element = page.locator('xpath=//button[@type="submit"]');
const elementByText = page.locator('xpath=//div[text()="Welcome"]');
const parentElement = page.locator('xpath=//button[@id="submit"]/..');
const childElement = page.locator('xpath=//form[@id="login"]/input');
```

_DevTools/Console kereséshez kifejezés: `$x('//xpath')`_

---

#### Relatív és kombinált lokátorok

A Playwright-ban kombinálhatjuk és szűkíthetjük a lokátorokat különböző módszerekkel.

**Filter módszerek**

```typescript
// Szűrés szöveg alapján
const submitButton = page.getByRole("button").filter({ hasText: "Submit" });

// Szűrés gyerek elem alapján
const productWithPrice = page
  .locator(".product")
  .filter({ has: page.locator(".price") });
```

**Leszármazott és gyerek elemek**

```typescript
// Elem keresése egy másik elemen belül
const form = page.locator("form#login");
const emailInput = form.locator('input[name="email"]');

// Több szintű leszármazott
const table = page.locator("table");
const firstRow = table.locator("tbody tr").first();
const firstCell = firstRow.locator("td").first();
```

**Layout alapú pozícionálás**

```typescript
// Elem fölött/alatt/mellett
const passwordInput = page.getByLabel("Password");
const forgotLink = page
  .getByRole("link")
  .filter({ hasText: "Forgot password" });

// Nth elem
const secondButton = page.getByRole("button").nth(1);
const lastItem = page.locator("li").last();
const firstItem = page.locator("li").first();
```

**Lokátorok láncolása**

```typescript
// Kombináljuk a módszereket
const submitButton = page
  .locator("form#login")
  .getByRole("button")
  .filter({ hasText: "Submit" });
```

**Has és HasText**

```typescript
// Olyan div, ami tartalmaz egy adott elemet
const section = page.locator("div").filter({
  has: page.locator("h2", { hasText: "Products" }),
});

// Olyan lista elem, ami tartalmazza a szöveget
const activeItem = page.locator("li").filter({ hasText: "Active" });
```

---

### 3. Elemekről szerezhető információk

```typescript
// Text tartalom lekérdezése
const heading = page.locator("h1");
const text = await heading.textContent();
const innerText = await heading.innerText();

// Attribútum lekérdezése
const emailInput = page.getByLabel("Email");
const value = await emailInput.inputValue();
const placeholder = await emailInput.getAttribute("placeholder");
const type = await emailInput.getAttribute("type");

// CSS property lekérdezése
const color = await heading.evaluate((el) => {
  return window.getComputedStyle(el).color;
});

// Elem láthatósága és állapota (Boolean értékek)
const isVisible = await heading.isVisible();
const isEnabled = await emailInput.isEnabled();
const isChecked = await page.locator('input[type="checkbox"]').isChecked();

// ⚠️ FONTOS: Ezek a metódusok NEM várnak az elemre, csak azonnal lekérdeznek!
// Teszteléshez MINDIG expect() assertion-t használj (lásd 6. fejezet)

// Elem mérete és pozíciója
const box = await heading.boundingBox();
// box.x, box.y, box.width, box.height

// Elemek számlálása
const count = await page.locator("li").count();
```

---

### 4. Elemeken végezhető műveletek

**Click**  
A click parancs az elem közepére kattint. A Playwright automatikusan vár, amíg az elem **actionable** (műveletképes) lesz.

**Actionability ellenőrzések kattintás előtt:**

1. ✅ **Attached** - Benne van a DOM-ban
2. ✅ **Visible** - Látható az oldalon
3. ✅ **Stable** - Nem mozog/animál éppen
4. ✅ **Enabled** - Nincs letiltva (disabled)

```typescript
const submitBtn = page.getByRole("button", { name: "Submit" });
await submitBtn.click();

// Opciók
await submitBtn.click({
  button: "right", // jobb klikk
  clickCount: 2, // dupla klikk
  delay: 100, // késleltetés ms-ban
  force: true, // kényszerített klikk (actionability check nélkül) - KERÜLENDŐ!
  position: { x: 0, y: 0 }, // specifikus pozícióra klikk
});
```

**Fill (szöveg bevitel)**  
A `fill()` metódus kitörli a mező tartalmát, majd beírja az új szöveget. Inputokhoz és textarea-khoz használjuk.

```typescript
const emailInput = page.getByLabel("Email");
await emailInput.fill("test@example.com");

const searchInput = page.getByPlaceholder("Search...");
await searchInput.fill("playwright");
```

**PressSequentially (karakterenkénti gépelés)**  
A `pressSequentially()` karakterenként gépeli be a szöveget, szimulálva a valós felhasználói viselkedést.

> **Megjegyzés**: A `type()` metódus elavult (deprecated) a Playwright 1.40+ verziókban. Használd helyette a `pressSequentially()` metódust.

```typescript
const searchInput = page.getByPlaceholder("Search...");
await searchInput.pressSequentially("playwright", { delay: 100 }); // 100ms késleltetés karakterenként
```

**Press (billentyű lenyomás)**  
Billentyűk lenyomása az elemen.

```typescript
await page.getByLabel("Email").press("Tab");
await page.keyboard.press("Enter");
await page.keyboard.press("Control+A");
```

**Clear**  
Törli egy szerkeszthető elem tartalmát.

```typescript
const searchInput = page.getByPlaceholder("Search...");
await searchInput.clear();

// Alternatíva: fill üres stringgel
await searchInput.fill("");
```

**Check/Uncheck (checkbox és radio)**  
Checkbox-ok és radio button-ok be- és kikapcsolása.

```typescript
const checkbox = page.getByRole("checkbox", { name: "I agree" });
await checkbox.check();
await checkbox.uncheck();

// Ellenőrzés
expect(await checkbox.isChecked()).toBeTruthy();
```

**Select option (dropdown)**  
Értékek kiválasztása legördülő listából.

```typescript
const select = page.locator("select#country");
await select.selectOption("Hungary"); // label alapján
await select.selectOption({ value: "hu" }); // value alapján
await select.selectOption({ index: 2 }); // index alapján
await select.selectOption(["hu", "en"]); // több érték (multiple select)
```

> **Fontos**: A `selectOption()` automatikusan megvárja, amíg a legördülő lista elemei betöltődnek (hasznos dinamikus listák esetén).

**Hover (lebegés)**  
Egér pozicionálása az elem fölé.

```typescript
const menuItem = page.getByRole("link", { name: "Products" });
await menuItem.hover();
```

**Focus és Blur**  
Fókusz állítása és elvétele.

```typescript
const input = page.getByLabel("Email");
await input.focus();
await input.blur();
```

**Double click**  
Dupla kattintás végrehajtása.

```typescript
const element = page.locator(".editable-text");
await element.dblclick();
```

**Scroll**  
Elem görgetése láthatóvá.

```typescript
const element = page.locator("#bottom-element");
await element.scrollIntoViewIfNeeded();
```

---

### 5. Várakozások (Waiting)

A Playwright automatikusan vár az elemekre az akciók előtt, de explicitit várakozásokat is használhatunk:

```typescript
// Várj, amíg az elem látható lesz
await page.waitForSelector("h1");
await page.locator("h1").waitFor({ state: "visible" });

// Várj, amíg az elem eltűnik
await page.locator(".loading").waitFor({ state: "hidden" });

// Várj, amíg az elem csatolódik a DOM-hoz
await page.locator(".dynamic-content").waitFor({ state: "attached" });

// Timeout beállítás
await page.locator("h1").waitFor({ timeout: 5000 });

// Várj URL változásra
await page.waitForURL("**/success");

// Várj navigációra
await page.waitForLoadState("networkidle");
```

---

### 6. Assertions (Ellenőrzések)

Playwright beépített assertion módszerek web elemekhez.

> **⚠️ KRITIKUS KÜLÖNBSÉG:**  
> **`isVisible()`** → Boolean értékkel tér vissza (true/false), **NEM vár** az elemre  
> **`toBeVisible()`** → Assertion, amely **automatikusan vár** az elemre
>
> **Teszteléshez MINDIG az `expect()` + `toBeVisible()` kombinációt használd!**

```typescript
// ✅ JÓ: Assertion, amely vár az elemre
await expect(page.locator("h1")).toBeVisible();
await expect(page.locator(".loading")).toBeHidden();

// ❌ ROSSZ teszteléshez: csak lekérdez, nem vár
const visible = await page.locator("h1").isVisible(); // Ne használd assertionhöz!

// Szöveg ellenőrzés
await expect(page.locator("h1")).toHaveText("Welcome");
await expect(page.locator("h1")).toContainText("Welc");

// Érték ellenőrzés
await expect(page.getByLabel("Email")).toHaveValue("test@example.com");

// Attribútum ellenőrzés
await expect(page.locator("button")).toHaveAttribute("disabled", "");
await expect(page.locator("a")).toHaveAttribute("href", "/home");

// Számosság
await expect(page.locator("li")).toHaveCount(5);

// Állapot
await expect(page.locator('input[type="checkbox"]')).toBeChecked();
await expect(page.locator("button")).toBeEnabled();
await expect(page.locator("button")).toBeDisabled();

// CSS
await expect(page.locator("h1")).toHaveCSS("color", "rgb(255, 0, 0)");
```

---

### 7. Best Practices

1. **Részesítsd előnyben a felhasználó-központú lokátorokat**: `getByRole()`, `getByLabel()`, `getByText()`
2. **Használj `data-testid`-t, ha szükséges**: Stabil elemek teszteléshez
3. **Kerüld a CSS és XPath lokátorokat**: Csak akkor, ha nincs más választás
4. **Lokátorok láncolása**: Pontosabb elemek azonosításához
5. **Auto-waiting**: A Playwright automatikusan vár, ne használj szükségtelenül `waitFor()`-t
6. **Strict mode**: Ha egy lokátor több elemet talál, hibát dob (alapértelmezett viselkedés)

```typescript
// Példa: Strict mode hiba elkerülése
const buttons = page.getByRole("button");
const count = await buttons.count();
if (count > 1) {
  await buttons.first().click();
} else {
  await buttons.click();
}
```

---

## 📋 Playwright Locator & Actions PUSKA

### 1. Legjobb Locator Stratégiák (Sorrendben)

**Mindig fentről lefelé haladj a választásnál!**

| Metódus            | Mikor használd?                        | Példa                                          |
| ------------------ | -------------------------------------- | ---------------------------------------------- |
| `getByRole`        | Gombok, linkek, checkboxok, fejlécek   | `page.getByRole('button', { name: 'Mentés' })` |
| `getByLabel`       | Űrlapmezők (Input, Textarea)           | `page.getByLabel('Felhasználónév')`            |
| `getByPlaceholder` | Ha nincs label, csak belső segédszöveg | `page.getByPlaceholder('Keresés...')`          |
| `getByTestId`      | Ha van dedikált teszt azonosító        | `page.getByTestId('submit-btn')`               |
| `getByText`        | Sima szövegek, hibaüzenetek            | `page.getByText('Sikeres mentés!')`            |

---

### 2. Gyakori Műveletek (Actions)

**A Playwright minden művelet előtt automatikusan vár (Auto-wait)!**

| Művelet                      | Kód                                                         |
| ---------------------------- | ----------------------------------------------------------- |
| **Kattintás**                | `await locator.click()`                                     |
| **Beírás (felülír)**         | `await locator.fill('szöveg')`                              |
| **Gépelés (karakterenként)** | `await locator.pressSequentially('szöveg', { delay: 100 })` |
| **Kijelölés (dropdown)**     | `await locator.selectOption('Érték')`                       |
| **Checkbox**                 | `await locator.check()` vagy `uncheck()`                    |
| **Lebegés (hover)**          | `await locator.hover()`                                     |

---

### 3. Ellenőrzések (Web-First Assertions)

**Ezek automatikusan újrapróbálkoznak (Retry), ha az oldal lassú.**

```typescript
// URL ellenőrzése
await expect(page).toHaveURL("...");

// Látható-e az elem?
await expect(locator).toBeVisible();

// Kattintható-e? (Nincs letiltva)
await expect(locator).toBeEnabled();

// Pontos szöveg egyezés
await expect(locator).toHaveText("...");

// Tartalmazza-e a szöveget?
await expect(locator).toContainText("...");

// Input mező értéke
await expect(locator).toHaveValue("...");
```

---

### 4. Navigáció & Debug

| Funkció       | Parancs                       | Leírás                                         |
| ------------- | ----------------------------- | ---------------------------------------------- |
| **Megnyitás** | `await page.goto('url')`      | Navigálás adott URL-re                         |
| **Frissítés** | `await page.reload()`         | Oldal újratöltése                              |
| **UI Mód**    | `npx playwright test --ui`    | **A legjobb barátod!** Vizuális teszt futtatás |
| **Debug Mód** | `npx playwright test --debug` | Soronkénti futtatás debuggoláshoz              |

---

### 5. Hasznos Példák és Tippek

#### Komplex lokátorok láncolása - Termék kiválasztása listából

Gyakori probléma: van egy terméklista, és egy konkrét termékhez szeretnénk hozzáférni a "Kosárba" gombjához.

**HTML struktúra példa:**

```html
<ul>
  <li role="listitem">
    <h3>Termék 1</h3>
    <button>Kosárba</button>
  </li>
  <li role="listitem">
    <h3>Termék 2</h3>
    <button>Kosárba</button>
  </li>
</ul>
```

**Megoldás: filter + getByRole láncolás**

```typescript
await page
  .getByRole("listitem")
  .filter({ hasText: "Termék 1" })
  .getByRole("button", { name: "Kosárba" })
  .click();
```

**Hogyan működik?**

1. **`getByRole('listitem')`** - Megtalálja az összes lista elemet
2. **`.filter({ hasText: 'Termék 1' })`** - Leszűri azokat, amik tartalmazzák a "Termék 1" szöveget
3. **`.getByRole('button', { name: 'Kosárba' })`** - A szűrt elemen belül megkeresi a "Kosárba" gombot
4. **`.click()`** - Rákattint

**Miért jobb ez, mint az XPath vagy CSS lokátor?**

- ✅ Felhasználó-központú (ugyanúgy találja meg, ahogy egy felhasználó is látná)
- ✅ Ellenálló a HTML struktúra változásokra
- ✅ Olvasható és könnyen érthető
- ✅ Accessibility-friendly (role alapú keresés)

**További példák hasonló mintára:**

```typescript
// Táblázatban egy sor törlése
await page
  .getByRole("row")
  .filter({ hasText: "John Doe" })
  .getByRole("button", { name: "Törlés" })
  .click();

// Kártyás elrendezésben egy kártya szerkesztése
await page
  .locator(".card")
  .filter({ hasText: "Projektcím" })
  .getByRole("button", { name: "Szerkesztés" })
  .click();

// Több gombos navbarban a megfelelő gomb kiválasztása
await page
  .locator("nav")
  .filter({ hasText: "Termékek" })
  .getByRole("link", { name: "Kategóriák" })
  .click();
```

---

#### Test ID - A tesztautomatizálók "mentőöve"

A `getByTestId()` a tesztautomatizálók "mentőöve". Ez a módszer akkor a leghasznosabb, ha a weboldal kódja gyakran változik, vagy ha az elemeket nehéz stabilan kijelölni (például nincsenek jó ID-k, vagy a szövegek több nyelven jelennek meg).

**Mi az a Test ID?**

Ez egy speciális HTML attribútum (alapértelmezés szerint `data-testid`), amit kifejezetten a tesztelők kedvéért tesznek bele a fejlesztők a kódba.

**Példa HTML:**

```html
<!DOCTYPE html>
<html lang="hu">
  <head>
    <meta charset="UTF-8" />
    <title>Bejelentkezési Űrlap</title>
  </head>
  <body>
    <form>
      <h1 data-testid="login-title">Bejelentkezés</h1>

      <div>
        <label for="email">Email cím:</label>
        <input
          type="email"
          id="email"
          name="email"
          data-testid="login-email-input"
          placeholder="pelda@email.hu"
        />
      </div>

      <div>
        <label for="password">Jelszó:</label>
        <input
          type="password"
          id="password"
          name="password"
          data-testid="login-password-input"
          placeholder="••••••••"
        />
      </div>

      <button type="submit" data-testid="login-submit-button">
        Bejelentkezés
      </button>

      <div data-testid="error-message" style="display: none; color: red"></div>
    </form>
  </body>
</html>
```

**Playwright teszt példa:**

```typescript
// Elemek azonosítása Test ID alapján
await page.getByTestId("login-email-input").fill("teszt@email.hu");
await page.getByTestId("login-password-input").fill("JelszoTeszt123");
await page.getByTestId("login-submit-button").click();

// Ellenőrzés hibaüzenetre
await expect(page.getByTestId("error-message")).toBeVisible();
```

**Miért ez a "legprofibb" megoldás?**

1. **Szuperstabilitás**: Míg a gomb szövege megváltozhat ("Belépés"-re) vagy a CSS osztályai módosulhatnak, a `data-testid` fix marad. Ez a "szerződés" a fejlesztő és a tesztelő között.
2. **Tisztaság**: Nem kell bonyolult CSS útvonalakat vagy törékeny XPath-okat írnod.
3. **Függetlenség**: A teszted nem fog elbukni csak azért, mert a marketingesek átírták a szalagcímet az oldalon.
4. **Többnyelvűség**: Ha az oldal több nyelven elérhető, a `data-testid` ugyanaz marad minden nyelven.

A valódi munkahelyeken a tesztelők gyakran kérhetik a fejlesztőket:

> _"Szevasztok, tegyetek már rá erre a bonyolult táblázatra egy `data-testid`-t, hogy stabilan tudjam tesztelni!"_

**Egy apró beállítás (Config)**

Alapértelmezés szerint a Playwright a `data-testid` attribútumot keresi. De ha a cégednek mondjuk `data-cy` (Cypress örökség) vagy csak sima `test-id` a szabvány, a `playwright.config.ts`-ben egy sorral átállíthatod:

```typescript
// playwright.config.ts
import { defineConfig } from "@playwright/test";

export default defineConfig({
  use: {
    testIdAttribute: "data-cy", // vagy 'test-id', 'data-test', stb.
  },
});
```

**Gyakorlati tanács:**

A `getByTestId()` különösen hasznos, ha:

- Dinamikus tartalmakkal dolgozol (pl. terméklisták)
- Többnyelvű alkalmazást tesztelsz
- Gyakran változik a design/szövegek
- Komplex komponenseket tesztelsz (pl. modális ablakok, összetett űrlapok)

```typescript
// Komplex példa: Dinamikus termék kártya
const product = page.getByTestId("product-card-42");
await product.getByTestId("add-to-cart-btn").click();
await expect(page.getByTestId("cart-count")).toHaveText("1");
```
