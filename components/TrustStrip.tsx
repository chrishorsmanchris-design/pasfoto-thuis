const ITEMS = [
  { title: "Gratis proberen", text: "Betalen pas na de controle" },
  { title: "Geen account nodig", text: "Klaar in een paar minuten" },
  { title: "Gratis verzending", text: "In NL, BE en DE" },
  { title: "Afkeurgarantie", text: "Gratis nieuwe set" },
];

export default function TrustStrip() {
  return (
    <div className="border-y border-slate-200 bg-white">
      <div className="mx-auto grid max-w-6xl grid-cols-2 gap-6 px-6 py-6 md:grid-cols-4">
        {ITEMS.map((i) => (
          <div key={i.title}>
            <p className="font-semibold">{i.title}</p>
            <p className="text-sm text-slate-500">{i.text}</p>
          </div>
        ))}
      </div>
      <p className="mx-auto max-w-6xl px-6 pb-5 text-sm text-slate-500">
        Betalen met iDEAL, creditcard of Apple Pay · Bezorging via de brievenbus
      </p>
    </div>
  );
}
