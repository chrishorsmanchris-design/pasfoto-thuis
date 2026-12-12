# Deep-dive: achtergrond vervangen, binnen de regels en met behoud van kwaliteit

Datum: 2026-12-12. Aanleiding: screenshots van thuispasfoto.nl, die een selfie in een woonkamer of auto omzet naar een pasfoto met effen lichtgrijze achtergrond. Dit vervolgt `docs/onderzoek-bewerking-pasfoto.md`.

**Status: alleen onderzoek. Er is niets aan de site veranderd.**

Legenda: **[gelezen]** = ik heb de bron zelf geopend en de tekst gelezen. **[afgeleid]** = mijn conclusie uit gelezen bronnen. **[geheugen]** = uit mijn eigen kennis, in deze sessie niet gecontroleerd. **[onbekend]** = niet te verifiëren zonder iemand te bellen of te testen.

---

## 1. Kort antwoord

1. **Hoe kan dit?** Technisch is het eenvoudig: een model scheidt persoon en achtergrond, de achtergrond wordt een effen grijs vlak, daarna wordt bijgesneden op de gezichtsgeometrie. Dat bouwden wij zelf al (MediaPipe selfie-segmentatie in `lib/background.ts`). Wat ons tegenhield was kwaliteit (grove randen), niet techniek.
2. **Mag het?** Op papier niet, en nergens staat een uitzondering. De Nederlandse eis is "niet bewerkt" **[gelezen]**. Het ICAO-document waar de NL-eisen op leunen zegt letterlijk dat bij het maken van de foto "any image processing targeting at background removal shall not be implemented" **[gelezen]**, maar zegt ook dat de uitgevende instantie de achtergrond zelf later in het productieproces mag verwijderen of aanpassen **[gelezen]**. Het doel van de regel is dus vooral dat gezicht, haar en kleding echt zijn, niet dat elke pixel van de achtergrond onaangeroerd is **[afgeleid]**.
3. **Wordt het in de praktijk geaccepteerd?** **[onbekend]**. Ik vond geen enkele publieke uitspraak van een gemeente of de RvIG, en geen ervaringsverhaal over precies dit. Elke "gegarandeerd goedgekeurd" van een concurrent is een bedrijfsbelofte, geen overheidsstandpunt.
4. **Aanbeveling:** nu niets bouwen aan echte achtergrondvervanging. Eerst een kleine praktijktest (hoofdstuk 6) met afdrukken bij gemeenten. Pas bij een positief resultaat een opt-in-optie bouwen met een hoogwaardig model, harde kwaliteitspoort en eerlijke tekst. Tot die tijd: bijsnijden plus strenge fotocontrole, zoals nu.

---

## 2. Wat zeggen de regels precies

| Bron | Wat er staat | Status |
|---|---|---|
| [Rijksoverheid, eisen pasfoto](https://www.rijksoverheid.nl/onderwerpen/paspoort-en-identiteitskaart/eisen-pasfoto-paspoort-id-kaart) | Niet bewerkt, geen kopie, hoogwaardig glad fotopapier, min. 400 dpi, achtergrond lichtgrijs, lichtblauw of wit, egaal, geen verloop (uit eerder onderzoek, 11 dec) | gelezen |
| [RvIG Photo specification guidelines 2020 (EN)](https://WWW.GOVERNMENT.NL/binaries/government/documenten/publications/2020/06/18/photo-specification-guidelines-2020/RvIG-Fotomatrix-ENG+DEF_20200908.pdf) | Sectie 2: "Unaltered by computer software", "must be a true likeness", "sharp and a natural representation", "Not a reproduction (copy)". Sectie 5: "plain, all one colour and all one shade. There must be no shadow", "head must contrast sufficiently with the background" | gelezen |
| [ICAO Technical Report Portrait Quality v1.0](https://www.icao.int/Security/FAL/TRIP/Documents/TR%20-%20Portrait%20Quality%20v1.0.pdf) | Cl. 5.2.5: achtergrond "plain"; lichtgrijs, lichtblauw of wit mag bij voldoende contrast met gezicht en haar; geleidelijke licht-donkerovergang mag maar maakt verwijdering later moeilijker. Cl. 9.4: toegestane bewerking van de opname is een vaste lijst: rotatie in het vlak, bijsnijden, verkleinen, witbalans, ICC-kleurtransformatie, eenmalige RAW-verwerking, compressie. Lokale gezichtsbewerking verboden (littekens/vlekjes weghalen, vorm of plek van gelaatstrekken wijzigen), kleding aanpassen (bijv. tulband weghalen) verboden. "Any image processing targeting at background removal shall not be implemented." Cl. 8: de uitgevende instantie "may remove or alter the image background later in the MRTD production process"; verhouding oogafstand-oog-mond kan dan worden gecontroleerd. (Ik las ongeveer de eerste 100.000 van 120.000 tekens.) | gelezen |
| [RDW, fotograferen voor rijbewijs](https://www.rdw.nl/zakelijke-partners/erkende-bedrijven/fotograferen-voor-rijbewijzen/fotograferen-voor-rijbewijs) | Noemt alleen "fotomatrix model 2020" en digitale specs (901 x 1158 px, JPEG, max 170 kB). Zegt niets over achtergrond of bewerking. | gelezen |
| [RDW algoritmeregister, voorregistratie pasfoto](https://www.rdw.nl/over-rdw/dienstverlening/algoritmeregister/voorregistratie-pasfoto-en-handtekening-dar) | Automatische check van positie, achtergrondkleur, contrast en flitsvlekken, plus biometrische match met het bestaande rijbewijsregister. **Noemt geen detectie van bewerking.** | gelezen |
| [BNNVARA Kassa](https://www.bnnvara.nl/kassa/artikelen/mag-je-zelf-pasfotos-maken-voor-een-rijbewijs-paspoort-of-id-kaart) | "(Digitale) bewerkingen van pasfoto's bestemd voor officieel gebruik zijn niet toegestaan." Over een eigen poging: "is het maar de vraag of jouw eerste poging geaccepteerd wordt." Noemt commerciële aanbieders met 'niet goed, geld terug', online sets ca. €7 tot €10. (Journalistiek, geen overheid.) | gelezen |

**Wat dit betekent [afgeleid]**

- Letterlijk valt achtergrond vervangen onder "bewerkt" (RvIG) en onder "background removal shall not be implemented" (ICAO, opnamekant). Er is geen uitzondering voor "mooi gedaan".
- De ICAO-tekst maakt de achtergrond wel ondergeschikt: de uitgever mag hem zelf aanpassen. Wat echt beschermd wordt is de gelijkenis: gezicht, haar, hoofdbedekking, kleding. Een vervanging die uitsluitend achtergrondpixels raakt en de persoon pixel-voor-pixel intact laat, zit dichter bij de geest van de regel dan een generatieve "AI-pasfoto". Het blijft een schending van de letter.
- Nog steeds niet gevonden: een document van een gemeente of RvIG dat zegt wat ze met zo'n foto doen. Dat is een gat in de bronnen, geen bewijs dat het goed is.
- NB: bij het balie-proces gaat het om een geprinte foto die een medewerker beoordeelt. Ik vond niet dat gemeenten forensisch op bewerking controleren, en ook niet het tegendeel **[onbekend]**.

---

## 3. Concurrenten: wat bieden ze en wat beloven ze

| Dienst | Wat ze doen | Belofte | Bron | Status |
|---|---|---|---|---|
| **thuispasfoto.nl** | Selfie (telefoon of laptop) wordt automatisch gecontroleerd, de achtergrond wordt lichtgrijs, bijgesneden op 35 x 45 mm, geprint en met PostNL verzonden. 4 foto's €12,95, 8 €14,95, 16 €19,95, gratis verzending, digitale kopie +€2,95. | "gegarandeerd goedgekeurd", "100% goedkeuringsgarantie", "Niet goed = geld terug of een gratis nieuwe set". Footer: "Automatisch gecorrigeerd en gecontroleerd". | [home](https://thuispasfoto.nl/), [pasfoto-eisen](https://thuispasfoto.nl/blog/pasfoto-eisen) | gelezen |
| passport-photo.online | App knipt bij en verwijdert de achtergrond, expert controleert na bestelling | "Elke foto ... wordt gegarandeerd geaccepteerd door de overheidsinstantie", "100% zekerheid", "geld dubbel terug". Geen voorwaarden op de pagina zelf. | [nl-nl](https://passport-photo.online/nl-nl), [pasfoto-maken](https://passport-photo.online/nl-nl/pasfoto-maken) | gelezen |
| PhotoAid | AI knipt bij, "past de achtergrond aan" en "verwijdert de achtergrond" | "100% Acceptatiegarantie of geld dubbel terug". Belooft expliciet niet dat een gemeente accepteert. | [pasfoto-maken](https://photoaid.com/nl-nl/pasfoto-maken) | gelezen |

**Wat valt op [afgeleid]**

- Thuispasfoto vertelt de klant op de pagina's die ik las **niet** dat de achtergrond wordt vervangen, alleen "automatisch gecorrigeerd". Ze beloven ook niet letterlijk "de gemeente accepteert dit", maar "goedgekeurd" door hun eigen controle. Het geld-terugverhaal draagt het risico, niet de regelgeving.
- Hun voorwaarden en privacytekst kon ik niet zien (links gevolgd niet gelezen, home noemt niets over bewaartermijn) **[onbekend]**.
- Of hun belofte "klopt", kan ik niet zeggen. Wat ik wel zag, in reviews van een andere aanbieder (pasfoto.nu op [Trustpilot](https://nl.trustpilot.com/review/pasfoto.nu?page=4), één pagina, deels ingekort): afkeuringen bij de gemeente om "gezicht te groot", "ogen onvoldoende zichtbaar", "te dichtbij", en wisselende terugbetaling (twee snelle refunds, drie meldingen van geen reactie of nog geen geld). **Geen enkele review ging over de achtergrond.** Dat zegt niets over achtergrondvervanging: ik kan niet zien welke van die foto's bewerkt waren.
- De demo op thuispasfoto.nl (jullie screenshots) bestaat uit vijf "selfies" die er synthetisch uitzien (gladde huid, perfecte belichting) en een resultaat per persoon. Een demo bewijst geen acceptatie, en ik kan niet vaststellen of de voorbeelden gegenereerd zijn of echte klantfoto's **[onbekend]**. In de screenshots lijkt de bril, haarlijn en kleding bij de vrouw en de Aziatische man goed behouden; bij de man in de auto is het jasje onderaan strak afgesneden. Dat is een indruk van drie schermafbeeldingen, geen meting.

---

## 4. Technische opties voor hoogwaardige achtergrondvervanging

### 4.1 Waarom onze eerste versie er bewerkt uitzag [afgeleid, uit de repo]

`lib/background.ts` gebruikt MediaPipe `selfie_segmenter` (tflite, browser). Dat is een snel, klein model dat een grof masker geeft, gemaakt voor videobellen. Voor een pasfoto (haarranden, bril, hoofddoek, wit shirt tegen lichte achtergrond) is dat te grof. Dat verklaart "randen niet strak". De architectuur (alles in de browser, niets naar een server) was een privacykeuze, maar beperkt de modelkeuze.

### 4.2 Modellen

| Optie | Wat het is | Licentie (commercieel) | Opmerkingen | Status |
|---|---|---|---|---|
| **BiRefNet** (varianten `birefnet`, `birefnet-lite`) | Hoge-resolutie segmentatie met een verfijningsstap. | Code MIT; gewichten van `birefnet` en `birefnet-lite` MIT, commercieel toegestaan. Sommige trainingsdatasets alleen onderzoek, de gewichtenlicentie bepaalt het. | Getest tot 3000 x 4000. Op een RTX 5060 Ti 16 GB (fp16, 1080 x 1920): ca. 131 ms en 1,7 GiB VRAM (`birefnet`), ca. 58 ms en 0,8 GiB (`birefnet-lite`). Geen portret-specifieke variant. Is segmentatie met zachte rand, geen echte alpha-matting. | gelezen ([HF fastforks/birefnet](https://huggingface.co/fastforks/birefnet), cijfers door die uploader, niet door de auteurs) |
| **RMBG-2.0 (BRIA)** | Zelfde familie, getraind door BRIA | **CC BY-NC 4.0, alleen niet-commercieel.** Commercieel via apart contract of de BRIA-API. | Valt af voor ons zonder contract. | gelezen ([HF briaai/rmbg-2.0](https://huggingface.co/briaai/rmbg-2.0)) |
| **rembg** (U2Net / ISNet) | Bekende Python-bibliotheek | MIT **[geheugen]** | Een eenmansbron claimt: haren-nauwkeurigheid BiRefNet 94% tegen 81% (ISNet) en 71% (U2Net), CPU 3 tot 8 s. Geen datasetnaam, niet reproduceerbaar, de auteur verkoopt BiRefNet. Behandel als anekdote. | gelezen ([dev.to](https://dev.to/om_prakash_3311f8a4576605/birefnet-vs-rembg-vs-u2net-which-background-removal-model-actually-works-in-production-d2f)) |
| **MODNet** | Portretmatting zonder trimap, real-time | Apache-2.0 **[geheugen]** | Echte alpha-matting, goed op haar, maar zwakker bij ongebruikelijke poses en kleding. Een trainingsrun op eigen data kan nodig zijn. Niet gecontroleerd. | [paper](https://arxiv.org/pdf/2011.11961) gevonden, niet gelezen |
| **SAM / SAM 2** | Algemene segmentatie met prompts | Apache-2.0 **[geheugen]** | Harde maskers, geen haardetails. Nuttig als aanwijzing voor een matting-model, niet als eindoplossing. | niet gecontroleerd |
| **Matting-verfijning** (bijv. ViTMatte) | Zet een grof masker om in een zachte alpha | **[geheugen]** | Realistische combinatie: BiRefNet voor het masker, daarna matting voor haar en bril. | niet gecontroleerd |
| **Betaalde API's** (Photoroom, remove.bg) | Alles beheerd | Photoroom Remove Background API: **$0,02 per afbeelding** [gelezen, [pricing](https://www.photoroom.com/api/pricing?via=bsahala)], de pagina zegt niets over bewaartermijn of privacy. remove.bg: de pricingpagina redirectte, prijs niet gelezen. | Snel te testen, maar de foto's van klanten gaan naar een derde. | gedeeltelijk gelezen |
| **Generatieve "AI-pasfoto"** (diffusion/inpainting) | Maakt een nieuwe afbeelding | n.v.t. | **Afraden.** Het kan gezicht, haar en kleding veranderen. Dat is de lokale gezichtsbewerking die ICAO uitdrukkelijk verbiedt, en je kunt niet bewijzen dat de gelijkenis intact is. | [afgeleid] |

### 4.3 Wat bepaalt of het goed én verdedigbaar is [afgeleid]

1. **Foreground-behoud.** Pixels die het model met zekerheid als persoon aanmerkt (alpha ≈ 1) blijven bit-voor-bit gelijk aan het origineel. Alleen de achtergrond en de smalle overgangsrand worden geraakt. Dat is controleerbaar en geeft een eerlijke claim: "het gezicht en de kleding zijn niet aangeraakt".
2. **Randen zonder halo.** Kleurbesmetting vanuit de oude achtergrond verwijderen (foreground-estimatie / kleurdecontaminatie) in plaats van simpel mengen met grijs. Zonder dit zie je een lichte of gekleurde rand rond het haar op print.
3. **Haar, bril, hoofddoek.** Het lastige geval is niet de kaaklijn, maar losse haren, glas waar de oude kamer doorheen schijnt, plooien in een hoofddoek, een wit shirt tegen lichtgrijs. Het masker mag hier nooit iets van de persoon afsnijden (vormverandering van haar of hoofdbedekking is volgens ICAO een schending van "not modified").
4. **Effen vlak echt effen.** Eén vaste RGB-waarde zonder verloop, zonder ruis die afwijkt van de foto. Let op: een perfect vlak naast een korrelige foto valt op bij loepbeoordeling. Eventueel dezelfde subtiele ruis over het vlak leggen.
5. **Print, niet scherm.** Beoordeeld wordt een afdruk op 400 dpi (35 x 45 mm is ca. 551 x 709 px). Randproblemen die op een scherm onzichtbaar zijn, tonen zich op print.

### 4.4 Hoe meet je kwaliteit

- **Open testset met eigen zwaartepunt:** minstens 60 tot 100 foto's, gericht op haar (krullen, fijn blond, kaal, baard), bril (dikke rand, reflecties), hoofddoek/tulband, lichte kleding, donkere huid tegen donkere achtergrond, slecht licht. Alles vooraf vastleggen, ook de slechte uitkomsten.
- **Automatische metrics:** rand-halo (kleurafstand ΔE langs de rand), achtergrond-uniformiteit (standaarddeviatie en max-afwijking van de vlakwaarde), "foreground bit-gelijk" (percentage pixels in de kern ongewijzigd), maskerverschil tussen twee modellen als onzekerheidssignaal. Voor modelvergelijking zijn er standaardmetrics op matting-datasets (SAD, MSE, Grad, Conn; in het MODNet-paper, niet door mij gecontroleerd).
- **Standaardcontrole:** [OFIQ](https://www.bsi.bund.de/dok/OFIQ1-e) is de open-source referentie van BSI voor gezichtsfotokwaliteit (ISO/IEC 29794-5), bedoeld voor onder andere grenscontrole. Ik kon op de pagina's de lijst met componenten en de licentie **niet bevestigen** (C/C++-project op GitHub met Python-map, zie [BSI-OFIQ/OFIQ-Project](https://github.com/BSI-OFIQ/OFIQ-Project)). Waarschijnlijk geschikt als onafhankelijke meting van achtergrond, belichting en pose, maar eerst lezen.
- **Menselijke beoordeling** blind op print: een medewerker die niet weet welke bewerkt is, scoort acceptabel/niet. Dit is de metric die er echt toe doet.

### 4.5 Hosting, kosten en privacy

- **Rekenkosten [afgeleid]:** één BiRefNet-pass is ca. 0,1 s op een 16 GB GPU (gelezen, uploader-cijfers). Per foto is dat bij goede benutting verwaarloosbaar tegenover onze prijs; in de praktijk bepalen koude starts en minimale uptime de kosten. Op CPU is 3 tot 8 s per foto genoemd (anekdote). Concrete GPU-prijzen bij Modal, Replicate of Fal heb ik niet gelezen.
- **Past dit op Vercel?** Niet rechtstreeks. Een apart inferentie-endpoint (serverless GPU of een kleine eigen GPU-server) is nodig, tenzij je kiest voor een externe API. De huidige browser-aanpak zonder server is geen optie voor zwaardere modellen, tenzij `birefnet-lite` via ONNX in de browser acceptabel presteert **[onbekend]**.
- **Privacy/AVG [afgeleid, geen juridisch advies]:** gezichtsfoto's zijn persoonsgegevens. Voor een server-verwerking heb je een verwerkersovereenkomst, EU-regio, geen training op klantfoto's en een korte bewaartermijn nodig. Dit is de reden dat self-hosting van BiRefNet (MIT) aantrekkelijker is dan een Amerikaanse API. Laat dit toetsen voordat het live gaat. Het vervangt de huidige belofte "er gaat niets naar een server" voor die optie.

---

## 5. Opties voor ons

| | A. Alleen bijsnijden + strenge fotocontrole (nu) | B. Achtergrond-opschoning als aparte opt-in | C. Standaard vervangen met "gegarandeerd goedgekeurd" (zoals concurrenten) |
|---|---|---|---|
| Voldoet aan de letter van de regels | Ja (bijsnijden/schalen is ICAO-toegestaan, de rest is controle) | Nee, expliciet bewerkt | Nee, en niet eerlijk benoemd |
| Conversie | Lager: klant moet zelf een lichte, egale muur vinden | Hoger voor wie thuis geen goede muur heeft | Hoogst |
| Risico op afkeuring | Laag als de fotocontrole streng is | Middel, **[onbekend]** tot de praktijktest er is | Middel tot hoog, door ons gedragen via refund |
| Reputatie/eerlijkheid | Past bij onze huidige belofte "niet bewerkt" | Goed als de waarschuwing duidelijk is en we bij afkeuring vergoeden | Past niet bij "niet bewerkt", zelfde positie als concurrenten |
| Bouwwerk | Bestaat | Server-inferentie, QC-poort, UI-tekst, privacy | Zelfde als B plus garantie-administratie |

**Aanbeveling [mijn oordeel, niet bewezen]:**

1. **Nu: A houden.** Geen echte vervanging bouwen zolang acceptatie onbekend is. Dit is ook waarom de witte optie eerst verborgen werd.
2. **Eerst de praktijktest (hoofdstuk 6)**, kosten één middag en €10 tot €30 aan prints. Alleen op basis van de uitkomst kiezen.
3. **Als de test goed uitvalt: B**, nooit C. Bouw dan met BiRefNet (MIT) of `birefnet-lite`, eventueel plus matting, op EU-hosting, met de foreground-behoud-regel en een QC-poort die de optie uitschakelt als haar/bril/hoofddoek-onzekerheid te groot is. Zet in de UI en op de bestelpagina dat de achtergrond is bewerkt, dat de officiële regel "niet bewerkt" is, en wat wij doen als de gemeente afkeurt (geld terug of nieuwe set). Geen "gegarandeerd goedgekeurd" zolang we niet weten hoe de gemeente het beoordeelt.
4. **Het verschil met thuispasfoto zit dan in eerlijkheid en meetbare kwaliteit, niet in een grotere belofte.**

Niet doen: generatieve modellen, lokaal gezichtsretoucheren, achtergrondverlopen "gladstrijken" als reparatie van schaduw (dat verbergt een afkeurreden).

---

## 6. Testplan praktijktest bij gemeenten

**Doel:** vaststellen of een gemeentebalie een foto met vervangen achtergrond accepteert, en of de medewerker het zelfs ziet.

1. **Voorbereiding.** Maak 12 echte selfies in woonkamer en auto (variatie: haar, bril, hoofddoek, lichte kleding). Verwerk elk met (a) onze bestaande bijgesneden, onbewerkte versie en (b) een BiRefNet-versie met de foreground-behoud-regel. Print beide op echt fotopapier op 400 dpi, 35 x 45 mm, via hetzelfde kanaal als onze bestellingen (nu: zie `lib/print`).
2. **Vooraf bellen, geen aanvraag doen.** Bel of mail 3 tot 5 gemeenten (groot en klein, verschillende regio's) en stel een concrete vraag: *"Een klant levert een foto die op kleur en vorm voldoet, maar waarvan de achtergrond digitaal is vervangen. Wordt die geaccepteerd, en wie beslist?"* Vraag naar de naam van de functie en leg het antwoord vast. Dit is de enige route die iets over beleid oplevert. Het antwoord kan per medewerker verschillen, dus meerdere gemeenten.
3. **Blind-beoordeling.** Leg de geprinte foto's, door elkaar, voor aan een balie-medewerker of ervaren fotograaf zonder te zeggen welke bewerkt is. Laat per foto "accepteren/afkeuren" en een reden noteren. Vraag daarna of de bewerking opviel.
4. **Fotocontrole intern.** Draai dezelfde foto's door onze eigen check en door OFIQ, vergelijk met de balie-uitkomst.
5. **Go/no-go.** Voorstel: minstens 3 gemeenten geven schriftelijk of mondeling aan dat het niet bezwaarlijk is, en minstens 90% van de bewerkte prints wordt blind geaccepteerd, met **nul** afkeuringen op haar, bril of hoofdbedekking. Anders blijft A.
6. **Wat dit niet bewijst:** een positief resultaat bij een paar balies is geen garantie voor elke aanvraag. Daarom blijft vergoeding bij afkeuring nodig.

---

## 7. Eerlijk: wat niet te verifiëren is

- Hoe gemeenten, RvIG of de paspoortproductie omgaan met foto's met vervangen achtergrond. Er is geen publiek beleid en geen ervaringsbron die ik vond.
- Of thuispasfoto of anderen veel afkeuringen op dit punt hebben. Hun cijfers en voorwaarden zijn niet gelezen; de reviews die ik las (pasfoto.nu, één pagina) noemen de achtergrond niet.
- Hoe thuispasfoto het technisch doet (welk model, wel of niet generatief).
- De licentie van MODNet, SAM en rembg, en prijzen van GPU-hosting en remove.bg: niet gecontroleerd in deze sessie.
- OFIQ: licentie en lijst met componenten niet bevestigd.
- Het laatste 20.000-tekens-deel van het ICAO Portrait Quality-rapport is niet gelezen.
- Juridische vragen (AVG, aansprakelijkheid bij een verkeerde belofte) horen bij een jurist.

## Bronnen

- [Rijksoverheid, eisen pasfoto](https://www.rijksoverheid.nl/onderwerpen/paspoort-en-identiteitskaart/eisen-pasfoto-paspoort-id-kaart)
- [RvIG Fotomatrix 2020 (NL)](https://rvig.nl/sites/default/files/2025-05/Fotomatrix%202020.pdf) en [EN](https://WWW.GOVERNMENT.NL/binaries/government/documenten/publications/2020/06/18/photo-specification-guidelines-2020/RvIG-Fotomatrix-ENG+DEF_20200908.pdf)
- [ICAO TR Portrait Quality v1.0](https://www.icao.int/Security/FAL/TRIP/Documents/TR%20-%20Portrait%20Quality%20v1.0.pdf)
- [RDW fotograferen voor rijbewijs](https://www.rdw.nl/zakelijke-partners/erkende-bedrijven/fotograferen-voor-rijbewijzen/fotograferen-voor-rijbewijs), [RDW algoritmeregister](https://www.rdw.nl/over-rdw/dienstverlening/algoritmeregister/voorregistratie-pasfoto-en-handtekening-dar)
- [BNNVARA Kassa](https://www.bnnvara.nl/kassa/artikelen/mag-je-zelf-pasfotos-maken-voor-een-rijbewijs-paspoort-of-id-kaart)
- [thuispasfoto.nl](https://thuispasfoto.nl/), [passport-photo.online](https://passport-photo.online/nl-nl), [PhotoAid](https://photoaid.com/nl-nl/pasfoto-maken), [Trustpilot pasfoto.nu](https://nl.trustpilot.com/review/pasfoto.nu?page=4)
- [BiRefNet (HF fastforks)](https://huggingface.co/fastforks/birefnet), [RMBG-2.0](https://huggingface.co/briaai/rmbg-2.0), [MODNet paper](https://arxiv.org/pdf/2011.11961), [dev.to vergelijking](https://dev.to/om_prakash_3311f8a4576605/birefnet-vs-rembg-vs-u2net-which-background-removal-model-actually-works-in-production-d2f), [Photoroom API pricing](https://www.photoroom.com/api/pricing?via=bsahala)
- [OFIQ (BSI)](https://www.bsi.bund.de/dok/OFIQ1-e), [OFIQ GitHub](https://github.com/BSI-OFIQ/OFIQ-Project)
