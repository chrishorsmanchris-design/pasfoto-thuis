import Link from "next/link";
import { COUNTRIES, type CountrySpec } from "@/lib/countries";
import { PACKAGES } from "@/lib/packages";

/**
 * Landingspagina in de taal van het document, voor mensen die in Nederland wonen (spoor A).
 * Alle maten komen uit lib/countries.ts. De teksten zijn niet door een moedertaalspreker nagelezen.
 */
type Lang = "pl" | "it";

interface Copy {
  htmlLang: string;
  eyebrow: string;
  h1: string;
  intro: string;
  cta: string;
  rulesTitle: string;
  rules: (mm: (n: number) => string, spec: CountrySpec) => string[];
  stepsTitle: string;
  steps: string[];
  noteTitle: string;
  notes: string[];
  priceTitle: string;
  priceLine: (price: string, photos: number) => string;
  priceNote: string;
  locale: string;
}

const COPY: Record<Lang, Copy> = {
  pl: {
    htmlLang: "pl",
    eyebrow: "Dla Polaków mieszkających w Holandii",
    h1: "Zdjęcie do polskiego paszportu zrobione w domu, wydrukowane i wysłane na Twój adres w Holandii",
    intro:
      "Zrób zdjęcie telefonem lub laptopem. Sprawdzimy je pod kątem polskich wymagań, wydrukujemy w formacie 35 x 45 mm na papierze fotograficznym i wyślemy pocztą. Płacisz dopiero po sprawdzeniu zdjęcia.",
    cta: "Zrób zdjęcie",
    rulesTitle: "Wymagania, według których sprawdzamy zdjęcie",
    rules: (mm, s) => [
      `Format: ${mm(s.photoMm.value.width)} x ${mm(s.photoMm.value.height)} mm, kolorowe`,
      "Tło: białe, jednolite, równomiernie oświetlone",
      `Twarz i głowa zajmują około ${mm(s.headHeightMm.value.min)} do ${mm(s.headHeightMm.value.max)} mm wysokości (70 do 80% zdjęcia)`,
      s.expression.status === "officieel" ? "Wyraz twarzy naturalny, usta zamknięte, oczy otwarte, brwi widoczne" : "",
      `Zdjęcie nie starsze niż ${s.maxAgeMonths.value} miesięcy`,
    ].filter(Boolean),
    stepsTitle: "Jak to działa",
    steps: [
      "Zrób zdjęcie telefonem, a aplikacja podpowiada, jak stanąć.",
      "Bezpłatnie sprawdzamy zdjęcie pod kątem wymagań.",
      "Płacisz przez iDEAL tylko wtedy, gdy zdjęcie jest dobre.",
      "Wydrukujemy je i wyślemy na Twój adres w Holandii.",
    ],
    noteTitle: "Dobrze wiedzieć",
    notes: [
      "Nie możemy zagwarantować, że Ambasada RP w Hadze zaakceptuje zdjęcie zrobione samodzielnie i wydrukowane. Zapytaj o to ambasadę przed zamówieniem.",
      "Płatność jest możliwa tylko przez iDEAL, więc potrzebujesz konta w holenderskim banku.",
      "Wysyłamy wyłącznie na adresy w Holandii, Belgii i Niemczech. Strona zamówienia jest na razie po holendersku, ale kontrola zdjęcia i podpowiedzi są po polsku.",
    ],
    priceTitle: "Cena",
    priceLine: (price, n) => `Od ${price}: ${n} zdjęć, wydruk i wysyłka w Holandii.`,
    priceNote: "Ceny zawierają VAT.",
    locale: "pl-PL",
  },
  it: {
    htmlLang: "it",
    eyebrow: "Per gli italiani che vivono nei Paesi Bassi",
    h1: "La fototessera per il passaporto italiano, fatta a casa, stampata e spedita al tuo indirizzo nei Paesi Bassi",
    intro:
      "Scatta la foto con il telefono o il portatile. La controlliamo secondo i requisiti italiani, la stampiamo in formato 35 x 45 mm su carta fotografica e te la spediamo per posta. Paghi solo dopo il controllo.",
    cta: "Scatta la foto",
    rulesTitle: "I requisiti che controlliamo",
    rules: (mm, s) => [
      `Formato: ${mm(s.photoMm.value.width)} x ${mm(s.photoMm.value.height)} mm, a colori`,
      "Sfondo: bianco, uniforme e illuminato in modo omogeneo",
      `Il viso occupa circa ${mm(s.headHeightMm.value.min)} a ${mm(s.headHeightMm.value.max)} mm di altezza (70 a 80% della foto)`,
      "Espressione neutra, bocca chiusa, occhi aperti, sguardo in camera, niente occhi rossi o riflessi",
      `Foto non più vecchia di ${s.maxAgeMonths.value} mesi`,
    ],
    stepsTitle: "Come funziona",
    steps: [
      "Scatta la foto con il telefono: l'app ti guida nella posizione.",
      "Controlliamo gratis la foto secondo i requisiti.",
      "Paghi con iDEAL solo se la foto è corretta.",
      "La stampiamo e la spediamo al tuo indirizzo nei Paesi Bassi.",
    ],
    noteTitle: "Da sapere",
    notes: [
      "Non possiamo garantire che l'Ambasciata d'Italia all'Aia accetti una foto scattata da te e stampata. Chiedi conferma all'ambasciata prima di ordinare.",
      "Per chiedere il passaporto all'Aia devi essere iscritto all'AIRE presso l'Ambasciata, e gli appuntamenti si prendono online con Prenot@MI (fonte: sito dell'Ambasciata).",
      "Si paga solo con iDEAL, quindi serve un conto presso una banca olandese.",
      "Spediamo solo a indirizzi nei Paesi Bassi, in Belgio e in Germania. La pagina d'ordine è per ora in olandese, ma il controllo della foto e i consigli sono in italiano.",
    ],
    priceTitle: "Prezzo",
    priceLine: (price, n) => `Da ${price}: ${n} foto, stampa e spedizione nei Paesi Bassi.`,
    priceNote: "Prezzi IVA inclusa.",
    locale: "it-IT",
  },
};

const mm = (n: number) => String(n).replace(".", ",");

export default function CountryLanding({ lang, country }: { lang: Lang; country: CountrySpec["code"] }) {
  const c = COPY[lang];
  const spec = COUNTRIES[country];
  const cheapest = PACKAGES.reduce((a, b) => (a.priceCents <= b.priceCents ? a : b));
  const price = new Intl.NumberFormat(c.locale, { style: "currency", currency: "EUR" }).format(cheapest.priceCents / 100);
  return (
    <div lang={c.htmlLang}>
      <section className="mx-auto max-w-3xl px-6 py-16">
        <p className="eyebrow">{c.eyebrow}</p>
        <h1 className="mt-2 text-4xl font-bold">{c.h1}</h1>
        <p className="mt-4 text-lg text-slate-600">{c.intro}</p>
        <Link href={`/maken?land=${country}`} className="btn-primary mt-6 inline-block">
          {c.cta} →
        </Link>

        <h2 className="mt-12 text-2xl font-semibold">{c.rulesTitle}</h2>
        <ul className="mt-3 list-disc space-y-1 pl-6 text-slate-700">
          {c.rules(mm, spec).map((r) => (
            <li key={r}>{r}</li>
          ))}
        </ul>
        <p className="mt-3 text-sm text-slate-500">
          {spec.sources.map((s, i) => (
            <span key={s.url}>
              {i > 0 && " · "}
              <a href={s.url} className="underline" rel="noopener noreferrer">{s.label}</a>
            </span>
          ))}
        </p>

        <h2 className="mt-12 text-2xl font-semibold">{c.stepsTitle}</h2>
        <ol className="mt-3 list-decimal space-y-1 pl-6 text-slate-700">
          {c.steps.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ol>

        <h2 className="mt-12 text-2xl font-semibold">{c.priceTitle}</h2>
        <p className="mt-3 text-slate-700">{c.priceLine(price, cheapest.photos)} {c.priceNote}</p>

        <div className="mt-12 rounded-2xl bg-amber-50 p-5 text-amber-950 ring-1 ring-amber-200">
          <h2 className="text-lg font-semibold">{c.noteTitle}</h2>
          <ul className="mt-2 list-disc space-y-2 pl-5">
            {c.notes.map((n) => (
              <li key={n}>{n}</li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}
