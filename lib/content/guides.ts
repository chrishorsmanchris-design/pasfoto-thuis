/**
 * Gidsen voor SEO en uitleg. Eigen teksten, gebaseerd op de officiële bronnen die per gids staan.
 * Controleer de bronnen periodiek: regels kunnen veranderen.
 */
export interface GuideSection {
  heading: string;
  paragraphs?: string[];
  bullets?: string[];
}

export interface Guide {
  slug: string;
  title: string;
  description: string;
  updated: string;
  intro: string;
  sections: GuideSection[];
  sources: { label: string; url: string }[];
}

const RIJKSOVERHEID = {
  label: "Rijksoverheid: eisen pasfoto paspoort en ID-kaart",
  url: "https://www.rijksoverheid.nl/onderwerpen/paspoort-en-identiteitskaart/eisen-pasfoto-paspoort-id-kaart",
};

export const GUIDES: Guide[] = [
  {
    slug: "pasfoto-eisen",
    title: "Pasfoto-eisen 2026: alles op een rij",
    description: "De officiële eisen voor een pasfoto voor paspoort, ID-kaart en rijbewijs: formaat, achtergrond, belichting, bril en meer.",
    updated: "2026-12-08",
    intro:
      "Een pasfoto voor een Nederlands paspoort, ID-kaart of rijbewijs, vaak een biometrische pasfoto genoemd, moet aan vaste eisen voldoen. Hieronder staan ze kort en overzichtelijk. Onze automatische controle toetst je foto op precies deze punten.",
    sections: [
      {
        heading: "Formaat en maatvoering",
        bullets: [
          "De foto is 35 mm breed en 45 mm hoog.",
          "Je gezicht is 16 tot 20 mm breed, gemeten van oor-aanzet tot oor-aanzet.",
          "Van kin tot kruin is 26 tot 30 mm; voor kinderen tot en met 10 jaar 19 tot 30 mm.",
          "Je hoofd staat in het midden van de foto.",
        ],
      },
      {
        heading: "Achtergrond en belichting",
        bullets: [
          "Effen lichtgrijs, lichtblauw of wit, zonder verloop of patroon.",
          "Genoeg contrast tussen je hoofd en de achtergrond.",
          "Gelijkmatig licht: geen schaduw op je gezicht of op de achtergrond, geen reflecties.",
        ],
      },
      {
        heading: "Houding en uitdrukking",
        bullets: [
          "Recht in de camera kijken, hoofd niet gekanteld, schouders recht.",
          "Neutrale uitdrukking met de mond dicht.",
          "Beide ogen open en goed zichtbaar.",
          "Kinderen onder de 6 jaar hoeven niet aan de eisen voor houding en uitdrukking te voldoen.",
        ],
      },
      {
        heading: "Bril, hoofdbedekking en make-up",
        bullets: [
          "Een bril mag, als je ogen goed zichtbaar zijn en de glazen helder zijn zonder reflectie.",
          "Een hoofddeksel mag alleen om religieuze of medische redenen, effen en met contrast tot de achtergrond.",
          "Make-up, een baard, piercings en tatoeages zijn toegestaan.",
        ],
      },
      {
        heading: "Afdruk en leeftijd van de foto",
        bullets: [
          "In kleur, scherp en natuurgetrouw; niet bewerkt.",
          "Afgedrukt op glad fotopapier van hoge kwaliteit, minimaal 400 dpi.",
          "Niet ouder dan 6 maanden bij je aanvraag.",
        ],
      },
    ],
    sources: [RIJKSOVERHEID],
  },
  {
    slug: "pasfoto-paspoort",
    title: "Pasfoto voor je paspoort",
    description: "Zo maak je thuis een goede pasfoto voor je Nederlandse paspoort, en zo voorkom je afkeuring aan de balie.",
    updated: "2026-12-08",
    intro:
      "Bij het aanvragen van een paspoort neem je zelf een geprinte pasfoto mee naar de gemeente. Die foto mag je thuis maken, zolang hij aan de officiële eisen voldoet.",
    sections: [
      {
        heading: "Wat neem je mee naar de gemeente?",
        bullets: [
          "Een geprinte pasfoto die niet ouder is dan 6 maanden.",
          "Je huidige paspoort of ID-kaart, als je die hebt.",
          "Een betaalpas: de kosten verschillen per gemeente.",
        ],
      },
      {
        heading: "Zo maak je de foto thuis",
        bullets: [
          "Ga voor een lichte, effen muur staan, ongeveer een halve meter ervan af.",
          "Zorg voor zacht, gelijkmatig licht van voren, bijvoorbeeld voor een raam.",
          "Laat iemand anders de foto maken op ooghoogte, op ongeveer 1 tot 1,5 meter afstand.",
          "Kijk recht in de camera met een neutrale uitdrukking en je mond dicht.",
        ],
      },
      {
        heading: "Waarom foto's worden afgekeurd",
        paragraphs: [
          "De meest voorkomende redenen zijn schaduw op de achtergrond, een gekanteld hoofd, een glimlach of een verkeerde uitsnede. Onze controle wijst je hierop voordat je bestelt, en bij afkeur krijg je gratis een nieuwe set.",
        ],
      },
      {
        heading: "Wonen in het buitenland",
        paragraphs: [
          "Vraag je je paspoort aan via een ambassade of een grensgemeente, dan gelden dezelfde fotoeisen. We bezorgen ook in België en Duitsland.",
        ],
      },
    ],
    sources: [RIJKSOVERHEID],
  },
  {
    slug: "pasfoto-id-kaart",
    title: "Pasfoto voor je ID-kaart",
    description: "Voor een Nederlandse identiteitskaart gelden dezelfde fotoeisen als voor een paspoort. Zo maak je hem thuis.",
    updated: "2026-12-08",
    intro:
      "Voor een identiteitskaart gelden precies dezelfde pasfoto-eisen als voor een paspoort. Ook hier neem je een geprinte foto mee naar de gemeente.",
    sections: [
      {
        heading: "Dezelfde eisen als het paspoort",
        paragraphs: [
          "Formaat 35 x 45 mm, een effen lichte achtergrond, gelijkmatig licht en een neutrale uitdrukking. Bekijk de volledige lijst in onze gids over de pasfoto-eisen.",
        ],
      },
      {
        heading: "Paspoort en ID-kaart tegelijk?",
        paragraphs: [
          "Vraag je beide aan, dan heb je twee foto's nodig. Met één vel van zes pasfoto's heb je genoeg voor beide documenten en houd je er nog over.",
        ],
      },
    ],
    sources: [RIJKSOVERHEID],
  },
  {
    slug: "pasfoto-rijbewijs",
    title: "Pasfoto voor je rijbewijs: balie of online",
    description: "Wanneer kun je een thuisgemaakte pasfoto gebruiken voor je rijbewijs, en wanneer heb je een RDW-erkende fotograaf nodig?",
    updated: "2026-12-08",
    intro:
      "Voor je rijbewijs hangt het af van hoe je verlengt. Aan het gemeenteloket neem je een geprinte pasfoto mee. Online verlengen kan alleen met een digitale foto van een RDW-erkende fotograaf of fotocabine.",
    sections: [
      {
        heading: "Verlengen aan het gemeenteloket",
        paragraphs: [
          "Je neemt een pasfoto mee die niet ouder is dan 6 maanden en voldoet aan de eisen van de Rijksoverheid. Daarvoor kun je onze pasfoto's gebruiken.",
        ],
      },
      {
        heading: "Online verlengen",
        paragraphs: [
          "Online verlengen gaat met een aanvraagcode die je krijgt bij een RDW-erkende fotograaf of fotocabine. Een thuisgemaakte foto werkt daarvoor niet. Het kabinet wil online verlengen landelijk mogelijk maken; de balie blijft daarnaast bestaan.",
        ],
      },
    ],
    sources: [
      { label: "Gemeente Den Haag: rijbewijs verlengen", url: "https://www.denhaag.nl/nl/rijbewijs/rijbewijs-verlengen/" },
      { label: "RDW: aanvraagcode bij het maken van de pasfoto", url: "https://www.rdw.nl/gemeente/nieuws/2025/aanvraagcode-dar-verandering-bij-maken-pasfoto" },
    ],
  },
  {
    slug: "pasfoto-baby-kind",
    title: "Pasfoto van je baby of kind maken",
    description: "Tips voor een goede pasfoto van een baby of jong kind, en welke eisen voor kinderen soepeler zijn.",
    updated: "2026-12-08",
    intro:
      "Ook een baby heeft een eigen paspoort of ID-kaart nodig. Voor kinderen onder de 6 jaar zijn de eisen voor houding en uitdrukking soepeler, maar de foto moet nog steeds scherp en goed belicht zijn.",
    sections: [
      {
        heading: "Zo lukt het",
        bullets: [
          "Leg je baby op een effen witte of lichtgrijze deken en fotografeer recht van boven.",
          "Zorg voor daglicht en voorkom schaduw van jezelf.",
          "Ondersteun je je kind? Houd je hand buiten beeld, bijvoorbeeld onder de kleding.",
          "De ogen moeten open zijn; probeer het op een moment dat je kind wakker en rustig is.",
        ],
      },
      {
        heading: "Let op bij de IND",
        paragraphs: [
          "Voor een IND-aanvraag van een kind jonger dan 2 jaar vraagt de IND een foto van een fotograaf. Daarvoor zijn onze pasfoto's niet geschikt.",
        ],
      },
    ],
    sources: [RIJKSOVERHEID, { label: "IND: afspraak biometrie", url: "https://ind.nl/nl/biometrie" }],
  },
  {
    slug: "pasfoto-thuis-fotograaf-of-hokje",
    title: "Pasfoto thuis, bij de fotograaf of in een hokje?",
    description: "Een eerlijke vergelijking van de drie manieren om aan een pasfoto te komen: prijs, tijd, gemak en zekerheid.",
    updated: "2026-12-08",
    intro:
      "Een pasfoto kost bij een fotograaf of in een fotohokje meestal 10 tot 15 euro. Thuis maken is goedkoper en je kunt zo vaak proberen als je wilt, maar je moet zelf voor een goede achtergrond en goed licht zorgen.",
    sections: [
      {
        heading: "Thuis",
        bullets: ["Geen afspraak of reistijd.", "Onbeperkt opnieuw proberen.", "Je wacht 2 tot 3 werkdagen op de post."],
      },
      {
        heading: "Fotograaf",
        bullets: ["Professioneel licht en advies.", "Je hebt de foto meteen.", "Duurder en je moet erheen."],
      },
      {
        heading: "Fotohokje",
        bullets: ["Snel als er een in de buurt is.", "Geen controle of advies.", "Steeds minder hokjes in gemeentehuizen."],
      },
    ],
    sources: [RIJKSOVERHEID],
  },
  {
    slug: "pasfoto-afgekeurd",
    title: "Pasfoto afgekeurd door de gemeente? Dit kun je doen",
    description: "Waarom een pasfoto wordt afgekeurd voor paspoort of ID-kaart, hoe je het voorkomt en wat je daarna doet.",
    updated: "2026-12-14",
    intro:
      "De medewerker van de gemeente beoordeelt je pasfoto bij de aanvraag. Voldoet hij niet aan de eisen van de Rijksoverheid, dan heb je een nieuwe foto nodig. De meeste afkeuringen zijn te voorkomen.",
    sections: [
      {
        heading: "De meest voorkomende redenen",
        bullets: [
          "Schaduw op de achtergrond of op je gezicht.",
          "Een gekanteld hoofd of scheve schouders; je moet recht in de camera kijken.",
          "Een glimlach, of een open mond; de uitdrukking moet neutraal zijn met de mond dicht.",
          "Een verkeerde uitsnede: het gezicht is 16 tot 20 mm breed en staat in het midden van de 35 x 45 mm foto.",
          "Een onscherpe of te donkere foto, of een foto die is bewerkt.",
          "Reflectie in de brillenglazen of ogen die niet goed zichtbaar zijn.",
          "Een foto die ouder is dan 6 maanden.",
        ],
      },
      {
        heading: "Wat doe je na een afkeuring?",
        paragraphs: [
          "Vraag de medewerker waarom de foto is afgekeurd en maak een nieuwe foto waarin je dat punt verbetert.",
          "Heb je je foto bij ons besteld en keurt de gemeente hem toch af? Mail ons binnen 30 dagen na levering met je bestelnummer en de reden van afkeur. Je krijgt dan gratis een nieuwe set. Zie de pagina Afkeurgarantie voor de voorwaarden.",
        ],
      },
      {
        heading: "Zo voorkom je afkeuring",
        bullets: [
          "Controleer je foto op alle eisen voordat je hem laat afdrukken; onze gratis controle doet dat in een paar seconden.",
          "Maak meerdere foto's en kies de scherpste.",
          "Print op glad fotopapier van hoge kwaliteit, minimaal 400 dpi.",
        ],
      },
    ],
    sources: [RIJKSOVERHEID],
  },
  {
    slug: "pasfoto-achtergrond",
    title: "Welke achtergrond voor je pasfoto? Kleur en regels",
    description: "Welke kleur achtergrond mag voor een pasfoto voor paspoort en ID-kaart, en hoe voorkom je schaduw en verloop?",
    updated: "2026-12-14",
    intro:
      "De achtergrond is een van de punten waarop thuisgemaakte pasfoto's het vaakst worden afgekeurd. Dit zijn de regels en zo regel je het thuis.",
    sections: [
      {
        heading: "Welke kleur mag de achtergrond hebben?",
        bullets: [
          "Effen lichtgrijs, lichtblauw of wit.",
          "Zonder verloop, patroon of structuur.",
          "Met genoeg contrast tussen je hoofd en de achtergrond. Draag dus geen kleding of haar dat in de achtergrond overgaat.",
        ],
      },
      {
        heading: "Zo vermijd je schaduw op de achtergrond",
        bullets: [
          "Ga ongeveer een halve meter van de muur af staan, zodat je schaduw er niet op valt.",
          "Zorg voor zacht, gelijkmatig licht van voren, bijvoorbeeld voor een raam.",
          "Gebruik geen flits recht van voren als die een harde schaduw achter je maakt.",
          "Kijk op de foto of er geen vlekken, plooien of lampreflecties op de muur zitten.",
        ],
      },
      {
        heading: "Geen lichte muur?",
        paragraphs: [
          "Hang een effen wit laken of een groot stuk effen wit karton achter je. Strijk het glad en zorg dat er geen plooien of schaduwen in zitten. Onze controle meldt als de achtergrond niet effen genoeg is, voordat je betaalt.",
        ],
      },
    ],
    sources: [RIJKSOVERHEID],
  },
  {
    slug: "pasfoto-bril-hoofddeksel",
    title: "Pasfoto met bril of hoofddeksel: wat mag?",
    description: "Mag je een bril of hoofddeksel dragen op je pasfoto voor paspoort of ID-kaart? De regels en tips om reflectie te voorkomen.",
    updated: "2026-12-14",
    intro:
      "Draag je een bril of hoofddeksel? Dan gelden er een paar extra regels voor je pasfoto. Hieronder staat wat mag en hoe je problemen voorkomt.",
    sections: [
      {
        heading: "Een bril op je pasfoto",
        bullets: [
          "Een bril mag, als je ogen goed zichtbaar zijn.",
          "De glazen moeten helder zijn en mogen geen reflectie hebben.",
          "Het montuur mag je ogen niet bedekken.",
        ],
      },
      {
        heading: "Zo voorkom je reflectie in je bril",
        bullets: [
          "Kantel je bril iets naar beneden, of laat de lamp en het raam iets hoger of lager staan zodat het licht niet terugkaatst.",
          "Maak meerdere foto's vanuit een iets andere hoek van het licht en kies de foto zonder reflectie.",
          "Lukt het niet? Neem de bril kort af voor de foto, als dat voor jou prettig is. Dat mag.",
        ],
      },
      {
        heading: "Hoofddeksel op je pasfoto",
        paragraphs: [
          "Een hoofddeksel mag alleen om religieuze of medische redenen. Het moet effen zijn, met contrast tot de achtergrond, en je gezicht moet volledig zichtbaar zijn.",
        ],
      },
      {
        heading: "Make-up, baard en piercings",
        paragraphs: ["Make-up, een baard, piercings en tatoeages zijn toegestaan."],
      },
    ],
    sources: [RIJKSOVERHEID],
  },
  {
    slug: "pasfoto-formaat",
    title: "Pasfoto formaat: 35 x 45 mm en de maten van je gezicht",
    description: "Het officiële formaat van een pasfoto voor paspoort en ID-kaart: 35 x 45 mm, de maten van je gezicht en de afdruk.",
    updated: "2026-12-14",
    intro:
      "Een pasfoto voor een Nederlands paspoort of ID-kaart is 35 mm breed en 45 mm hoog. Ook de maat van je gezicht op de foto is voorgeschreven. Zo meet je het na.",
    sections: [
      {
        heading: "Het formaat in een oogopslag",
        bullets: [
          "De foto is 35 mm breed en 45 mm hoog.",
          "Je gezicht is 16 tot 20 mm breed, gemeten van oor-aanzet tot oor-aanzet.",
          "Van kin tot kruin is 26 tot 30 mm; voor kinderen tot en met 10 jaar 19 tot 30 mm.",
          "Je hoofd staat in het midden van de foto.",
        ],
      },
      {
        heading: "De afdruk",
        bullets: [
          "Afgedrukt op glad fotopapier van hoge kwaliteit, minimaal 400 dpi.",
          "In kleur, scherp en niet bewerkt.",
          "Niet ouder dan 6 maanden bij je aanvraag.",
        ],
      },
      {
        heading: "Zo krijg je het formaat goed",
        paragraphs: [
          "Zelf bijsnijden op de millimeter is lastig. Een kleine afwijking in de uitsnede is een veelvoorkomende reden voor afkeuring. Bij ons snijden we je foto bij op 35 x 45 mm en printen we hem op een vel van 10 x 15 cm met zes pasfoto's en snijtekens.",
        ],
      },
    ],
    sources: [RIJKSOVERHEID],
  },
  {
    slug: "pasfoto-gemeente-checklist",
    title: "Pasfoto meenemen naar de gemeente: checklist",
    description: "Wat neem je mee als je een paspoort of ID-kaart aanvraagt? Een korte checklist, inclusief de pasfoto.",
    updated: "2026-12-14",
    intro:
      "Een paspoort of ID-kaart aanvraag je bij de gemeente. Met een goede voorbereiding ben je in een paar minuten klaar. Dit neem je mee.",
    sections: [
      {
        heading: "De checklist",
        bullets: [
          "Een geprinte pasfoto die niet ouder is dan 6 maanden en aan de eisen voldoet.",
          "Je huidige paspoort of ID-kaart, als je die hebt.",
          "Een betaalpas: de kosten verschillen per gemeente.",
        ],
      },
      {
        heading: "De pasfoto",
        paragraphs: [
          "Je mag de foto thuis laten maken, zolang hij aan de officiële eisen voldoet. Bekijk de volledige lijst in onze gids over de pasfoto-eisen. Vraag je een paspoort en een ID-kaart tegelijk aan, dan heb je twee foto's nodig. Een vel met zes pasfoto's is dan ruim genoeg.",
        ],
      },
      {
        heading: "Controleer vooraf",
        paragraphs: [
          "Een afgekeurde foto kost je een extra bezoek aan het gemeenteloket. Onze controle toetst je foto op de eisen voordat je bestelt, en bij afkeur krijg je gratis een nieuwe set.",
        ],
      },
    ],
    sources: [RIJKSOVERHEID],
  },
  {
    slug: "pasfoto-maken-met-telefoon",
    title: "Pasfoto maken met je telefoon: zo doe je het",
    description: "Een goede pasfoto thuis maken met je smartphone: afstand, hoogte, licht en achtergrond.",
    updated: "2026-12-14",
    intro:
      "Een moderne telefooncamera is goed genoeg voor een pasfoto, als je hem goed gebruikt. Het gaat vooral om de opstelling.",
    sections: [
      {
        heading: "Zo zet je het op",
        bullets: [
          "Laat iemand anders de foto maken, op ooghoogte, op ongeveer 1 tot 1,5 meter afstand.",
          "Houd de telefoon recht en staand, zonder te kantelen.",
          "Sta voor een lichte, effen muur, ongeveer een halve meter ervan af.",
          "Kijk recht in de camera met een neutrale uitdrukking en je mond dicht.",
        ],
      },
      {
        heading: "Liever geen selfie",
        paragraphs: [
          "Bij een selfie hou je de camera dicht bij je gezicht en meestal te hoog of te laag. Dat geeft een vertekend beeld en een scheef hoofd, en dat zijn veelvoorkomende redenen voor afkeuring.",
        ],
      },
      {
        heading: "Daarna",
        paragraphs: [
          "Upload de foto bij ons. We controleren hem op de eisen en snijden hem bij op 35 x 45 mm. De foto zelf bewerken we niet.",
        ],
      },
    ],
    sources: [RIJKSOVERHEID],
  },
  {
    slug: "pasfoto-licht-schaduw",
    title: "Licht en schaduw bij een pasfoto thuis",
    description: "Zo zorg je thuis voor gelijkmatig licht zonder schaduw op je gezicht of de achtergrond.",
    updated: "2026-12-14",
    intro:
      "Schaduw op de achtergrond en ongelijk licht op je gezicht horen bij de meest voorkomende redenen dat een pasfoto wordt afgekeurd. Met een paar simpele aanpassingen voorkom je dat.",
    sections: [
      {
        heading: "Zorg voor gelijkmatig licht",
        bullets: [
          "Zorg voor zacht, gelijkmatig licht van voren, bijvoorbeeld voor een raam.",
          "Voorkom schaduw op je gezicht, bijvoorbeeld van een pet, haar of een lamp die van opzij schijnt.",
          "Voorkom felle reflecties op je huid.",
        ],
      },
      {
        heading: "Voorkom schaduw op de achtergrond",
        bullets: [
          "Ga voor een lichte, effen muur staan, ongeveer een halve meter ervan af.",
          "Sta je te dicht bij de muur, dan krijg je sneller een schaduw erachter.",
        ],
      },
      {
        heading: "Controleer het resultaat",
        paragraphs: [
          "Kijk of je gezicht overal even helder is en of er geen schaduwrand achter je hoofd zit. Onze controle wijst je op problemen voordat je bestelt.",
        ],
      },
    ],
    sources: [RIJKSOVERHEID],
  },
  {
    slug: "pasfoto-hoe-oud",
    title: "Hoe oud mag een pasfoto zijn?",
    description: "Een pasfoto voor je paspoort of ID-kaart mag niet ouder zijn dan 6 maanden. Dit moet je weten.",
    updated: "2026-12-14",
    intro:
      "Voor een paspoort of ID-kaart mag je pasfoto niet ouder zijn dan 6 maanden op het moment van je aanvraag. Zo houd je daar rekening mee.",
    sections: [
      {
        heading: "De regel",
        paragraphs: [
          "De foto moet recent zijn en op je lijken. Een foto die ouder is dan 6 maanden wordt niet geaccepteerd.",
        ],
      },
      {
        heading: "Praktisch",
        bullets: [
          "Laat de foto niet te lang liggen voordat je een afspraak maakt.",
          "Verandert je uiterlijk sterk, bijvoorbeeld door een ander kapsel of baard, laat dan een nieuwe foto maken.",
        ],
      },
    ],
    sources: [RIJKSOVERHEID],
  },
];

export const getGuide = (slug: string) => GUIDES.find((g) => g.slug === slug);
