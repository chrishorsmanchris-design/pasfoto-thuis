import Link from "next/link";
import { PACKAGES, DIGITAL_ADDON_CENTS, euro } from "@/lib/packages";

const USPS = [
  "Volgens de officiële Nederlandse eisen",
  "Binnen 2 werkdagen in je brievenbus",
  "Onbeperkt gratis proberen",
  "Gratis nieuwe set bij afkeur",
];

const STEPS = [
  { title: "Maak een selfie", text: "Met je telefoon of laptop. We begeleiden je live tot de foto goed is." },
  { title: "Wij controleren en snijden bij", text: "Automatische check op achtergrond, licht, houding en maat: 35 x 45 mm." },
  { title: "In je brievenbus", text: "We printen op glad fotopapier en versturen binnen 1 werkdag." },
];

const FAQ = [
  {
    q: "Mag ik zelf een pasfoto maken voor mijn paspoort of ID-kaart?",
    a: "Ja. Er is geen regel die zelfgemaakte pasfoto's verbiedt, zolang de foto aan de eisen van de Rijksoverheid voldoet. De medewerker van de gemeente beoordeelt de foto bij je aanvraag.",
  },
  {
    q: "Wat als de gemeente mijn foto afkeurt?",
    a: "Dan sturen we je gratis een nieuwe set. Stuur ons een berichtje en maak een nieuwe foto.",
  },
  {
    q: "Waarvoor is deze pasfoto niet geschikt?",
    a: "Voor het online verlengen van je rijbewijs heb je een RDW-erkende fotograaf nodig. De IND maakt zelf de foto aan de balie. Voor kinderen jonger dan 2 jaar vraagt de IND een foto van een fotograaf.",
  },
  {
    q: "Wat gebeurt er met mijn foto?",
    a: "We gebruiken je foto alleen voor je pasfoto's. Zonder bestelling verwijderen we hem binnen 24 uur, anders 30 dagen na verzending.",
  },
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
            <h1 className="text-5xl font-extrabold leading-[1.05] tracking-tight sm:text-6xl">
              <span className="text-accent">Je pasfoto,</span>
              <br />
              thuis gemaakt en in de bus.
            </h1>
            <p className="mt-6 max-w-xl text-xl text-slate-600">
              Maak je officiële pasfoto met je telefoon of laptop. Gratis proberen tot hij goed is; wij printen hem
              en bezorgen hem in je brievenbus.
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
                Direct beginnen →
              </Link>
              <Link href="#hoe-werkt-het" className="btn-secondary text-lg">
                Hoe werkt het?
              </Link>
            </div>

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
                  <p className="mt-4 font-semibold">Klaar voor je pasfoto?</p>
                  <p className="mt-1 max-w-[14rem] text-sm text-slate-500">We helpen je live tot de foto perfect is</p>
                  <Link href="/maken" className="btn-primary mt-6">
                    Gratis proberen
                  </Link>
                </div>
              </div>
            </div>
            <p className="mt-3 text-center text-sm text-slate-500">Werkt op iPhone, Android en laptop met webcam</p>
          </div>
        </div>
      </section>

      <section id="hoe-werkt-het" className="mx-auto max-w-6xl px-6 py-16">
        <h2 className="text-3xl font-bold">Hoe werkt het?</h2>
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

      <section id="prijzen" className="bg-white py-16">
        <div className="mx-auto max-w-6xl px-6">
          <h2 className="text-3xl font-bold">Prijzen</h2>
          <p className="mt-2 text-slate-600">Inclusief btw, printen en verzending binnen Nederland.</p>
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {PACKAGES.map((p) => (
              <div
                key={p.id}
                className={`rounded-2xl p-6 ring-1 ${p.id === "duo" ? "ring-2 ring-brand" : "ring-slate-200"}`}
              >
                {p.id === "duo" && (
                  <span className="rounded-full bg-brand px-3 py-1 text-xs font-semibold text-white">Meest gekozen</span>
                )}
                <h3 className="mt-3 text-xl font-bold">{p.name}</h3>
                <p className="text-slate-600">{p.description}</p>
                <p className="mt-4 text-4xl font-extrabold">{euro(p.priceCents)}</p>
                <Link href="/maken" className="btn-primary mt-6 w-full justify-center">
                  Kies {p.name}
                </Link>
              </div>
            ))}
          </div>
          <p className="mt-4 text-sm text-slate-500">
            Ook als digitaal bestand per e-mail, bijvoorbeeld voor een visum: + {euro(DIGITAL_ADDON_CENTS)}.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-16">
        <h2 className="text-3xl font-bold">Thuis, fotograaf of fotohokje?</h2>
        <div className="mt-8 overflow-x-auto">
          <table className="w-full min-w-[36rem] text-left">
            <thead className="text-slate-500">
              <tr>
                <th className="py-2" />
                <th className="py-2 text-ink">Thuis</th>
                <th className="py-2">Fotograaf</th>
                <th className="py-2">Fotohokje</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {[
                ["Geen afspraak of reistijd", "✓", "–", "–"],
                ["Onbeperkt opnieuw proberen", "✓", "–", "–"],
                ["Controle op de eisen", "✓", "✓", "–"],
                ["Garantie bij afkeur", "✓", "wisselend", "–"],
              ].map(([label, ...cells]) => (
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
      </section>

      <section id="vragen" className="bg-white py-16">
        <div className="mx-auto max-w-3xl px-6">
          <h2 className="text-3xl font-bold">Veelgestelde vragen</h2>
          <div className="mt-8 divide-y divide-slate-200">
            {FAQ.map((f) => (
              <details key={f.q} className="group py-4">
                <summary className="cursor-pointer list-none text-lg font-semibold">{f.q}</summary>
                <p className="mt-2 text-slate-600">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
