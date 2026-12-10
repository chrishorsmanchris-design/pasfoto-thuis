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

**Mail hallo@idphotolab.nl**
6. Eenvoudigst: maak in TransIP een mailbox of alias `hallo@idphotolab.nl` die naar je eigen adres doorstuurt (Domeinen > E-mail). Dan werken MX-records vanzelf.
7. Voeg SPF toe als TXT-record op `idphotolab.nl`, passend bij de mailprovider (bij TransIP-mail: `v=spf1 include:_spf.transip.email ~all`; controleer de exacte waarde in hun paneel). Zet daarna ook DKIM en DMARC (`v=DMARC1; p=none; rua=mailto:hallo@idphotolab.nl`) aan, anders komt mail van de site (orderbevestigingen) sneller in de spam.

**Mollie**
8. Vul bij het live-profiel de website `https://idphotolab.nl` in. De webhook wordt automatisch `https://idphotolab.nl/api/mollie/webhook`.

Niets hiervan is uitgevoerd; het zijn instructies.
