# SFTP-route naar drukkers zonder API

Voor printshops die geen API hebben: wij zetten het printvel (JPEG of PDF) en een ordermanifest (CSV of XML) in een map op hun SFTP-server. Alles zit achter `SFTP_PRINT=on`. Zonder die schakelaar bestaat de route niet en verandert er voor Nederland niets.

## Hoe het werkt

1. Na betaling maakt `fulfilPaidOrder` de printvellen en roept `routePrintJob` aan, zoals nu.
2. Een SFTP-drukker doet alleen mee als zijn id (`sftp-<id>`) in `PRINT_ROUTES` van dat land staat. De standaardroutes bevatten er geen.
3. De uploader haalt de vellen op, uploadt ze, controleert de bestandsgroottes en zet als laatste het manifest neer (eerst als `.tmp`, daarna hernoemd). Het manifest is het moment waarop de bestelling bij de drukker "bestaat". Een afgebroken poging laat dus nooit een half manifest achter, en na een geslaagde rename wordt niet nog eens geplaatst.
4. Bij een fout: 3 pogingen met oplopende wachttijd (2 s, 4 s). Configuratiefouten, verkeerde inlog of een onbekende hostsleutel worden niet herhaald. Daarna meldt `notifyOwner` het (ntfy/Telegram) en gaat de bestelling naar de volgende partner in de route, uiteindelijk "handmatig".
5. De hostsleutel wordt vastgepind (`hostKeyFingerprint`). Zonder vingerafdruk maken we geen verbinding.

## Status

Per drukker kiesbaar met `status.mode`:

- `handmatig`: jij zet de status. `POST /api/admin/orders/<id>/print-status` met `{"state":"verzonden","trackingCode":"..."}` (Basic Auth zoals de rest van `/api/admin`). Bij "verzonden" gaat eenmalig de verzendmail naar de klant.
- `mail`: de drukker mailt een verzendbevestiging naar een apart Postmark-inbound-adres met webhook `/api/print/tracking-mail?token=<PRINT_MAIL_TOKEN>`. De mail moet van `mailFrom` komen en ons referentienummer bevatten; `trackingPattern` haalt de code eruit.
- `feed`: de drukker zet een CSV met referentie, status en tracking in een SFTP-map; de dagelijkse cron (`/api/cron/print-status`) leest die.

Komt er binnen `staleAfterHours` (standaard 96) geen verzending, dan opent de cron een incident voor de eigenaar.

## Configuratie

`SFTP_PRINTERS` is een JSON-lijst. Wachtwoorden of sleutels staan niet in de JSON maar in een eigen omgevingsvariabele; de JSON noemt alleen de naam (`passwordEnv`, `privateKeyEnv`).

Plaatshouders in sjablonen: `{orderId} {orderRef} {sheetNo} {sheetCount} {fileName} {productCode} {quantity} {name} {firstName} {lastName} {email} {street} {houseNumber} {streetAndNumber} {postalCode} {city} {country} {countryName} {date} {today}`. Een onbekende plaatshouder is een fout (geen stil leeg veld).

Voorbeeld (fictief, nog geen echte drukker):

```json
[{
  "id": "voorbeeld-pl",
  "name": "Voorbeeld Foto PL",
  "countries": ["PL"],
  "connection": { "host": "sftp.voorbeeld.pl", "username": "pasfoto", "passwordEnv": "SFTP_VOORBEELD_PL_PASSWORD", "hostKeyFingerprint": "SHA256:..." },
  "remoteDir": "/in",
  "productCode": "FOTO-10X15",
  "referencePrefix": "PT-",
  "manifest": {
    "format": "csv", "delimiter": ";",
    "fields": [
      { "name": "order", "value": "{orderRef}" },
      { "name": "file", "value": "{fileName}" },
      { "name": "product", "value": "{productCode}" },
      { "name": "qty", "value": "{quantity}" },
      { "name": "recipient", "value": "{name}" },
      { "name": "street", "value": "{streetAndNumber}" },
      { "name": "zip", "value": "{postalCode}" },
      { "name": "city", "value": "{city}" },
      { "name": "country", "value": "{country}" }
    ]
  },
  "status": { "mode": "mail", "mailFrom": "@voorbeeld.pl", "trackingPattern": "tracking:\\s*(\\w+)" }
}]
```

Aanzetten voor één land: `SFTP_PRINT=on`, en bijvoorbeeld `PRINT_ROUTES={"PL":["sftp-voorbeeld-pl","handmatig"]}`.

### Proefdraaien zonder verbinding

Met `"dryRunDir": "/tmp/sftp-proef"` onder `connection` schrijft de uploader naar een lokale map in plaats van naar de drukker. Zo zie je het echte manifest en de bestandsnamen vóór er één verbinding is.

## Per drukker nog nodig

Er is nog van geen enkele drukker bevestigd dat SFTP kan. Vraag per drukker (12print, FotoLab.pl, Nordic Digital Lab):

1. Bieden jullie SFTP of een andere bestandsroute (FTP, FTPS, WebDAV)? Zo niet, dan past deze route niet.
2. Host, poort, gebruikersnaam, inlogmethode (wachtwoord of sleutel) en de **vingerafdruk van de hostsleutel**.
3. Mapstructuur: één map voor alles, of aparte mappen voor beelden en orders? Is er een testmap?
4. Manifest: CSV of XML, kolommen of elementen met hun verplichte velden, scheidingsteken, tekenset (UTF-8 of Latin-1), en een voorbeeldbestand.
5. Bestandsnaam- en bestandseisen: JPEG of PDF, resolutie, afmetingen (wij leveren 150 x 100 mm op 600 dpi, optioneel met 4 mm bleed), kleurprofiel, naamregels.
6. Productcode voor 10 x 15 cm op fotopapier en de verzendmethode/-code naar het land van bestemming.
7. Adresvelden: apart straat en huisnummer of één regel, aparte voor- en achternaam, telefoonnummer verplicht (hebben wij nu niet), landcode of landnaam.
8. Hoe weet de drukker dat een manifest compleet is (hernoemen, een `.ok`-bestand, of oppakken op een vast tijdstip)? Onze standaard is hernoemen van `.tmp`.
9. Dubbele orders: wat gebeurt er bij een bestand met dezelfde naam, en hoe herkennen jullie een herplaatsing?
10. Status: mailen jullie een verzendbevestiging (van welk adres, met welke referentie en trackingcode), of is er een statusbestand op de server?
11. Prijzen, levertijd, retourbeleid en wat er met onleesbare of afgekeurde bestanden gebeurt.

## Bekende beperkingen

- `CountryCode` in `lib/print/types.ts` is nog NL/BE/DE en de database beperkt `orders.country` ook tot die drie. Voor bezorging in andere landen moet die uitgebreid worden (eventueel samen met PR 38). De SFTP-config accepteert al elke ISO-landcode.
- Telefoonnummer en tweede adresregel zitten niet in een bestelling. Vraagt een drukker die verplicht, dan moet het bestelformulier uitgebreid worden.
- Op de beheerpagina is alleen de API-route voor status toegevoegd, nog geen knop.
- `ssh2-sftp-client` is niet getest tegen een echte SFTP-server, alleen het vastpinnen van de hostsleutel tegen een lokale ssh2-server. De rest is getest met een nagemaakte drukker (`scripts/test-sftp-print.ts`).
