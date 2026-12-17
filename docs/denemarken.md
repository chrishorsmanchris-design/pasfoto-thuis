# Denemarken live zetten

Denemarken staat achter dezelfde schakelaar als de andere landen, maar is los aan te zetten.

## Schakelaar (Vercel)
| Variabele | Waarde voor alleen Denemarken | Effect |
|---|---|---|
| `NEXT_PUBLIC_INTERNATIONAL` | `on` | Hoofdschakelaar. Uit = alleen Nederland, `/da` geeft 404. |
| `NEXT_PUBLIC_INTERNATIONAL_LANGS` | `da` | Welke talen meedoen (komma-lijst: `pl,it,de,da`). Leeg = alle talen. |
| `VAT_OSS` | `on` | Btw van het bezorgland (DK 25%). Alleen aanzetten als OSS is aangemeld bij de Belastingdienst. Let op: geldt ook voor BE (21%, ongewijzigd) en DE (19% in plaats van 21%). |
| `MOLLIE_API_KEY` | `live_...` | Bestaande sleutel. |

Na het zetten van de variabelen opnieuw deployen (de variabelen met `NEXT_PUBLIC_` worden bij het bouwen ingevuld).

Met `NEXT_PUBLIC_INTERNATIONAL=on` en `NEXT_PUBLIC_INTERNATIONAL_LANGS=da` gebeurt er:
- `/da` en de Deense paden (`/da/tag-foto`, `/da/bestil`, `/da/guides`, ...) zijn bereikbaar; `/pl`, `/it`, `/de` geven 404 en komen niet in sitemap, hreflang of taalkeuze.
- Fotomaker en bestelformulier op de Nederlandse site bieden Nederland en Denemarken aan (documentland), en bezorging in NL, BE, DE en DK. Polen, Italië en Oostenrijk blijven weg.
- Mollie: bezorgland Denemarken krijgt creditcard, Apple Pay en PayPal (voor zover geactiveerd in het Mollie-dashboard; anders toont Mollie zelf de actieve methoden). NL, BE en DE blijven op iDEAL.
- Prijzen op de Deense site en bij bezorgland Denemarken: eigen prijzen (zie hieronder), in euro, incl. 25% btw.
- Bevestigingsmail en verzendmail gaan in het Deens bij een Deens bezorgadres.
- Na betaling terug naar `/da/tak`.

## Controle Denemarken
- **Fotoregels** (`lib/countries.ts`, DK): 35 x 45 mm, hoofd 30-36 mm, lichte achtergrond zonder schaduw, geprint op fotopapier. Gecontroleerd op borger.dk (17 dec 2026): klopt. Niet in de bron: maximale leeftijd van de foto, kleur, dpi (staan als onbevestigd).
- **Btw**: 25% in `lib/vat.ts`, per bestelling vastgelegd in `orders.vat_rate` en `orders.vat_cents`.
- **Mollie**: MobilePay is niet via Mollie beschikbaar; Dankort evenmin. Kaarten en Apple Pay dekken de meeste Deense klanten. Controleer in het Mollie-dashboard welke methoden actief zijn.
- **SEO**: eigen pad `idphotolab.nl/da/`, hreflang `nl`, `da`, `x-default`, canonical, sitemap met alternates, Open Graph per taal.
- **Teksten**: Deense teksten zijn niet door een moedertaalspreker gelezen. Voor livegang laten nalezen (FAQ, gidsen, samenvatting voorwaarden). Leveringstijd in Denemarken staat nergens als getal; Nordic noemt er nog geen.

## Prijs en marge (voorstel in `COUNTRY_PRICE_CENTS`, `lib/packages.ts`)
Kosten Nordic Digital Lab, excl. btw (DKK 7,46 per euro): setup DKK 15 (EUR 2,01) per bestelling, DKK 7,96 (EUR 1,07) per vel 10x15, verzending DKK 64 (EUR 8,58) aan huis of DKK 44 (EUR 5,90) pakketpunt. Mollie-kosten geschat op EUR 0,25 + 1,8%.

Met de Nederlandse prijs (Basis EUR 9,95 incl. btw = EUR 7,96 excl. 25% btw) geeft elke Deense bestelling verlies (ongeveer EUR 3,70 per Basis aan huis, vóór Mollie-kosten). Daarom eigen Deense prijzen:

| Pakket | Prijs incl. 25% btw | Netto | Kosten aan huis | Marge aan huis | Marge pakketpunt |
|---|---|---|---|---|---|
| Basis (1 vel) | EUR 17,95 | 14,36 | 11,66 | ca. 2,10 | ca. 4,80 |
| Duo (2 vellen) | EUR 22,95 | 18,36 | 12,72 | ca. 5,00 | ca. 7,65 |
| Gezin (4 vellen) | EUR 29,95 | 23,96 | 14,86 | ca. 8,30 | ca. 11,00 |

Prijzen zijn in euro; DKK kan later (Mollie ondersteunt het, maar het vraagt een valutakolom en prijzen per valuta). Vragen voor Nordic: goedkoper verzendtype (brief), verzending van meerdere vellen in één pakket, volumekorting.

## Drukker: Nordic Digital Lab
Alleen via API (geen e-mail of SFTP). Spec op 15 dec opgevraagd bij Jan Rasmussen; op 17 dec nog geen antwoord. Tot dan staat `DK` op `handmatig` in `lib/print/router.ts`: de bestelling komt in `/admin`, maar wordt niet automatisch gedrukt. Zet Denemarken dus niet in productie aan zonder koppeling of een afspraak om handmatig te bestellen.

Zodra de spec er is: provider `lib/print/nordic.ts` (zoals `prodigi.ts`), registreren in `PROVIDERS`, `DK: ["nordic", "handmatig"]` in `DEFAULT_ROUTES`, env voor de sleutels, en de status (verzonden + tracking) via `getStatus` of webhook. Het printvel is al 10 x 15 cm (`PrintJob.sheets`, JPEG 3543 x 2362 px).

Open vragen voor de spec: authenticatie, hoe de bestanden worden aangeleverd (URL of upload), verzendkeuze (pakketpunt/huisadres), statusmeldingen of tracking, testomgeving, levertijd.
