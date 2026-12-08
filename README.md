# Pasklaar (werktitel): pasfoto thuis maken, printen en bezorgen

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
