// http://hotel-v3.progmasters.hu/
//
// Adatok kiolvasása elemekből: inputValue(), innerText(), getAttribute(). Ez a fájl az órai végállapot.
// Elmélet: day02.md (ugyanebben a mappában), 3. és 6. fejezet.
//
// Az órán nem fért bele: textContent(), boundingBox(), és az isVisible() kontra toBeVisible() szabály.
// Az utóbbival a Day 03 elején kezdünk.
//
// Futtatás (a console.log sorok a terminálban, a teszt eredménye előtt jelennek meg):
//   npx playwright test tests/day02/2_locator_info.spec.ts

import { test, expect } from "@playwright/test";

test('Adatok lekerdezese', async ({ page }) => {
    await page.goto("http://hotel-v3.progmasters.hu/");

    const guestInput = page.getByRole('spinbutton', { name: 'Vendégek száma:' });

    // Beviteli mező tartalma: inputValue(). A beírt érték nem az elem szövege, ezért nem innerText() kell.
    const initValue = await guestInput.inputValue();
    console.log(initValue);

    await guestInput.fill("321");

    // Az initValue a kiolvasás pillanatában kapott érték, a fill után nem változik meg.
    // Ha a friss érték kell, újra ki kell olvasni.
    const newValue = await guestInput.inputValue();
    console.log(newValue)

    // Látható szöveg: innerText()
    const btn = page.getByRole('button', { name: 'Keresés a Hotelek között' });
    const btnText = await btn.innerText();
    console.log(btnText);

    // Két külön fajta ellenőrzés:
    //   expect(lokátor): az oldalt kérdezi, újrapróbálkozik (5 mp-ig) -> kell elé await
    //   expect(érték):   egy már kiolvasott stringet hasonlít össze    -> nem kell await, és nem is vár
    // Ha lehet, a lokátorosat használd.
    await expect(btn).toHaveText('Keresés a Hotelek között');
    expect(btnText).toMatch('Keresés a Hotelek között');

    // Attribútum kiolvasása: getAttribute(). await nélkül nem az értéket, hanem egy Promise-t kapnánk.
    const img = page.getByRole('img').nth(2);
    const imgSrc = await img.getAttribute("src");
    console.log(imgSrc);

})
