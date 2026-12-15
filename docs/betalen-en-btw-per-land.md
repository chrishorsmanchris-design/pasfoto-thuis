# Betalen en btw per land

Alles achter `NEXT_PUBLIC_INTERNATIONAL`; zonder die schakelaar blijft het zoals het was (alleen iDEAL, 21% btw, bezorging NL/BE/DE).

## Betaalmethoden (`lib/payment-methods.ts`)
Per bezorgland een voorkeurslijst. Bij elke bestelling vragen we Mollie welke methoden geactiveerd zijn en bieden we de overlap aan. Is er geen overlap, dan toont Mollie zelf de actieve methoden. Ontbreekt een methode in Mollie, dan faalt de bestelling dus niet.

| Land | Methoden |
|---|---|
| NL | iDEAL |
| BE | Bancontact, iDEAL, creditcard |
| DE | PayPal, creditcard, Apple Pay, Klarna |
| PL | BLIK, Przelewy24, creditcard, Apple Pay |
| IT | creditcard, PayPal, Satispay, Apple Pay |
| AT | EPS, creditcard, PayPal, Apple Pay |
| DK | creditcard, Apple Pay, PayPal (MobilePay niet via Mollie bevestigd) |

De betaalpagina krijgt de taal van het land. De gebruikte methode komt in `orders.payment_method`.

## Btw (`lib/vat.ts`)
- Prijzen blijven in elk land gelijk (incl. btw). Het btw-deel wordt per bestelling vastgelegd in `orders.vat_rate` en `orders.vat_cents`.
- `VAT_OSS` uit (standaard): overal 21%. Aan: tarief van het bezorgland (NL 21, BE 21, DE 19, IT 22, PL 23, AT 20, DK 25).
- Gevolg: bij een hoger tarief houd je netto minder over van dezelfde prijs.

## Nieuwe landen
Toevoegen in `lib/shipping.ts`, `lib/vat.ts`, `lib/payment-methods.ts`, de `CountryCode` in `lib/print/types.ts`, de standaardroute in `lib/print/router.ts` en de check in een nieuwe migratie.

## Test
`npx tsx --conditions=react-server scripts/test-vat-methods.ts`
