"use client";

import { useState } from "react";
import Link from "next/link";
import { track } from "@vercel/analytics";
import { DIGITAL_ADDON_CENTS, PACKAGES, euro, type PackageId } from "@/lib/packages";
import { POSTCODE_PLACEHOLDER, SHIP_COUNTRY_NAMES, shipCountries, type ShipCountry } from "@/lib/shipping";
import { internationalEnabled } from "@/lib/features";
import { getPhotoIds, removePhotoId } from "@/lib/cart";

const MAX_PERSONS: Record<PackageId, number> = { basis: 1, duo: 2, gezin: 4 };

export default function OrderForm() {
  // Alleen in de browser gerenderd (zie OrderFormClient), dus localStorage is beschikbaar.
  const [photoIds, setPhotoIds] = useState<string[]>(getPhotoIds);
  const [packageId, setPackageId] = useState<PackageId>(() =>
    photoIds.length > 2 ? "gezin" : photoIds.length === 2 ? "duo" : "basis",
  );
  const [digital, setDigital] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [country, setCountry] = useState<ShipCountry>("NL");

  const pkg = PACKAGES.find((p) => p.id === packageId)!;
  const total = pkg.priceCents + (digital ? DIGITAL_ADDON_CENTS : 0);
  const tooMany = photoIds.length > MAX_PERSONS[packageId];

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const f = new FormData(e.currentTarget);
    try {
    const res = await fetch("/api/orders", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        packageId,
        digital,
        photoIds,
        email: f.get("email"),
        name: f.get("name"),
        street: f.get("street"),
        houseNumber: f.get("houseNumber"),
        postalCode: f.get("postalCode"),
        city: f.get("city"),
        country: f.get("country"),
      }),
    });
    const json = await res.json().catch(() => ({}) as { error?: string; checkoutUrl?: string });
    if (!res.ok || !json.checkoutUrl) {
      setError(json.error ?? "Er ging iets mis bij het starten van de betaling. Probeer het opnieuw.");
      setBusy(false);
      return;
    }
    track("betaling_gestart", { pakket: packageId, land: String(f.get("country") ?? "") });
    window.location.href = json.checkoutUrl;
    } catch {
      setError("Geen verbinding met de server. Controleer je internet en probeer het opnieuw.");
      setBusy(false);
    }
  }

  if (photoIds.length === 0) {
    return (
      <div className="rounded-3xl bg-white p-8 text-center shadow-sm ring-1 ring-slate-100">
        <p className="font-semibold">Je hebt nog geen goedgekeurde pasfoto.</p>
        <p className="mt-2 text-sm text-slate-600">Maak eerst je foto en laat hem checken. Dat is gratis en zonder account, en je betaalt pas als alles klopt.</p>
        <Link href="/maken" className="btn-primary mt-6">
          Pasfoto maken
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-8 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-100">
      <div>
        <h2 className="text-lg font-semibold">Personen ({photoIds.length})</h2>
        <ul className="mt-2 space-y-1 text-sm text-slate-600">
          {photoIds.map((id, i) => (
            <li key={id} className="flex justify-between">
              Persoon {i + 1}
              <button
                type="button"
                className="min-h-11 px-2 underline"
                onClick={() => {
                  removePhotoId(id);
                  setPhotoIds(getPhotoIds());
                }}
              >
                verwijderen
              </button>
            </li>
          ))}
        </ul>
        {photoIds.length < 4 && (
          <Link href="/maken" className="mt-2 inline-block text-sm font-semibold text-brand underline">
            + Nog een persoon toevoegen
          </Link>
        )}
      </div>

      <fieldset>
        <legend className="text-lg font-semibold">Pakket</legend>
        <div className="mt-3 grid gap-3 sm:grid-cols-3">
          {PACKAGES.map((p) => (
            <label
              key={p.id}
              className={`cursor-pointer rounded-2xl p-4 ring-1 has-[:focus-visible]:outline has-[:focus-visible]:outline-[3px] has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-accent ${packageId === p.id ? "ring-2 ring-brand" : "ring-slate-300"}`}
            >
              <input type="radio" name="package" className="sr-only" checked={packageId === p.id} onChange={() => setPackageId(p.id)} />
              <span className="block font-semibold">{p.name}</span>
              <span className="block text-sm text-slate-600">{p.description}</span>
              <span className="mt-2 block text-xl font-bold">{euro(p.priceCents)}</span>
            </label>
          ))}
        </div>
        {tooMany && (
          <p role="alert" className="mt-2 text-sm text-red-700">
            Dit pakket is voor maximaal {MAX_PERSONS[packageId]} persoon/personen. Kies een groter pakket of verwijder een persoon.
          </p>
        )}
        <label className="mt-4 flex min-h-11 items-center gap-3 text-sm">
          <input type="checkbox" className="h-5 w-5 accent-brand" checked={digital} onChange={(e) => setDigital(e.target.checked)} />
          Ook als digitaal bestand per e-mail (+ {euro(DIGITAL_ADDON_CENTS)})
        </label>
      </fieldset>

      <fieldset className="grid gap-3 sm:grid-cols-6">
        <legend className="mb-3 text-lg font-semibold">Bezorgadres</legend>
        <div className="sm:col-span-6">
          <label htmlFor="f-name" className="field-label">Naam</label>
          <input id="f-name" name="name" required autoComplete="name" className="input" />
        </div>
        <div className="sm:col-span-4">
          <label htmlFor="f-street" className="field-label">Straat</label>
          <input id="f-street" name="street" required autoComplete="address-line1" className="input" />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="f-houseNumber" className="field-label">Huisnummer</label>
          <input id="f-houseNumber" name="houseNumber" required className="input" />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="f-postalCode" className="field-label">Postcode</label>
          <input id="f-postalCode" name="postalCode" required placeholder={POSTCODE_PLACEHOLDER[country]} autoComplete="postal-code" className="input" />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="f-city" className="field-label">Plaats</label>
          <input id="f-city" name="city" required autoComplete="address-level2" className="input" />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="f-country" className="field-label">Land</label>
          <select id="f-country" name="country" value={country} onChange={(e) => setCountry(e.target.value as ShipCountry)} autoComplete="country" className="input">
            {shipCountries().map((c) => <option key={c} value={c}>{SHIP_COUNTRY_NAMES[c]}</option>)}
          </select>
        </div>
        <div className="sm:col-span-6">
          <label htmlFor="f-email" className="field-label">E-mailadres</label>
          <input id="f-email" name="email" type="email" required autoComplete="email" className="input" />
        </div>
      </fieldset>

      {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}

      <p className="text-xs text-slate-500">
        Je pasfoto&apos;s worden gemaakt van je eigen foto. Daarom geldt er geen bedenktijd van 14 dagen; wel krijg je
        gratis een nieuwe set als de gemeente de foto afkeurt. Zie de{" "}
        <Link href="/voorwaarden" className="underline">voorwaarden</Link> en de <Link href="/garantie" className="underline">garantie</Link>.
      </p>

      <div className="flex items-center justify-between">
        <span className="text-2xl font-bold">{euro(total)}</span>
        <button disabled={busy || tooMany} className="btn-primary disabled:opacity-40">
          {busy ? "Even geduld..." : internationalEnabled() && country !== "NL" ? "Naar de betaalpagina" : "Betalen met iDEAL"}
        </button>
      </div>
    </form>
  );
}
