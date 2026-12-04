import { test, expect } from "@playwright/test";
import { total, osszefuz } from "../../src/my_functions";
import testData from "./test-data/data.json";

test.describe("Total függvény tesztek", () => {
    test("Total függvény pozitív ágon", async () => {
        const testList = [1, 3, 3];
        expect(total(testList)).toBe(7);
    });

    test.fail("Test függvény string listával", async () => {
        const testStringList = ["1", "2", "3"] as any;
        expect(total(testStringList)).toBe(6);
    });

    test.fail("Test üres tömbbel", async () => {
        const testEmpytList: number[] = [];
        expect(total(testEmpytList)).toBe(0);
    })
});

test.describe("Osszefut függvény tesztek", () => {
    test("Összefűz happy path", () => {
        expect(osszefuz([2,4,6], "-")).toBe("2-4-6");
    });

    test("Üres lista", () => {
        expect(osszefuz([], ",")).toBe("");
    })

    test("Több karakteres delimiter", () => {
        try {
            expect(osszefuz([2,3], "----")).toBe(false);
        } catch (error) {
            expect((error as Error).message).toBe("A delimiter egy karakter lehet");
        }
    })
});


test.describe("Paraméterezett teszt", () => {
    for(let data of testData) {
        test(data.description, async () => {
            expect(osszefuz(data.numberlist, data.delimiter)).toBe(data.expected);
        });
    }
});