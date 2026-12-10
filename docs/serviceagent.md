# Serviceagent IDphotolab

De serviceagent handelt klantcontact af: klantmail beantwoorden, incidenten registreren en opvolgen, en reviews beantwoorden. Jij krijgt pushmeldingen op je telefoon. Beheer: `/admin/service`.

## Hoe het werkt

```
klant mailt contact@idphotolab.nl ──► Postmark (inbound) ──► /api/inbound/email
                                                              │ ticket + bericht opslaan
                                                              ▼
                                   lib/service/agent.ts: bestellingen zoeken (e-mailadres of bestelnummer),
                                   Claude-analyse en conceptantwoord
                                                              │
                              lib/service/rules.ts (code beslist, niet het model)
                                ├─ SERVICE_MODE=auto (standaard) ──► direct versturen via Postmark (bij zaken voor jou: ontvangstbericht)
                                ├─ SERVICE_MODE=concept of hoog risico ──► concept of niets, jij beslist in /admin/service
                                └─ eigenaar moet beslissen ──► incident "wacht op jou"
                                                              ▼
                                                    één ntfy-melding per mail

Mollie-webhook ──► betaald: bevestigingsmail (met bestelnummer en eventueel het digitale bestand) + melding
Print-status (Print API) ──► verzonden: verzendmail met trackinglink
Dagelijkse cron /api/cron/service ──► niet verzonden na 2 werkdagen, hangende tickets en bevestigingen
                                      opnieuw, Google-reviews ophalen
```

De agent is een workflow, geen vrij rondlopende agent: per mail één Claude-aanroep (Opus 5.5, gestructureerde uitvoer). Claude levert categorie, risico, incident, voorgestelde actie en een conceptantwoord. Wat er daarna gebeurt bepaalt `lib/service/rules.ts`, getest in `scripts/test-service.ts`. De agent kan dus zelf niets terugbetalen, wijzigen of toezeggen buiten die regels, ook niet als een klant daarom vraagt.

Bestellingen die de agent opzoekt: die van het afzenderadres, en die met een bestelnummer in de mail (de eerste 8 tekens van het bestel-id, staat in de bevestigingsmail). Hoort een bestelnummer bij een ander e-mailadres, dan geeft de agent geen details en escaleert hij.

## Wat de agent zelf doet

De agent antwoordt standaard zelf, zonder dat jij iets goedkeurt (`SERVICE_MODE=auto`). Wat hij niet kan of mag beslissen, krijgt van hem een neutraal ontvangstbericht ("ontvangen, de eigenaar reageert binnen 1 werkdag", zonder toezeggingen) en een melding aan jou.

| Situatie | Antwoord van de agent | Jij |
|---|---|---|
| Vraag over product, prijs, levertijd, betaling, status van een bestelling (met verwachte leverdatum en trackinglink) | Inhoudelijk antwoord | Niets |
| Bestelling is na 7 werkdagen niet binnen (de belofte op /verzending) | Zegt een gratis nieuwe set toe | Verstuurt de nieuwe set (melding "Nieuwe set versturen") |
| Nog geen 7 werkdagen onderweg | Legt de verwachte leverperiode uit | Niets |
| Afkeur door de gemeente (afkeurgarantie), printfout, beschadigd | Ontvangstbericht, vraagt ontbrekende gegevens | Beslist en regelt de nieuwe set (de gratis link bestaat nog niet, zie onderaan) |
| Terugbetaling, annuleren, adres wijzigen, privacyverzoek, klacht | Ontvangstbericht | Beslist en voert uit |
| Boze klant, juridische dreiging (hoog risico) | Niets | Reageert zelf (melding met hoge prioriteit) |
| Spam en automatische mails | Negeert | Niets |
| Google-review (elk aantal sterren) | Plaatst een openbaar antwoord | Bij 1 tot 2 sterren of een concreet probleem staat er een incident open |

De agent kan zelf geen geld terugstorten, bestellingen wijzigen of nieuwe sets versturen: dat staat niet in de code, dus ook een klant die erom vraagt krijgt het niet. De feiten die hij mag gebruiken staan in `SERVICE_FACTS` in `lib/service/policy.ts` en volgen de site (levertijd 2 tot 3 werkdagen, 7 werkdagen, garantie, prijzen, privacy). Wijzig je de site, wijzig dat blok mee.

Wil je alles eerst zelf goedkeuren, zet dan `SERVICE_MODE=concept` (en `REVIEW_MODE=concept` voor reviews): antwoorden wachten dan als concept in `/admin/service`. Handig voor de eerste dagen na livegang.

Een klant die in 24 uur meer dan 8 mails stuurt, wordt niet meer automatisch afgehandeld (spam, mailloops, kosten).

## Pushmeldingen (ntfy)

| Gebeurtenis | Melding |
|---|---|
| Nieuwe betaalde bestelling | "Nieuwe bestelling": pakket, bedrag, voornaam |
| Agent beantwoordt een vraag zelf | "Vraag beantwoord" |
| Agent beantwoordt en jij moet een nieuwe set versturen | "Nieuwe set versturen" (hoge prioriteit) |
| Antwoord als concept klaar (alleen in conceptmodus) | "Concept klaar" |
| Iets wat jij moet beslissen (de klant kreeg een ontvangstbericht) | "Klantmail wacht op jou" (hoge prioriteit) |
| Incident: niet verzonden na 2 werkdagen, printpartner houdt bestelling vast, printvel maken mislukt, bevestiging met digitaal bestand mislukt | Incidentmelding (hoge prioriteit) |
| Review automatisch beantwoord (of als concept klaar, bij invoer zonder Google) | "Review beantwoord" / "Nieuwe review" |

Meldingen bevatten bewust alleen voornaam en pakket, geen adres of e-mailadres. Iedereen die de onderwerpnaam kent kan meelezen, dus maak hem lang en willekeurig.

## Inkomende mail zonder IMAP

Zoho Mail Free heeft volgens de community van Zoho geen IMAP, POP of doorsturen meer ([bron](https://help.zoho.com/portal/en/community/topic/imap-email-forwarding-pop-now-only-available-in-paid-accounts); controleer in je eigen account). De agent kan de mailbox dus niet uitlezen, en doorsturen naar de agent kan niet. Daarom ontvangt Postmark de mail en stuurt die per webhook naar de site.

**Route 1 (aanbevolen): MX van idphotolab.nl naar Postmark.**
Alle mail naar `@idphotolab.nl` gaat dan naar Postmark en daarna naar `/api/inbound/email`; jij leest en beantwoordt alles in `/admin/service` en via meldingen. Gevolg: de Zoho-mailbox ontvangt niets meer, dus gebruik hem niet meer voor `contact@`. Bevestigingen, verzendmails en antwoorden gaan al via Postmark uit.

**Route 2 (Zoho blijft): alleen antwoorden op onze mails gaan naar de agent.**
Maak een subdomein `mail.idphotolab.nl` met MX naar Postmark en zet `MAIL_REPLY_TO=hulp@mail.idphotolab.nl`. Klanten die op een automatische mail antwoorden komen bij de agent; wie naar `contact@idphotolab.nl` mailt komt bij Zoho terecht en de agent ziet dat niet (je kunt zo'n mail handmatig doorsturen naar `hulp@mail.idphotolab.nl`). Het contactadres op de site blijft dan `contact@idphotolab.nl`, dus de belangrijkste route (klant mailt jou) blijft buiten de agent.

## Stappenplan voor jou

Volgorde is zo gekozen dat er pas op het laatst iets verandert aan je bestaande mail (stap 5).

1. **Database**: voer in Supabase (SQL-editor) de migraties uit die nog niet zijn uitgevoerd, in volgorde: `20261208220000_service_agent.sql`, `20261210220000_print_status.sql`, `20261211100000_confirmation_mail.sql`.
2. **ntfy** (gratis):
   - Installeer de app *ntfy* (iOS of Android) en kies *Abonneren op onderwerp*.
   - Verzin een onderwerp, bijvoorbeeld `idphotolab-` plus de uitvoer van `openssl rand -hex 10`. Abonneer je daarop in de app (standaardserver ntfy.sh).
   - Zet dat onderwerp in Vercel als `NTFY_TOPIC`. Test na de volgende deploy met *Stuur testmelding* onder *Instellingen controleren* in `/admin/service`.
3. **Postmark** (postmarkapp.com, gratis tot 100 mails per maand, verzonden en ontvangen samen; daarna vanaf ongeveer $15 per maand voor 10.000):
   - Maak een account en een *Server* aan (bijvoorbeeld "IDphotolab").
   - Onder *Sender Signatures* voeg je het domein `idphotolab.nl` toe. Postmark geeft een DKIM-record (TXT) en een Return-Path-record (CNAME); zet die bij je domeinbeheerder. Wacht tot Postmark beide als *Verified* toont. Dit raakt je bestaande Zoho-mail niet.
   - Nieuwe Postmark-accounts staan eerst in een testmodus; vraag de goedkeuring aan (*Request approval*) zodat je naar klanten kunt mailen.
   - Server, *API Tokens*: kopieer het *Server API token* naar Vercel als `POSTMARK_SERVER_TOKEN`.
4. **Vercel-variabelen** (Settings, Environment Variables; waarden zelf invullen, ik heb niets ingevuld):
   - `POSTMARK_SERVER_TOKEN` en `NTFY_TOPIC` (hierboven).
   - `INBOUND_WEBHOOK_TOKEN`: een willekeurige string, bijvoorbeeld uit `openssl rand -hex 24`.
   - `SERVICE_MODE` en `REVIEW_MODE` hoef je niet te zetten (standaard `auto`). Zet ze op `concept` als je de eerste dagen alles zelf wilt goedkeuren.
   - `NEXT_PUBLIC_BASE_URL=https://idphotolab.nl` en `CRON_SECRET` (waarschijnlijk al gezet).
   - `ANTHROPIC_API_KEY` (staat al voor de fotocontrole).
   - Alleen bij route 2: `MAIL_REPLY_TO=hulp@mail.idphotolab.nl`. `MAIL_FROM` mag leeg blijven (dan `IDphotolab <contact@idphotolab.nl>`).
   - Daarna opnieuw deployen. Onder *Instellingen controleren* in `/admin/service` zie je wat ontbreekt.
5. **Inkomende mail** (Postmark, Server, *Inbound* stream, *Settings*):
   - Webhook: `https://idphotolab.nl/api/inbound/email?token=<jouw INBOUND_WEBHOOK_TOKEN>`.
   - Route 1: zet bij *Inbound Domain Forwarding* het domein `idphotolab.nl`, en vervang bij je domeinbeheerder de MX-records van Zoho door één MX-record met prioriteit 10 naar `inbound.postmarkapp.com`. Doe dit op een rustig moment: mail die tijdens het omzetten onderweg is, kan bij Zoho of bij Postmark terechtkomen.
   - Route 2: hetzelfde voor het subdomein `mail.idphotolab.nl` (MX op dat subdomein, Zoho blijft ongemoeid) en maak het adres `hulp@mail.idphotolab.nl` aan.
6. **Testen**: mail vanaf een ander adres naar `contact@idphotolab.nl` (route 2: naar `hulp@mail.idphotolab.nl`). Binnen een minuut staat er een ticket in `/admin/service` en krijg je een melding. Doe daarna een testbestelling met Mollie-testmodus: je krijgt een melding en de klant (jij) een bevestigingsmail.
7. **Google-reviews** (optioneel, later): zie hieronder. Tot dan voer je reviews zelf in bij *Review handmatig toevoegen*.

## Reviews: bron

Google Business Profile is gekozen: gratis, en de API kan reviews ophalen en beantwoorden. Een koppeling vraagt:

1. Een geverifieerd Google-bedrijfsprofiel (een webwinkel kan met een servicegebied zonder adres).
2. Een Google Cloud-project en een aanvraag voor toegang tot de Business Profile API (formulier bij Google; goedkeuring duurt doorgaans een tot twee weken).
3. Een OAuth-client en een refresh token van het Google-account dat het profiel beheert; daarna `GOOGLE_*` invullen.

Trustpilot kan reageren via de API, maar alleen in de betaalde abonnementen.

## Bekende beperkingen

- **De "gratis link" van de afkeurgarantie bestaat nog niet.** De site belooft (/garantie) dat de klant een link krijgt waarmee hij niet opnieuw betaalt. De agent zegt dat nooit zelf toe; elk garantieverzoek komt bij jou, die de nieuwe set handmatig regelt. Een kortingslink of €0-bestelling bouwen is een logische vervolgstap.
- De agent ziet geen bijlagen (bijvoorbeeld een foto van de afgekeurde pasfoto); hij weet dat er een bijlage is en escaleert dan.
- Leveringsbevestiging krijgen we niet van de post, dus "kwijt" volgt alleen uit een klantmail.
- De cron draait dagelijks (Vercel Hobby). Hangende tickets worden dus pas de volgende ochtend opnieuw geprobeerd.
