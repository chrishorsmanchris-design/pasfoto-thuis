# SEO: on-page audit en zoekwoorden (idphotolab.nl)

Status na deze PR. Zoekvolumes zijn bewust niet ingevuld: controleer ze in Google Search Console, Google Keyword Planner of Ahrefs/Semrush voordat je content bijbestelt.

## Wat er al goed was
- Statische, snelle pagina's (Next.js, `next/image`, `next/font`), `lang="nl"`, eigen gidsen met bronvermelding, FAQ met `FAQPage`-schema.
- `sitemap.xml` en `robots.txt` bestonden al.

## Wat deze PR verbetert
| Onderdeel | Was | Nu |
|---|---|---|
| Canonical | alleen op gidsen | op elke pagina (`alternates.canonical: "./"` in de layout) |
| Basis-URL | viel terug op `localhost` als de env-variabele ontbrak | productie valt terug op `https://idphotolab.nl` (`lib/site.ts`) |
| Titel en description | home, maken, garantie, verzending en contact misten een description | alle indexeerbare pagina's hebben een eigen titel en description; home heeft een eigen titel met "pasfoto thuis maken" |
| Open Graph / Twitter | alleen site-naam | per pagina titel en description, plus een standaard deelplaatje (`app/opengraph-image.tsx`) |
| Schema.org | alleen FAQPage op /veelgestelde-vragen | Organization + WebSite (alle pagina's), Product met drie Offers incl. gratis verzending NL (home), Article + BreadcrumbList (gidsen) |
| Interne links | gidsen linkten niet naar elkaar | blok "Lees ook" + link naar /maken en prijzen onderaan elke gids; footer linkt naar alle gidsen |
| Indexering | /bestellen en /bedankt alleen via robots.txt | ook `noindex` |
| Sitemap | zonder /cookies | aangevuld |
| Zoekwoorden in content | "biometrische pasfoto" en "thuis laten maken" kwamen niet voor | twee nieuwe FAQ-vragen (komen ook in het FAQ-schema) en een vermelding in de gids pasfoto-eisen |

Inhoudelijk: alle teksten blijven bij wat de site doet (controleren, bijsnijden op 35 x 45 mm, printen, bezorgen; betalen met iDEAL). Er staan geen beoordelingen of sterren in het schema, omdat er nog geen echte reviews zijn. Voeg `aggregateRating` pas toe als ze er zijn en zichtbaar op de pagina staan.

## Nog te doen (buiten deze PR)
1. **Search Console en Bing Webmaster Tools**: domein verifiëren, sitemap indienen, na 2 tot 4 weken kijken welke zoekopdrachten al vertoningen geven.
2. **Bedrijfsgegevens** (KvK, btw-nummer, adres) op /contact; staat al als TODO in de code. Dit is ook een vertrouwenssignaal voor Google en een wettelijke eis voor webwinkels. Voeg daarna `vatID` en `address` toe aan het Organization-schema.
3. **Echte voorbeeldfoto's en reviews** (met toestemming); dan Review/AggregateRating-schema.
4. **Core Web Vitals meten** met PageSpeed Insights op de live URL (veldgegevens verschijnen pas na genoeg verkeer). Aandachtspunten: de homepage laadt veel client-componenten (Tabs, HeroCheck, MediaPipe pas op /maken), houd `priority` alleen op de hero-afbeelding en controleer LCP en INP op mobiel.
5. **Afbeeldingen**: de bestaande foto's gaan via `next/image` (AVIF/WebP, juiste maten). Controleer dat nieuwe foto's een beschrijvende `alt` krijgen; decoratieve afbeeldingen houden `alt=""`.
6. **Nieuwe gidsen** op basis van de zoekwoordentabel hieronder (bijvoorbeeld pasfoto voor visum of voor buitenlandse paspoorten, waar al landeninfo voor is).
7. FAQ-rijke resultaten worden door Google sinds 2023 nog maar voor een beperkt aantal sites getoond (vooral overheid en gezondheid). Het schema is onschuldig en helpt zoekmachines, maar verwacht geen uitklapbare vragen in de resultaten.

## Zoekwoorden (NL)
Intentie: **T** = transactioneel (wil kopen), **I** = informatief (wil weten hoe).

| Zoekwoord | Intentie | Pagina | Status |
|---|---|---|---|
| pasfoto thuis maken | T/I | `/` en `/maken` | in titel, h1-eyebrow, FAQ |
| pasfoto thuis laten maken / printen | T | `/` | FAQ-antwoord legt uit hoe het werkt |
| pasfoto online bestellen | T | `/` | in meta description (online, iDEAL) |
| pasfoto paspoort | I/T | `/gids/pasfoto-paspoort` | gids bestaat |
| pasfoto id kaart | I/T | `/gids/pasfoto-id-kaart` | gids bestaat |
| pasfoto eisen 2026 | I | `/gids/pasfoto-eisen` | gids bestaat |
| biometrische pasfoto | I | `/gids/pasfoto-eisen`, FAQ | toegevoegd |
| pasfoto rijbewijs verlengen | I | `/gids/pasfoto-rijbewijs` | gids bestaat |
| pasfoto baby / pasfoto kind | I | `/gids/pasfoto-baby-kind` | gids bestaat |
| pasfoto fotograaf of fotohokje kosten | I | `/gids/pasfoto-thuis-fotograaf-of-hokje` | gids bestaat |
| pasfoto zelf maken met telefoon | I | `/maken`, FAQ | gedekt |
| pasfoto afgekeurd | I | `/garantie`, FAQ | nieuwe gids is een kans |

Gebruik elk hoofdzoekwoord op één pagina, zodat je eigen pagina's elkaar niet beconcurreren.
