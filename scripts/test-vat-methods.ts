/** Test van btw en betaalmethoden per land. Draaien: npx tsx --conditions=react-server scripts/test-vat-methods.ts */
import assert from "node:assert/strict";
import { vatFromGross, vatRateFor } from "../lib/vat";
import { methodsFor } from "../lib/payment-methods";
import { POSTCODE, shipCountries } from "../lib/shipping";

delete process.env.VAT_OSS;
delete process.env.NEXT_PUBLIC_INTERNATIONAL;
// Uit: precies het huidige gedrag.
assert.equal(vatRateFor("PL"), 21);
assert.deepEqual(methodsFor("PL", ["ideal", "blik"]), ["ideal"]);
assert.deepEqual([...shipCountries()], ["NL", "BE", "DE"]);

process.env.VAT_OSS = "on";
assert.equal(vatRateFor("NL"), 21);
assert.equal(vatRateFor("DE"), 19);
assert.equal(vatRateFor("PL"), 23);
assert.equal(vatRateFor("DK"), 25);
assert.equal(vatFromGross(995, 21), 173); // 995 * 21/121 = 172,69
assert.equal(vatFromGross(1000, 23), 187);

process.env.NEXT_PUBLIC_INTERNATIONAL = "on";
assert.deepEqual(methodsFor("NL", ["ideal", "blik"]), ["ideal"]);
assert.deepEqual(methodsFor("PL", ["ideal", "blik", "przelewy24"]), ["blik", "przelewy24"]);
assert.equal(methodsFor("DK", ["ideal"]), undefined); // niets actief: Mollie kiest zelf
assert.deepEqual(methodsFor("IT", null), ["creditcard", "paypal", "satispay", "applepay"]);
assert.ok(shipCountries().includes("PL"));
assert.ok(POSTCODE.PL.test("00-001") && POSTCODE.PL.test("00001") && !POSTCODE.PL.test("0001"));
console.log("ok");
