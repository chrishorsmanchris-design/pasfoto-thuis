const ITEMS = [
  { title: "Gratis proberen", text: "Je betaalt pas na de check. Zo vaak opnieuw proberen als je wilt." },
  { title: "Gecontroleerd", text: "Op de eisen van de Rijksoverheid" },
  { title: "Gratis verzending", text: "In Nederland, meestal binnen 2 tot 3 werkdagen in je brievenbus" },
  { title: "Afkeurgarantie", text: "Gratis nieuwe set als de gemeente hem afkeurt" },
];

export default function TrustStrip() {
  return (
    <div className="border-y border-slate-200 bg-white">
      <ul className="mx-auto grid max-w-6xl grid-cols-2 gap-x-4 gap-y-5 px-6 py-5 md:grid-cols-4">
        {ITEMS.map((i) => (
          <li key={i.title} className="min-w-0">
            <p className="flex items-center gap-2 font-semibold">
              <span className="text-brand" aria-hidden="true">✓</span> {i.title}
            </p>
            <p className="mt-0.5 text-sm text-slate-600">{i.text}</p>
          </li>
        ))}
      </ul>
      <p className="mx-auto max-w-6xl px-6 pb-4 text-sm text-slate-600">
        Geen account nodig. Betalen met iDEAL.
      </p>
    </div>
  );
}
