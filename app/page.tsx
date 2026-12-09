import Link from "next/link";
import Faq from "@/components/Faq";
import PricingCards from "@/components/PricingCards";
import TrustStrip from "@/components/TrustStrip";
import CtaBand from "@/components/CtaBand";
import MobileCta from "@/components/MobileCta";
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
  ["Geen afspraak of reistijd", "Ja", "Nee", "Nee"],
  ["Onbeperkt opnieuw proberen", "Ja", "Nee", "Nee"],
  ["Controle op de eisen", "Ja", "Ja", "Nee"],
  ["Garantie bij afkeur", "Ja", "wisselend", "Nee"],
  ["Meteen klaar", "Nee", "Ja", "Ja"],
];

/** Een pasfotoblad met maatvoering, zoals de balie het beoordeelt. Eigen illustratie, geen stockfoto. */
function SpecSheet() {
  return (
    <figure className="relative mx-auto w-full max-w-md">
      <div className="rounded-md bg-white p-6 shadow-[6px_6px_0_0_rgba(23,35,59,0.12)] ring-1 ring-ink/20">
        <div className="flex items-baseline justify-between text-xs uppercase tracking-widest text-slate-500">
          <span>Pasfoto 35 × 45 mm</span>
          <span>Nr. 1</span>
        </div>
        <div className="relative mx-auto mt-4 aspect-[35/45] w-3/5 border border-ink bg-[#e9edf2]">
          {/* kruinlijn en kinlijn */}
          <div className="absolute inset-x-0 top-[12%] border-t border-dashed border-accent" />
          <div className="absolute inset-x-0 top-[74%] border-t border-dashed border-accent" />
          <div className="absolute left-1/2 top-[14%] h-[58%] w-[46%] -translate-x-1/2 rounded-[50%] bg-amber-200" />
          <div className="absolute inset-x-[10%] bottom-0 h-[24%] rounded-t-[40%] bg-ink" />
          <span className="absolute -right-14 top-[12%] -translate-y-1/2 text-[10px] text-accent">70–80%</span>
        </div>
        <ul className="mt-5 grid grid-cols-2 gap-x-4 gap-y-1 text-sm text-slate-600">
          <li>Achtergrond: licht, effen</li>
          <li>Hoofd: recht, ogen open</li>
          <li>Schaduw: geen</li>
          <li>Scherpte: in orde</li>
        </ul>
      </div>
      <span className="stamp absolute -right-3 top-10 bg-white/90">Goedgekeurd</span>
      <figcaption className="mt-8 text-center text-sm text-slate-500">Zo ziet je check eruit, punt voor punt</figcaption>
    </figure>
  );
}

export default function Home() {
  return (
    <>
      <section className="border-b border-ink/15">
        <div className="mx-auto grid max-w-6xl gap-14 px-6 py-14 lg:grid-cols-[1.15fr_1fr] lg:items-center lg:py-20">
          <div>
            <p className="text-sm font-semibold uppercase tracking-widest text-accent">Pasfoto voor paspoort en ID-kaart</p>
            <h1 className="mt-4 text-balance text-5xl leading-[1.05] sm:text-6xl">
              Je pasfoto, thuis gemaakt en in de bus.
            </h1>
            <p className="mt-6 max-w-xl text-lg text-slate-700">
              Maak de foto met je telefoon of laptop. We checken hem meteen op de eisen van de Rijksoverheid en je
              probeert opnieuw tot alles klopt. Pas dan betaal je: {BASIS.photos} pasfoto&apos;s voor{" "}
              {euro(BASIS.priceCents)}, printen en verzending in Nederland inbegrepen.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link href="/maken" className="btn-primary text-lg">
                Maak je pasfoto
              </Link>
              <Link href="#hoe-werkt-het" className="font-semibold underline underline-offset-4">
                Hoe werkt het?
              </Link>
            </div>
            <p className="mt-3 text-sm text-slate-500">Proberen is gratis en zonder account. Je betaalt pas na de check.</p>

            <ul className="mt-10 divide-y divide-ink/15 border-y border-ink/15 text-slate-700">
              {USPS.map((u) => (
                <li key={u} className="py-2.5">{u}</li>
              ))}
            </ul>
          </div>

          <SpecSheet />
        </div>
      </section>

      <TrustStrip />

      <section id="hoe-werkt-het" className="mx-auto max-w-6xl px-6 py-16">
        <h2 className="text-3xl">Zo werkt het</h2>
        <ol className="mt-8 divide-y divide-ink/15 border-y border-ink/15">
          {STEPS.map((s, i) => (
            <li key={s.title} className="grid gap-2 py-6 md:grid-cols-[5rem_1fr_1.4fr] md:items-baseline md:gap-8">
              <span className="serif text-5xl font-semibold text-accent">{i + 1}</span>
              <h3 className="text-xl font-semibold">{s.title}</h3>
              <p className="text-slate-600">{s.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="border-y border-ink/15 bg-slate-100 py-16">
        <div className="mx-auto grid max-w-6xl gap-10 px-6 md:grid-cols-2">
          <div>
            <h2 className="text-3xl">Dezelfde eisen als aan de balie</h2>
            <p className="mt-4 text-slate-600">
              De medewerker van de gemeente legt je foto naast de eisen van de Rijksoverheid. Wij doen dat eerst. Je
              ziet per punt of het goed is en wat je kunt verbeteren, en je kunt pas bestellen als alles klopt. Keurt
              de gemeente hem toch af, dan krijg je gratis een nieuwe set.
            </p>
            <Link href="/gids/pasfoto-eisen" className="mt-6 inline-block font-semibold text-accent underline underline-offset-4">
              Alle pasfoto-eisen bekijken
            </Link>
          </div>
          <ul className="grid grid-cols-2 gap-x-6 text-sm">
            {CHECKS.map((c) => (
              <li key={c} className="border-b border-ink/15 py-3">
                {c}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-16">
        <h2 className="text-3xl">Zo lukt het in één keer</h2>
        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {TIPS.map((t) => (
            <div key={t.title} className="border-t-2 border-ink pt-4">
              <h3 className="serif text-xl font-semibold">{t.title}</h3>
              <p className="mt-2 text-slate-600">{t.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="border-y border-ink/15 bg-slate-100 py-16">
        <div className="mx-auto max-w-6xl px-6">
          <h2 className="text-3xl">Voor welk document?</h2>
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {DOCS.map((d) => (
              <Link key={d.title} href={d.href} className="rounded-md bg-white p-6 ring-1 ring-ink/15 transition hover:ring-ink">
                <h3 className="serif text-xl font-semibold">{d.title}</h3>
                <p className="mt-2 text-slate-600">{d.text}</p>
                <span className="mt-4 inline-block text-sm font-semibold text-accent">Meer lezen →</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section id="prijzen" className="mx-auto max-w-6xl px-6 py-16">
        <h2 className="text-3xl">Prijzen</h2>
        <p className="mb-10 mt-2 text-slate-600">
          Printen en verzending in Nederland zitten in de prijs. Je betaalt pas nadat je foto is goedgekeurd.
        </p>
        <PricingCards />
      </section>

      <section className="border-y border-ink/15 bg-slate-100 py-16">
        <div className="mx-auto max-w-6xl px-6">
          <h2 className="text-3xl">Thuis, fotograaf of fotohokje?</h2>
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
        <h2 className="text-3xl">Handige gidsen</h2>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {GUIDES.map((g) => (
            <Link key={g.slug} href={`/gids/${g.slug}`} className="border-t-2 border-ink pt-4 hover:text-accent">
              <h3 className="serif text-lg font-semibold">{g.title}</h3>
              <p className="mt-1 text-sm text-slate-600">{g.description}</p>
            </Link>
          ))}
        </div>
      </section>

      <section id="vragen" className="border-t border-ink/15 bg-slate-100 py-16">
        <div className="mx-auto max-w-3xl px-6">
          <h2 className="text-3xl">Veelgestelde vragen</h2>
          <div className="mt-8">
            <Faq items={FAQ.slice(0, 6)} />
          </div>
          <Link href="/veelgestelde-vragen" className="mt-6 inline-block font-semibold text-accent underline underline-offset-4">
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
