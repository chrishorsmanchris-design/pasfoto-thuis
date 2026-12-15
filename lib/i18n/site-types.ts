import type { CountrySpec } from "@/lib/countries";
import type { FaqItem } from "@/lib/content/faq";

/** Getal met decimale komma of punt, zoals de taal dat schrijft (31.5 wordt "31,5"). */
export type Fmt = (n: number) => string;

/** De gids heeft een vaste plek in de lijst; zijn pad staat in GUIDE_SLUGS (lib/i18n/config.ts). */
export interface LocalGuide {
  title: string;
  description: string;
  intro: string;
  sections: { heading: string; paragraphs?: string[]; bullets?: string[] }[];
}

/** Teksten van de pagina's van een anderstalige site. Alle maten komen uit lib/countries.ts via `spec`. */
export interface SiteContent {
  meta: {
    siteDescription: string;
    homeTitle: string;
    homeDescription: string;
    makenTitle: string;
    makenDescription: string;
    bestellenTitle: string;
    thanksTitle: string;
    faqTitle: string;
    faqDescription: string;
    gidsTitle: string;
    gidsDescription: string;
    garantieTitle: string;
    garantieDescription: string;
    verzendingTitle: string;
    verzendingDescription: string;
    contactTitle: string;
    contactDescription: string;
    voorwaardenTitle: string;
    privacyTitle: string;
    cookiesTitle: string;
    /** Tekst op het deelplaatje (Open Graph). */
    ogTitle: string;
    ogLine: string;
    productName: string;
    productDescription: string;
  };
  home: {
    eyebrow: string;
    h1a: string;
    h1b: string;
    intro: (photos: number, price: string) => string;
    cta: string;
    ctaHow: string;
    note: string;
    trust: { title: string; text: string }[];
    trustNote: string;
    howEyebrow: string;
    howTitle: string;
    steps: { title: string; text: string }[];
    reqEyebrow: string;
    reqTitle: string;
    reqIntro: string;
    rules: (f: Fmt, spec: CountrySpec) => string[];
    sources: string;
    reqMore: string;
    priceEyebrow: string;
    priceTitle: string;
    priceSub: string;
    badgeDuo: string;
    badgeGezin: string;
    perPhoto: (price: string) => string;
    sheets: (n: number) => string;
    features: string[];
    priceNote: (digital: string) => string;
    notesTitle: string;
    notes: string[];
    faqEyebrow: string;
    faqTitle: string;
    faqAll: string;
    bandTitle: string;
    bandText: (price: string, photos: number) => string;
    bandButton: string;
    mobileCta: string;
  };
  faq: FaqItem[];
  faqPage: { eyebrow: string; title: string; sub: string };
  guides: (f: Fmt, spec: CountrySpec) => LocalGuide[];
  guideUi: {
    eyebrow: string;
    title: string;
    sub: string;
    read: string;
    breadcrumb: string;
    updated: (date: string) => string;
    related: string;
    sources: string;
    startBefore: string;
    startLink: string;
    startMid: string;
    pricesLink: string;
    startAfter: string;
  };
  pages: {
    shipping: { title: string; intro: string; items: string[]; text: string; late: string };
    guarantee: {
      title: string;
      intro: string;
      steps: (email: string) => string[];
      notTitle: string;
      notItems: string[];
    };
    contact: {
      title: string;
      intro: (email: string) => string;
      sendTitle: string;
      send: string[];
      companyTitle: string;
      company: (brand: string, legal: string) => string;
      kvk: string;
      vat: string;
      email: string;
      langNote: string;
    };
    cookies: { title: string; text: string };
  };
  /** Samenvatting van de juridische teksten. Alleen de Nederlandse tekst is bindend en wordt gelinkt. */
  legal: {
    notice: string;
    readDutch: string;
    terms: { title: string; points: string[] };
    privacy: { title: string; points: string[] };
  };
}
