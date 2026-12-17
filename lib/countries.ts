/**
 * Pasfoto-eisen per land: één bron voor de fotocontrole (Claude), het bijsnijden en de printvel-generator.
 *
 * Elke eis heeft een status:
 *  - "officieel":   letterlijk zo genoemd door de overheidsbron in `sources`
 *  - "afgeleid":    berekend uit een officiële eis (bijv. 70-80% van 45 mm = 31,5-36 mm)
 *  - "eigen-keuze": niet voorgeschreven; onze instelling om binnen de eisen te blijven
 *  - "onbevestigd": niet in een officiële bron gevonden
 *
 * Onderzocht op 8 december 2026. Controleer de bronnen voor livegang in een nieuw land.
 */

import type { Locale } from "@/lib/i18n/config";
import { enabledDocumentCountries } from "@/lib/features";

export type Status = "officieel" | "afgeleid" | "eigen-keuze" | "onbevestigd";

export interface Rule<T> {
  value: T;
  status: Status;
  note?: string;
}

export interface Range {
  min: number;
  max: number;
  /** Waar het bijsnijden op mikt. */
  target: number;
}

export type Background = "lichtgrijs" | "lichtblauw" | "wit" | "licht-effen";

export interface CountrySpec {
  code: "NL" | "IT" | "ES" | "AT" | "DK" | "PL" | "HR";
  name: string;
  /** Taal van de klant voor dit document: de uitleg van de fotocontrole wordt in deze taal gegeven. */
  language?: Locale;
  /** Mogen klanten zelf een geprinte foto inleveren? */
  printedAccepted: Rule<boolean>;
  /** Documenten waarvoor deze foto geschikt is. */
  documents: Rule<string[]>;
  /** Documenten waarvoor hij NIET geschikt is (met reden). */
  notFor: Rule<string[]>;
  photoMm: Rule<{ width: number; height: number }>;
  /** Kin tot kruin in mm, volwassenen. */
  headHeightMm: Rule<Range>;
  /** Kin tot kruin in mm, kinderen (leeftijdsgrens in `childMaxAge`). */
  headHeightChildMm?: Rule<Range> & { childMaxAge: number };
  /** Gezichtsbreedte (oor tot oor) in mm. */
  faceWidthMm?: Rule<{ min: number; max: number }>;
  /** Minimale afstand tussen de ogen in mm. */
  eyeDistanceMinMm?: Rule<number>;
  /** Afstand bovenrand foto tot kruin waar het bijsnijden op mikt. */
  topMarginMm: Rule<number>;
  backgrounds: Rule<Background[]>;
  color: Rule<"kleur">;
  minDpi: Rule<number>;
  paper: Rule<string>;
  maxAgeMonths: Rule<number | null>;
  expression: Rule<string>;
  glasses: Rule<string>;
  headCovering: Rule<string>;
  children: Rule<string>;
  /** Printvel 10 x 15 cm: aantal kolommen x rijen. */
  sheetLayout: Rule<{ cols: number; rows: number }>;
  sources: { label: string; url: string; date: string }[];
}

const NL_SRC = {
  label: "Rijksoverheid: eisen pasfoto paspoort en ID-kaart",
  url: "https://www.rijksoverheid.nl/onderwerpen/paspoort-en-identiteitskaart/eisen-pasfoto-paspoort-id-kaart",
  date: "2026-12-08",
};

export const COUNTRIES: Record<CountrySpec["code"], CountrySpec> = {
  NL: {
    code: "NL",
    name: "Nederland",
    language: "nl",
    printedAccepted: { value: true, status: "officieel", note: "Geprinte foto mee naar de gemeente; live enrolment in voorbereiding." },
    documents: { value: ["paspoort", "identiteitskaart", "rijbewijs (aan het gemeenteloket)"], status: "officieel" },
    notFor: {
      value: ["rijbewijs online verlengen (RDW-erkende fotograaf)", "IND (IND fotografeert zelf)", "IND-kind onder 2 jaar (fotograaf verplicht)"],
      status: "officieel",
    },
    photoMm: { value: { width: 35, height: 45 }, status: "officieel" },
    headHeightMm: { value: { min: 26, max: 30, target: 28 }, status: "officieel", note: "Vanaf 11 jaar." },
    headHeightChildMm: { value: { min: 19, max: 30, target: 26 }, status: "officieel", childMaxAge: 10 },
    faceWidthMm: { value: { min: 16, max: 20 }, status: "officieel" },
    topMarginMm: { value: 7.5, status: "eigen-keuze" },
    backgrounds: { value: ["lichtgrijs", "lichtblauw", "wit"], status: "officieel", note: "Egaal, zonder verloop, met contrast tot het hoofd." },
    color: { value: "kleur", status: "officieel" },
    minDpi: { value: 400, status: "officieel" },
    paper: { value: "Glad fotopapier van hoge kwaliteit", status: "officieel" },
    maxAgeMonths: { value: 6, status: "officieel" },
    expression: { value: "Neutraal, mond dicht, recht in de camera, ogen open", status: "officieel" },
    glasses: { value: "Toegestaan als de ogen volledig zichtbaar zijn, heldere glazen, geen reflectie", status: "officieel" },
    headCovering: { value: "Alleen om religieuze of medische reden; effen, contrast met achtergrond", status: "officieel" },
    children: { value: "Onder 6 jaar vrijgesteld van eisen aan houding en uitdrukking; steun niet zichtbaar", status: "officieel" },
    sheetLayout: { value: { cols: 3, rows: 2 }, status: "eigen-keuze" },
    sources: [NL_SRC],
  },

  IT: {
    code: "IT",
    name: "Italië",
    language: "it",
    printedAccepted: { value: true, status: "officieel", note: "Papier of digitaal (bijv. USB) bij de CIE-aanvraag." },
    documents: { value: ["carta d'identità elettronica (CIE)", "passaporto"], status: "officieel" },
    notFor: { value: [], status: "onbevestigd" },
    photoMm: { value: { width: 35, height: 45 }, status: "officieel" },
    headHeightMm: {
      value: { min: 31.5, max: 36, target: 34 },
      status: "afgeleid",
      note: "Bron: gezicht 70-80% van de foto (ICAO); mm afgeleid van 45 mm.",
    },
    topMarginMm: { value: 4, status: "eigen-keuze" },
    backgrounds: { value: ["wit"], status: "officieel", note: "Wit en gelijkmatig belicht (esteri.it)." },
    color: { value: "kleur", status: "officieel" },
    minDpi: { value: 400, status: "onbevestigd", note: "Bron noemt alleen 'alta definizione'; 400 dpi aangehouden als ICAO-praktijk." },
    paper: { value: "Hoge kwaliteit papier, hoge definitie (glans of mat niet genoemd)", status: "officieel" },
    maxAgeMonths: { value: 6, status: "officieel" },
    expression: { value: "Neutraal, mond dicht, ogen open, recht in de camera, geen rode ogen of flitsreflectie", status: "officieel" },
    glasses: { value: "Toegestaan zonder reflectie; geen getinte glazen of zwaar montuur over de ogen", status: "officieel" },
    headCovering: { value: "Alleen om religieuze reden; gezicht van kin tot voorhoofd en beide zijkanten zichtbaar", status: "officieel" },
    children: { value: "Niet genoemd in de bron", status: "onbevestigd" },
    sheetLayout: { value: { cols: 3, rows: 2 }, status: "eigen-keuze" },
    sources: [
      { label: "Ministero degli Esteri: linee guida foto ICAO", url: "https://www.esteri.it/en/servizi-opportunita/italiani-all-estero/documenti_di_viaggio/linee-guida-foto-icao/", date: "2026-12-08" },
      { label: "Altroconsumo: carta d'identità elettronica", url: "https://www.altroconsumo.it/carta-identita-elettronica", date: "2026-12-08" },
    ],
  },

  ES: {
    code: "ES",
    name: "Spanje",
    printedAccepted: { value: true, status: "onbevestigd", note: "Geprinte foto bij de DNI-aanvraag lijkt gangbaar; niet op een overheidssite bevestigd." },
    documents: { value: ["DNI"], status: "officieel", note: "Paspoort niet onderzocht." },
    notFor: { value: [], status: "onbevestigd" },
    photoMm: { value: { width: 26, height: 32 }, status: "officieel", note: "Real Decreto 1553/2005, art. 5.1.b: 32 x 26 mm." },
    headHeightMm: {
      value: { min: 22, max: 26, target: 24 },
      status: "onbevestigd",
      note: "Bron noemt geen hoofdhoogte; 70-80% van 32 mm aangehouden.",
    },
    topMarginMm: { value: 3.5, status: "eigen-keuze" },
    backgrounds: { value: ["wit", "licht-effen"], status: "officieel", note: "Uniform, licht en effen (RD 1553/2005)." },
    color: { value: "kleur", status: "officieel" },
    minDpi: { value: 400, status: "onbevestigd" },
    paper: { value: "Niet voorgeschreven", status: "onbevestigd" },
    maxAgeMonths: { value: null, status: "officieel", note: "'Reciente', geen termijn." },
    expression: { value: "Van voren, recht", status: "officieel" },
    glasses: { value: "Geen donkere glazen", status: "officieel" },
    headCovering: { value: "Hoofd volledig onbedekt", status: "officieel" },
    children: { value: "Niet genoemd in de bron", status: "onbevestigd" },
    sheetLayout: { value: { cols: 4, rows: 2 }, status: "eigen-keuze" },
    sources: [
      { label: "Govern de les Illes Balears: requisitos foto DNI (Real Decreto 1553/2005)", url: "https://www.caib.es/sites/civitasmanualsisuport/f/148484", date: "2026-12-08" },
    ],
  },

  AT: {
    code: "AT",
    name: "Oostenrijk",
    language: "de",
    printedAccepted: { value: true, status: "officieel", note: "Papier blijft naast de digitale E-Bild-route (ORF, 25-02-2024)." },
    documents: { value: ["Reisepass", "Personalausweis"], status: "officieel" },
    notFor: { value: [], status: "onbevestigd" },
    photoMm: { value: { width: 35, height: 45 }, status: "officieel" },
    headHeightMm: {
      value: { min: 28, max: 33, target: 30 },
      status: "afgeleid",
      note: "Bron: hoofd ca. 2/3 van het beeld (30 mm); marge eigen keuze.",
    },
    eyeDistanceMinMm: { value: 8, status: "officieel" },
    topMarginMm: { value: 6, status: "eigen-keuze" },
    backgrounds: { value: ["lichtgrijs", "licht-effen"], status: "officieel", note: "Effen en licht, ideaal grijs, met contrast." },
    color: { value: "kleur", status: "officieel" },
    minDpi: { value: 400, status: "onbevestigd" },
    paper: { value: "Glad, glanzend papier zonder oppervlaktestructuur", status: "officieel" },
    maxAgeMonths: { value: 6, status: "officieel" },
    expression: { value: "Neutraal, mond dicht, ogen onbedekt, frontaal, hoofd niet gekanteld of gedraaid", status: "officieel" },
    glasses: { value: "Toegestaan als de ogen duidelijk zichtbaar zijn", status: "officieel" },
    headCovering: { value: "Alleen om religieuze reden", status: "officieel" },
    children: { value: "Uitzonderingen alleen als ontwikkeling of lichaam het vereist", status: "officieel" },
    sheetLayout: { value: { cols: 3, rows: 2 }, status: "eigen-keuze" },
    sources: [
      { label: "oesterreich.gv.at: Passbild-Kriterien (stand 05-02-2026)", url: "https://www.oesterreich.gv.at/de/lexicon/P/Seite.991253.html", date: "2026-12-08" },
      { label: "ORF: Passfotos nun auch digital", url: "https://orf.at/stories/3349774/", date: "2026-12-08" },
    ],
  },

  DK: {
    code: "DK",
    name: "Denemarken",
    language: "da",
    printedAccepted: { value: true, status: "officieel", note: "Eigen foto geprint op fotopapier, of foto aan het loket (130 kr)." },
    documents: { value: ["pas"], status: "officieel" },
    notFor: { value: [], status: "onbevestigd" },
    photoMm: { value: { width: 35, height: 45 }, status: "officieel" },
    headHeightMm: { value: { min: 30, max: 36, target: 33 }, status: "officieel" },
    topMarginMm: { value: 4.5, status: "eigen-keuze" },
    backgrounds: { value: ["licht-effen"], status: "officieel", note: "Licht, zonder schaduw of motief." },
    color: { value: "kleur", status: "onbevestigd" },
    minDpi: { value: 400, status: "onbevestigd" },
    paper: { value: "Geprint op fotopapier van goede kwaliteit (geen USB)", status: "officieel" },
    maxAgeMonths: { value: null, status: "onbevestigd" },
    expression: { value: "Recht van voren, beide ogen zichtbaar, mond dicht", status: "officieel" },
    glasses: { value: "Niet getint, geen reflectie", status: "officieel" },
    headCovering: { value: "Alleen om religieuze reden; voorhoofd, jukbeenderen en kin zichtbaar", status: "officieel" },
    children: { value: "Niet genoemd op borger.dk", status: "onbevestigd" },
    sheetLayout: { value: { cols: 3, rows: 2 }, status: "eigen-keuze" },
    sources: [
      { label: "borger.dk: ansøg om eller forny dansk pas", url: "https://www.borger.dk/transport-trafik-rejser/pas/ansoeg-om-eller-forny-dansk-pas", date: "2026-12-08" },
      { label: "Københavns Kommune: bestil nyt pas", url: "https://www.kk.dk/borger/borgerservice/pas/bestil-nyt-pas", date: "2026-12-08" },
    ],
  },

  PL: {
    code: "PL",
    name: "Polen",
    language: "pl",
    printedAccepted: { value: true, status: "officieel", note: "Geprint bij aanvraag in het loket; online aanvraag digitaal." },
    documents: { value: ["dowód osobisty", "paszport"], status: "officieel" },
    notFor: { value: [], status: "onbevestigd" },
    photoMm: { value: { width: 35, height: 45 }, status: "officieel" },
    headHeightMm: {
      value: { min: 31.5, max: 36, target: 34 },
      status: "afgeleid",
      note: "Bron: gezicht 70-80% van de foto, hele hoofd en bovenkant schouders in beeld.",
    },
    topMarginMm: { value: 4, status: "eigen-keuze" },
    backgrounds: { value: ["wit"], status: "officieel", note: "Wit, gelijkmatig belicht." },
    color: { value: "kleur", status: "officieel" },
    minDpi: { value: 400, status: "onbevestigd", note: "Bron noemt alleen 'geen zichtbare pixels'." },
    paper: { value: "Niet voorgeschreven; zonder vouwen of beschadiging", status: "officieel" },
    maxAgeMonths: { value: 6, status: "officieel" },
    expression: { value: "Natuurlijk, mond dicht, ogen open, wenkbrauwen zichtbaar", status: "officieel" },
    glasses: { value: "Correctiebril als ogen zichtbaar en geen reflectie; montuur niet over wenkbrauwen", status: "officieel" },
    headCovering: { value: "Religieus, met verklaring van een in Polen geregistreerde geloofsgemeenschap; ovaal en oorlijn zichtbaar", status: "officieel" },
    children: { value: "Tot 5 jaar: ogen dicht of mond open toegestaan", status: "officieel" },
    sheetLayout: { value: { cols: 3, rows: 2 }, status: "eigen-keuze" },
    sources: [{ label: "gov.pl: zdjęcie do dowodu lub paszportu (04-10-2024)", url: "https://www.gov.pl/gov/zdjecie-do-dowodu-lub-paszportu", date: "2026-12-08" }],
  },
  HR: {
    code: "HR",
    name: "Kroatië",
    printedAccepted: { value: true, status: "officieel", note: "Kleurenfoto 35 x 45 mm bij de aanvraag; bron vraagt niet om een fotograaf." },
    documents: { value: ["osobna iskaznica", "putovnica"], status: "officieel" },
    notFor: { value: [], status: "onbevestigd" },
    photoMm: { value: { width: 35, height: 45 }, status: "officieel" },
    headHeightMm: { value: { min: 31.5, max: 36, target: 33.5 }, status: "officieel", note: "Sjabloon MUP 35 x 45: hoofdhoogte 31,5-36 mm, hoofdbreedte 17,5-25 mm." },
    faceWidthMm: { value: { min: 17.5, max: 25 }, status: "officieel" },
    eyeDistanceMinMm: { value: 8, status: "officieel" },
    topMarginMm: { value: 4.5, status: "eigen-keuze" },
    backgrounds: { value: ["lichtgrijs", "wit"], status: "officieel", note: "Effen, bij voorkeur lichtgrijs of wit, zonder schaduw." },
    color: { value: "kleur", status: "officieel" },
    minDpi: { value: 400, status: "onbevestigd" },
    paper: { value: "Glanzend, glad fotopapier zonder oppervlaktestructuur, hoge printkwaliteit", status: "officieel" },
    maxAgeMonths: { value: 6, status: "officieel" },
    expression: { value: "Neutraal, ogen open, recht in de camera", status: "officieel" },
    glasses: { value: "Geen reflectie, geen getinte glazen; montuur niet over de ogen", status: "officieel" },
    headCovering: { value: "Alleen om religieuze of medische reden; gezicht van kin tot voorhoofd zichtbaar", status: "officieel" },
    children: { value: "Eigen sjabloon onder 11 jaar; kind alleen in beeld, ogen open", status: "officieel" },
    sheetLayout: { value: { cols: 3, rows: 2 }, status: "eigen-keuze" },
    sources: [
      { label: "MUP: upute za fotografije (2013)", url: "https://mup.gov.hr/UserDocsImages/BannerZona/Upute%20za%20fotografije%202013%20(2).pdf", date: "2026-12-08" },
      { label: "gov.hr: izdavanje osobne iskaznice", url: "https://gov.hr/hr/izdavanje-osobne-iskaznice/362", date: "2026-12-08" },
    ],
  },
};

/**
 * Scan van alle Europese landen (EU, EER, Zwitserland, VK), 8 december 2026.
 * "geschikt": klant mag een eigen geprinte foto inleveren, staat in COUNTRIES.
 * "beperkt": geprint kan, maar alleen voor een deel van de aanvragen of onbevestigd.
 * "digitaal": overheid wil een digitale foto (eventueel eigen upload), geen print.
 * "loket": de overheid fotografeert zelf bij de aanvraag.
 */
export type ScanVerdict = "geschikt" | "beperkt" | "digitaal" | "loket";

export const EUROPE_SCAN: { code: string; name: string; verdict: ScanVerdict; reason: string; confirmed: boolean; url: string }[] = [
  { code: "NL", name: "Nederland", verdict: "geschikt", reason: "Geprinte foto op glad fotopapier, 35 x 45", confirmed: true, url: NL_SRC.url },
  { code: "IT", name: "Italië", verdict: "geschikt", reason: "Geprint of digitaal (USB) bij CIE en paspoort", confirmed: true, url: "https://www.esteri.it/en/servizi-opportunita/italiani-all-estero/documenti_di_viaggio/linee-guida-foto-icao/" },
  { code: "ES", name: "Spanje", verdict: "geschikt", reason: "DNI-foto 26 x 32 mm; zelf gemaakt niet officieel bevestigd", confirmed: false, url: "https://www.caib.es/sites/civitasmanualsisuport/f/148484" },
  { code: "AT", name: "Oostenrijk", verdict: "geschikt", reason: "Papier blijft naast E-Bild; glanzend papier", confirmed: true, url: "https://www.oesterreich.gv.at/de/lexicon/P/Seite.991253.html" },
  { code: "DK", name: "Denemarken", verdict: "geschikt", reason: "Eigen foto op goed fotopapier, of loketfoto tegen betaling", confirmed: true, url: "https://www.kk.dk/borger/borgerservice/pas/bestil-nyt-pas" },
  { code: "PL", name: "Polen", verdict: "geschikt", reason: "Geprinte 35 x 45 bij het loket", confirmed: true, url: "https://www.gov.pl/gov/zdjecie-do-dowodu-lub-paszportu" },
  { code: "HR", name: "Kroatië", verdict: "geschikt", reason: "Kleurenfoto 35 x 45 bij de aanvraag, glanzend papier", confirmed: true, url: "https://gov.hr/hr/izdavanje-osobne-iskaznice/362" },
  { code: "CH", name: "Zwitserland", verdict: "beperkt", reason: "ID-kaart bij gemeente vraagt fotopapier; pas meestal foto aan loket, sommige kantons accepteren eigen foto. Buiten EU: douane", confirmed: true, url: "https://www.fedpol.admin.ch/fedpol/en/home/pass---identitaetskarte/pass/pass-id-beantragen.html" },
  { code: "GB", name: "Verenigd Koninkrijk", verdict: "beperkt", reason: "Alleen papieren aanvraag (online is digitaal); print op professioneel niveau, 29-34 mm hoofd. Buiten EU: douane", confirmed: true, url: "https://www.gov.uk/photos-for-passports/photo-requirements" },
  { code: "RO", name: "Roemenië", verdict: "beperkt", reason: "Foto aan loket of meegebrachte foto, verschilt per kantoor", confirmed: false, url: "https://www.euronews.ro/articole/cartea-de-identitate-electronica-cei-cum-unde-o-obtii-acte-necesare-cat-costa" },
  { code: "CY", name: "Cyprus", verdict: "beperkt", reason: "Foto standaard aan loket; eigen foto mag", confirmed: true, url: "https://moi.gov.cy/MOI/cr/cr.nsf/passports_en/passports_en" },
  { code: "LV", name: "Letland", verdict: "loket", reason: "Gratis foto bij PMLP; eigen foto alleen van fotostudio met stempel", confirmed: true, url: "https://www.pmlp.gov.lv/en/documents-required-obtain-identity-document" },
  { code: "DE", name: "Duitsland", verdict: "digitaal", reason: "Sinds 1 mei 2025 alleen digitale foto via fotograaf of gemeente", confirmed: true, url: "https://www.stadt-koeln.de/politik-und-verwaltung/presse/mitteilungen/27532/index.html" },
  { code: "GR", name: "Griekenland", verdict: "digitaal", reason: "Papieren foto's tot 31-01-2026; nu via myPhoto (gov.gr)", confirmed: true, url: "https://www.passport.gov.gr/en/diadikasia-ekdosis/documents/specificationphoto.html" },
  { code: "SI", name: "Slovenië", verdict: "digitaal", reason: "Sinds 2 april 2026 verplicht via e-fotograf", confirmed: true, url: "https://www.gov.si/novice/2026-03-13-obvezna-uporaba-sistema-e-fotograf-za-osebno-izkaznico-in-potni-list/" },
  { code: "FI", name: "Finland", verdict: "digitaal", reason: "Fotograaf stuurt foto digitaal naar politie (fotocode)", confirmed: true, url: "https://www.suomi.fi/services/passport-application-the-police/eb496f06-13e6-44f1-83db-52cb5c6571f9" },
  { code: "EE", name: "Estland", verdict: "digitaal", reason: "Eigen digitale foto uploaden of fotohokje op kantoor; kans voor een digitaal product", confirmed: true, url: "https://www.politsei.ee/en/instructions/applying-for-an-id-card-for-an-adult/submitting-an-application-using-the-self-service-portal" },
  { code: "IE", name: "Ierland", verdict: "digitaal", reason: "Online aanvraag alleen digitaal", confirmed: true, url: "https://dfa.ie/passportonline/passportonlinephotofaqs/" },
  { code: "FR", name: "Frankrijk", verdict: "digitaal", reason: "Alleen erkende fotograaf of cabine met e-photo-code", confirmed: true, url: "https://www.service-public.gouv.fr/particuliers/vosdroits/f10619" },
  { code: "BE", name: "België", verdict: "loket", reason: "Gemeenten fotograferen aan de balie (live enrollment)", confirmed: true, url: "https://burgerzaken.vlaanderen/einde-van-de-rollout-van-de-live-enrollement/" },
  { code: "SE", name: "Zweden", verdict: "loket", reason: "Foto wordt op het paspoortkantoor gemaakt", confirmed: true, url: "https://polisen.se/en/services-and-permits/passport-and-national-id-card/" },
  { code: "NO", name: "Noorwegen", verdict: "loket", reason: "Politie maakt de foto, meegebrachte foto's worden niet gebruikt", confirmed: true, url: "https://www.udi.no/en/word-definitions/photopassport-photo/" },
  { code: "IS", name: "IJsland", verdict: "loket", reason: "Sýslumaður maakt de foto", confirmed: true, url: "https://island.is/en/help/district-commissioner/passport-and-id-card/Do-you-take-a-photo-for-your-passport" },
  { code: "CZ", name: "Tsjechië", verdict: "loket", reason: "Gezichtsopname bij de aanvraag", confirmed: true, url: "https://portal.gov.cz/en/sluzby-vs/vydani-cestovniho-pasu-S315" },
  { code: "SK", name: "Slowakije", verdict: "loket", reason: "Politie maakt de foto, niet nodig om er een mee te nemen", confirmed: true, url: "https://www.slovensko.sk/sk/zivotne-situacie/zivotna-situacia/_ziadost-o-vydanie-cestovneho-p" },
  { code: "HU", name: "Hongarije", verdict: "loket", reason: "Kormányablak maakt de foto ter plekke", confirmed: true, url: "https://kormanyhivatalok.hu/kormanyhivatalok/vas/megye/hirek/hir/minden-amit-az-utlevel-igenyleserol-tudni-erdemes" },
  { code: "BG", name: "Bulgarije", verdict: "loket", reason: "Digitale foto en vingerafdrukken op het politiebureau", confirmed: false, url: "https://en.wikipedia.org/wiki/Bulgarian_identity_card" },
  { code: "PT", name: "Portugal", verdict: "loket", reason: "Biometrie bij loket, app of zelfbedieningszuil; online verlenging hergebruikt oude foto", confirmed: false, url: "https://postal.pt/nacional/esperava-renovar-o-cartao-de-cidadao-sem-sair-de-casa-esta-fotografia-pode-obriga-lo-a-ir-ao-balcao/" },
  { code: "LT", name: "Litouwen", verdict: "loket", reason: "Biometrie op kantoor; geprinte eisen bestaan, maar vooral voor aanvragen in het buitenland", confirmed: false, url: "https://migracija.lrv.lt/en/activities/identity-documents/photos-requirements/" },
  { code: "LU", name: "Luxemburg", verdict: "loket", reason: "Foto op gemeente of paspoortbureau; anders professionele fotograaf", confirmed: true, url: "https://guichet.public.lu/content/guichet/en/citoyens/citoyennete/papiers-identite/titre-voyage/passeport-biometrique-resident.html" },
  { code: "MT", name: "Malta", verdict: "loket", reason: "Live biometrie op het kantoor", confirmed: true, url: "https://identita.gov.mt/?p=399" },
  { code: "LI", name: "Liechtenstein", verdict: "loket", reason: "Gezichtsopname ter plekke", confirmed: true, url: "https://llv.li/en/national-administration/migration-and-passport-office/passport/exhibition-process" },
];

/** Het land waarvoor de site nu foto's maakt. */
export const ACTIVE_COUNTRY: CountrySpec["code"] = "NL";

/**
 * Landen waarvoor klanten een pasfoto kunnen laten maken zodra de internationaal-schakelaar aan staat (per taal, zie lib/features.ts).
 * Zonder die schakelaar blijft het bij ACTIVE_COUNTRY. Een land hier toevoegen kan pas na controle van de bronnen
 * in COUNTRIES en een eigen landingspagina.
 */
export const DOCUMENT_COUNTRIES: CountrySpec["code"][] = ["NL", "PL", "IT", "AT", "DK"];

/** Landen die nu gekozen mogen worden. */
export const selectableCountries = (): CountrySpec["code"][] =>
  DOCUMENT_COUNTRIES.filter((c) => enabledDocumentCountries().includes(c));

export const getCountry = (code: string = ACTIVE_COUNTRY): CountrySpec =>
  COUNTRIES[code as CountrySpec["code"]] ?? COUNTRIES[ACTIVE_COUNTRY];

/**
 * Printeisen voor de printpartner, gelijk voor alle landen: de strengste eis (NL: glad fotopapier, 400 dpi;
 * AT: glanzend zonder structuur) dekt de rest.
 */
export const PRINT_REQUIREMENTS = {
  sheetMm: { width: 150, height: 100 },
  fileDpi: 600,
  minPrintDpi: 400,
  paper: "Glanzend (glossy) fotopapier zonder oppervlaktestructuur; zilverhalide (fotochemisch) of foto-inkjet",
  color: "Kleur, sRGB, geen automatische kleur- of contrastcorrectie",
  scaling: "Op 100% printen: geen bijsnijden, schalen of randloos vergroten",
  finish: "Geen laminaat, geen witte rand toevoegen; vel ongevouwen verzenden met verstevigingskarton",
} as const;
