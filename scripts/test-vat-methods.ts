/** Test van btw en betaalmethoden per land. Draaien: npx tsx --conditions=react-server scripts/test-vat-methods.ts */
import assert from "node:assert/strict";
import { vatFromGross, vatRateFor } from "../lib/vat";
import { methodsFor } from "../lib/payment-methods";
import { enabledLangs, langEnabled } from "../lib/features";
import { selectableCountries } from "../lib/countries";
import { PACKAGES, priceFor } from "../lib/packages";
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

// Alleen Denemarken aan: DK krijgt zijn eigen methoden, prijzen en btw; PL/IT/AT en BE/DE blijven zoals ze waren.
process.env.NEXT_PUBLIC_INTERNATIONAL_LANGS = "da";
assert.deepEqual(enabledLangs(), ["da"]);
assert.ok(langEnabled("da") && !langEnabled("pl") && !langEnabled("it") && !langEnabled("de"));
assert.deepEqual(selectableCountries(), ["NL", "DK"]);
assert.deepEqual([...shipCountries()], ["NL", "BE", "DE", "DK"]);
assert.deepEqual(methodsFor("DK", ["ideal", "creditcard", "applepay"]), ["creditcard", "applepay"]);
assert.deepEqual(methodsFor("PL", ["ideal", "blik"]), ["ideal"]);
assert.deepEqual(methodsFor("BE", ["ideal", "bancontact"]), ["ideal"]);
assert.equal(vatRateFor("DK"), 25);
assert.equal(priceFor(PACKAGES[0], "DK"), 1795);
assert.equal(priceFor(PACKAGES[0], "NL"), 995);
assert.equal(priceFor(PACKAGES[0], "BE"), 995);
process.env.NEXT_PUBLIC_INTERNATIONAL_LANGS = "da, xx";
assert.deepEqual(enabledLangs(), ["da"]);
delete process.env.NEXT_PUBLIC_INTERNATIONAL;
assert.deepEqual(enabledLangs(), []);
assert.deepEqual(selectableCountries(), ["NL"]);
console.log("ok");
