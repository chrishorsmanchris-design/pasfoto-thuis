# IDphotolab: pasfoto thuis maken, printen en bezorgen

Klant maakt een selfie, krijgt gratis een gecontroleerde preview, betaalt met iDEAL en ontvangt een vel pasfoto's (6 x 35 x 45 mm op 10 x 15 cm) per post.

## Flow

1. `/` landingspagina
2. `/maken` camera of upload, live begeleiding (MediaPipe in de browser)
3. `POST /api/photos` bijsnijden naar 35 x 45 mm op 600 dpi (`lib/crop.ts`), controle op de eisen met de Claude API (`lib/check.ts`), preview met watermerk
4. `/bestellen` pakket + adres, `POST /api/orders` maakt een Mollie-betaling
5. `POST /api/mollie/webhook` zet de bestelling op betaald en maakt de printklare PDF (`lib/sheet.ts`)
6. `/admin` werklijst: PDF downloaden, printen op 100%, markeren als verzonden (Basic Auth via `proxy.ts`)
7. `/admin/service` klantenservice: incidenten, klantmail en reviews met de serviceagent (zie `docs/serviceagent.md`)
8. `GET /api/cron/cleanup` dagelijks (Vercel Cron): foto's zonder bestelling na 24 uur weg, na verzending na 30 dagen

## Lokaal draaien

```bash
cp .env.example .env.local   # vul de sleutels in
npm install
npm run dev
```

- **Supabase**: maak een project in de EU-regio en voer `supabase/migrations/0001_init.sql` uit (SQL-editor of `supabase db push`).
- **Claude API**: `ANTHROPIC_API_KEY` uit de Claude Console.
- **Mollie**: testsleutel (`test_...`). Voor de webhook lokaal is een publieke URL nodig, bijvoorbeeld via `ngrok`; zet die in `NEXT_PUBLIC_BASE_URL`.

## Nog te doen

- Bevestigings- en verzendmail (Resend of Postmark); digitaal bestand meesturen bij de optie.
- Kruin-schatting in `lib/face.ts` (factor 0,25) afstellen met echte foto's; maatvoering controleren met een liniaal op een geprint vel.
- Proefvel laten beoordelen aan een gemeenteloket.
- Privacyverklaring en voorwaarden laten controleren; verwerkersovereenkomsten afsluiten.
- Echte voorbeeldfoto's (met toestemming) op de landingspagina; reviews pas tonen als ze er zijn.
- Rate limiting op `/api/photos` (kosten Claude API).

Achtergrond, prijzen en eisen: zie het document "Pasfoto thuis: onderzoek, prijzen en bouwplan".

## Printpartner instellen

Na betaling kiest `lib/print/router.ts` per land de eerste geconfigureerde partner in de route; lukt dat niet, dan de volgende.
Standaard NL: `printapi`, `profotonet`, `prodigi`, `handmatig`. Zet voor een proef één partner voorop of alleen die ene:
`PRINT_ROUTES={"NL":["profotonet","handmatig"]}`.

- **Status en tracking:** de partner meldt wijzigingen via `POST /api/print/webhook/<partner>?secret=PRINT_WEBHOOK_SECRET`. We vragen daarna zelf de status op
  (de inhoud van de webhook wordt niet vertrouwd). `/api/cron/print-status` doet dat dagelijks voor alles wat nog openstaat.
  Bij "verzonden" gaat de bestelling op `verzonden` en krijgt de klant eenmalig een mail met tracking.
  Bij geannuleerd, vastgehouden of een bestelling die na 2 uur niet is doorgezet opent er een incident.
- **Testen zonder partner:** `npx tsx --conditions=react-server scripts/test-print.ts`.

### Print API
1. Registreer gratis op portal.printapi.nl (testomgeving) en maak API-sleutels onder Applications.
2. Haal het productId van de 10x15 fotoprint uit de productlijst en zet `PRINTAPI_PRODUCT_ID`.
3. Zet onder Applications, Configure, de PaymentMode op factuur. Anders wacht elke bestelling op betaling door de klant.
4. Zet de webhook-URL van de applicatie op `https://<domein>/api/print/webhook/printapi?secret=<PRINT_WEBHOOK_SECRET>`.
5. Vraag een live-account aan en zet `PRINTAPI_BASE_URL` op de live-URL.

### Profotonet
1. Vraag API-toegang via https://profotonet.com/en/profotonet-api/ (+31 10 264 0410) en vraag naar prijs, verzending zonder eigen logo en een 10x15-product op Fujifilm-fotopapier zonder automatische kleurcorrectie.
2. Zet `PROFOTONET_API_KEY` en het productId uit `GET /v1/products` in `PROFOTONET_PRODUCT_ID`. De webhook-URL zet de app per bestelling zelf mee.


## Expressservice (voorbereid, uitgeschakeld)

Staat uit zolang `EXPRESS_ENABLED` niet `true` is: klanten zien niets, de API negeert een express-verzoek en partner-orders gaan als normaal weg.
Aanzetten kan pas als een partner het bevestigd heeft:

1. Vraag Print API (info@printapi.nl, 050 211 2026) welke optie/verzendmethode "spoed" is (op de site staat: spoedtoeslag 7% over de productkosten), wat de verzendkosten zijn, de uiterste besteltijd en de levertijd. Zet het antwoord als JSON in `PRINTAPI_EXPRESS_OPTIONS`.
2. Vraag hetzelfde aan Profotonet (010 264 0410). In hun API bestaat geen express-veld; alleen `send`, `sendaspackage`, `pickup`, `postnlpickuppoint`. Zet een bevestigde methode in `PROFOTONET_EXPRESS_SHIPPING`.
3. Draai migratie `20261210230000_express.sql`, zet `EXPRESS_ENABLED=true` en bouw de keuzeknop in de bestelstap (teksten staan klaar in `lib/express.ts`).

Een express-bestelling gaat alleen naar partners met express ingesteld; is er geen, dan komt hij op de beheerpagina met een incident, zodat je hem zelf verwerkt.
