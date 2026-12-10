"use client";

import { useState } from "react";
import Link from "next/link";
import { DIGITAL_ADDON_CENTS, PACKAGES, euro, type PackageId } from "@/lib/packages";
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

  const pkg = PACKAGES.find((p) => p.id === packageId)!;
  const total = pkg.priceCents + (digital ? DIGITAL_ADDON_CENTS : 0);
  const tooMany = photoIds.length > MAX_PERSONS[packageId];

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const f = new FormData(e.currentTarget);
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
    const json = await res.json();
    if (!res.ok) {
      setError(json.error ?? "Er ging iets mis.");
      setBusy(false);
      return;
    }
    window.location.href = json.checkoutUrl;
  }

  if (photoIds.length === 0) {
    return (
      <div className="rounded-3xl bg-white p-8 text-center shadow-sm ring-1 ring-slate-100">
        <p>Je hebt nog geen goedgekeurde pasfoto.</p>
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
                className="underline"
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
              className={`cursor-pointer rounded-2xl p-4 ring-1 ${packageId === p.id ? "ring-2 ring-brand" : "ring-slate-200"}`}
            >
              <input type="radio" name="package" className="sr-only" checked={packageId === p.id} onChange={() => setPackageId(p.id)} />
              <span className="block font-semibold">{p.name}</span>
              <span className="block text-sm text-slate-600">{p.description}</span>
              <span className="mt-2 block text-xl font-bold">{euro(p.priceCents)}</span>
            </label>
          ))}
        </div>
        {tooMany && (
          <p className="mt-2 text-sm text-red-700">
            Dit pakket is voor maximaal {MAX_PERSONS[packageId]} persoon/personen. Kies een groter pakket of verwijder een persoon.
          </p>
        )}
        <label className="mt-4 flex gap-3 text-sm">
          <input type="checkbox" checked={digital} onChange={(e) => setDigital(e.target.checked)} />
          Ook als digitaal bestand per e-mail (+ {euro(DIGITAL_ADDON_CENTS)})
        </label>
      </fieldset>

      <fieldset className="grid gap-3 sm:grid-cols-6">
        <legend className="mb-3 text-lg font-semibold">Bezorgadres</legend>
        <input name="name" required placeholder="Naam" autoComplete="name" className="input sm:col-span-6" />
        <input name="street" required placeholder="Straat" autoComplete="address-line1" className="input sm:col-span-4" />
        <input name="houseNumber" required placeholder="Huisnr." className="input sm:col-span-2" />
        <input name="postalCode" required placeholder="1234 AB" autoComplete="postal-code" className="input sm:col-span-2" />
        <input name="city" required placeholder="Plaats" autoComplete="address-level2" className="input sm:col-span-2" />
        <select name="country" defaultValue="NL" autoComplete="country" className="input sm:col-span-2">
          <option value="NL">Nederland</option>
          <option value="BE">België</option>
          <option value="DE">Duitsland</option>
        </select>
        <input name="email" type="email" required placeholder="E-mailadres" autoComplete="email" className="input sm:col-span-6" />
      </fieldset>

      {error && <p className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}

      <p className="text-xs text-slate-500">
        Je pasfoto&apos;s worden gemaakt van je eigen foto. Daarom geldt er geen bedenktijd van 14 dagen; wel krijg je
        gratis een nieuwe set als de gemeente de foto afkeurt. Zie de{" "}
        <Link href="/voorwaarden" className="underline">voorwaarden</Link> en de <Link href="/garantie" className="underline">garantie</Link>.
      </p>

      <div className="flex items-center justify-between">
        <span className="text-2xl font-bold">{euro(total)}</span>
        <button disabled={busy || tooMany} className="btn-primary disabled:opacity-40">
          {busy ? "Even geduld..." : "Betalen met iDEAL"}
        </button>
      </div>
    </form>
  );
}
