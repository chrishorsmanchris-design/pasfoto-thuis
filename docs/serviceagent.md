# Serviceagent: ontwerp

De serviceagent handelt klantcontact af: klantmail beantwoorden, incidenten registreren en opvolgen, en reviews beantwoorden. Daarnaast krijgt de eigenaar pushmeldingen bij een nieuwe bestelling en bij incidenten die aandacht nodig hebben.

## Architectuur

```
klant mailt hallo@...  ──doorsturen──►  Postmark Inbound  ──webhook──►  /api/inbound/email
                                                                          │ ticket + bericht opslaan (Supabase)
                                                                          ▼ (na het antwoord aan Postmark)
                                                    lib/service/agent.ts: bestellingen opzoeken, Claude-analyse
                                                                          │
                       lib/service/policy.ts (code beslist) ◄─────────────┘
                         ├─ laag risico + SERVICE_MODE=auto ──► direct versturen via Postmark
                         ├─ anders ──► concept in /admin/service
                         └─ escalatie ──► incident 'wacht op jou' + pushmelding (ntfy)

Mollie-webhook ──► betaald: pushmelding "Nieuwe bestelling"; printvel mislukt: incident (hoog)
                └► geweigerd: incident (laag)
Dagelijkse cron /api/cron/service ──► detectie (betaald maar na 2 dagen niet verzonden),
                                      hangende tickets opnieuw, Google-reviews ophalen + concept
```

De agent is bewust een **workflow** en geen vrij rondlopende agent: per mail is er één Claude-aanroep (Opus 5.5, gestructureerde output) met alle bestelgegevens die bij de afzender of het bestelnummer passen. Claude levert categorie, risico, eventueel incident, voorgestelde actie en een conceptantwoord. Wat er daarna gebeurt, bepaalt de code in `lib/service/policy.ts`. De agent kan dus zelf geen geld terugstorten, bestellingen wijzigen of mail sturen buiten deze regels, ook niet als een klant dat in een mail probeert af te dwingen.

## Tabellen

Migratie `supabase/migrations/20261208220000_service_agent.sql`:

| Tabel | Inhoud |
|---|---|
| `incidents` | type, status (nieuw, in_behandeling, wacht_op_klant, geescaleerd, opgelost, gesloten), ernst, bron (klant, detectie, beheer), bestelling, voorgestelde actie, `needs_owner` |
| `incident_events` | tijdlijn per incident (aangemaakt, statuswissel, notitie, actie) |
| `tickets` | e-mailgesprek per klant; status nieuw, concept_klaar, beantwoord, wacht_op_beheer, gesloten |
| `ticket_messages` | berichten in, uit en concept, met de volledige analyse van de agent |
| `reviews` | Google of handmatig, sterren, tekst, concept- en geplaatst antwoord |

## Wat de agent zelf mag

| Situatie | Zelfstandig | Escaleert naar de eigenaar |
|---|---|---|
| Vraag over product, prijs, levertijd, status van een bestelling | Antwoorden (in auto-modus direct, anders concept) | Als het antwoord niet in de feiten staat |
| Foto afgekeurd door de gemeente, post niet aangekomen | Incident openen, gratis herdruk toezeggen als de herdrukgarantie geldt (verzonden, binnen 30 dagen, printvel nog aanwezig); pushmelding "Herdruk nodig" | Buiten de garantie of bestelling onbekend |
| Betaling mislukt | Uitleggen dat er niets is afgeschreven en dat opnieuw bestellen kan | Dubbel betaald |
| Terugbetaling, annuleren, adres wijzigen | Nooit | Altijd, klant krijgt "je hoort binnen 1 werkdag van ons" |
| Privacyverzoek (inzage, verwijderen), klacht, boze klant, juridische dreiging | Nooit | Altijd |
| Spam, automatische mails | Negeren | Nee |
| Review 4-5 sterren | Bij `REVIEW_MODE=auto` direct plaatsen op Google | Nee |
| Review 1-3 sterren of met een concreet probleem | Concept schrijven | Altijd (incident + melding) |

**Standaard staat alles op concept** (`SERVICE_MODE=concept`, `REVIEW_MODE=concept`): elk antwoord wacht op een klik in `/admin/service`, waar je het kunt aanpassen. Zet `SERVICE_MODE=auto` pas als de concepten een paar weken goed zijn. De feiten die de agent gebruikt (levertijd, herdrukgarantie, wat niet via mail kan) staan in `SERVICE_FACTS` in `lib/service/policy.ts`; controleer die eerst.

## Pushmeldingen

[ntfy](https://ntfy.sh): gratis, geen account nodig, app voor iOS en Android. Installeer de app, abonneer op een lang willekeurig onderwerp en zet dat in `NTFY_TOPIC`. Meldingen bij:

- nieuwe betaalde bestelling;
- incident met ernst hoog of dat op jou wacht;
- klantmail die op jouw beslissing wacht;
- herdruk nodig;
- nieuwe review.

Iedereen die de onderwerpnaam kent kan meelezen; de berichten bevatten daarom alleen een korte titel, pakket en voornaam. Wil je dat afschermen, gebruik dan een ntfy-account met `NTFY_TOKEN` of een eigen ntfy-server.

## Reviews: bron

**Google Business Profile** is gekozen: gratis, en de API kan reviews ophalen en beantwoorden. Wat een koppeling vraagt:

1. Een geverifieerd Google-bedrijfsprofiel (voor een webwinkel: een servicegebied zonder adres kan).
2. Een Google Cloud-project en een aanvraag voor toegang tot de Business Profile API (formulier bij Google; goedkeuring duurt doorgaans een tot twee weken).
3. Een OAuth-client en een refresh token van het Google-account dat het profiel beheert; daarna `GOOGLE_*` invullen.

Tot die toegang er is, kun je reviews (ook van Trustpilot of Kiyoh) handmatig invoeren in `/admin/service`; de agent schrijft dan een concept dat je zelf plakt. Trustpilot heeft wel een API voor antwoorden, maar alleen in de betaalde abonnementen.

## In gebruik nemen

1. Migratie uitvoeren in Supabase.
2. Postmark: account, afzenderdomein verifiëren (SPF/DKIM), inbound-stream aanmaken met webhook `https://<domein>/api/inbound/email?token=<INBOUND_WEBHOOK_TOKEN>`, en het servicemailadres laten doorsturen naar het Postmark-inbound-adres.
3. Omgevingsvariabelen uit `.env.example` invullen in Vercel.
4. ntfy-app installeren en abonneren.
5. Testen: stuur zelf een mail naar het servicemailadres en kijk in `/admin/service`.

## Bewust nog niet

- Antwoorden in de klantmail zelf op de bestelling uitvoeren (adres wijzigen, terugbetalen via Mollie): kan later als knop in beheer, niet door de agent.
- Track & trace: PostNL-brievenbuspost heeft dat niet; "kwijt" komt alleen via een klantmail binnen.
- De cron draait dagelijks (Vercel Hobby staat niet vaker toe). Op Vercel Pro kan `/api/cron/service` elk uur.


## Inkomende mail via Zoho Mail (zonder Postmark)

1. Vercel: zet `INBOUND_WEBHOOK_TOKEN` (lange willekeurige string) en doe een Redeploy.
2. Zoho Mail (contact@idphotolab.nl): Instellingen > Integraties > Developer Space > Outgoing Webhooks > Add new configuration.
   Entiteit: Mail, voorwaarde: mail aan contact@idphotolab.nl (of alle inkomende mail). URL:
   `https://idphotolab.nl/api/inbound/zoho?token=<INBOUND_WEBHOOK_TOKEN>`. Bij opslaan stuurt Zoho een eerste verzoek en verwacht een 200.
3. Optioneel: zet de `x-hook-secret` uit dat eerste verzoek als `ZOHO_WEBHOOK_SECRET`; dan controleert de route ook de `X-Hook-Signature`.
Postmark Inbound (`/api/inbound/email`) blijft bestaan maar is niet meer nodig.

## Categorieën in Telegram en ntfy

Elke melding begint met een vaste kop, zodat je direct ziet waar het over gaat:

| Kop | Wanneer |
|---|---|
| 🛒 ORDER | Nieuwe bestelling |
| 💬 KLANTVRAAG | Nieuwe klantmail, antwoord verstuurd (door agent of jou), klantmail wacht op jou, herdruk nodig |
| ⭐ REVIEW | Nieuwe klantreview met conceptantwoord |
| 🔔 OVERIG | Incidenten en SFTP-/drukkerfouten |

Bij hoge prioriteit staat er een ⚠️ achter de kop. In ntfy staat de categorie als tekst voor de titel (bijv. "ORDER: Nieuwe bestelling").
