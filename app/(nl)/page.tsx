import Link from "next/link";
import Faq from "@/components/Faq";
import Tabs from "@/components/Tabs";
import PricingCards from "@/components/PricingCards";
import HeroCheck from "@/components/HeroCheck";
import CropMoment from "@/components/CropMoment";
import HowItWorks from "@/components/HowItWorks";
import TrustStrip from "@/components/TrustStrip";
import CtaBand from "@/components/CtaBand";
import MobileCta from "@/components/MobileCta";
import CountryChecker from "@/components/interactive/CountryChecker";
import PackagePicker from "@/components/interactive/PackagePicker";
import { FAQ } from "@/lib/content/faq";
import { GUIDES } from "@/lib/content/guides";
import { PACKAGES, euro } from "@/lib/packages";
import { BRAND } from "@/lib/brand";
import JsonLd from "@/components/JsonLd";
import { productSchema } from "@/lib/seo";
import { alternatesFor } from "@/lib/i18n/seo";

export const metadata = {
  title: { absolute: `Pasfoto thuis maken en laten bezorgen | ${BRAND.name}` },
  description: `Maak je pasfoto voor paspoort of ID-kaart thuis met je telefoon. Gratis check op de eisen, ${PACKAGES[0].photos} pasfoto's voor ${euro(PACKAGES[0].priceCents)} in je brievenbus. Betaal met iDEAL.`,
  ...alternatesFor("nl", "home"),
};

const BASIS = PACKAGES.reduce((a, b) => (a.priceCents <= b.priceCents ? a : b));

const STEPS = [
  { title: "Maak de foto", text: "Met je telefoon of laptop. Terwijl je in beeld staat, zie je wat er nog moet: dichterbij, meer licht, hoofd recht." },
  { title: "Wij checken en snijden bij", text: "Op achtergrond, licht, houding en maat. Klopt het, dan snijden we hem bij op 35 x 45 mm." },
  { title: "Zes foto's in de bus", text: "Gedrukt op glad fotopapier, met snijtekens. Binnen 1 werkdag na betaling gaat je bestelling naar de drukker." },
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
  const common = "flex h-20 w-full items-center justify-center rounded-xl";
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
      <JsonLd data={productSchema()} />
      <section className="bg-gradient-to-b from-white to-slate-50">
        <div className="enter mx-auto grid max-w-6xl gap-12 px-6 py-16 lg:grid-cols-2 lg:py-24">
          <div className="min-w-0">
            <p className="text-sm font-semibold text-accent">Pasfoto thuis maken voor paspoort en ID-kaart</p>
            <h1 className="mt-3 text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-6xl">
              <span className="text-accent">Je pasfoto,</span>
              <br />
              thuis gemaakt en in de bus.
            </h1>
            <p className="mt-6 max-w-xl text-xl text-slate-600">
              Maak de foto met je telefoon of laptop. We checken hem meteen op de eisen van de Rijksoverheid en je
              probeert opnieuw tot alles klopt. Pas dan betaal je: {BASIS.photos} pasfoto&apos;s voor{" "}
              {euro(BASIS.priceCents)}, printen en verzending in Nederland inbegrepen.
            </p>

            <div className="mt-8 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-100">
              <Tabs
                inCard
                label="In drie stappen"
                tabs={STEPS.map((st, i) => ({
                  id: `s${i}`,
                  label: `${i + 1} ${["Foto maken", "Check", "In de bus"][i]}`,
                  panel: (
                    <div className="flex items-center gap-4">
                      <div className="w-24 shrink-0"><StepVisual step={i} /></div>
                      <div>
                        <p className="font-semibold">{st.title}</p>
                        <p className="mt-1 text-sm text-slate-600">{st.text}</p>
                      </div>
                    </div>
                  ),
                }))}
              />
            </div>

            <div className="mt-8 flex flex-wrap gap-4">
              <Link href="/maken" className="btn-primary text-lg">
                Maak je pasfoto →
              </Link>
              <Link href="/#hoe-werkt-het" className="btn-secondary text-lg">
                Hoe werkt het?
              </Link>
            </div>
            <p className="mt-3 text-sm text-slate-500">Proberen is gratis en zonder account. Je betaalt pas na de check.</p>

          </div>

          <HeroCheck />
        </div>
      </section>

      <TrustStrip />

      <HowItWorks />

      <CropMoment />

      <section id="documenten" className="bg-white py-14 sm:py-20">
        <div className="mx-auto max-w-6xl px-6">
          <p className="eyebrow">Documenten</p>
          <h2 className="mb-8 mt-2 text-3xl font-bold sm:text-4xl">Voor welk document?</h2>
          <Tabs
            label="Document of land"
            tabs={[
              ...DOCS.map((d) => ({
                id: d.title.split(" ")[0].toLowerCase(),
                label: d.title.split(" aan")[0],
                panel: (
                  <div className="max-w-2xl rounded-3xl bg-slate-50 p-6 sm:p-8">
                    <h3 className="text-xl font-semibold">{d.title}</h3>
                    <p className="mt-2 text-slate-600">{d.text}</p>
                    <Link href={d.href} className="mt-4 inline-flex min-h-11 items-center font-semibold text-accent underline">
                      Meer lezen →
                    </Link>
                  </div>
                ),
              })),
              {
                id: "land",
                label: "Ander land",
                hash: "landen",
                panel: (
                  <div className="rounded-3xl bg-slate-50 p-6 sm:p-8">
                    <h3 className="text-xl font-semibold">Vraag je je paspoort in een ander land aan?</h3>
                    <p className="mb-6 mt-2 max-w-2xl text-slate-600">
                      Niet elk land neemt een geprinte pasfoto aan. Kies het land waar je je document aanvraagt en zie
                      meteen of een thuisgemaakte foto mag en welke eisen gelden.
                    </p>
                    <CountryChecker />
                  </div>
                ),
              },
            ]}
          />
        </div>
      </section>

      <section id="prijzen" className="mx-auto max-w-6xl px-6 py-14 sm:py-20">
        <p className="eyebrow">Kosten</p>
        <h2 className="mt-2 text-3xl font-bold sm:text-4xl">Prijzen</h2>
        <p className="mb-8 mt-2 text-slate-600">
          Printen en verzending in Nederland zitten in de prijs. Je betaalt pas nadat je foto is goedgekeurd.
        </p>
        <Tabs
          label="Prijzen"
          tabs={[
            { id: "kies", label: "Kies je pakket", panel: <PackagePicker /> },
            { id: "alle", label: "Alle pakketten", panel: <PricingCards /> },
            {
              id: "vergelijk",
              label: "Thuis of fotograaf",
              panel: (
                <div>
                  <h3 className="mb-4 text-xl font-semibold">Thuis, fotograaf of fotohokje?</h3>
                  <div className="overflow-x-auto rounded-2xl bg-white ring-1 ring-slate-100">
                    <table className="w-full min-w-[36rem] text-left">
                      <thead className="text-slate-600">
                        <tr>
                          <th className="py-2" />
                          <th className="bg-brand-soft px-3 py-3 text-ink">{BRAND.name}</th>
                          <th className="px-3 py-3">Fotograaf</th>
                          <th className="px-3 py-3">Fotohokje</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200">
                        {COMPARE.map(([label, ...cells]) => (
                          <tr key={label}>
                            <th scope="row" className="px-3 py-3 font-medium">{label}</th>
                            {cells.map((c, i) => (
                              <td key={i} className={`px-3 py-3 ${i === 0 ? "bg-brand-soft font-semibold text-brand-dark" : "text-slate-600"}`}>
                                {c}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ),
            },
          ]}
        />
      </section>

      <section id="vragen" className="bg-white py-14 sm:py-20">
        <div className="mx-auto max-w-6xl px-6">
          <p className="eyebrow">Hulp</p>
          <h2 className="mb-8 mt-2 text-3xl font-bold sm:text-4xl">Vragen en gidsen</h2>
          <Tabs
            label="Vragen en gidsen"
            tabs={[
              {
                id: "faq",
                label: "Veelgestelde vragen",
                panel: (
                  <div className="max-w-3xl">
                    <Faq items={FAQ.slice(0, 6)} />
                    <Link href="/veelgestelde-vragen" className="mt-6 inline-flex min-h-11 items-center font-semibold text-accent underline">
                      Alle vragen
                    </Link>
                  </div>
                ),
              },
              {
                id: "gidsen",
                label: "Handige gidsen",
                panel: (
                  <div className="-mx-6 flex snap-x snap-mandatory gap-4 overflow-x-auto px-6 pb-4 md:mx-0 md:grid md:grid-cols-3 md:overflow-visible md:px-0">
                    {GUIDES.map((g) => (
                      <Link
                        key={g.slug}
                        href={`/gids/${g.slug}`}
                        className="card-link w-[78%] shrink-0 snap-start rounded-2xl bg-white p-5 ring-1 ring-slate-200 hover:ring-accent md:w-auto"
                      >
                        <h3 className="font-semibold">{g.title}</h3>
                        <p className="mt-1 text-sm text-slate-600">{g.description}</p>
                      </Link>
                    ))}
                  </div>
                ),
              },
            ]}
          />
        </div>
      </section>

      <CtaBand />
      <MobileCta />
      <div className="h-20 md:hidden" />
    </>
  );
}
