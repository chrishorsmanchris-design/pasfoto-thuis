import type { SiteContent } from "../site-types";

/** Polski, voor een Pools paspoort of dowód osobisty (PL). Niet door een moedertaalspreker nagelezen. */
export const pl: SiteContent = {
  meta: {
    siteDescription:
      "Zrób zdjęcie paszportowe w domu telefonem. Sprawdzimy je za darmo pod kątem polskich wymagań, wydrukujemy i wyślemy pocztą. Płacisz dopiero po sprawdzeniu.",
    homeTitle: "Zdjęcie paszportowe w domu: sprawdzone, wydrukowane i wysłane",
    homeDescription:
      "Zrób zdjęcie telefonem, a my sprawdzimy je pod kątem polskich wymagań (35 x 45 mm, białe tło), wydrukujemy i wyślemy pocztą. Płacisz dopiero po sprawdzeniu.",
    makenTitle: "Zrób zdjęcie paszportowe telefonem",
    makenDescription: "Zrób zdjęcie telefonem lub laptopem. Od razu dostajesz bezpłatną kontrolę wymagań, a płacisz dopiero, gdy zdjęcie jest dobre.",
    bestellenTitle: "Zamówienie",
    thanksTitle: "Dziękujemy",
    faqTitle: "Najczęstsze pytania",
    faqDescription: "Odpowiedzi na pytania o samodzielne zdjęcie paszportowe, kontrolę, dostawę, gwarancję i prywatność.",
    gidsTitle: "Poradniki o zdjęciach paszportowych",
    gidsDescription: "Wymagania dla polskiego zdjęcia do paszportu i dowodu oraz wskazówki, jak zrobić je telefonem.",
    garantieTitle: "Gwarancja w razie odrzucenia zdjęcia",
    garantieDescription: "Urząd odrzucił zdjęcie? Napisz do nas w ciągu 30 dni od dostawy, a dostaniesz nowy komplet za darmo.",
    verzendingTitle: "Wysyłka i czas dostawy",
    verzendingDescription: "Darmowa wysyłka w Holandii, zwykle 2 do 3 dni roboczych. Wysyłamy też do Belgii, Niemiec, Włoch, Polski, Austrii i Danii.",
    contactTitle: "Kontakt",
    contactDescription: "Pytania o zamówienie, zdjęcie lub gwarancję? Napisz do nas, odpowiadamy w dni robocze w ciągu 1 dnia roboczego.",
    voorwaardenTitle: "Regulamin",
    privacyTitle: "Prywatność",
    cookiesTitle: "Pliki cookie",
    ogTitle: "Zdjęcie paszportowe w domu, w skrzynce.",
    ogLine: "Bezpłatna kontrola wymagań. Płacisz, gdy zdjęcie jest dobre.",
    productName: "Zdjęcia paszportowe zrobione w domu, wydrukowane i wysłane",
    productDescription: "Zdjęcia 35 x 45 mm do polskiego paszportu i dowodu osobistego, zrobione z Twojego zdjęcia, sprawdzone, wydrukowane na papierze fotograficznym i wysłane.",
  },
  home: {
    eyebrow: "Zdjęcie do polskiego paszportu lub dowodu, dla Polaków w Holandii",
    h1a: "Twoje zdjęcie paszportowe,",
    h1b: "zrobione w domu i wysłane pocztą.",
    intro: (photos, price) =>
      `Zrób zdjęcie telefonem lub laptopem. Od razu sprawdzimy je pod kątem polskich wymagań, a Ty próbujesz do skutku. Dopiero potem płacisz: ${photos} zdjęć za ${price}, z drukiem i wysyłką.`,
    cta: "Zrób zdjęcie →",
    ctaHow: "Jak to działa?",
    note: "Próbowanie jest bezpłatne i bez konta. Płacisz dopiero po sprawdzeniu.",
    trust: [
      { title: "Za darmo na próbę", text: "Płacisz dopiero po sprawdzeniu. Próbuj tyle razy, ile chcesz." },
      { title: "Sprawdzone", text: "Pod kątem wymagań z gov.pl" },
      { title: "Darmowa wysyłka", text: "W Holandii, zwykle w 2 do 3 dni roboczych w skrzynce" },
      { title: "Gwarancja akceptacji", text: "Darmowy nowy komplet, jeśli urząd odrzuci zdjęcie" },
    ],
    trustNote: "Bez konta. Metody płatności zależą od kraju dostawy.",
    howEyebrow: "Jak to działa",
    howTitle: "W trzech krokach",
    steps: [
      { title: "Zrób zdjęcie", text: "Telefonem lub laptopem. Na bieżąco widzisz, co poprawić: bliżej, więcej światła, głowa prosto." },
      { title: "Sprawdzamy i przycinamy", text: "Tło, światło, postawa i rozmiar. Jeśli wszystko się zgadza, przycinamy zdjęcie do 35 x 45 mm." },
      { title: "Zdjęcia w skrzynce", text: "Wydrukowane na papierze fotograficznym, z liniami do cięcia. W ciągu 1 dnia roboczego po płatności zamówienie trafia do drukarni." },
    ],
    reqEyebrow: "Wymagania",
    reqTitle: "Według tych wymagań sprawdzamy zdjęcie",
    reqIntro: "Wymiary i zasady pochodzą z oficjalnego źródła polskiej administracji. Sprawdzamy je automatycznie na Twoim zdjęciu.",
    rules: (f, s) => [
      `Format: ${s.photoMm.value.width} x ${s.photoMm.value.height} mm, kolorowe`,
      "Tło: białe, jednolite, równomiernie oświetlone",
      `Twarz i głowa zajmują około ${f(s.headHeightMm.value.min)} do ${f(s.headHeightMm.value.max)} mm wysokości (70 do 80% zdjęcia)`,
      "Wyraz twarzy naturalny, usta zamknięte, oczy otwarte, brwi widoczne",
      "Okulary korekcyjne tylko wtedy, gdy oczy są widoczne, bez odbić, a oprawki nie zasłaniają brwi",
      `Zdjęcie nie starsze niż ${s.maxAgeMonths.value} miesięcy`,
    ],
    sources: "Źródło:",
    reqMore: "Wszystkie wymagania w poradniku →",
    priceEyebrow: "Koszty",
    priceTitle: "Cennik",
    priceSub: "Druk i wysyłka są w cenie. Płacisz dopiero po zatwierdzeniu zdjęcia.",
    badgeDuo: "Dla 2 osób",
    badgeGezin: "Najniższa cena za zdjęcie",
    perPhoto: (p) => `${p} za zdjęcie`,
    sheets: (n) => `${n} ${n === 1 ? "arkusz" : n < 5 ? "arkusze" : "arkuszy"} 10 x 15 cm`,
    features: ["Wysyłka w cenie", "Darmowy nowy komplet po odrzuceniu"],
    priceNote: (digital) => `Ceny zawierają VAT, druk i wysyłkę. Możesz dodać plik cyfrowy e-mailem: + ${digital}.`,
    notesTitle: "Dobrze wiedzieć",
    notes: [
      "Nie możemy zagwarantować, że Ambasada RP w Hadze zaakceptuje zdjęcie zrobione samodzielnie i wydrukowane. Zapytaj o to ambasadę przed zamówieniem.",
      "Wysyłamy na adresy w Holandii, Belgii, Niemczech, Włoszech, Polsce, Austrii i Danii. Czas dostawy poza Holandią jest dłuższy.",
      "Metody płatności zależą od kraju dostawy (np. iDEAL w Holandii, BLIK lub Przelewy24 w Polsce, o ile są włączone). Zobaczysz je na stronie płatności.",
      "Strona zamówienia, kontrola zdjęcia i poradniki są po polsku. Pełny regulamin i polityka prywatności są po niderlandzku; po polsku podajemy streszczenie.",
    ],
    faqEyebrow: "Pomoc",
    faqTitle: "Pytania i poradniki",
    faqAll: "Wszystkie pytania",
    bandTitle: "Zrób zdjęcie teraz, zapłać, gdy będzie dobre",
    bandText: (price, photos) => `Od ${price} za ${photos} zdjęć, z drukiem i wysyłką.`,
    bandButton: "Zrób zdjęcie →",
    mobileCta: "Zrób zdjęcie · próbuj za darmo",
  },
  faq: [
    {
      q: "Czy mogę sam zrobić zdjęcie do paszportu lub dowodu?",
      a: "Źródła, z których korzystamy, opisują wymagania dla samego zdjęcia. Nie potwierdziliśmy, czy konsulat lub ambasada przyjmuje zdjęcie zrobione i wydrukowane samodzielnie, więc zapytaj o to przed zamówieniem. Urzędnik ocenia zdjęcie przy składaniu wniosku.",
    },
    {
      q: "Jak zrobić zdjęcie w domu?",
      a: "Robisz zdjęcie telefonem lub laptopem albo prosisz kogoś w domu. My sprawdzamy je pod kątem wymagań, przycinamy do 35 x 45 mm, drukujemy i wysyłamy. Fotograf nie przychodzi do domu.",
    },
    {
      q: "Jakie tło jest wymagane?",
      a: "Według gov.pl tło ma być białe i równomiernie oświetlone. Nasza kontrola toleruje jasną, neutralną ścianę, która na telefonie wychodzi lekko szara lub ciepła, ale odrzuca wyraźnie kolorowe, ciemne lub pokryte cieniem tło.",
    },
    {
      q: "Skąd wiem, czy moje zdjęcie jest dobre?",
      a: "Po zrobieniu zdjęcia sprawdzamy automatycznie rozmiar, tło, oświetlenie, ostrość, postawę i wyraz twarzy. Dla każdego elementu widzisz, co jest dobre, a co można poprawić. Zamówić możesz dopiero wtedy, gdy wszystko się zgadza.",
    },
    {
      q: "Co, jeśli urząd mimo to odrzuci zdjęcie?",
      a: "Dostajesz za darmo nowy komplet. Napisz do nas w ciągu 30 dni od dostawy i zrób nowe zdjęcie; wydrukujemy je i wyślemy bez kosztów. Gwarancja dotyczy zdjęć zrobionych według wymagań i użytych do dokumentu, do którego zostały zrobione.",
    },
    {
      q: "Czy mogę zrobić zdjęcie dziecka lub niemowlęcia?",
      a: "Tak. Według gov.pl u dzieci do 5 lat dopuszczalne są zamknięte oczy lub otwarte usta. Niemowlę połóż na jednolitym jasnym kocu i fotografuj z góry. Kontrola dla dzieci jest łagodniejsza, ale urząd ocenia zdjęcie ostatecznie.",
    },
    {
      q: "Kiedy płacę?",
      a: "Dopiero po zobaczeniu sprawdzonego zdjęcia. Próbowanie jest bezpłatne i bez konta. Metody płatności zależą od kraju dostawy i widzisz je na stronie płatności.",
    },
    {
      q: "Jak szybko dostanę zdjęcia?",
      a: "Zamówienie przekazujemy do drukarni w ciągu 1 dnia roboczego. Przesyłka w Holandii jest zwykle w skrzynce po 2 do 3 dniach roboczych. Do innych krajów trwa to dłużej.",
    },
    {
      q: "Na jakim papierze drukujecie zdjęcia?",
      a: "Na papierze fotograficznym, w rozdzielczości co najmniej 400 dpi. Dostajesz arkusz 10 x 15 cm z sześcioma zdjęciami 35 x 45 mm i liniami do cięcia. Wycinaj zdjęcia dokładnie wzdłuż linii.",
    },
    {
      q: "Co dzieje się z moim zdjęciem?",
      a: "Używamy go wyłącznie do wykonania zdjęć paszportowych. Bez zamówienia usuwamy je automatycznie w ciągu 24 godzin, a przy zamówieniu 30 dni po wysyłce. Nigdy nie używamy zdjęć do reklamy ani do trenowania AI.",
    },
    {
      q: "Czy mogę dostać tylko plik cyfrowy?",
      a: "Plik cyfrowy możesz dokupić do wydruku. Przy składaniu wniosku online w Polsce wymagane jest zdjęcie cyfrowe według zasad gov.pl; sprawdź tam, czy nasz plik spełnia wymagania, zanim go wyślesz.",
    },
  ],
  faqPage: { eyebrow: "Pomoc", title: "Najczęstsze pytania", sub: "Znajdź odpowiedź albo przeglądaj tematy." },
  guides: (f, s) => {
    const h = s.headHeightMm.value;
    return [
      {
        title: "Zdjęcie do polskiego paszportu i dowodu: wymagania",
        description: "Format, tło, wysokość głowy, okulary, nakrycie głowy i dzieci: wymagania na zdjęcie do polskiego dokumentu.",
        intro:
          "To zestawienie opiera się na oficjalnej stronie gov.pl o zdjęciu do dowodu lub paszportu. Przepisy mogą się zmienić, więc przed złożeniem wniosku sprawdź aktualną wersję w źródle na dole strony.",
        sections: [
          {
            heading: "Format i tło",
            bullets: [
              `Zdjęcie ${s.photoMm.value.width} x ${s.photoMm.value.height} mm, w kolorze`,
              "Tło białe i równomiernie oświetlone, bez cieni i wzorów",
              "Zdjęcie nie starsze niż 6 miesięcy",
              "Papier bez zagnieceń i uszkodzeń",
            ],
          },
          {
            heading: "Twarz i głowa",
            bullets: [
              `Twarz zajmuje 70 do 80% wysokości zdjęcia, co przy ${s.photoMm.value.height} mm daje około ${f(h.min)} do ${f(h.max)} mm od brody do czubka głowy`,
              "Cała głowa i górna część ramion w kadrze",
              "Wyraz twarzy naturalny, usta zamknięte, oczy otwarte, brwi widoczne",
              "Patrz prosto w obiektyw, głowa nie pochylona ani obrócona",
            ],
          },
          {
            heading: "Okulary i nakrycie głowy",
            bullets: [
              "Okulary korekcyjne są dopuszczalne, jeśli oczy są widoczne, nie ma odbić, a oprawki nie zasłaniają brwi",
              "Nakrycie głowy tylko z powodów religijnych, z oświadczeniem wspólnoty wyznaniowej zarejestrowanej w Polsce; owal twarzy i linia uszu muszą być widoczne",
            ],
          },
          {
            heading: "Dzieci",
            paragraphs: ["U dzieci do 5 lat dopuszczalne są zamknięte oczy lub otwarte usta. Pozostałe wymagania dotyczące formatu i tła zostają takie same."],
          },
        ],
      },
      {
        title: "Jak zrobić zdjęcie paszportowe telefonem",
        description: "Światło, tło, postawa i okulary: jak w domu zrobić zdjęcie, które przejdzie kontrolę.",
        intro: "Większość odrzuconych zdjęć domowych ma ten sam problem: złe światło albo tło. Te wskazówki rozwiązują większość z nich.",
        sections: [
          {
            heading: "Tło",
            bullets: [
              "Stań około metra przed jasną, jednolitą ścianą. Biała lub jasnoszara wystarczy, nie musi być idealnie biała",
              "Bez drzwi, ram, wzorów i mebli w tle",
              "Odsuń się od ściany, żeby nie rzucać na nią cienia",
            ],
          },
          {
            heading: "Światło",
            bullets: [
              "Stań twarzą do okna z dziennym światłem albo ustaw lampę za telefonem",
              "Unikaj ostrego słońca i światła tylko z jednej strony",
              "Bez lampy błyskowej: powoduje odblaski",
            ],
          },
          {
            heading: "Postawa i telefon",
            bullets: [
              "Telefon na wysokości oczu, najlepiej na statywie albo trzymany przez kogoś innego",
              "Głowa prosto, ramiona proste, patrz w obiektyw",
              "Usta zamknięte, wyraz twarzy neutralny, brwi widoczne",
              "Przetrzyj obiektyw przed zdjęciem",
            ],
          },
          {
            heading: "Okulary i włosy",
            bullets: ["Bez odbić w szkłach: lekko pochyl telefon albo zdejmij okulary", "Włosy nie mogą zasłaniać oczu ani brwi"],
          },
        ],
      },
    ];
  },
  guideUi: {
    eyebrow: "Wyjaśnienia i wskazówki",
    title: "Poradniki o zdjęciach paszportowych",
    sub: "Jakie są wymagania i jak je spełnić.",
    read: "Czytaj poradnik →",
    breadcrumb: "Poradniki",
    updated: (d) => `Zaktualizowano ${d}`,
    related: "Czytaj także",
    sources: "Źródła",
    startBefore: "Gotowy, by zacząć? ",
    startLink: "Zrób zdjęcie w domu",
    startMid: " i zobacz najpierw ",
    pricesLink: "cennik",
    startAfter: ".",
  },
  pages: {
    shipping: {
      title: "Wysyłka i czas dostawy",
      intro: "Wysyłka jest darmowa. Zamówienie przekazujemy drukarni w ciągu 1 dnia roboczego po płatności.",
      items: ["Holandia: zwykle w 2 do 3 dni roboczych w skrzynce.", "Belgia i Niemcy: zwykle w 3 do 6 dni roboczych.", "Włochy, Polska, Austria i Dania: dłużej; napisz do nas, jeśli zależy Ci na czasie."],
      text: "Zdjęcia wysyłamy w sztywnej kopercie, która mieści się w skrzynce. Po wysłaniu dostaniesz e-mail (na razie po niderlandzku).",
      late: "Nie dotarło po 7 dniach roboczych? Napisz do nas, a wyślemy nowy komplet.",
    },
    guarantee: {
      title: "Gwarancja w razie odrzucenia",
      intro: "Jeśli urząd odrzuci zdjęcie, dostajesz za darmo nowy komplet. Jak to działa:",
      steps: (email) => [
        `Napisz do nas w ciągu 30 dni od dostawy na ${email}, podając numer zamówienia i powód odrzucenia.`,
        "Zrób nowe zdjęcie na naszej stronie; dostaniesz link, dzięki któremu nie płacisz ponownie.",
        "Wydrukujemy i wyślemy nowy komplet bez kosztów.",
      ],
      notTitle: "Kiedy gwarancja nie obowiązuje?",
      notItems: [
        "Gdy zdjęcie jest użyte do dokumentu, do którego się nie nadaje.",
        "Gdy zdjęcie w chwili składania wniosku jest starsze niż 6 miesięcy.",
        "Gdy zdjęcie jest uszkodzone lub przycięte poza liniami cięcia.",
      ],
    },
    contact: {
      title: "Kontakt",
      intro: (email) => `Pytania o zamówienie, zdjęcie lub gwarancję? Napisz na ${email}. Odpowiadamy w dni robocze w ciągu 1 dnia roboczego.`,
      sendTitle: "Warto podać",
      send: ["Numer zamówienia (jest w e-mailu z potwierdzeniem).", "Przy odrzuceniu przez urząd: powód podany przez urzędnika."],
      companyTitle: "Dane firmy",
      company: (brand, legal) => `${brand} jest usługą firmy ${legal}.`,
      kvk: "Numer KvK",
      vat: "Numer VAT",
      email: "E-mail",
      langNote: "Możesz pisać po polsku, angielsku lub niderlandzku.",
    },
    cookies: {
      title: "Pliki cookie",
      text: "Ta strona nie używa cookies śledzących ani reklamowych. W Twojej przeglądarce zapamiętujemy tylko, które zatwierdzone zdjęcia chcesz zamówić, żebyś ich nie zgubił. Po zamówieniu zostaje to usunięte.",
    },
  },
  legal: {
    notice: "To jest streszczenie w języku polskim. Wiążąca jest wyłącznie wersja niderlandzka, która jest jeszcze w wersji roboczej i nie została sprawdzona prawnie.",
    readDutch: "Przeczytaj pełny tekst po niderlandzku",
    terms: {
      title: "Regulamin (streszczenie)",
      points: [
        "Usługę świadczy Horsman Engineering (KvK 42192111). Robimy zdjęcia paszportowe z Twoich zdjęć, drukujemy je i wysyłamy.",
        "Automatyczna kontrola zmniejsza ryzyko odrzucenia, ale decyzję podejmuje urząd. Dlatego oferujemy gwarancję w razie odrzucenia.",
        "Wszystkie ceny zawierają VAT i wysyłkę. Płatność jest z góry, przez Mollie.",
        "Zdjęcia są robione według Twoich specyfikacji (Twoje własne zdjęcie), dlatego nie przysługuje 14-dniowe prawo odstąpienia od umowy (art. 6:230p lit. f holenderskiego kodeksu cywilnego). Informujemy o tym przed płatnością.",
        "Reklamacje wysyłaj na adres e-mail ze strony Kontakt. Odpowiadamy w ciągu 1 dnia roboczego i rozwiązujemy sprawę w ciągu 14 dni.",
      ],
    },
    privacy: {
      title: "Prywatność (streszczenie)",
      points: [
        "Przetwarzamy Twoje zdjęcie i przycięte zdjęcie paszportowe oraz, przy zamówieniu, imię i nazwisko, adres, e-mail i dane płatności (przez Mollie).",
        "Zdjęcie służy wyłącznie do sprawdzenia, przycięcia i wydrukowania, na podstawie Twojej wyraźnej zgody. Nie używamy zdjęć do marketingu ani do trenowania modeli AI. Rozpoznawanie twarzy podczas wskazówek na żywo działa w Twojej przeglądarce.",
        "Bez zamówienia zdjęcie jest usuwane w ciągu 24 godzin. Przy zamówieniu zdjęcie i arkusz są usuwane 30 dni po wysyłce. Dane zamówienia i faktury przechowujemy 7 lat (obowiązek prawny).",
        "Podmioty przetwarzające: Supabase (przechowywanie, UE), Vercel (hosting), Anthropic (automatyczna kontrola zdjęcia), Mollie (płatności) i firmy kurierskie lub pocztowe.",
        "Możesz w każdej chwili poprosić o usunięcie zdjęcia, wgląd lub sprostowanie danych, pisząc na adres ze strony Kontakt. Możesz też złożyć skargę do holenderskiego organu ochrony danych (Autoriteit Persoonsgegevens) lub do polskiego UODO.",
      ],
    },
  },
};
