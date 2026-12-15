import type { SiteContent } from "../site-types";

/** Italiano, voor een Italiaans paspoort of CIE (IT). Niet door een moedertaalspreker nagelezen. */
export const it: SiteContent = {
  meta: {
    siteDescription:
      "Scatta la fototessera a casa con il telefono. La controlliamo gratis secondo i requisiti italiani, la stampiamo e la spediamo per posta. Paghi solo dopo il controllo.",
    homeTitle: "Fototessera a casa: controllata, stampata e spedita",
    homeDescription:
      "Scatta la foto con il telefono: la controlliamo secondo i requisiti italiani (35 x 45 mm, sfondo bianco), la stampiamo e la spediamo per posta. Paghi solo dopo il controllo.",
    makenTitle: "Scatta la fototessera con il telefono",
    makenDescription: "Scatta la foto con il telefono o il portatile. Ricevi subito un controllo gratuito dei requisiti e paghi solo quando la foto è corretta.",
    bestellenTitle: "Ordine",
    thanksTitle: "Grazie",
    faqTitle: "Domande frequenti",
    faqDescription: "Risposte su come fare la fototessera da soli, il controllo, la consegna, la garanzia e la privacy.",
    gidsTitle: "Guide sulla fototessera",
    gidsDescription: "I requisiti della fototessera per passaporto e carta d'identità elettronica e i consigli per scattarla con il telefono.",
    garantieTitle: "Garanzia in caso di rifiuto",
    garantieDescription: "La foto è stata rifiutata? Scrivici entro 30 giorni dalla consegna e ricevi gratis una nuova serie.",
    verzendingTitle: "Spedizione e tempi di consegna",
    verzendingDescription: "Spedizione gratuita nei Paesi Bassi, di solito in 2-3 giorni lavorativi. Spediamo anche in Belgio, Germania, Italia, Polonia, Austria e Danimarca.",
    contactTitle: "Contatti",
    contactDescription: "Domande sull'ordine, sulla foto o sulla garanzia? Scrivici: rispondiamo nei giorni lavorativi entro 1 giorno lavorativo.",
    voorwaardenTitle: "Condizioni generali",
    privacyTitle: "Privacy",
    cookiesTitle: "Cookie",
    ogTitle: "Fototessera a casa, nella cassetta.",
    ogLine: "Controllo gratuito dei requisiti. Paghi quando è a posto.",
    productName: "Fototessere fatte a casa, stampate e spedite",
    productDescription: "Fototessere 35 x 45 mm per passaporto e carta d'identità elettronica italiani, ricavate dalla tua foto, controllate, stampate su carta fotografica e spedite.",
  },
  home: {
    eyebrow: "Per passaporto e CIE italiani, per gli italiani nei Paesi Bassi",
    h1a: "La tua fototessera,",
    h1b: "fatta a casa e spedita per posta.",
    intro: (photos, price) =>
      `Scatta la foto con il telefono o il portatile. La controlliamo subito secondo i requisiti italiani e puoi riprovare finché non è a posto. Paghi solo dopo: ${photos} fototessere a ${price}, con stampa e spedizione.`,
    cta: "Scatta la foto →",
    ctaHow: "Come funziona?",
    note: "Provare è gratis e senza account. Paghi solo dopo il controllo.",
    trust: [
      { title: "Prova gratis", text: "Paghi solo dopo il controllo. Riprova quante volte vuoi." },
      { title: "Controllata", text: "Secondo le linee guida ICAO del Ministero degli Esteri" },
      { title: "Spedizione gratuita", text: "Nei Paesi Bassi, di solito in 2-3 giorni lavorativi nella cassetta delle lettere" },
      { title: "Garanzia in caso di rifiuto", text: "Nuova serie gratis se la foto viene rifiutata" },
    ],
    trustNote: "Nessun account. I metodi di pagamento dipendono dal Paese di consegna.",
    howEyebrow: "Come funziona",
    howTitle: "In tre passaggi",
    steps: [
      { title: "Scatta la foto", text: "Con il telefono o il portatile. Mentre sei inquadrato vedi cosa migliorare: più vicino, più luce, testa dritta." },
      { title: "Controlliamo e ritagliamo", text: "Sfondo, luce, posa e misure. Se tutto è a posto, ritagliamo la foto a 35 x 45 mm." },
      { title: "Le foto nella cassetta", text: "Stampate su carta fotografica, con i segni di taglio. Entro 1 giorno lavorativo dal pagamento l'ordine va in stampa." },
    ],
    reqEyebrow: "Requisiti",
    reqTitle: "I requisiti che controlliamo",
    reqIntro: "Misure e regole derivano dalle linee guida ufficiali del Ministero degli Esteri. Le verifichiamo automaticamente sulla tua foto.",
    rules: (f, s) => [
      `Formato: ${s.photoMm.value.width} x ${s.photoMm.value.height} mm, a colori`,
      "Sfondo: bianco, uniforme e illuminato in modo omogeneo",
      `Il viso occupa circa ${f(s.headHeightMm.value.min)} a ${f(s.headHeightMm.value.max)} mm di altezza (70 a 80% della foto)`,
      "Espressione neutra, bocca chiusa, occhi aperti, sguardo in camera, niente occhi rossi o riflessi",
      "Occhiali ammessi senza riflessi, senza lenti colorate né montatura pesante sugli occhi",
      `Foto non più vecchia di ${s.maxAgeMonths.value} mesi`,
    ],
    sources: "Fonte:",
    reqMore: "Tutti i requisiti nella guida →",
    priceEyebrow: "Costi",
    priceTitle: "Prezzi",
    priceSub: "Stampa e spedizione sono incluse. Paghi solo dopo l'approvazione della foto.",
    badgeDuo: "Per 2 persone",
    badgeGezin: "Prezzo più basso per foto",
    perPhoto: (p) => `${p} a foto`,
    sheets: (n) => `${n} ${n === 1 ? "foglio" : "fogli"} da 10 x 15 cm`,
    features: ["Spedizione inclusa", "Nuova serie gratis in caso di rifiuto"],
    priceNote: (digital) => `Prezzi IVA, stampa e spedizione inclusi. Anche come file digitale via e-mail: + ${digital}.`,
    notesTitle: "Da sapere",
    notes: [
      "Non possiamo garantire che l'Ambasciata d'Italia all'Aia accetti una foto scattata da te e stampata. Chiedi conferma all'ambasciata prima di ordinare.",
      "Per chiedere il passaporto all'Aia devi essere iscritto all'AIRE presso l'Ambasciata, e gli appuntamenti si prendono online con Prenot@MI (fonte: sito dell'Ambasciata).",
      "Spediamo a indirizzi nei Paesi Bassi, in Belgio, Germania, Italia, Polonia, Austria e Danimarca. Fuori dai Paesi Bassi la consegna richiede più tempo.",
      "I metodi di pagamento dipendono dal Paese di consegna (per esempio iDEAL nei Paesi Bassi). Li vedi nella pagina di pagamento.",
      "La pagina d'ordine, il controllo della foto e le guide sono in italiano. Condizioni complete e informativa privacy sono in olandese; in italiano trovi un riassunto.",
    ],
    faqEyebrow: "Aiuto",
    faqTitle: "Domande e guide",
    faqAll: "Tutte le domande",
    bandTitle: "Scatta la foto adesso, paga quando è a posto",
    bandText: (price, photos) => `Da ${price} per ${photos} fototessere, con stampa e spedizione.`,
    bandButton: "Scatta la foto →",
    mobileCta: "Scatta la foto · prova gratis",
  },
  faq: [
    {
      q: "Posso fare la fototessera da solo per il passaporto o la CIE?",
      a: "Le fonti che usiamo descrivono i requisiti della foto. Non abbiamo la conferma che l'ambasciata o il consolato accettino una foto scattata e stampata da te, quindi chiedilo prima di ordinare. L'addetto valuta la foto quando presenti la richiesta.",
    },
    {
      q: "Come si fa la fototessera a casa?",
      a: "Scatti la foto con il telefono o il portatile, oppure la fai scattare a qualcuno in casa. Noi la controlliamo secondo i requisiti, la ritagliamo a 35 x 45 mm, la stampiamo e la spediamo. Nessun fotografo viene a casa tua.",
    },
    {
      q: "Che sfondo serve?",
      a: "Il Ministero degli Esteri indica uno sfondo bianco e illuminato in modo uniforme. Il nostro controllo tollera una parete chiara e neutra che il telefono rende leggermente grigia o calda, ma boccia sfondi chiaramente colorati, scuri, con ombre o disegni.",
    },
    {
      q: "Come so se la mia foto va bene?",
      a: "Dopo lo scatto controlliamo automaticamente misure, sfondo, illuminazione, nitidezza, posa ed espressione. Per ogni punto vedi cosa va bene e cosa migliorare. Puoi ordinare solo quando tutto è a posto.",
    },
    {
      q: "E se l'ufficio rifiuta comunque la foto?",
      a: "Ricevi gratis una nuova serie. Scrivici entro 30 giorni dalla consegna e scatta una nuova foto: la stampiamo e la spediamo senza costi. La garanzia vale per foto scattate secondo i requisiti e usate per il documento per cui sono state fatte.",
    },
    {
      q: "Posso fare la foto a un bambino o a un neonato?",
      a: "Sì, ma la fonte che usiamo non indica regole particolari per i bambini, quindi la foto deve rispettare gli stessi requisiti. Per un neonato, adagialo su una coperta chiara e uniforme e fotografalo dall'alto. La valutazione finale spetta all'ufficio.",
    },
    {
      q: "Quando pago?",
      a: "Solo dopo aver visto la foto controllata. Provare è gratis e senza account. I metodi di pagamento dipendono dal Paese di consegna e li vedi nella pagina di pagamento.",
    },
    {
      q: "In quanto tempo ricevo le foto?",
      a: "Passiamo l'ordine alla tipografia entro 1 giorno lavorativo. Nei Paesi Bassi arriva di solito in 2-3 giorni lavorativi. Verso gli altri Paesi ci vuole più tempo.",
    },
    {
      q: "Su che carta stampate le foto?",
      a: "Su carta fotografica, ad almeno 400 dpi. Ricevi un foglio da 10 x 15 cm con sei fototessere da 35 x 45 mm e segni di taglio. Ritagliale con precisione lungo i segni.",
    },
    {
      q: "Che fine fa la mia foto?",
      a: "La usiamo solo per realizzare le tue fototessere. Senza ordine la cancelliamo automaticamente entro 24 ore, con un ordine 30 giorni dopo la spedizione. Non usiamo mai le foto per pubblicità né per addestrare l'IA.",
    },
    {
      q: "Posso avere solo la foto digitale?",
      a: "Puoi aggiungere un file digitale all'ordine. La fonte che usiamo per la CIE ammette anche una foto digitale (per esempio su chiavetta USB): verifica i requisiti dell'ufficio prima di usare il nostro file.",
    },
  ],
  faqPage: { eyebrow: "Aiuto", title: "Domande frequenti", sub: "Cerca la risposta o sfoglia gli argomenti." },
  guides: (f, s) => {
    const h = s.headHeightMm.value;
    return [
      {
        title: "Fototessera per passaporto e CIE italiani: i requisiti",
        description: "Formato, sfondo, altezza del viso, occhiali, copricapo e carta: i requisiti della fototessera per passaporto e carta d'identità elettronica.",
        intro:
          "Questo riepilogo si basa sulle linee guida ICAO del Ministero degli Esteri e su Altroconsumo. Le regole possono cambiare: prima di presentare la richiesta controlla la versione aggiornata nelle fonti in fondo alla pagina.",
        sections: [
          {
            heading: "Formato e sfondo",
            bullets: [
              `Foto ${s.photoMm.value.width} x ${s.photoMm.value.height} mm, a colori`,
              "Sfondo bianco, uniforme e illuminato in modo omogeneo",
              "Foto non più vecchia di 6 mesi",
              "Carta di alta qualità, ad alta definizione",
            ],
          },
          {
            heading: "Viso ed espressione",
            bullets: [
              `Il viso occupa il 70-80% della foto: su ${s.photoMm.value.height} mm sono circa ${f(h.min)}-${f(h.max)} mm dal mento alla sommità della testa`,
              "Espressione neutra, bocca chiusa, occhi aperti",
              "Sguardo dritto in camera, nessun occhio rosso né riflesso del flash",
            ],
          },
          {
            heading: "Occhiali e copricapo",
            bullets: [
              "Occhiali ammessi se non ci sono riflessi; niente lenti colorate né montatura pesante sugli occhi",
              "Copricapo solo per motivi religiosi, con il viso visibile dal mento alla fronte e sui due lati",
            ],
          },
        ],
      },
      {
        title: "Come scattare la fototessera con il telefono",
        description: "Luce, sfondo, posa e occhiali: come fare a casa una foto che supera il controllo.",
        intro: "La maggior parte delle foto casalinghe respinte ha lo stesso problema: luce o sfondo sbagliati. Questi consigli risolvono quasi tutto.",
        sections: [
          {
            heading: "Sfondo",
            bullets: [
              "Mettiti a circa un metro da una parete chiara e uniforme. Bianca o grigio chiaro va bene, non deve essere perfettamente bianca",
              "Niente porte, cornici, disegni o mobili alle spalle",
              "Allontanati dalla parete per non proiettarvi l'ombra",
            ],
          },
          {
            heading: "Luce",
            bullets: [
              "Gira il viso verso una finestra con luce naturale oppure metti una lampada dietro il telefono",
              "Evita il sole forte e la luce da un solo lato",
              "Niente flash: crea riflessi e occhi rossi",
            ],
          },
          {
            heading: "Posa e telefono",
            bullets: [
              "Telefono all'altezza degli occhi, meglio su un supporto o tenuto da qualcun altro",
              "Testa dritta, spalle dritte, sguardo in camera",
              "Bocca chiusa, espressione neutra",
              "Pulisci l'obiettivo prima di scattare",
            ],
          },
          {
            heading: "Occhiali e capelli",
            bullets: ["Per evitare i riflessi sulle lenti inclina leggermente il telefono, oppure togli gli occhiali", "I capelli non devono coprire gli occhi"],
          },
        ],
      },
    ];
  },
  guideUi: {
    eyebrow: "Spiegazioni e consigli",
    title: "Guide sulla fototessera",
    sub: "Quali sono i requisiti e come rispettarli.",
    read: "Leggi la guida →",
    breadcrumb: "Guide",
    updated: (d) => `Aggiornato il ${d}`,
    related: "Leggi anche",
    sources: "Fonti",
    startBefore: "Pronto a iniziare? ",
    startLink: "Scatta la foto a casa",
    startMid: " e guarda prima i ",
    pricesLink: "prezzi",
    startAfter: ".",
  },
  pages: {
    shipping: {
      title: "Spedizione e tempi di consegna",
      intro: "La spedizione è gratuita. Passiamo l'ordine alla tipografia entro 1 giorno lavorativo dal pagamento.",
      items: ["Paesi Bassi: di solito in 2-3 giorni lavorativi nella cassetta delle lettere.", "Belgio e Germania: di solito in 3-6 giorni lavorativi.", "Italia, Polonia, Austria e Danimarca: più a lungo; scrivici se hai fretta."],
      text: "Spediamo le foto in una busta rigida che entra nella cassetta delle lettere. Dopo la spedizione ricevi un'e-mail (per ora in olandese).",
      late: "L'ordine non è arrivato dopo 7 giorni lavorativi? Scrivici e ti spediamo una nuova serie.",
    },
    guarantee: {
      title: "Garanzia in caso di rifiuto",
      intro: "Se l'ufficio rifiuta la foto, ricevi gratis una nuova serie. Ecco come funziona:",
      steps: (email) => [
        `Scrivici entro 30 giorni dalla consegna a ${email}, con il numero d'ordine e il motivo del rifiuto.`,
        "Scatta una nuova foto sul nostro sito; riceverai un link con cui non paghi di nuovo.",
        "Stampiamo e spediamo la nuova serie senza costi.",
      ],
      notTitle: "Quando la garanzia non vale?",
      notItems: [
        "Se la foto viene usata per un documento per cui non è adatta.",
        "Se al momento della richiesta la foto ha più di 6 mesi.",
        "Se la foto è danneggiata o ritagliata fuori dai segni di taglio.",
      ],
    },
    contact: {
      title: "Contatti",
      intro: (email) => `Domande sull'ordine, sulla foto o sulla garanzia? Scrivici a ${email}. Rispondiamo nei giorni lavorativi entro 1 giorno lavorativo.`,
      sendTitle: "Cosa indicare",
      send: ["Il numero d'ordine (è nell'e-mail di conferma).", "In caso di rifiuto da parte dell'ufficio: il motivo indicato dall'addetto."],
      companyTitle: "Dati dell'azienda",
      company: (brand, legal) => `${brand} è un servizio di ${legal}.`,
      kvk: "Numero KvK",
      vat: "Partita IVA",
      email: "E-mail",
      langNote: "Puoi scriverci in italiano, inglese o olandese.",
    },
    cookies: {
      title: "Cookie",
      text: "Questo sito non usa cookie di tracciamento né pubblicitari. Nel tuo browser salviamo soltanto quali foto approvate vuoi ordinare, così non le perdi. Viene cancellato dopo l'ordine.",
    },
  },
  legal: {
    notice: "Questo è un riassunto in italiano. Vale solo la versione in olandese, che è ancora una bozza e non è stata verificata da un legale.",
    readDutch: "Leggi il testo completo in olandese",
    terms: {
      title: "Condizioni generali (riassunto)",
      points: [
        "Il servizio è offerto da Horsman Engineering (KvK 42192111). Realizziamo fototessere dalle foto dei clienti, le stampiamo e le spediamo.",
        "Il controllo automatico riduce il rischio di rifiuto, ma la decisione spetta all'ufficio. Per questo offriamo una garanzia in caso di rifiuto.",
        "Tutti i prezzi includono IVA e spedizione. Il pagamento è anticipato, tramite Mollie.",
        "Le fototessere sono realizzate secondo le tue specifiche (la tua foto), quindi non vale il diritto di recesso di 14 giorni (art. 6:230p lett. f del codice civile olandese). Lo comunichiamo prima del pagamento.",
        "Invia i reclami all'e-mail indicata nella pagina Contatti. Rispondiamo entro 1 giorno lavorativo e risolviamo entro 14 giorni.",
      ],
    },
    privacy: {
      title: "Privacy (riassunto)",
      points: [
        "Trattiamo la tua foto e la fototessera ritagliata e, con un ordine, nome, indirizzo, e-mail e dati di pagamento (tramite Mollie).",
        "Usiamo la foto solo per controllarla, ritagliarla e stamparla, in base al tuo consenso esplicito. Non usiamo le foto per marketing né per addestrare modelli di IA. Il riconoscimento del viso per la guida in diretta avviene nel tuo browser.",
        "Senza ordine la foto viene cancellata entro 24 ore. Con un ordine, foto e foglio di stampa vengono cancellati 30 giorni dopo la spedizione. I dati dell'ordine e della fattura si conservano 7 anni (obbligo di legge).",
        "Responsabili del trattamento: Supabase (archiviazione, UE), Vercel (hosting), Anthropic (controllo automatico della foto), Mollie (pagamenti) e corrieri o servizi postali.",
        "Puoi chiedere in qualsiasi momento la cancellazione anticipata, l'accesso o la rettifica scrivendo all'indirizzo della pagina Contatti. Puoi anche presentare reclamo all'autorità olandese per la protezione dei dati (Autoriteit Persoonsgegevens) o al Garante per la protezione dei dati personali.",
      ],
    },
  },
};
