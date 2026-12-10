import Link from "next/link";
import { DIGITAL_ADDON_CENTS, PACKAGES, euro } from "@/lib/packages";

// Geen "Meest gekozen" zolang er geen verkoopcijfers zijn die dat onderbouwen.
const BADGES: Record<string, string> = { duo: "Voor 2 personen", gezin: "Laagste prijs per foto" };

export default function PricingCards() {
  return (
    <>
      <div className="grid gap-6 md:grid-cols-3">
        {PACKAGES.map((p) => (
          <div
            key={p.id}
            className={`card-link relative flex flex-col rounded-2xl bg-white p-6 ring-1 ${p.id === "duo" ? "shadow-md ring-2 ring-brand" : "ring-slate-200"}`}
          >
            {BADGES[p.id] && (
              <span className="absolute -top-3 left-6 rounded-full bg-brand px-3 py-1 text-xs font-semibold text-white">
                {BADGES[p.id]}
              </span>
            )}
            <h3 className="text-xl font-bold">{p.name}</h3>
            <p className="text-slate-600">{p.description}</p>
            <p className="mt-4 text-4xl font-extrabold">{euro(p.priceCents)}</p>
            <p className="text-sm text-slate-500">{euro(Math.round(p.priceCents / p.photos))} per pasfoto</p>
            <ul className="mt-4 flex-1 space-y-1 text-sm text-slate-600">
              <li>✓ {p.sheets} {p.sheets === 1 ? "vel" : "vellen"} van 10 x 15 cm</li>
              <li>✓ Gratis verzending in Nederland</li>
              <li>✓ Gratis nieuwe set bij afkeur</li>
            </ul>
            <Link href="/maken" className={`mt-6 w-full justify-center ${p.id === "duo" ? "btn-primary" : "btn-secondary"}`}>
              Maak je pasfoto
            </Link>
          </div>
        ))}
      </div>
      <p className="mt-4 text-sm text-slate-500">
        Prijzen inclusief btw, printen en verzending. Ook als digitaal bestand per e-mail: + {euro(DIGITAL_ADDON_CENTS)}.
        Je betaalt pas nadat je de goedgekeurde foto hebt gezien.
      </p>
    </>
  );
}
