import type { SiteContent } from "../site-types";

/** Dansk, voor een Deens paspoort (DK). Niet door een moedertaalspreker nagelezen. */
export const da: SiteContent = {
  meta: {
    siteDescription:
      "Tag dit pasfoto derhjemme med telefonen. Vi tjekker det gratis efter de danske krav, printer det og sender det med posten. Du betaler først efter kontrollen.",
    homeTitle: "Pasfoto derhjemme: kontrolleret, printet og leveret",
    homeDescription:
      "Tag fotoet med telefonen, så tjekker vi det efter de danske krav (35 x 45 mm, lys baggrund), printer det og sender det med posten. Du betaler først efter kontrollen.",
    makenTitle: "Tag pasfoto med telefonen",
    makenDescription: "Tag dit foto med telefon eller computer. Du får straks en gratis kontrol af kravene og betaler først, når fotoet er i orden.",
    bestellenTitle: "Bestil",
    thanksTitle: "Tak",
    faqTitle: "Ofte stillede spørgsmål",
    faqDescription: "Svar om at tage pasfoto selv, kontrollen, levering, garanti og privatliv.",
    gidsTitle: "Guides om pasfoto",
    gidsDescription: "Kravene til et dansk pasfoto og tips til at tage det med telefonen.",
    garantieTitle: "Garanti ved afvisning af fotoet",
    garantieDescription: "Har myndigheden afvist dit foto? Skriv til os inden for 30 dage efter levering, og få et nyt sæt gratis.",
    verzendingTitle: "Forsendelse og leveringstid",
    verzendingDescription: "Gratis forsendelse i Holland, som regel inden for 2 til 3 hverdage. Vi leverer også til Belgien, Tyskland, Italien, Polen, Østrig og Danmark.",
    contactTitle: "Kontakt",
    contactDescription: "Spørgsmål om bestilling, foto eller garanti? Skriv til os, vi svarer på hverdage inden for 1 hverdag.",
    voorwaardenTitle: "Vilkår",
    privacyTitle: "Privatliv",
    cookiesTitle: "Cookies",
    ogTitle: "Pasfoto derhjemme, i postkassen.",
    ogLine: "Gratis kontrol af kravene. Du betaler, når det passer.",
    productName: "Pasfotos taget derhjemme, printet og leveret",
    productDescription: "Pasfotos på 35 x 45 mm til dansk pas, lavet af dit eget foto, kontrolleret, printet på fotopapir og leveret.",
  },
  home: {
    eyebrow: "Til dansk pas",
    h1a: "Dit pasfoto,",
    h1b: "taget derhjemme og leveret med posten.",
    intro: (photos, price) =>
      `Tag fotoet med telefon eller computer. Vi tjekker det med det samme efter de danske krav, og du prøver igen, indtil alt passer. Først derefter betaler du: ${photos} pasfotos for ${price}, inklusive print og forsendelse.`,
    cta: "Tag foto →",
    ctaHow: "Sådan virker det",
    note: "Det er gratis at prøve og uden konto. Du betaler først efter kontrollen.",
    trust: [
      { title: "Gratis at prøve", text: "Du betaler først efter kontrollen. Prøv igen så ofte, du vil." },
      { title: "Kontrolleret", text: "Efter kravene på borger.dk" },
      { title: "Gratis forsendelse", text: "I Holland, som regel i din postkasse inden for 2 til 3 hverdage" },
      { title: "Garanti ved afvisning", text: "Gratis nyt sæt, hvis myndigheden afviser fotoet" },
    ],
    trustNote: "Ingen konto nødvendig. Betalingsmåderne afhænger af leveringslandet.",
    howEyebrow: "Sådan virker det",
    howTitle: "I tre trin",
    steps: [
      { title: "Tag fotoet", text: "Med telefon eller computer. Mens du er i billedet, ser du, hvad der mangler: tættere på, mere lys, hovedet lige." },
      { title: "Vi tjekker og beskærer", text: "Baggrund, lys, kropsholdning og størrelse. Passer alt, beskærer vi fotoet til 35 x 45 mm." },
      { title: "Pasfotos i postkassen", text: "Printet på fotopapir med skæremærker. Inden for 1 hverdag efter betalingen går din bestilling til trykkeriet." },
    ],
    reqEyebrow: "Krav",
    reqTitle: "Det er disse krav, vi tjekker dit foto efter",
    reqIntro: "Mål og regler stammer fra borger.dk og Københavns Kommune. Vi tjekker dem automatisk på dit foto.",
    rules: (f, s) => [
      `Format: ${s.photoMm.value.width} x ${s.photoMm.value.height} mm`,
      "Baggrund: lys, uden skygge eller mønster",
      `Hovedet er ${f(s.headHeightMm.value.min)} til ${f(s.headHeightMm.value.max)} mm højt`,
      "Lige forfra, begge øjne synlige, mund lukket",
      "Briller uden tonede glas og uden genskin",
      "Printet på fotopapir af god kvalitet (ikke på USB)",
    ],
    sources: "Kilde:",
    reqMore: "Alle krav i guiden →",
    priceEyebrow: "Priser",
    priceTitle: "Priser",
    priceSub: "Print og forsendelse er inkluderet. Du betaler først, når dit foto er godkendt.",
    badgeDuo: "Til 2 personer",
    badgeGezin: "Laveste pris pr. foto",
    perPhoto: (p) => `${p} pr. foto`,
    sheets: (n) => `${n} ark på 10 x 15 cm`,
    features: ["Forsendelse inkluderet", "Gratis nyt sæt ved afvisning"],
    priceNote: (digital) => `Priserne er inklusive moms, print og forsendelse. Også som fil på e-mail: + ${digital}.`,
    notesTitle: "Godt at vide",
    notes: [
      "Vi kan ikke garantere, at den danske ambassade eller din kommune accepterer et foto, du selv har taget og printet. Spørg, før du bestiller. Borger.dk nævner, at du også kan få taget et foto i borgerservice mod betaling.",
      "Vi leverer til adresser i Holland, Belgien, Tyskland, Italien, Polen, Østrig og Danmark. Uden for Holland tager leveringen længere tid.",
      "Betalingsmåderne afhænger af leveringslandet (for eksempel iDEAL i Holland, hvis de er aktiveret). Du ser dem på betalingssiden.",
      "Bestillingssiden, fotokontrollen og guiderne er på dansk. De fulde vilkår og privatlivspolitikken findes på hollandsk; på dansk finder du et resumé.",
    ],
    faqEyebrow: "Hjælp",
    faqTitle: "Spørgsmål og guides",
    faqAll: "Alle spørgsmål",
    bandTitle: "Tag dit foto nu, betal når det passer",
    bandText: (price, photos) => `Fra ${price} for ${photos} pasfotos, inklusive print og forsendelse.`,
    bandButton: "Tag foto →",
    mobileCta: "Tag foto · prøv gratis",
  },
  faq: [
    {
      q: "Må jeg tage mit pasfoto selv?",
      a: "Ifølge borger.dk kan du bruge dit eget foto, hvis det er printet på fotopapir af god kvalitet. Vi har ikke bekræftet, om ambassaden accepterer et foto, du selv har taget og printet, så spørg, før du bestiller. Fotoet vurderes, når du ansøger.",
    },
    {
      q: "Hvordan tager jeg fotoet derhjemme?",
      a: "Du tager fotoet med telefon eller computer, eller lader en i hjemmet tage det. Vi tjekker fotoet efter kravene, beskærer det til 35 x 45 mm, printer og leverer det. Der kommer ingen fotograf hjem til dig.",
    },
    {
      q: "Hvilken baggrund skal jeg bruge?",
      a: "Ifølge borger.dk skal baggrunden være lys, uden skygge eller mønster. Vores kontrol accepterer en lys, neutral væg, som telefonen gør lidt grå eller varm, men afviser tydeligt farvede, mørke eller mønstrede baggrunde og synlige skygger.",
    },
    {
      q: "Hvordan ved jeg, om mit foto er godt?",
      a: "Efter optagelsen tjekker vi automatisk størrelse, baggrund, belysning, skarphed, kropsholdning og udtryk. For hvert punkt kan du se, hvad der er godt, og hvad der kan forbedres. Du kan først bestille, når alt passer.",
    },
    {
      q: "Hvad hvis myndigheden alligevel afviser fotoet?",
      a: "Så får du et nyt sæt gratis. Skriv til os inden for 30 dage efter levering og tag et nyt foto; vi printer og sender det uden omkostninger. Garantien gælder fotos, der er taget efter kravene og bruges til det dokument, de er taget til.",
    },
    {
      q: "Kan jeg også tage et foto af mit barn eller en baby?",
      a: "Ja, men kilden, vi bruger, nævner ikke særlige regler for børn, så fotoet skal opfylde de samme krav. Læg en baby på et ensfarvet lyst tæppe og tag billedet ovenfra. Den endelige vurdering ligger hos myndigheden.",
    },
    {
      q: "Hvornår betaler jeg?",
      a: "Først når du har set det kontrollerede foto. Det er gratis at prøve og uden konto. Betalingsmåderne afhænger af leveringslandet, og du ser dem på betalingssiden.",
    },
    {
      q: "Hvor hurtigt får jeg mine pasfotos?",
      a: "Vi sender din bestilling til trykkeriet inden for 1 hverdag. I Holland er den som regel i postkassen efter 2 til 3 hverdage. Til andre lande tager det længere tid.",
    },
    {
      q: "Hvilket papir printer I på?",
      a: "På fotopapir af god kvalitet med mindst 400 dpi. Du får et ark på 10 x 15 cm med seks pasfotos på 35 x 45 mm og skæremærker. Klip fotoene ud præcist langs mærkerne.",
    },
    {
      q: "Hvad sker der med mit foto?",
      a: "Vi bruger det kun til at lave dine pasfotos. Uden bestilling sletter vi det automatisk inden for 24 timer, med bestilling 30 dage efter afsendelsen. Vi bruger aldrig fotos til reklame eller til at træne AI.",
    },
    {
      q: "Kan jeg få fotoet digitalt?",
      a: "Du kan tilføje en fil på e-mail til din bestilling. Ifølge borger.dk skal fotoet til et dansk pas dog være printet på fotopapir (ikke på USB), så filen er mest til andre formål.",
    },
  ],
  faqPage: { eyebrow: "Hjælp", title: "Ofte stillede spørgsmål", sub: "Find dit svar eller bladr gennem emnerne." },
  guides: (f, s) => {
    const h = s.headHeightMm.value;
    return [
      {
        title: "Pasfoto til dansk pas: kravene",
        description: "Format, baggrund, hovedhøjde, briller, hovedbeklædning og papir: kravene til et pasfoto til dansk pas.",
        intro:
          "Overblikket bygger på borger.dk og Københavns Kommune. Kravene kan ændre sig, så tjek den aktuelle version i kilderne nederst på siden, før du ansøger.",
        sections: [
          {
            heading: "Format og baggrund",
            bullets: [
              `Foto på ${s.photoMm.value.width} x ${s.photoMm.value.height} mm`,
              "Lys baggrund, uden skygge eller mønster",
              "Printet på fotopapir af god kvalitet (ikke på USB)",
            ],
          },
          {
            heading: "Ansigt og hoved",
            bullets: [
              `Hovedet er ${f(h.min)} til ${f(h.max)} mm højt, fra hage til isse`,
              "Lige forfra, begge øjne synlige, mund lukket",
            ],
          },
          {
            heading: "Briller og hovedbeklædning",
            bullets: [
              "Briller må ikke have tonede glas eller give genskin",
              "Hovedbeklædning kun af religiøse grunde, og pande, kindben og hage skal være synlige",
            ],
          },
        ],
      },
      {
        title: "Sådan tager du pasfoto med telefonen",
        description: "Lys, baggrund, kropsholdning og briller: sådan tager du et foto derhjemme, der består kontrollen.",
        intro: "De fleste afviste hjemmefotos har det samme problem: forkert lys eller forkert baggrund. Disse tips løser næsten alt.",
        sections: [
          {
            heading: "Baggrund",
            bullets: [
              "Stil dig omkring en meter foran en lys, ensfarvet væg. Hvid eller lysegrå duer, den behøver ikke være helt hvid",
              "Ingen døre, lister, mønstre eller møbler bag dig",
              "Gå lidt væk fra væggen, så du ikke kaster skygge på den",
            ],
          },
          {
            heading: "Lys",
            bullets: [
              "Vend ansigtet mod et vindue med dagslys, eller sæt en lampe bag telefonen",
              "Undgå skarpt sollys og lys fra kun én side",
              "Ingen blitz: den giver genskin og røde øjne",
            ],
          },
          {
            heading: "Kropsholdning og telefon",
            bullets: [
              "Telefonen i øjenhøjde, helst på et stativ eller holdt af en anden",
              "Hovedet lige, skuldrene lige, blikket i kameraet",
              "Mund lukket, neutralt udtryk",
              "Tør kameralinsen af først",
            ],
          },
          {
            heading: "Briller og hår",
            bullets: ["Mod genskin i brilleglas: vip telefonen lidt, eller tag brillerne af", "Håret må ikke dække øjnene"],
          },
        ],
      },
    ];
  },
  guideUi: {
    eyebrow: "Forklaringer og tips",
    title: "Guides om pasfoto",
    sub: "Hvad kravene er, og hvordan du opfylder dem.",
    read: "Læs guiden →",
    breadcrumb: "Guides",
    updated: (d) => `Opdateret ${d}`,
    related: "Læs også",
    sources: "Kilder",
    startBefore: "Klar til at komme i gang? ",
    startLink: "Tag dit pasfoto derhjemme",
    startMid: " og se først ",
    pricesLink: "priserne",
    startAfter: ".",
  },
  pages: {
    shipping: {
      title: "Forsendelse og leveringstid",
      intro: "Forsendelsen er gratis. Vi sender din bestilling til trykkeriet inden for 1 hverdag efter betalingen.",
      items: ["Holland: som regel i postkassen inden for 2 til 3 hverdage.", "Belgien og Tyskland: som regel inden for 3 til 6 hverdage.", "Italien, Polen, Østrig og Danmark: længere; skriv til os, hvis det haster."],
      text: "Dine pasfotos sendes i en stiv kuvert, der passer i postkassen. Efter afsendelsen får du en e-mail (indtil videre på hollandsk).",
      late: "Er din bestilling ikke kommet efter 7 hverdage? Skriv til os, så sender vi et nyt sæt.",
    },
    guarantee: {
      title: "Garanti ved afvisning",
      intro: "Afviser myndigheden dit foto, får du et nyt sæt gratis. Sådan virker det:",
      steps: (email) => [
        `Skriv til os inden for 30 dage efter levering på ${email} med dit ordrenummer og årsagen til afvisningen.`,
        "Tag et nyt foto på vores side; du får et link, så du ikke betaler igen.",
        "Vi printer og sender det nye sæt uden omkostninger.",
      ],
      notTitle: "Hvornår gælder garantien ikke?",
      notItems: [
        "Hvis fotoet bruges til et dokument, det ikke er egnet til.",
        "Hvis fotoet er for gammelt efter myndighedens regler, da du ansøger.",
        "Hvis fotoet er beskadiget eller klippet uden for skæremærkerne.",
      ],
    },
    contact: {
      title: "Kontakt",
      intro: (email) => `Spørgsmål om bestilling, foto eller garanti? Skriv til os på ${email}. Vi svarer på hverdage inden for 1 hverdag.`,
      sendTitle: "Det hjælper os at få med",
      send: ["Dit ordrenummer (står i bekræftelsesmailen).", "Ved afvisning fra myndigheden: den årsag, medarbejderen gav."],
      companyTitle: "Virksomhedsoplysninger",
      company: (brand, legal) => `${brand} er en tjeneste fra ${legal}.`,
      kvk: "KvK-nummer",
      vat: "Moms-id",
      email: "E-mail",
      langNote: "Du kan skrive til os på dansk, engelsk eller hollandsk.",
    },
    cookies: {
      title: "Cookies",
      text: "Denne side bruger ingen tracking- eller reklamecookies. I din browser gemmer vi kun, hvilke godkendte fotos du vil bestille, så du ikke mister dem. Det slettes efter bestillingen.",
    },
  },
  legal: {
    notice: "Dette er et resumé på dansk. Kun den hollandske version er gældende; den er stadig et udkast og er ikke juridisk gennemgået.",
    readDutch: "Læs den fulde tekst på hollandsk",
    terms: {
      title: "Vilkår (resumé)",
      points: [
        "Tjenesten leveres af Horsman Engineering (KvK 42192111). Vi laver pasfotos af kundernes egne fotos, printer og leverer dem.",
        "Den automatiske kontrol mindsker risikoen for afvisning, men afgørelsen ligger hos myndigheden. Derfor tilbyder vi en garanti ved afvisning.",
        "Alle priser er inklusive moms og forsendelse. Betalingen sker forud via Mollie.",
        "Pasfotos fremstilles efter dine specifikationer (dit eget foto). Derfor gælder der ikke 14 dages fortrydelsesret (artikel 6:230p litra f i den hollandske borgerlige lovbog). Det oplyser vi, før du betaler.",
        "Send klager til e-mailadressen på kontaktsiden. Vi svarer inden for 1 hverdag og løser sagen inden for 14 dage.",
      ],
    },
    privacy: {
      title: "Privatliv (resumé)",
      points: [
        "Vi behandler dit foto og det beskårne pasfoto og ved en bestilling navn, adresse, e-mail og betalingsoplysninger (via Mollie).",
        "Fotoet bruges kun til at tjekke, beskære og printe, på grundlag af dit udtrykkelige samtykke. Vi bruger aldrig fotos til markedsføring eller til at træne AI-modeller. Ansigtsgenkendelsen til live-vejledningen kører i din egen browser.",
        "Uden bestilling slettes fotoet inden for 24 timer. Ved en bestilling slettes foto og printark 30 dage efter afsendelsen. Ordre- og fakturaoplysninger opbevares i 7 år (lovkrav).",
        "Databehandlere: Supabase (lagring, EU), Vercel (hosting), Anthropic (automatisk fotokontrol), Mollie (betalinger) og post- og pakkeleverandører.",
        "Du kan til enhver tid bede om tidligere sletning, indsigt eller berigtigelse via adressen på kontaktsiden. Du kan også klage til den hollandske databeskyttelsesmyndighed (Autoriteit Persoonsgegevens) eller til Datatilsynet.",
      ],
    },
  },
};
