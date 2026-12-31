/**
 * Gidsen voor SEO en uitleg. Eigen teksten, gebaseerd op de officiële bronnen die per gids staan.
 * Controleer de bronnen periodiek: regels kunnen veranderen.
 */
import { COUNTRIES, EUROPE_SCAN, type ScanVerdict } from "@/lib/countries";

export interface GuideSection {
  heading: string;
  paragraphs?: string[];
  bullets?: string[];
}

export interface Guide {
  slug: string;
  title: string;
  /** Kortere titel voor zoekresultaten; zonder deze waarde gebruiken we title. */
  metaTitle?: string;
  description: string;
  updated: string;
  intro: string;
  sections: GuideSection[];
  sources: { label: string; url: string }[];
  /** Slugs van gidsen die we expliciet onder "Lees ook" tonen; anders de volgende drie in de lijst. */
  related?: string[];
}

const RIJKSOVERHEID = {
  label: "Rijksoverheid: eisen pasfoto paspoort en ID-kaart",
  url: "https://www.rijksoverheid.nl/onderwerpen/paspoort-en-identiteitskaart/eisen-pasfoto-paspoort-id-kaart",
};


/** Interne opmerkingen uit de scan horen niet op de openbare pagina. */
const clean = (reason: string) => reason.replace(/\.? ?Buiten EU: douane/, "").replace(/; kans voor een digitaal product/, "");

const scanBullets = (verdict: ScanVerdict) =>
  EUROPE_SCAN.filter((c) => c.verdict === verdict).map((c) => `${c.name}: ${clean(c.reason)}${c.confirmed ? "" : " (niet officieel bevestigd)"}.`);

const compareBullets = (code: "NL" | "PL" | "IT") => {
  const c = COUNTRIES[code];
  const bg = c.backgrounds.value.join(", ");
  return `${c.name}: ${c.photoMm.value.width} x ${c.photoMm.value.height} mm, achtergrond ${bg}, foto niet ouder dan ${c.maxAgeMonths.value} maanden. ${c.expression.value}.`;
};

export const GUIDES: Guide[] = [
  {
    slug: "pasfoto-eisen",
    title: "Pasfoto-eisen 2026: de regels op een rij (paspoort, ID-kaart)",
    metaTitle: "Pasfoto-eisen 2026 voor paspoort en ID-kaart",
    description: "Alle officiële eisen voor een pasfoto in 2026: formaat 35 x 45 mm, achtergrond, licht, bril en uitdrukking. Check je foto gratis voordat je bestelt.",
    updated: "2026-12-17",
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
      {
        heading: "Veelgestelde vragen over de eisen",
        paragraphs: [
          "**Mag ik mijn pasfoto zelf maken?** Ja, zolang de foto aan alle eisen voldoet en geprint is op fotopapier. Hoe je dat aanpakt lees je in [pasfoto maken met je telefoon](/gids/pasfoto-maken-met-telefoon).",
          "**Welke achtergrondkleur is goed?** Effen lichtgrijs, lichtblauw of wit. Meer daarover staat in [welke achtergrond voor je pasfoto](/gids/pasfoto-achtergrond).",
          "**Mag ik met een bril of hoofddeksel op de foto?** Dat kan onder voorwaarden: zie [pasfoto met bril of hoofddeksel](/gids/pasfoto-bril-hoofddeksel).",
          "**Mag ik lachen?** Nee, de uitdrukking is neutraal met de mond dicht. Lees [lachen op een pasfoto](/gids/pasfoto-lachen-gezichtsuitdrukking).",
          "**Hoe oud mag de foto zijn?** Niet ouder dan 6 maanden. Zie [hoe oud mag een pasfoto zijn](/gids/pasfoto-hoe-oud).",
          "**Hoe groot moet mijn gezicht zijn?** De maten staan in [pasfoto formaat](/gids/pasfoto-formaat).",
          "**Wat als mijn foto toch wordt afgekeurd?** Lees [pasfoto afgekeurd door de gemeente](/gids/pasfoto-afgekeurd). Bij ons krijg je dan gratis een nieuwe set.",
        ],
      },
    ],
    sources: [RIJKSOVERHEID],
  },
  {
    slug: "pasfoto-paspoort",
    title: "Pasfoto voor je paspoort: eisen en thuis maken",
    description: "Zo maak je thuis een pasfoto voor je Nederlandse paspoort die de gemeente goedkeurt. Eisen, kosten en tips, met gratis controle vooraf.",
    updated: "2026-12-17",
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
          "De meest voorkomende redenen zijn schaduw op de achtergrond, een gekanteld hoofd, een glimlach of een verkeerde uitsnede. [Onze gratis controle](/maken) wijst je hierop voordat je bestelt, en bij afkeur krijg je gratis een nieuwe set. Lees ook [wat je kunt doen als je pasfoto is afgekeurd](/gids/pasfoto-afgekeurd).",
        ],
      },
      {
        heading: "Hoe lang is je paspoort geldig?",
        paragraphs: [
          "Voor volwassenen geldt 10 jaar en voor kinderen onder de 18 jaar 5 jaar. Een nieuw paspoort vraag je aan bij de gemeente, met een nieuwe pasfoto. Meer staat in [hoe lang een paspoort geldig is](/gids/paspoort-geldigheid-nieuwe-pasfoto).",
        ],
      },
      {
        heading: "Wat kost een pasfoto voor je paspoort?",
        paragraphs: [
          "Bij ons krijg je een vel van zes pasfoto's voor €9,95, gecontroleerd op de eisen en bezorgd in je brievenbus. Bekijk de [prijzen](/#prijzen) of [maak je pasfoto thuis](/maken). Daarnaast betaal je zelf de aanvraagkosten van het paspoort bij de gemeente, en die verschillen per gemeente.",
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
    title: "Pasfoto voor je ID-kaart: eisen, kosten en thuis maken",
    metaTitle: "Pasfoto ID-kaart: eisen, kosten en thuis maken",
    description: "Pasfoto voor je Nederlandse ID-kaart: dezelfde eisen als bij een paspoort. Zo maak je hem thuis met je telefoon, gratis gecontroleerd, vanaf €9,95 bezorgd.",
    updated: "2026-12-17",
    intro:
      "Voor een identiteitskaart gelden precies dezelfde pasfoto-eisen als voor een paspoort. Ook hier neem je een geprinte foto mee naar de gemeente.",
    sections: [
      {
        heading: "Dezelfde eisen als het paspoort",
        paragraphs: [
          "Formaat 35 x 45 mm, een effen lichte achtergrond, gelijkmatig licht en een neutrale uitdrukking. Bekijk de volledige lijst in [onze gids over de pasfoto-eisen](/gids/pasfoto-eisen).",
        ],
      },
      {
        heading: "Paspoort en ID-kaart tegelijk?",
        paragraphs: [
          "Vraag je beide aan, dan heb je twee foto's nodig. Met één vel van zes pasfoto's heb je genoeg voor beide documenten en houd je er nog over. Meer over de aanvraag staat in [de gids over de pasfoto voor je paspoort](/gids/pasfoto-paspoort).",
        ],
      },
      {
        heading: "Wat neem je mee naar de gemeente?",
        bullets: [
          "Een geprinte pasfoto die niet ouder is dan 6 maanden en aan de eisen voldoet.",
          "Je huidige ID-kaart of paspoort, als je die hebt.",
          "Een betaalpas: de kosten verschillen per gemeente.",
        ],
      },
      {
        heading: "Zo maak je de foto thuis",
        paragraphs: [
          "Ga voor een lichte, effen muur staan met zacht licht van voren en laat iemand anders de foto maken op ooghoogte. Stap voor stap staat het in [pasfoto maken met je telefoon](/gids/pasfoto-maken-met-telefoon). Let vooral op [licht en schaduw](/gids/pasfoto-licht-schaduw) en op [een effen achtergrond](/gids/pasfoto-achtergrond).",
        ],
      },
      {
        heading: "Hoe lang is een ID-kaart geldig?",
        paragraphs: [
          "Voor volwassenen geldt 10 jaar en voor kinderen onder de 18 jaar 5 jaar. Je verlengt de kaart niet, je vraagt een nieuwe aan met een nieuwe foto. Lees [wanneer je een nieuwe pasfoto nodig hebt](/gids/paspoort-geldigheid-nieuwe-pasfoto).",
        ],
      },
      {
        heading: "Bril, hoofddeksel of kind?",
        paragraphs: [
          "Draag je een bril of hoofddeksel, lees dan [wat mag met een bril of hoofddeksel](/gids/pasfoto-bril-hoofddeksel). Heb je een baby of kind, zie dan [een pasfoto van je baby of kind](/gids/pasfoto-baby-kind).",
        ],
      },
    ],
    sources: [RIJKSOVERHEID],
  },
  {
    slug: "pasfoto-rijbewijs",
    title: "Pasfoto voor je rijbewijs: eisen, balie of online",
    metaTitle: "Pasfoto rijbewijs: eisen, balie of online",
    description: "De eisen aan een pasfoto voor je rijbewijs. Wanneer kun je een thuisgemaakte pasfoto gebruiken, en wanneer heb je een RDW-erkende fotograaf nodig?",
    updated: "2026-12-17",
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
      {
        heading: "Welke manier past bij jou?",
        bullets: [
          "Aan het loket: een geprinte pasfoto die je thuis kunt laten maken, niet ouder dan 6 maanden.",
          "Online: een aanvraagcode van een RDW-erkende fotograaf of fotocabine, dus geen thuisgemaakte foto.",
          "Twijfel je? Check bij je gemeente of je een afspraak aan het loket kunt maken en welke foto ze vragen.",
        ],
      },
      {
        heading: "Welke eisen gelden voor de foto?",
        paragraphs: [
          "Voor een pasfoto aan het loket gelden dezelfde eisen als voor een paspoort: 35 x 45 mm, effen lichte achtergrond, gelijkmatig licht en een neutrale uitdrukking. Zie de volledige lijst in [onze gids over de pasfoto-eisen](/gids/pasfoto-eisen). [Onze gratis controle](/maken) toetst je foto daarop voordat je bestelt.",
        ],
      },
      {
        heading: "Wat neem je mee naar de gemeente?",
        paragraphs: [
          "Neem je geprinte pasfoto en je huidige rijbewijs mee. Een checklist voor de aanvraag van andere documenten staat in [pasfoto meenemen naar de gemeente](/gids/pasfoto-gemeente-checklist).",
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
    title: "Pasfoto van je baby of kind maken: tips en eisen",
    metaTitle: "Pasfoto baby of kind maken: tips en eisen",
    description: "Zo maak je thuis een goede pasfoto van je baby of kind voor een paspoort of ID-kaart. Met de soepelere eisen onder 6 jaar, praktische tips en wat de gemeente controleert.",
    updated: "2026-12-17",
    intro:
      "Ook een baby heeft een eigen paspoort of ID-kaart nodig om naar het buitenland te reizen. Een stilzittende baby fotograferen lijkt onmogelijk, maar voor jonge kinderen zijn de eisen soepeler en met een paar trucs lukt het thuis. Heb je eerst de algemene regels nodig? Lees dan [de pasfoto-eisen op een rij](/gids/pasfoto-eisen).",
    sections: [
      {
        heading: "Welke eisen zijn soepeler voor kinderen?",
        paragraphs: [
          "Kinderen onder de 6 jaar hoeven niet aan de eisen voor houding en uitdrukking te voldoen. Een baby met open ogen is dus prima. De foto moet nog wel scherp, goed belicht en recent zijn.",
          "Voor kinderen tot en met 10 jaar is ook de afstand van kin tot kruin ruimer: 19 tot 30 mm, tegenover 26 tot 30 mm bij volwassenen. De foto is net als bij volwassenen 35 x 45 mm. Meer over de maten lees je in [het formaat van een pasfoto](/gids/pasfoto-formaat).",
        ],
      },
      {
        heading: "Zo maak je de foto stap voor stap",
        bullets: [
          "Leg je baby op een effen witte of lichtgrijze deken en fotografeer recht van boven.",
          "Zorg voor daglicht en voorkom schaduw van jezelf of de telefoon. Zie ook [licht en schaduw bij een pasfoto](/gids/pasfoto-licht-schaduw).",
          "Ondersteun je je kind? Houd je hand buiten beeld, bijvoorbeeld onder de kleding.",
          "Kies een moment waarop je kind wakker, gevoerd en rustig is, en maak meerdere foto's achter elkaar.",
          "Houd de telefoon op ooghoogte van je kind en kijk of het hoofd recht in beeld staat.",
          "Kies daarna de scherpste foto met open ogen. Het precieze stappenplan staat in [een pasfoto maken met je telefoon](/gids/pasfoto-maken-met-telefoon).",
        ],
      },
      {
        heading: "Dingen die vaak misgaan",
        bullets: [
          "Een speen, knuffel of hand die in beeld staat.",
          "Schaduw van een kinderstoel, een opgeheven arm of je eigen hoofd.",
          "Een gekleurde of gevouwen deken waardoor de achtergrond niet egaal is. Meer over de achtergrond lees je bij [de achtergrond van een pasfoto](/gids/pasfoto-achtergrond).",
          "Een onscherpe foto omdat je kind net bewoog. Neem liever tien foto's dan een.",
          "Een foto die te oud is. Een kind verandert snel, dus maak hem pas kort voor de aanvraag.",
        ],
      },
      {
        heading: "Hoe lang is het document geldig?",
        paragraphs: [
          "Voor kinderen onder de 18 jaar is een paspoort of ID-kaart 5 jaar geldig, tegenover 10 jaar voor volwassenen. Kinderen hebben dus vaker een nieuwe foto nodig. Lees [hoe lang een paspoort geldig is](/gids/paspoort-geldigheid-nieuwe-pasfoto).",
        ],
      },
      {
        heading: "Controleer je foto voor je hem laat afdrukken",
        paragraphs: [
          "Een afgekeurde foto kost tijd, en bij een baby is een tweede poging lastig. Je kunt je [pasfoto laten controleren en bijsnijden op 35 x 45 mm](/maken), zodat je meteen ziet wat nog beter kan. Wordt je foto toch afgekeurd, lees dan [wat je doet bij een afgekeurde pasfoto](/gids/pasfoto-afgekeurd).",
        ],
      },
      {
        heading: "Let op bij de IND",
        paragraphs: [
          "Voor een IND-aanvraag van een kind jonger dan 2 jaar vraagt de IND een foto van een fotograaf. Daarvoor zijn onze pasfoto's niet geschikt. Voor een Nederlands paspoort of ID-kaart kun je thuis wel een foto maken.",
        ],
      },
    ],
    sources: [RIJKSOVERHEID, { label: "IND: afspraak biometrie", url: "https://ind.nl/nl/biometrie" }],
    related: ["pasfoto-eisen", "pasfoto-afgekeurd", "pasfoto-maken-met-telefoon"],
  },
  {
    slug: "pasfoto-thuis-fotograaf-of-hokje",
    title: "Pasfoto thuis, bij de fotograaf of in een hokje?",
    metaTitle: "Pasfoto thuis, fotograaf of hokje?",
    description: "Een eerlijke vergelijking van de drie manieren om aan een pasfoto te komen: prijs, tijd, gemak en zekerheid.",
    updated: "2026-12-31",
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
      {
        heading: "Wat kost het precies?",
        paragraphs: ["De prijzen en wat er verder meetelt staan in [wat kost een pasfoto](/gids/pasfoto-kosten)."],
      },
      {
        heading: "Wat kies je?",
        bullets: [
          "Heb je de foto vandaag nodig, dan is een fotograaf of hokje het snelst.",
          "Wil je op je eigen moment en zo vaak als nodig opnieuw proberen, bijvoorbeeld met een baby, dan is thuis handig.",
          "Lukt een effen achtergrond of gelijkmatig licht thuis niet, ga dan naar een fotograaf.",
        ],
      },
      {
        heading: "Voor elk document?",
        paragraphs: [
          "Een geprinte foto neem je mee voor een paspoort of ID-kaart. Verleng je je rijbewijs online, dan is een digitale foto van een RDW-erkende fotograaf nodig. Zie [pasfoto voor je rijbewijs](/gids/pasfoto-rijbewijs).",
        ],
      },
    ],
    sources: [RIJKSOVERHEID],
  },
  {
    slug: "pasfoto-kosten",
    title: "Wat kost een pasfoto? Thuis, fotograaf en hokje vergeleken",
    metaTitle: "Wat kost een pasfoto? Prijzen vergeleken",
    description: "Wat kost een pasfoto voor je paspoort of ID-kaart? Vergelijk thuis maken (vanaf €9,95 voor 6 foto's, bezorgd), de fotograaf en het fotohokje.",
    updated: "2026-12-17",
    intro:
      "Een pasfoto kost bij een fotograaf of in een fotohokje meestal 10 tot 15 euro. Thuis maken is goedkoper, zeker als je meerdere foto's nodig hebt. Hieronder zie je wat je betaalt en wat er verder meetelt.",
    sections: [
      {
        heading: "Wat kost een pasfoto thuis maken?",
        paragraphs: [
          "Je maakt de foto zelf, wij controleren hem op de eisen, drukken hem af en bezorgen hem. De prijzen zijn inclusief btw en verzending in Nederland.",
        ],
        bullets: [
          "Basis: 6 pasfoto's van 1 persoon voor €9,95, ongeveer €1,66 per foto.",
          "Duo: 12 pasfoto's voor 1 of 2 personen voor €13,95, ongeveer €1,16 per foto.",
          "Gezin: 24 pasfoto's voor tot 4 personen voor €22,95, ongeveer €0,96 per foto.",
        ],
      },
      {
        heading: "En bij de fotograaf of in het hokje?",
        paragraphs: [
          "Bij een fotograaf of in een fotohokje betaal je meestal 10 tot 15 euro voor een set foto's van één persoon. Voor een gezin met meerdere aanvragen loopt dat snel op, omdat je per persoon betaalt.",
        ],
      },
      {
        heading: "Wat telt nog meer mee?",
        bullets: [
          "Reistijd en een afspraak bij de fotograaf, of een hokje dat niet in de buurt staat.",
          "Een afgekeurde foto: een extra bezoek aan het gemeenteloket en een nieuwe foto. Bij ons krijg je dan gratis een nieuwe set. Lees [wat je kunt doen als je pasfoto is afgekeurd](/gids/pasfoto-afgekeurd).",
          "Vraag je een paspoort en een ID-kaart tegelijk aan, dan heb je twee foto's nodig. Een vel van zes pasfoto's is dan ruim genoeg.",
        ],
      },
      {
        heading: "Wat kost de aanvraag zelf?",
        paragraphs: [
          "De kosten van de aanvraag van een paspoort, ID-kaart of rijbewijs betaal je aan de gemeente en die verschillen per gemeente. Kijk op de website van je gemeente voor het actuele bedrag. Dat staat los van de pasfoto.",
        ],
      },
      {
        heading: "Wanneer kies je wat?",
        paragraphs: [
          "Wil je het goedkoopst en heb je tijd, dan is thuis maken de beste keuze. Wil je de foto direct meenemen of heb je een foto van een fotograaf nodig, bijvoorbeeld voor online verlengen van je rijbewijs, dan ga je naar een fotograaf. Een eerlijke vergelijking staat in [pasfoto thuis, bij de fotograaf of in een hokje](/gids/pasfoto-thuis-fotograaf-of-hokje). Bekijk de [prijzen](/#prijzen) of [maak je pasfoto thuis](/maken).",
        ],
      },
    ],
    related: ["pasfoto-thuis-fotograaf-of-hokje", "pasfoto-eisen", "pasfoto-maken-met-telefoon"],
    sources: [RIJKSOVERHEID],
  },
  {
    slug: "pasfoto-afgekeurd",
    title: "Pasfoto afgekeurd door de gemeente? Dit kun je doen",
    metaTitle: "Pasfoto afgekeurd? Dit kun je doen",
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
    metaTitle: "Achtergrond pasfoto: kleur en regels",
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
          "Hang een effen wit laken of een groot stuk effen wit karton achter je. Strijk het glad en zorg dat er geen plooien of schaduwen in zitten. [Onze gratis controle](/maken) meldt als de achtergrond niet effen genoeg is, voordat je betaalt.",
        ],
      },
    ],
    sources: [RIJKSOVERHEID],
  },
  {
    slug: "pasfoto-bril-hoofddeksel",
    related: ["pasfoto-haar-sieraden", "pasfoto-licht-schaduw", "pasfoto-afgekeurd"],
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
    metaTitle: "Pasfoto formaat: 35 x 45 mm en gezichtsmaten",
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
    updated: "2026-12-31",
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
          "Je mag de foto thuis laten maken, zolang hij aan de officiële eisen voldoet. Bekijk de volledige lijst in [onze gids over de pasfoto-eisen](/gids/pasfoto-eisen). Vraag je een paspoort en een ID-kaart tegelijk aan, dan heb je twee foto's nodig. Een vel met zes pasfoto's is dan ruim genoeg.",
        ],
      },
      {
        heading: "Controleer vooraf",
        paragraphs: [
          "Een afgekeurde foto kost je een extra bezoek aan het gemeenteloket. [Onze gratis controle](/maken) toetst je foto op de eisen voordat je bestelt, en bij afkeur krijg je gratis een nieuwe set.",
        ],
      },
      {
        heading: "Met kinderen",
        paragraphs: [
          "Kinderen hebben een eigen paspoort of ID-kaart en een eigen pasfoto nodig. Vraag vooraf bij je gemeente wie er mee moet komen en welke toestemming nodig is. Voor kinderen onder de 6 jaar gelden de eisen voor houding en uitdrukking niet. Zie [de pasfoto van een baby of kind](/gids/pasfoto-baby-kind).",
        ],
      },
      {
        heading: "Kijk je foto na",
        bullets: [
          "Is hij 35 x 45 mm en op glad fotopapier?",
          "Is hij niet gevouwen, beschadigd of bekrast?",
          "Lijkt hij nog goed op je?",
        ],
      },
    ],
    sources: [RIJKSOVERHEID],
  },
  {
    slug: "pasfoto-maken-met-telefoon",
    title: "Pasfoto maken met je telefoon: zo doe je het",
    description: "Een goede pasfoto thuis maken met je smartphone: afstand, hoogte, licht en achtergrond.",
    updated: "2026-12-31",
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
      {
        heading: "Instellingen van je telefoon",
        bullets: [
          "Zet portretstand, filters en mooimaakfuncties uit: de foto mag niet bewerkt zijn.",
          "Gebruik de gewone lens, niet de groothoek.",
          "Zoom niet ver in na afloop, want de foto moet scherp blijven op minimaal 400 dpi.",
        ],
      },
      {
        heading: "Veelgemaakte fouten",
        bullets: [
          "Het hoofd staat scheef of gedraaid.",
          "De schouders staan niet recht.",
          "Haar valt voor de ogen.",
          "Er zit een schaduw op de muur achter je. Zie [licht en schaduw](/gids/pasfoto-licht-schaduw).",
        ],
      },
    ],
    sources: [RIJKSOVERHEID],
  },
  {
    slug: "pasfoto-licht-schaduw",
    title: "Licht en schaduw bij een pasfoto thuis",
    description: "Zo zorg je thuis voor gelijkmatig licht zonder schaduw op je gezicht of de achtergrond.",
    updated: "2026-12-31",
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
          "Kijk of je gezicht overal even helder is en of er geen schaduwrand achter je hoofd zit. [Onze gratis controle](/maken) wijst je op problemen voordat je bestelt.",
        ],
      },
      {
        heading: "Veelgemaakte fouten",
        bullets: [
          "Een lamp recht boven je hoofd geeft schaduw onder je ogen, neus en kin.",
          "Een raam aan één kant maakt de ene helft van je gezicht donkerder.",
          "Fel zonlicht of flits kan glimmende plekken op je huid of je bril geven.",
          "Sta je met je rug naar een raam, dan wordt je gezicht te donker.",
        ],
      },
      {
        heading: "Bril en sieraden",
        paragraphs: [
          "Draag je een bril, dan mogen er geen reflecties of schaduwen over je ogen vallen. Hoe je dat voorkomt staat in [de gids over bril en hoofddeksel](/gids/pasfoto-bril-hoofddeksel). Ook glimmende oorbellen kunnen reflecties geven.",
        ],
      },
    ],
    sources: [RIJKSOVERHEID],
  },
  {
    slug: "pasfoto-hoe-oud",
    title: "Hoe oud mag een pasfoto zijn?",
    description: "Een pasfoto voor je paspoort of ID-kaart mag niet ouder zijn dan 6 maanden. Dit moet je weten.",
    updated: "2026-12-31",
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
      {
        heading: "Wanneer telt de 6 maanden?",
        paragraphs: [
          "De termijn geldt op de dag dat je de aanvraag doet, niet op de dag dat je het document ophaalt. Kijk dus naar de datum van je afspraak bij de gemeente, de ambassade of het consulaat.",
        ],
      },
      {
        heading: "Mag je een oude foto opnieuw gebruiken?",
        paragraphs: [
          "Een eerder gebruikte foto nog eens inleveren raadt de Rijksoverheid af. Doe je het toch, dan moet de foto nog steeds jonger zijn dan 6 maanden en goed op je lijken.",
          "Bij een rijbewijs geldt dezelfde termijn. Meer daarover lees je in [de gids over de pasfoto voor je rijbewijs](/gids/pasfoto-rijbewijs).",
        ],
      },
      {
        heading: "Kinderen en baby's",
        paragraphs: [
          "Kinderen, en vooral baby's, veranderen snel. Maak de foto daarom kort voor de afspraak. Zie [de pasfoto van een baby of kind](/gids/pasfoto-baby-kind).",
        ],
      },
    ],
    sources: [RIJKSOVERHEID],
  },
  {
    slug: "pasfoto-lachen-gezichtsuitdrukking",
    related: ["pasfoto-haar-sieraden", "pasfoto-bril-hoofddeksel", "pasfoto-afgekeurd"],
    title: "Lachen op een pasfoto? Dit is toegestaan",
    description: "Mag je lachen op een pasfoto voor paspoort of ID-kaart? De regels voor gezichtsuitdrukking, mond en make-up.",
    updated: "2026-12-31",
    intro:
      "Op een pasfoto voor een paspoort of ID-kaart kijk je neutraal. Een brede glimlach is geen goed idee. Dit zijn de regels.",
    sections: [
      {
        heading: "De regels voor je gezicht",
        bullets: [
          "Kijk neutraal recht in de camera.",
          "Je mond is gesloten.",
          "Je ogen zijn volledig zichtbaar.",
        ],
      },
      {
        heading: "Make-up en lippenstift",
        paragraphs: [
          "Lippenstift en andere make-up mogen. Let wel op dat je huid niet glimt door reflectie van het licht.",
        ],
      },
      {
        heading: "Kinderen onder de 6",
        paragraphs: [
          "Voor kinderen jonger dan 6 jaar gelden de regels voor houding en uitdrukking niet. Een baby met open ogen is dus prima. Lees meer in [onze gids over de pasfoto van een baby of kind](/gids/pasfoto-baby-kind).",
        ],
      },
      {
        heading: "Zo lukt het",
        paragraphs: [
          "Laat iemand anders de foto maken, en neem een paar foto's achter elkaar. [Onze gratis controle](/maken) toetst je foto voordat je bestelt.",
        ],
      },
      {
        heading: "Waarom neutraal?",
        paragraphs: [
          "De foto wordt gebruikt om je te herkennen. Met een neutrale uitdrukking en gesloten mond is je gezicht het best te vergelijken. Kijk ontspannen, met beide ogen open en recht in de lens.",
        ],
      },
      {
        heading: "Houding",
        bullets: [
          "Houd je hoofd recht, niet gekanteld of gedraaid.",
          "Houd je schouders recht.",
          "Je ogen staan op een horizontale lijn.",
        ],
      },
    ],
    sources: [RIJKSOVERHEID],
  },
  {
    slug: "pasfoto-haar-sieraden",
    title: "Pasfoto: haar, pony, oorbellen en piercings",
    description: "Wat mag er wel en niet op een pasfoto: haar, pony, pruik, oorbellen, piercings en tatoeages.",
    updated: "2026-12-17",
    intro:
      "Je hoeft je uiterlijk niet aan te passen voor een pasfoto, zolang je gezicht en ogen goed zichtbaar zijn. Dit mag.",
    sections: [
      {
        heading: "Haar en pony",
        bullets: [
          "Je gezicht en beide ogen zijn volledig zichtbaar.",
          "Een andere haarstijl of een pruik mag.",
          "Een lange pony mag, zolang hij je ogen of gezicht niet bedekt.",
          "Je oren hoeven niet zichtbaar te zijn, als je gezicht maar goed te zien is.",
        ],
      },
      {
        heading: "Sieraden, piercings en tatoeages",
        bullets: [
          "Oorbellen, piercings in je gezicht en tatoeages in je gezicht zijn toegestaan.",
          "Zorg wel dat sieraden geen reflecties veroorzaken op de foto.",
        ],
      },
      {
        heading: "Tips voor een foto die wordt goedgekeurd",
        bullets: [
          "Strijk haar uit je gezicht of zet het opzij, zodat je ogen en wenkbrauwen goed te zien zijn.",
          "Kies kleine of matte oorbellen. Glimmende sieraden pakken het flitslicht en geven lichte vlekken.",
          "Zorg dat haar geen schaduw op je gezicht of de achtergrond werpt. Meer over licht staat in [onze gids over licht en schaduw](/gids/pasfoto-licht-schaduw).",
          "Draag je een bril, lees dan ook [de gids over bril en hoofddeksel](/gids/pasfoto-bril-hoofddeksel). Daar staat hoe je reflectie voorkomt.",
        ],
      },
      {
        heading: "Twijfel je of je foto goed is?",
        paragraphs: [
          "[Onze gratis fotocontrole](/maken) toetst je foto aan de eisen van de Rijksoverheid, inclusief zichtbaarheid van je gezicht en ogen. Je betaalt pas als je tevreden bent. Wordt je foto toch afgekeurd, dan lees je in [onze gids over een afgekeurde pasfoto](/gids/pasfoto-afgekeurd) wat je kunt doen.",
        ],
      },
      {
        heading: "Wat niet mag",
        paragraphs: [
          "Je hoofd is onbedekt. Een hoofddeksel is alleen toegestaan om religieuze of levensbeschouwelijke redenen, of bij medisch haarverlies als je dat zelf wilt. Meer hierover staat in onze gids over bril en hoofddeksel.",
        ],
      },
    ],
    sources: [RIJKSOVERHEID],
    related: ["pasfoto-bril-hoofddeksel", "pasfoto-lachen-gezichtsuitdrukking", "pasfoto-licht-schaduw"],
  },
  {
    slug: "paspoort-geldigheid-nieuwe-pasfoto",
    title: "Hoe lang is een paspoort geldig? En wanneer heb je een nieuwe pasfoto nodig?",
    metaTitle: "Hoe lang is een paspoort geldig?",
    description: "De geldigheid van een paspoort of ID-kaart voor volwassenen en kinderen, en waarom je bij een nieuwe aanvraag een nieuwe pasfoto nodig hebt.",
    updated: "2026-12-14",
    intro:
      "Een paspoort of Nederlandse identiteitskaart is niet eeuwig geldig. Je kunt hem ook niet verlengen: je vraagt een nieuwe aan. Daarvoor heb je een nieuwe pasfoto nodig.",
    sections: [
      {
        heading: "Hoe lang is een document geldig?",
        bullets: [
          "Voor volwassenen vanaf 18 jaar geldt 10 jaar.",
          "Voor kinderen onder de 18 jaar geldt 5 jaar.",
          "De einddatum staat op het document onder 'geldig tot'.",
        ],
      },
      {
        heading: "Nieuwe aanvraag, nieuwe pasfoto",
        paragraphs: [
          "Een verlopen of bijna verlopen document verleng je niet, je vraagt een nieuw document aan bij de gemeente. Neem daarvoor een recente pasfoto mee: niet ouder dan 6 maanden en volgens de officiële eisen.",
          "Kinderen krijgen vaker een nieuw document, omdat het maar 5 jaar geldig is. Lees ook [onze gids over de pasfoto van een baby of kind](/gids/pasfoto-baby-kind).",
        ],
      },
      {
        heading: "Tijdig regelen",
        paragraphs: [
          "Plan de aanvraag ruim voordat je op reis gaat. Laat je pasfoto niet te vroeg maken: hij mag bij de aanvraag niet ouder zijn dan 6 maanden.",
        ],
      },
    ],
    sources: [
      RIJKSOVERHEID,
      {
        label: "Rijksoverheid: duur geldigheid paspoort of identiteitskaart",
        url: "https://www.rijksoverheid.nl/documenten/vraag-en-antwoord/paspoort-en-identiteitskaart/duur-geldigheid-paspoort-of-nederlandse-identiteitskaart",
      },
    ],
  },
  {
    slug: "pasfoto-eisen-per-land",
    title: "Pasfoto-eisen per land in Europa: mag je thuis een foto maken?",
    metaTitle: "Pasfoto-eisen per land in Europa",
    description: "Overzicht van 30 Europese landen: waar een zelf geprinte pasfoto kan, waar alleen een digitale foto telt en waar de overheid zelf fotografeert.",
    updated: "2026-12-21",
    intro:
      "Wie een paspoort of ID-kaart aanvraagt, loopt tegen een vraag aan die per land verschilt: mag je de foto zelf maken en printen, of moet hij van een fotograaf of van de overheid zelf komen? Dit overzicht zet de regels van 30 Europese landen naast elkaar. Het is gebaseerd op de officiële bronnen en gecontroleerd op 8 december 2026. Regels veranderen, dus controleer altijd de site van de instantie waar je de aanvraag doet.",
    sections: [
      {
        heading: "Zelf geprinte foto toegestaan",
        paragraphs: ["In deze landen mag je volgens de bron een zelf gemaakte, geprinte foto meenemen, mits hij aan de eisen voldoet."],
        bullets: scanBullets("geschikt"),
      },
      {
        heading: "Beperkt of verschilt per loket",
        paragraphs: ["Hier kan een geprinte foto, maar niet voor elke aanvraag of niet bij elk kantoor."],
        bullets: scanBullets("beperkt"),
      },
      {
        heading: "Alleen een digitale foto",
        paragraphs: ["De overheid wil de foto digitaal, soms via een fotograaf, een fotohokje of een eigen upload."],
        bullets: scanBullets("digitaal"),
      },
      {
        heading: "De overheid fotografeert zelf",
        paragraphs: ["Hier wordt de foto bij de aanvraag ter plekke gemaakt. Een meegebrachte foto is niet nodig of wordt niet gebruikt."],
        bullets: scanBullets("loket"),
      },
      {
        heading: "Nederland, Polen en Italië op een rij",
        paragraphs: ["Voor deze drie landen controleren wij foto's. De hoofdlijnen naast elkaar:"],
        bullets: [compareBullets("NL"), compareBullets("PL"), compareBullets("IT")],
      },
      {
        heading: "Zo ga je verder",
        paragraphs: [
          "Staat jouw land onder 'zelf geprinte foto toegestaan', lees dan de officiële eisen en controleer je foto daarop voordat je print. Staat het onder de andere kopjes, volg dan de route van je land. Onze fotocontrole is er voor Nederland, Polen en Italië.",
        ],
      },
    ],
    sources: [
      RIJKSOVERHEID,
      { label: "gov.pl: zdjęcie do dowodu lub paszportu", url: "https://www.gov.pl/gov/zdjecie-do-dowodu-lub-paszportu" },
      { label: "Ministero degli Esteri: linee guida foto ICAO", url: "https://www.esteri.it/en/servizi-opportunita/italiani-all-estero/documenti_di_viaggio/linee-guida-foto-icao/" },
    ],
  },
  {
    slug: "pasfoto-printen",
    title: "Pasfoto printen: thuis, bij Kruidvat of HEMA, of online?",
    metaTitle: "Pasfoto printen: thuis, winkel of online",
    description: "Waar laat je een pasfoto printen? Vergelijk thuisprinter, drogist of fotokiosk en online afdrukken, en waar je op moet letten zodat de gemeente de foto accepteert.",
    updated: "2026-12-21",
    intro:
      "Je hebt een goede foto, maar hoe kom je aan een geprinte pasfoto die de gemeente accepteert? Je kunt thuis printen, naar een winkel met fotoservice gaan of online laten afdrukken en bezorgen. Hieronder zie je waar je op moet letten, zodat je niet voor niets print.",
    sections: [
      {
        heading: "Waar moet een geprinte pasfoto aan voldoen?",
        paragraphs: [
          "De Rijksoverheid vraagt een foto op glad fotopapier van hoge kwaliteit, scherp, in kleur, zonder bewerking en met een resolutie van minimaal 400 dpi. De maat is 35 x 45 mm. Meer over de maten staat in [het formaat van een pasfoto](/gids/pasfoto-formaat) en over papier en bestand in [pasfoto afdrukken](/gids/pasfoto-afdrukken).",
        ],
      },
      {
        heading: "Thuis printen",
        bullets: [
          "Voordeel: je hebt de foto direct en het kost alleen papier en inkt.",
          "Nadeel: gewoon printpapier voldoet niet. Je hebt glad fotopapier en een printer nodig die scherp en zonder strepen of kleurafwijking afdrukt.",
          "Nadeel: je moet zelf de uitsnede op 35 x 45 mm maken en meerdere foto's op één vel zetten.",
          "Een foto met strepen, vlekken of een kleurzweem is een reden voor afkeuring. Lees [waarom pasfoto's worden afgekeurd](/gids/pasfoto-afgekeurd).",
        ],
      },
      {
        heading: "Bij een winkel met fotoservice (Kruidvat, HEMA en andere)",
        paragraphs: [
          "Veel drogisten en warenhuizen hebben een fotokiosk of fotoservice waar je een bestand van je telefoon of een geheugenkaart kunt afdrukken. Controleer vooraf bij de winkel of ze pasfoto's op 35 x 45 mm afdrukken, wat het kost en of je dezelfde dag je foto krijgt. Aanbod en prijzen verschillen per winkel en veranderen, dus bellen of de website van de winkel bekijken is de enige betrouwbare manier.",
          "Let op: een winkel print wat je aanlevert. Of de foto aan de eisen voldoet, bepaalt de gemeente bij je aanvraag. Een foto met schaduw of een verkeerde uitsnede blijft dus een afgekeurde foto, ook al is hij mooi geprint.",
        ],
      },
      {
        heading: "Online laten printen en bezorgen",
        paragraphs: [
          "Bij ons upload je je foto, controleren we hem gratis op de eisen en snijden we hem bij op 35 x 45 mm. Pas als alles klopt, betaal je met iDEAL. Daarna printen we de foto's op glad fotopapier en bezorgen we ze in je brievenbus. Je ziet de prijzen onder [wat kost een pasfoto](/gids/pasfoto-kosten). Keurt de gemeente de foto toch af, dan krijg je gratis een nieuwe set.",
        ],
      },
      {
        heading: "Wat kies je?",
        bullets: [
          "Heb je het vandaag nodig en een goede foto: een winkel met fotoservice in de buurt, na bellen.",
          "Heb je een printer, fotopapier en tijd: thuis printen kan, maar controleer de kwaliteit kritisch.",
          "Wil je zeker zijn van de uitsnede en de kwaliteit zonder gedoe: online laten controleren en printen.",
        ],
      },
      {
        heading: "Controleer je foto voor je print",
        paragraphs: [
          "Print je niets voordat je zeker weet dat de foto klopt. Je kunt [je pasfoto gratis laten controleren](/maken): je ziet meteen wat nog beter kan, ook als je de foto daarna ergens anders print.",
        ],
      },
    ],
    related: ["pasfoto-afdrukken", "pasfoto-kosten", "pasfoto-thuis-fotograaf-of-hokje"],
    sources: [RIJKSOVERHEID],
  },
  {
    slug: "pasfoto-afdrukken",
    title: "Pasfoto afdrukken: formaat, papier en resolutie",
    description: "Zo druk je een pasfoto goed af: 35 x 45 mm, glad fotopapier, minimaal 400 dpi en het aantal pixels dat je bestand nodig heeft.",
    updated: "2026-12-21",
    intro:
      "Een goede foto die slecht is afgedrukt, wordt toch afgekeurd. Deze gids laat zien met welke instellingen je een pasfoto afdrukt die de gemeente accepteert. Zoek je een plek om te printen? Lees dan [pasfoto printen: thuis, bij de winkel of online](/gids/pasfoto-printen).",
    sections: [
      {
        heading: "Formaat",
        bullets: [
          "De foto is 35 mm breed en 45 mm hoog, zonder witte rand.",
          "Print hem op 100% schaal. Kies in het afdrukmenu niet 'aanpassen aan pagina', want dan klopt de maat niet meer.",
          "Meet na het printen met een liniaal. Een foto van 34 of 46 mm hoogte voldoet niet.",
        ],
      },
      {
        heading: "Papier",
        paragraphs: [
          "Gebruik glad fotopapier van hoge kwaliteit. Gewoon kantoorpapier, mat papier of papier met structuur wordt niet geaccepteerd.",
        ],
      },
      {
        heading: "Resolutie en aantal pixels",
        paragraphs: [
          "De Rijksoverheid vraagt minimaal 400 dpi. Op 35 x 45 mm komt dat neer op ongeveer 551 x 709 pixels. Meer is beter: een foto van je telefoon heeft vaak ruim voldoende pixels. Een foto die je hebt verkleind of uit een chat hebt gehaald, is vaak te klein en wordt onscherp.",
        ],
      },
      {
        heading: "Kleur en bewerking",
        bullets: [
          "Print in kleur. Zwart-wit wordt niet geaccepteerd.",
          "Gebruik geen filters, retouche of gladstrijken van de huid.",
          "Controleer na het printen of de achtergrond egaal lichtgrijs, lichtblauw of wit is, zonder strepen. Zie [de achtergrond van een pasfoto](/gids/pasfoto-achtergrond).",
        ],
      },
      {
        heading: "Meerdere foto's op één vel",
        paragraphs: [
          "Voor een paspoort en ID-kaart tegelijk heb je twee foto's nodig. Zet ze op een vel van bijvoorbeeld 10 x 15 cm en knip ze zorgvuldig uit op 35 x 45 mm. Een scheef geknipte foto geeft een scheve uitsnede, dus gebruik een knipmes en liniaal.",
        ],
      },
      {
        heading: "Niet ouder dan 6 maanden",
        paragraphs: [
          "De foto mag bij je aanvraag niet ouder zijn dan 6 maanden. Print dus kort voor de afspraak. Zie [hoe oud een pasfoto mag zijn](/gids/pasfoto-hoe-oud).",
        ],
      },
      {
        heading: "Liever dat wij het doen?",
        paragraphs: [
          "Wij controleren je foto, snijden hem bij op 35 x 45 mm en printen hem op glad fotopapier. Je probeert gratis en betaalt pas als de foto klopt. [Maak je pasfoto thuis](/maken).",
        ],
      },
    ],
    related: ["pasfoto-printen", "pasfoto-formaat", "pasfoto-hoe-oud"],
    sources: [RIJKSOVERHEID],
  },
  {
    slug: "pasfoto-nederlands-paspoort-buitenland",
    title: "Pasfoto voor een Nederlands paspoort vanuit het buitenland",
    metaTitle: "Pasfoto Nederlands paspoort in het buitenland",
    description: "Woon je in het buitenland en vraag je een Nederlands paspoort of ID-kaart aan? Zo regel je de pasfoto, wat de ambassade vraagt en hoe je een foto thuis maakt.",
    updated: "2026-12-21",
    intro:
      "Als Nederlander in het buitenland vraag je een paspoort of ID-kaart aan bij een Nederlandse ambassade of een consulaat-generaal, niet bij een gemeente. De pasfoto-eisen zijn dezelfde als in Nederland. Wat er anders is: je moet zelf een goede foto regelen, en een fotograaf met Nederlandse ervaring is er vaak niet.",
    sections: [
      {
        heading: "Hoe vraag je het aan?",
        bullets: [
          "Bij de meeste Nederlandse ambassades en consulaten-generaal. In een aantal landen loopt de aanvraag via VFS Global, een extern bedrijf, tegen extra servicekosten: Australië, Canada, Nieuw-Zeeland, Spanje, het Verenigd Koninkrijk, de VS, Zuid-Afrika, Turkije (Izmir) en Irak (Erbil).",
          "Je maakt een afspraak via de digitale paspoorttool van de Rijksoverheid.",
          "Je komt persoonlijk langs, ook met kinderen, zodat je identiteit kan worden vastgesteld.",
          "Je neemt het ingevulde en ondertekende aanvraagformulier mee, een goed gelijkende pasfoto en je Nederlandse en buitenlandse reisdocumenten.",
          "De aanvraag wordt in Nederland verwerkt, dus het duurt enkele weken. Plan ruim voor je vertrek.",
        ],
      },
      {
        heading: "Welke eisen gelden voor de pasfoto?",
        paragraphs: [
          "Dezelfde als in Nederland: 35 x 45 mm, scherp, in kleur, effen lichte achtergrond zonder schaduw, neutrale uitdrukking en niet ouder dan 6 maanden. Een buitenlandse pasfoto van 2 x 2 inch (Amerikaans formaat) of een ander formaat voldoet niet. Alle eisen staan in [de pasfoto-eisen op een rij](/gids/pasfoto-eisen) en het formaat in [pasfoto formaat](/gids/pasfoto-formaat).",
          "Vraag bij de ambassade of het consulaat waar je een afspraak hebt voor de zekerheid of zij nog aanvullende eisen stellen. De beoordeling gebeurt bij de balie.",
        ],
      },
      {
        heading: "Waar laat je de foto maken?",
        bullets: [
          "Bij een fotograaf ter plaatse: zeg uitdrukkelijk dat je een Nederlandse pasfoto van 35 x 45 mm nodig hebt. Standaardmaten verschillen per land.",
          "Zelf thuis maken met je telefoon en laten afdrukken: kan, mits de foto op glad fotopapier is afgedrukt op de juiste maat. Lees [een pasfoto maken met je telefoon](/gids/pasfoto-maken-met-telefoon).",
          "Laten bezorgen in Nederland: heb je een adres in Nederland, bij familie of vrienden, dan kan de set daar aankomen.",
        ],
      },
      {
        heading: "Kunnen wij je helpen?",
        paragraphs: [
          "Je kunt je foto gratis laten controleren en bijsnijden op 35 x 45 mm. Wij bezorgen de geprinte foto's in Nederland, België en Duitsland. Woon je elders, dan kun je een Nederlands bezorgadres kiezen, bijvoorbeeld bij familie. Meer over [levertijd en verzending](/verzending). Je kunt je foto ook controleren zonder te bestellen en daarna zelf of bij een fotograaf laten afdrukken.",
          "Een digitaal bestand kost extra. Vraag bij de ambassade na of zij een digitaal bestand toestaan, want de Rijksoverheid vraagt een afgedrukte foto.",
        ],
      },
      {
        heading: "Kinderen en baby's in het buitenland",
        paragraphs: [
          "Voor kinderen onder de 6 jaar zijn de eisen voor houding en uitdrukking soepeler. Hoe je een baby thuis fotografeert lees je in [de gids over de pasfoto van een baby of kind](/gids/pasfoto-baby-kind). Kinderen komen persoonlijk mee naar de afspraak.",
        ],
      },
      {
        heading: "Foto afgekeurd?",
        paragraphs: [
          "In het buitenland is een tweede reis naar het consulaat vaak duur en tijdrovend. Controleer je foto daarom goed voor je afspraak. Lees ook [wat je kunt doen als je pasfoto is afgekeurd](/gids/pasfoto-afgekeurd).",
        ],
      },
    ],
    related: ["pasfoto-eisen", "pasfoto-paspoort", "pasfoto-baby-kind"],
    sources: [
      RIJKSOVERHEID,
      {
        label: "Rijksoverheid: aanvragen paspoort of ID-kaart in het buitenland",
        url: "https://www.rijksoverheid.nl/onderwerpen/paspoort-en-identiteitskaart/vraag-en-antwoord/aanvragen-paspoort-of-id-kaart-buitenland",
      },
    ],
  },
];

export const getGuide = (slug: string) => GUIDES.find((g) => g.slug === slug);
