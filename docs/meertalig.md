# Meertalige site (PL, IT, DE, DA)

Per taal aan of uit met `NEXT_PUBLIC_INTERNATIONAL_LANGS` (bijv. `da`); zie `docs/denemarken.md`.

Alles zit achter `NEXT_PUBLIC_INTERNATIONAL`. Uit (standaard): alleen Nederlands, `/pl`, `/it`, `/de` en `/da` geven een 404. Aan: de volledige site bestaat ook in het Pools, Italiaans, Duits (voor Oostenrijk) en Deens.

## Opzet
- **Eén site, één codebase, taalprefix.** Nederlands blijft op de hoofdpaden (`/maken`, `/gids`, ...). De andere talen staan onder `/pl`, `/it`, `/de`, `/da`. Fotomaker, controle, checkout en betaling zijn gedeeld.
- **Twee root layouts:** `app/(nl)/layout.tsx` (ongewijzigde Nederlandse site) en `app/[lang]/layout.tsx` (andere talen, zet `<html lang>`). Beide gebruiken `components/SiteShell.tsx` voor kop, voet en banner.
- **Pad per taal** in `lib/i18n/config.ts` (`SLUGS`), bijvoorbeeld `/pl/zrob-zdjecie`. `next.config.ts` herschrijft die naar de mappen onder `app/[lang]` (`maken`, `bestellen`, ...). Links maak je met `href(taal, pagina)`.
- **hreflang, canonical, sitemap:** `lib/i18n/seo.ts` en `app/sitemap.ts`. De Nederlandse pagina's krijgen hreflang naar de andere talen zodra de schakelaar aan staat.
- **Deelplaatje (Open Graph)** per taal: `app/[lang]/opengraph-image.tsx`.

## Land per taal
| Taal | Documentland | Opmerking |
|---|---|---|
| `pl` | Polen | |
| `it` | Italië | |
| `de` | Oostenrijk | Duitsland valt af: sinds 1 mei 2025 alleen een digitale foto via fotograaf of gemeente. De pagina's zeggen dat ook. |
| `da` | Denemarken | Maximale leeftijd van de foto staat niet in de bron en wordt dus niet genoemd. |

De fotocontrole gebruikt de regels uit `lib/countries.ts` en geeft uitleg in de taal van de pagina. Op de Nederlandse site kies je het documentland zelf (NL, PL, IT, AT, DK).

## Teksten
- `lib/i18n/ui/<taal>.ts`: gedeelde schermen (fotomaker, controle, bestelformulier, FAQ-zoeker, kop en voet). `ui/nl.ts` bevat de bestaande Nederlandse teksten ongewijzigd.
- `lib/i18n/site/<taal>.ts`: paginateksten (home, FAQ, gidsen, verzending, garantie, contact, samenvatting van voorwaarden en privacy). Maten komen uit `lib/countries.ts`, niet uit de tekst.
- `lib/i18n/api.ts`: foutmeldingen van `/api/photos` en `/api/orders`. De client stuurt `lang` mee.

## Nog niet vertaald
- E-mails (bestelling verzonden, serviceagent): blijven Nederlands. Daarvoor moet de taal bij de bestelling worden opgeslagen (kolom in `orders`).
- Voorwaarden en privacyverklaring: per taal een samenvatting met link naar de Nederlandse tekst. Alleen de Nederlandse tekst is bindend (en nog een concept).
- Gidsen: per taal twee (eisen van het land en tips voor een foto met de telefoon). De uitgebreide Nederlandse gidsen zijn niet vertaald.
- Geen moedertaalspreker heeft de teksten gelezen. Laat ze nalezen voor livegang, vooral de FAQ, de gidsen en de samenvatting van de juridische teksten.

## Een taal toevoegen
1. `lib/i18n/config.ts`: taal, land, paden, `GUIDE_SLUGS`, hreflang en locale.
2. `lib/i18n/ui/<taal>.ts` en `lib/i18n/site/<taal>.ts`, en koppel ze in `ui.ts` en `site.ts`.
3. Het land in `COUNTRIES` (met `language`) en `DOCUMENT_COUNTRIES`, en een naam in `lib/i18n/api.ts`.
