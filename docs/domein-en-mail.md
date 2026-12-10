# Domein en mail voor idphotolab.nl

De code leest de site-URL uit `NEXT_PUBLIC_BASE_URL` (sitemap, robots, metadata, Mollie-redirect en webhook). Er is dus geen codewijziging nodig voor het domein, alleen configuratie.

## Stappen voor Chris

**In Vercel (Project > Settings > Domains)**
1. Voeg `idphotolab.nl` toe en kies `www.idphotolab.nl` als redirect naar de kale domeinnaam (of andersom).
2. Vercel toont dan de DNS-records die nodig zijn. Meestal: `A idphotolab.nl 76.76.21.21` en `CNAME www cname.vercel-dns.com`. Gebruik de waarden die Vercel zelf toont.
3. Zet bij Settings > Environment Variables (Production): `NEXT_PUBLIC_BASE_URL=https://idphotolab.nl`, en daarna een nieuwe deployment starten.

**In TransIP (Domeinen > idphotolab.nl > DNS)**
4. Voeg de records uit stap 2 toe en verwijder het standaard A-record of de parkeerpagina die er staat.
5. Zet DNSSEC alleen aan als je dat wilt; het werkt zonder.

**Mail contact@idphotolab.nl** (zelfde opzet als Keukenkastje)
6. TransIP: bestel de Doorstuurservice voor idphotolab.nl (circa 7,99 per jaar volgens de TransIP-site) en stel `contact@idphotolab.nl` in op doorsturen naar je Gmail. Gratis alternatief: ImprovMX met MX-records in TransIP.
7. Gmail: Instellingen > Accounts > "Een ander e-mailadres toevoegen" > `contact@idphotolab.nl`, bevestig met de Google-code in je inbox. Dan kun je ook als contact@ antwoorden.
8. Laat de bestaande SPF-, DKIM- en DMARC-records staan. Controleer na het doorsturen of orderbevestigingen niet in de spam komen; pas SPF alleen aan als daar een reden voor is.

**Mollie**
9. Vul bij het live-profiel de website `https://idphotolab.nl` in. De webhook wordt automatisch `https://idphotolab.nl/api/mollie/webhook`.

Niets hiervan is uitgevoerd; het zijn instructies.
