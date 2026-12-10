import Link from "next/link";
import Faq from "@/components/Faq";
import PricingCards from "@/components/PricingCards";
import TrustStrip from "@/components/TrustStrip";
import CtaBand from "@/components/CtaBand";
import MobileCta from "@/components/MobileCta";
import CountryChecker from "@/components/interactive/CountryChecker";
import FrameTester from "@/components/interactive/FrameTester";
import PackagePicker from "@/components/interactive/PackagePicker";
import { FAQ } from "@/lib/content/faq";
import { GUIDES } from "@/lib/content/guides";
import { PACKAGES, euro } from "@/lib/packages";
import { BRAND } from "@/lib/brand";

const BASIS = PACKAGES.reduce((a, b) => (a.priceCents <= b.priceCents ? a : b));

const USPS = [
  "Gecontroleerd op de eisen van de Rijksoverheid",
  "Meestal binnen 2 tot 3 werkdagen in je brievenbus",
  "Zo vaak opnieuw proberen als je wilt",
  "Gratis nieuwe set als de gemeente hem afkeurt",
];

const STEPS = [
  { title: "Maak de foto", text: "Met je telefoon of laptop. Terwijl je in beeld staat, zie je wat er nog moet: dichterbij, meer licht, hoofd recht." },
  { title: "Wij checken en snijden bij", text: "Op achtergrond, licht, houding en maat. Klopt het, dan snijden we hem bij op 35 x 45 mm." },
  { title: "Zes foto's in de bus", text: "Gedrukt op glad fotopapier, met snijtekens. Binnen 1 werkdag na betaling gaat je bestelling naar de drukker." },
];


const CHECKS = [
  "Formaat 35 x 45 mm",
  "Hoofd op de juiste hoogte",
  "Effen lichte achtergrond",
  "Geen schaduw of reflectie",
  "Scherp en in kleur",
  "Recht in de camera",
  "Neutrale uitdrukking",
  "Ogen open en zichtbaar",
];

const TIPS = [
  { title: "Lichte, effen muur", text: "Ga een halve meter voor een witte of lichtgrijze muur staan, zodat er geen schaduw achter je valt." },
  { title: "Zacht licht van voren", text: "Daglicht van een raam voor je werkt het best. Vermijd een lamp recht boven je hoofd." },
  { title: "Camera op ooghoogte", text: "Laat iemand anders de foto maken op 1 tot 1,5 meter afstand, of zet je telefoon op een stapel boeken." },
];

const DOCS = [
  { title: "Paspoort", text: "Geprinte pasfoto mee naar de gemeente, niet ouder dan 6 maanden.", href: "/gids/pasfoto-paspoort" },
  { title: "ID-kaart", text: "Dezelfde eisen als het paspoort. Eén vel is genoeg voor beide.", href: "/gids/pasfoto-id-kaart" },
  { title: "Rijbewijs aan de balie", text: "Geschikt als je aan het loket verlengt. Online verlengen vraagt een digitale foto van een RDW-erkende fotograaf.", href: "/gids/pasfoto-rijbewijs" },
];

const COMPARE = [
  ["Prijs", `vanaf ${(Math.min(...PACKAGES.map((p) => p.priceCents)) / 100).toFixed(2).replace(".", ",")} euro`, "ca. 10-15 euro", "ca. 10-15 euro"],
  ["Geen afspraak of reistijd", "✓", "–", "–"],
  ["Onbeperkt opnieuw proberen", "✓", "–", "–"],
  ["Controle op de eisen", "✓", "✓", "–"],
  ["Garantie bij afkeur", "✓", "wisselend", "–"],
  ["Meteen klaar", "–", "✓", "✓"],
];

function StepVisual({ step }: { step: number }) {
  // Eenvoudige eigen illustraties; vervang later door eigen foto's (met toestemming van het model).
  const common = "flex h-28 w-full items-center justify-center rounded-xl";
  if (step === 0)
    return (
      <div className={`${common} bg-gradient-to-br from-amber-100 to-emerald-100`}>
        <div className="h-16 w-12 rounded-full bg-amber-300/80" />
      </div>
    );
  if (step === 1)
    return (
      <div className={`${common} bg-slate-200`}>
        <div className="flex h-20 w-16 items-end justify-center rounded-sm border-2 border-white bg-slate-100">
          <div className="mb-1 h-12 w-9 rounded-full bg-amber-300/80" />
        </div>
      </div>
    );
  return (
    <div className={`${common} bg-amber-50`}>
      <div className="relative h-16 w-24 rounded-md bg-amber-200 shadow-inner">
        <div className="absolute -top-4 left-4 flex gap-1 rounded-sm bg-white p-1 shadow">
          <div className="h-7 w-5 bg-slate-200" />
          <div className="h-7 w-5 bg-slate-200" />
        </div>
      </div>
    </div>
  );
}

export default function Home() {
  return (
    <>
      <section className="bg-gradient-to-b from-white to-slate-50">
        <div className="mx-auto grid max-w-6xl gap-12 px-6 py-16 lg:grid-cols-2 lg:py-24">
          <div>
            <p className="text-sm font-semibold text-accent">Pasfoto voor paspoort en ID-kaart</p>
            <h1 className="mt-3 text-5xl font-extrabold leading-[1.05] tracking-tight sm:text-6xl">
              <span className="text-accent">Je pasfoto,</span>
              <br />
              thuis gemaakt en in de bus.
            </h1>
            <p className="mt-6 max-w-xl text-xl text-slate-600">
              Maak de foto met je telefoon of laptop. We checken hem meteen op de eisen van de Rijksoverheid en je
              probeert opnieuw tot alles klopt. Pas dan betaal je: {BASIS.photos} pasfoto&apos;s voor{" "}
              {euro(BASIS.priceCents)}, printen en verzending in Nederland inbegrepen.
            </p>

            <div className="mt-8 flex items-center gap-4 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-100">
              {STEPS.map((s, i) => (
                <div key={s.title} className="flex flex-1 items-center gap-4">
                  <StepVisual step={i} />
                  {i < STEPS.length - 1 && <span className="text-2xl text-slate-400">→</span>}
                </div>
              ))}
            </div>

            <div className="mt-8 flex flex-wrap gap-4">
              <Link href="/maken" className="btn-primary text-lg">
                Maak je pasfoto →
              </Link>
              <Link href="#hoe-werkt-het" className="btn-secondary text-lg">
                Hoe werkt het?
              </Link>
            </div>
            <p className="mt-3 text-sm text-slate-500">Proberen is gratis en zonder account. Je betaalt pas na de check.</p>

            <ul className="mt-8 grid gap-3 text-slate-700 sm:grid-cols-2">
              {USPS.map((u) => (
                <li key={u} className="flex gap-2">
                  <span className="text-accent">✓</span> {u}
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-col">
            <div className="flex flex-1 flex-col overflow-hidden rounded-[2rem] bg-white shadow-lg ring-1 ring-slate-100">
              <div className="flex items-center justify-between px-6 py-4 text-slate-600">
                <span className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-accent" /> Camera klaar
                </span>
                <span>35 × 45 mm</span>
              </div>
              <div className="flex flex-1 items-center justify-center bg-gradient-to-b from-slate-50 to-slate-100 p-10">
                <div className="flex aspect-[3/4] w-3/4 max-w-sm flex-col items-center justify-center rounded-[50%] border-4 border-dashed border-white text-center">
                  <span className="flex h-16 w-16 items-center justify-center rounded-full bg-white text-2xl text-accent shadow">
                    ◉
                  </span>
                  <p className="mt-4 font-semibold">Ga voor een lichte muur staan</p>
                  <p className="mt-1 max-w-[14rem] text-sm text-slate-500">Je ziet live wat er nog moet tot de foto aan de eisen voldoet</p>
                  <Link href="/maken" className="btn-primary mt-6">
                    Camera openen
                  </Link>
                </div>
              </div>
            </div>
            <p className="mt-3 text-center text-sm text-slate-500">Werkt op iPhone, Android en laptop met webcam</p>
          </div>
        </div>
      </section>

      <TrustStrip />

      <section id="hoe-werkt-het" className="mx-auto max-w-6xl px-6 py-16">
        <h2 className="text-3xl font-bold">Zo werkt het</h2>
        <ol className="mt-8 grid gap-6 md:grid-cols-3">
          {STEPS.map((s, i) => (
            <li key={s.title} className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-100">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-accent font-bold text-white">
                {i + 1}
              </span>
              <h3 className="mt-4 text-lg font-semibold">{s.title}</h3>
              <p className="mt-2 text-slate-600">{s.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="bg-white py-16">
        <div className="mx-auto grid max-w-6xl gap-10 px-6 md:grid-cols-2">
          <div>
            <h2 className="text-3xl font-bold">Dezelfde eisen als aan de balie</h2>
            <p className="mt-4 text-slate-600">
              De medewerker van de gemeente legt je foto naast de eisen van de Rijksoverheid. Wij doen dat eerst. Je
              ziet per punt of het goed is en wat je kunt verbeteren, en je kunt pas bestellen als alles klopt. Keurt
              de gemeente hem toch af, dan krijg je gratis een nieuwe set.
            </p>
            <Link href="/gids/pasfoto-eisen" className="mt-6 inline-block font-semibold text-accent underline">
              Alle pasfoto-eisen bekijken
            </Link>
          </div>
          <ul className="grid grid-cols-2 gap-3 text-sm">
            {CHECKS.map((c) => (
              <li key={c} className="flex items-center gap-2 rounded-xl bg-slate-50 p-3">
                <span className="text-brand">✓</span> {c}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-16">
        <h2 className="text-3xl font-bold">Zo lukt het in één keer</h2>
        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {TIPS.map((t) => (
            <div key={t.title} className="rounded-2xl bg-white p-6 ring-1 ring-slate-100">
              <h3 className="font-semibold">{t.title}</h3>
              <p className="mt-2 text-slate-600">{t.text}</p>
            </div>
          ))}
        </div>
        <div id="kader" className="mt-14 scroll-mt-24">
          <h3 className="text-2xl font-bold">Probeer het kader</h3>
          <p className="mb-6 mt-2 max-w-2xl text-slate-600">
            Zie hoe groot je hoofd op een pasfoto moet staan. Schuif en zoom tot alles groen is, met het voorbeeld of met
            een foto van jezelf.
          </p>
          <FrameTester />
        </div>
      </section>

      <section className="bg-white py-16">
        <div className="mx-auto max-w-6xl px-6">
          <h2 className="text-3xl font-bold">Voor welk document?</h2>
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {DOCS.map((d) => (
              <Link key={d.title} href={d.href} className="rounded-2xl p-6 ring-1 ring-slate-200 transition hover:ring-accent">
                <h3 className="text-lg font-semibold">{d.title}</h3>
                <p className="mt-2 text-slate-600">{d.text}</p>
                <span className="mt-4 inline-block text-sm font-semibold text-accent">Meer lezen →</span>
              </Link>
            ))}
          </div>
          <div id="landen" className="mt-14 scroll-mt-24">
            <h3 className="text-2xl font-bold">Vraag je je paspoort in een ander land aan?</h3>
            <p className="mb-6 mt-2 max-w-2xl text-slate-600">
              Niet elk land neemt een geprinte pasfoto aan. Kies het land waar je je document aanvraagt en zie meteen
              of een thuisgemaakte foto mag en welke eisen gelden.
            </p>
            <CountryChecker />
          </div>
        </div>
      </section>

      <section id="prijzen" className="mx-auto max-w-6xl px-6 py-16">
        <h2 className="text-3xl font-bold">Prijzen</h2>
        <p className="mb-10 mt-2 text-slate-600">
          Printen en verzending in Nederland zitten in de prijs. Je betaalt pas nadat je foto is goedgekeurd.
        </p>
        <PackagePicker />
        <h3 className="mb-6 mt-14 text-2xl font-bold">Alle pakketten</h3>
        <PricingCards />
      </section>

      <section className="bg-white py-16">
        <div className="mx-auto max-w-6xl px-6">
          <h2 className="text-3xl font-bold">Thuis, fotograaf of fotohokje?</h2>
          <div className="mt-8 overflow-x-auto">
            <table className="w-full min-w-[36rem] text-left">
              <thead className="text-slate-500">
                <tr>
                  <th className="py-2" />
                  <th className="py-2 text-ink">{BRAND.name}</th>
                  <th className="py-2">Fotograaf</th>
                  <th className="py-2">Fotohokje</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {COMPARE.map(([label, ...cells]) => (
                  <tr key={label}>
                    <td className="py-3 font-medium">{label}</td>
                    {cells.map((c, i) => (
                      <td key={i} className={`py-3 ${i === 0 ? "font-semibold text-brand" : "text-slate-500"}`}>
                        {c}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-16">
        <h2 className="text-3xl font-bold">Handige gidsen</h2>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {GUIDES.map((g) => (
            <Link key={g.slug} href={`/gids/${g.slug}`} className="rounded-2xl bg-white p-5 ring-1 ring-slate-100 hover:ring-accent">
              <h3 className="font-semibold">{g.title}</h3>
              <p className="mt-1 text-sm text-slate-600">{g.description}</p>
            </Link>
          ))}
        </div>
      </section>

      <section id="vragen" className="bg-white py-16">
        <div className="mx-auto max-w-3xl px-6">
          <h2 className="text-3xl font-bold">Veelgestelde vragen</h2>
          <div className="mt-8">
            <Faq items={FAQ.slice(0, 6)} />
          </div>
          <Link href="/veelgestelde-vragen" className="mt-6 inline-block font-semibold text-accent underline">
            Alle vragen
          </Link>
        </div>
      </section>

      <CtaBand />
      <MobileCta />
      <div className="h-20 md:hidden" />
    </>
  );
}
