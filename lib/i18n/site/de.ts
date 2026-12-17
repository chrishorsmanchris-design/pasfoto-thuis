import type { SiteContent } from "../site-types";

/** Deutsch, voor een Oostenrijks paspoort of ID-kaart (AT). Niet door een moedertaalspreker nagelezen. Duitsland valt af (alleen digitale foto). */
export const de: SiteContent = {
  meta: {
    siteDescription:
      "Mach dein Passfoto zu Hause mit dem Handy. Wir prüfen es kostenlos nach den österreichischen Vorgaben, drucken es und schicken es per Post. Du zahlst erst nach der Prüfung.",
    homeTitle: "Passfoto zu Hause machen: geprüft, gedruckt und geliefert",
    homeDescription:
      "Mach das Foto mit dem Handy, wir prüfen es nach den österreichischen Vorgaben (35 x 45 mm, heller einfarbiger Hintergrund), drucken es und schicken es per Post. Du zahlst erst nach der Prüfung.",
    makenTitle: "Passfoto mit dem Handy machen",
    makenDescription: "Mach dein Foto mit Handy oder Laptop. Du bekommst sofort eine kostenlose Prüfung der Vorgaben und zahlst erst, wenn das Foto passt.",
    bestellenTitle: "Bestellen",
    thanksTitle: "Danke",
    faqTitle: "Häufige Fragen",
    faqDescription: "Antworten zu selbst gemachten Passfotos, zur Prüfung, Lieferung, Garantie und zum Datenschutz.",
    gidsTitle: "Ratgeber zum Passfoto",
    gidsDescription: "Die Vorgaben für das österreichische Passfoto und Tipps, wie du es mit dem Handy machst.",
    garantieTitle: "Garantie bei Ablehnung des Fotos",
    garantieDescription: "Hat die Behörde dein Foto abgelehnt? Schreib uns innerhalb von 30 Tagen nach der Lieferung und du bekommst gratis ein neues Set.",
    verzendingTitle: "Versand und Lieferzeit",
    verzendingDescription: "Gratis Versand in den Niederlanden, meist in 2 bis 3 Werktagen. Wir liefern auch nach Belgien, Deutschland, Italien, Polen, Österreich und Dänemark.",
    contactTitle: "Kontakt",
    contactDescription: "Fragen zu Bestellung, Foto oder Garantie? Schreib uns, wir antworten an Werktagen innerhalb von 1 Werktag.",
    voorwaardenTitle: "AGB",
    privacyTitle: "Datenschutz",
    cookiesTitle: "Cookies",
    ogTitle: "Passfoto zu Hause, im Briefkasten.",
    ogLine: "Gratis Prüfung der Vorgaben. Du zahlst erst, wenn es passt.",
    productName: "Passfotos zu Hause gemacht, gedruckt und geliefert",
    productDescription: "Passfotos 35 x 45 mm für österreichischen Reisepass und Personalausweis, aus deinem eigenen Foto, geprüft, auf Fotopapier gedruckt und geliefert.",
  },
  home: {
    eyebrow: "Für österreichischen Reisepass und Personalausweis",
    h1a: "Dein Passfoto,",
    h1b: "zu Hause gemacht und per Post geliefert.",
    intro: (photos, price) =>
      `Mach das Foto mit Handy oder Laptop. Wir prüfen es sofort nach den österreichischen Vorgaben und du versuchst es so lange, bis alles passt. Erst dann zahlst du: ${photos} Passfotos für ${price}, inklusive Druck und Versand.`,
    cta: "Foto machen →",
    ctaHow: "So funktioniert's",
    note: "Ausprobieren ist gratis und ohne Konto. Du zahlst erst nach der Prüfung.",
    trust: [
      { title: "Gratis ausprobieren", text: "Du zahlst erst nach der Prüfung. So oft neu versuchen, wie du willst." },
      { title: "Geprüft", text: "Nach den Vorgaben von oesterreich.gv.at" },
      { title: "Gratis Versand", text: "In den Niederlanden, meist in 2 bis 3 Werktagen im Briefkasten" },
      { title: "Garantie bei Ablehnung", text: "Gratis neues Set, wenn die Behörde das Foto ablehnt" },
    ],
    trustNote: "Kein Konto nötig. Die Zahlungsarten hängen vom Lieferland ab.",
    howEyebrow: "So funktioniert's",
    howTitle: "In drei Schritten",
    steps: [
      { title: "Foto machen", text: "Mit Handy oder Laptop. Während du im Bild bist, siehst du, was noch fehlt: näher ran, mehr Licht, Kopf gerade." },
      { title: "Wir prüfen und schneiden zu", text: "Hintergrund, Licht, Haltung und Größe. Passt alles, schneiden wir das Foto auf 35 x 45 mm zu." },
      { title: "Passfotos im Briefkasten", text: "Auf glänzendes Fotopapier gedruckt, mit Schnittmarken. Innerhalb von 1 Werktag nach der Zahlung geht deine Bestellung an die Druckerei." },
    ],
    reqEyebrow: "Vorgaben",
    reqTitle: "Danach prüfen wir dein Foto",
    reqIntro: "Maße und Regeln stammen von der offiziellen Seite oesterreich.gv.at. Wir prüfen sie automatisch an deinem Foto.",
    rules: (f, s) => [
      `Format: ${s.photoMm.value.width} x ${s.photoMm.value.height} mm, in Farbe`,
      "Hintergrund: einfarbig und hell, am besten hellgrau, mit Kontrast zum Kopf",
      `Der Kopf ist etwa ${f(s.headHeightMm.value.min)} bis ${f(s.headHeightMm.value.max)} mm hoch (ca. zwei Drittel des Bildes)`,
      "Neutraler Ausdruck, Mund geschlossen, Augen unbedeckt, frontal, Kopf nicht gekippt oder gedreht",
      "Brille nur, wenn die Augen deutlich zu sehen sind",
      `Foto nicht älter als ${s.maxAgeMonths.value} Monate`,
    ],
    sources: "Quelle:",
    reqMore: "Alle Vorgaben im Ratgeber →",
    priceEyebrow: "Kosten",
    priceTitle: "Preise",
    priceSub: "Druck und Versand sind im Preis enthalten. Du zahlst erst, nachdem dein Foto freigegeben ist.",
    badgeDuo: "Für 2 Personen",
    badgeGezin: "Niedrigster Preis pro Foto",
    perPhoto: (p) => `${p} pro Foto`,
    sheets: (n) => `${n} ${n === 1 ? "Bogen" : "Bögen"} à 10 x 15 cm`,
    features: ["Versand inklusive", "Gratis neues Set bei Ablehnung"],
    priceNote: (digital) => `Preise inklusive Steuer, Druck und Versand. Auch als Datei per E-Mail: + ${digital}.`,
    notesTitle: "Gut zu wissen",
    notes: [
      "Wir können nicht garantieren, dass die österreichische Botschaft oder dein Passamt ein selbst gemachtes und gedrucktes Foto akzeptiert. Frag vor der Bestellung nach.",
      "Dieser Dienst ist für österreichische Dokumente gedacht. Für einen deutschen Reisepass oder Personalausweis ist er nicht geeignet: In Deutschland wird das Foto seit dem 1. Mai 2025 digital über Fotograf oder Behörde übermittelt, ein gedrucktes Foto reicht dort nicht.",
      "Wir liefern an Adressen in den Niederlanden, Belgien, Deutschland, Italien, Polen, Österreich und Dänemark. Außerhalb der Niederlande dauert die Lieferung länger.",
      "Die Zahlungsarten hängen vom Lieferland ab (zum Beispiel iDEAL in den Niederlanden, EPS in Österreich, falls aktiviert). Du siehst sie auf der Zahlungsseite.",
      "Bestellseite, Fotoprüfung und Ratgeber sind auf Deutsch. Die vollständigen AGB und die Datenschutzerklärung gibt es auf Niederländisch; auf Deutsch findest du eine Zusammenfassung.",
    ],
    faqEyebrow: "Hilfe",
    faqTitle: "Fragen und Ratgeber",
    faqAll: "Alle Fragen",
    bandTitle: "Mach jetzt dein Foto, zahl, wenn es passt",
    bandText: (price, photos) => `Ab ${price} für ${photos} Passfotos, inklusive Druck und Versand.`,
    bandButton: "Foto machen →",
    mobileCta: "Foto machen · gratis ausprobieren",
  },
  faq: [
    {
      q: "Darf ich mein Passfoto selbst machen?",
      a: "Die Quellen, die wir verwenden, beschreiben die Vorgaben an das Foto. Wir haben nicht bestätigt, ob Botschaft oder Passamt ein selbst gemachtes und gedrucktes Foto annehmen, frag also vor der Bestellung nach. Beurteilt wird das Foto bei der Antragstellung.",
    },
    {
      q: "Wie mache ich das Foto zu Hause?",
      a: "Du fotografierst dich mit Handy oder Laptop oder lässt jemanden im Haushalt fotografieren. Wir prüfen das Foto nach den Vorgaben, schneiden es auf 35 x 45 mm zu, drucken und liefern es. Es kommt kein Fotograf zu dir.",
    },
    {
      q: "Welcher Hintergrund ist nötig?",
      a: "Laut oesterreich.gv.at muss der Hintergrund einfarbig und hell sein, idealerweise hellgrau, mit Kontrast zum Kopf. Unsere Prüfung toleriert eine helle, neutrale Wand, die am Handy leicht grau oder warm wirkt, lehnt aber deutlich farbige, dunkle oder gemusterte Hintergründe und sichtbare Schatten ab.",
    },
    {
      q: "Gilt der Dienst auch für einen deutschen Pass?",
      a: "Nein. In Deutschland wird das Passfoto seit dem 1. Mai 2025 digital über einen Fotografen oder die Behörde übermittelt. Ein selbst gedrucktes Foto reicht dafür nicht. Unser Dienst ist für österreichische Dokumente gedacht.",
    },
    {
      q: "Woher weiß ich, ob mein Foto gut ist?",
      a: "Nach der Aufnahme prüfen wir automatisch Größe, Hintergrund, Beleuchtung, Schärfe, Haltung und Ausdruck. Du siehst für jeden Punkt, was gut ist und was besser sein kann. Bestellen kannst du erst, wenn alles passt.",
    },
    {
      q: "Was, wenn die Behörde das Foto trotzdem ablehnt?",
      a: "Dann bekommst du gratis ein neues Set. Schreib uns innerhalb von 30 Tagen nach der Lieferung und mach ein neues Foto; wir drucken und versenden es kostenlos. Die Garantie gilt für Fotos, die nach den Vorgaben gemacht und für das Dokument verwendet werden, für das sie gemacht wurden.",
    },
    {
      q: "Kann ich auch ein Foto von meinem Kind oder Baby machen?",
      a: "Ja. Laut oesterreich.gv.at gibt es Ausnahmen nur, wenn Entwicklung oder Körper des Kindes es erfordern. Leg ein Baby auf eine einfarbige helle Decke und fotografiere es von oben. Die endgültige Beurteilung liegt bei der Behörde.",
    },
    {
      q: "Wann zahle ich?",
      a: "Erst nachdem du das geprüfte Foto gesehen hast. Ausprobieren ist gratis und ohne Konto. Die Zahlungsarten hängen vom Lieferland ab und du siehst sie auf der Zahlungsseite.",
    },
    {
      q: "Wie schnell habe ich meine Passfotos?",
      a: "Wir geben deine Bestellung innerhalb von 1 Werktag an die Druckerei weiter. In den Niederlanden ist sie meist nach 2 bis 3 Werktagen im Briefkasten. In andere Länder dauert es länger.",
    },
    {
      q: "Auf welches Papier wird gedruckt?",
      a: "Auf glänzendes, glattes Fotopapier ohne Oberflächenstruktur, mit mindestens 400 dpi. Du bekommst einen Bogen 10 x 15 cm mit sechs Passfotos 35 x 45 mm und Schnittmarken. Schneide die Fotos genau an den Marken aus.",
    },
    {
      q: "Was passiert mit meinem Foto?",
      a: "Wir verwenden es nur, um deine Passfotos zu machen. Ohne Bestellung löschen wir es automatisch innerhalb von 24 Stunden, mit Bestellung 30 Tage nach dem Versand. Wir verwenden Fotos nie für Werbung oder zum Training von KI.",
    },
    {
      q: "Bekomme ich das Foto auch nur digital?",
      a: "Du kannst zur Bestellung eine Datei per E-Mail dazunehmen. In Österreich gibt es neben dem Papierfoto auch den digitalen Weg (E-Bild); prüfe bei der Behörde, ob unsere Datei dafür geeignet ist.",
    },
  ],
  faqPage: { eyebrow: "Hilfe", title: "Häufige Fragen", sub: "Such deine Antwort oder stöbere durch die Themen." },
  guides: (f, s) => {
    const h = s.headHeightMm.value;
    return [
      {
        title: "Passfoto für Österreich: die Vorgaben",
        description: "Format, Hintergrund, Kopfgröße, Brille, Kopfbedeckung und Papier: die Vorgaben für das österreichische Passfoto.",
        intro:
          "Diese Übersicht beruht auf der Seite oesterreich.gv.at (Stand 5. Februar 2026). Vorgaben können sich ändern, prüfe deshalb vor dem Antrag die aktuelle Fassung in den Quellen am Ende der Seite.",
        sections: [
          {
            heading: "Format und Hintergrund",
            bullets: [
              `Foto ${s.photoMm.value.width} x ${s.photoMm.value.height} mm, in Farbe`,
              "Hintergrund einfarbig und hell, idealerweise hellgrau, mit Kontrast zum Kopf",
              "Foto nicht älter als 6 Monate",
              "Glattes, glänzendes Papier ohne Oberflächenstruktur",
            ],
          },
          {
            heading: "Gesicht und Kopf",
            bullets: [
              `Der Kopf nimmt etwa zwei Drittel des Bildes ein, bei ${s.photoMm.value.height} mm Höhe rund 30 mm; wir arbeiten mit ${f(h.min)} bis ${f(h.max)} mm von Kinn bis Scheitel`,
              "Der Abstand zwischen den Augen beträgt mindestens 8 mm",
              "Neutraler Ausdruck, Mund geschlossen, Augen unbedeckt",
              "Frontal in die Kamera, Kopf nicht gekippt oder gedreht",
            ],
          },
          {
            heading: "Brille und Kopfbedeckung",
            bullets: ["Brille ist erlaubt, wenn die Augen deutlich zu sehen sind", "Kopfbedeckung nur aus religiösen Gründen"],
          },
          {
            heading: "Kinder",
            paragraphs: ["Ausnahmen gibt es nur, wenn die Entwicklung oder der Körper des Kindes es erfordert."],
          },
        ],
      },
      {
        title: "Passfoto mit dem Handy machen",
        description: "Licht, Hintergrund, Haltung und Brille: So gelingt zu Hause ein Foto, das die Prüfung besteht.",
        intro: "Die meisten abgelehnten Fotos von zu Hause haben dasselbe Problem: falsches Licht oder falscher Hintergrund. Diese Tipps lösen fast alles.",
        sections: [
          {
            heading: "Hintergrund",
            bullets: [
              "Stell dich etwa einen Meter vor eine helle, einfarbige Wand. Weiß oder hellgrau passt, sie muss nicht perfekt weiß sein",
              "Keine Türen, Rahmen, Muster oder Möbel im Hintergrund",
              "Geh etwas von der Wand weg, damit du keinen Schatten darauf wirfst",
            ],
          },
          {
            heading: "Licht",
            bullets: [
              "Dreh das Gesicht zu einem Fenster mit Tageslicht oder stell eine Lampe hinter das Handy",
              "Vermeide grelle Sonne und Licht von nur einer Seite",
              "Kein Blitz: Er verursacht Spiegelungen und rote Augen",
            ],
          },
          {
            heading: "Haltung und Handy",
            bullets: [
              "Handy auf Augenhöhe, am besten auf einem Stativ oder von jemand anderem gehalten",
              "Kopf gerade, Schultern gerade, Blick in die Kamera",
              "Mund geschlossen, neutraler Ausdruck",
              "Wisch die Kameralinse vorher sauber",
            ],
          },
          {
            heading: "Brille und Haare",
            bullets: ["Gegen Spiegelungen im Glas das Handy leicht neigen oder die Brille abnehmen", "Haare dürfen die Augen nicht verdecken"],
          },
        ],
      },
    ];
  },
  guideUi: {
    eyebrow: "Erklärungen und Tipps",
    title: "Ratgeber zum Passfoto",
    sub: "Was die Vorgaben sind und wie du sie erfüllst.",
    read: "Zum Ratgeber →",
    breadcrumb: "Ratgeber",
    updated: (d) => `Aktualisiert am ${d}`,
    related: "Auch lesenswert",
    sources: "Quellen",
    startBefore: "Bereit anzufangen? ",
    startLink: "Mach dein Passfoto zu Hause",
    startMid: " und schau dir vorher die ",
    pricesLink: "Preise",
    startAfter: " an.",
  },
  pages: {
    shipping: {
      title: "Versand und Lieferzeit",
      intro: "Der Versand ist gratis. Wir geben deine Bestellung innerhalb von 1 Werktag nach der Zahlung an unsere Druckerei weiter.",
      items: ["Niederlande: meist in 2 bis 3 Werktagen im Briefkasten.", "Belgien und Deutschland: meist in 3 bis 6 Werktagen.", "Italien, Polen, Österreich und Dänemark: länger; schreib uns, wenn es eilig ist."],
      text: "Deine Passfotos kommen in einem stabilen Umschlag, der durch den Briefkasten passt. Nach dem Versand bekommst du eine E-Mail (derzeit auf Niederländisch).",
      late: "Ist deine Bestellung nach 7 Werktagen nicht da? Schreib uns, dann schicken wir ein neues Set.",
    },
    guarantee: {
      title: "Garantie bei Ablehnung",
      intro: "Lehnt die Behörde dein Foto ab, bekommst du gratis ein neues Set. So geht's:",
      steps: (email) => [
        `Schreib uns innerhalb von 30 Tagen nach der Lieferung an ${email}, mit deiner Bestellnummer und dem Ablehnungsgrund.`,
        "Mach über unsere Seite ein neues Foto; du bekommst einen Link, mit dem du nicht noch einmal zahlst.",
        "Wir drucken und versenden das neue Set kostenlos.",
      ],
      notTitle: "Wann gilt die Garantie nicht?",
      notItems: [
        "Wenn das Foto für ein Dokument verwendet wird, für das es nicht geeignet ist.",
        "Wenn das Foto bei der Antragstellung älter als 6 Monate ist.",
        "Wenn das Foto beschädigt oder außerhalb der Schnittmarken zugeschnitten ist.",
      ],
    },
    contact: {
      title: "Kontakt",
      intro: (email) => `Fragen zu Bestellung, Foto oder Garantie? Schreib uns an ${email}. Wir antworten an Werktagen innerhalb von 1 Werktag.`,
      sendTitle: "Das hilft uns",
      send: ["Deine Bestellnummer (steht in der Bestätigungsmail).", "Bei Ablehnung durch die Behörde: der Grund, den die Behörde genannt hat."],
      companyTitle: "Firmendaten",
      company: (brand, legal) => `${brand} ist ein Dienst von ${legal}.`,
      kvk: "KvK-Nummer",
      vat: "USt-IdNr.",
      email: "E-Mail",
      langNote: "Du kannst uns auf Deutsch, Englisch oder Niederländisch schreiben.",
    },
    cookies: {
      title: "Cookies",
      text: "Diese Seite verwendet keine Tracking- oder Werbe-Cookies. In deinem Browser speichern wir nur, welche freigegebenen Fotos du bestellen willst, damit du sie nicht verlierst. Das wird nach der Bestellung gelöscht.",
    },
  },
  legal: {
    notice: "Das ist eine Zusammenfassung auf Deutsch. Verbindlich ist nur die niederländische Fassung, die noch ein Entwurf ist und nicht rechtlich geprüft wurde.",
    readDutch: "Den vollständigen Text auf Niederländisch lesen",
    terms: {
      title: "AGB (Zusammenfassung)",
      points: [
        "Der Dienst wird von Horsman Engineering (KvK 42192111) erbracht. Wir machen aus Fotos von Kundinnen und Kunden Passfotos, drucken und liefern sie.",
        "Die automatische Prüfung verringert das Risiko einer Ablehnung, aber die Entscheidung liegt bei der Behörde. Deshalb gibt es die Garantie bei Ablehnung.",
        "Alle Preise verstehen sich inklusive Steuer und Versand. Die Zahlung erfolgt im Voraus über Mollie.",
        "Passfotos werden nach deinen Vorgaben (deinem eigenen Foto) angefertigt. Deshalb gibt es kein 14-tägiges Widerrufsrecht (Art. 6:230p Buchst. f des niederländischen Bürgerlichen Gesetzbuchs). Darauf weisen wir vor der Zahlung hin.",
        "Beschwerden schickst du an die E-Mail-Adresse auf der Kontaktseite. Wir antworten innerhalb von 1 Werktag und lösen sie innerhalb von 14 Tagen.",
      ],
    },
    privacy: {
      title: "Datenschutz (Zusammenfassung)",
      points: [
        "Wir verarbeiten dein Foto und das zugeschnittene Passfoto sowie bei einer Bestellung Name, Adresse, E-Mail-Adresse und Zahlungsdaten (über Mollie).",
        "Das Foto dient nur zum Prüfen, Zuschneiden und Drucken, auf Grundlage deiner ausdrücklichen Einwilligung. Wir verwenden Fotos nie für Marketing oder zum Training von KI-Modellen. Die Gesichtserkennung für die Live-Hilfe läuft in deinem eigenen Browser.",
        "Ohne Bestellung wird das Foto innerhalb von 24 Stunden gelöscht. Bei einer Bestellung werden Foto und Druckbogen 30 Tage nach dem Versand gelöscht. Bestell- und Rechnungsdaten bewahren wir 7 Jahre auf (gesetzliche Pflicht).",
        "Auftragsverarbeiter: Supabase (Speicherung, EU), Vercel (Hosting), Anthropic (automatische Fotoprüfung), Mollie (Zahlungen) und Post- bzw. Paketdienste.",
        "Du kannst jederzeit die vorzeitige Löschung, Auskunft oder Berichtigung verlangen, über die Adresse auf der Kontaktseite. Du kannst dich auch bei der niederländischen Datenschutzbehörde (Autoriteit Persoonsgegevens) oder der österreichischen Datenschutzbehörde beschweren.",
      ],
    },
  },
};
