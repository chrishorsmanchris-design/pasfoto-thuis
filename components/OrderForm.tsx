"use client";

import { useState } from "react";
import Link from "next/link";
import { DIGITAL_ADDON_CENTS, PACKAGES, euro, priceFor, type PackageId } from "@/lib/packages";
import { POSTCODE_PLACEHOLDER, shipCountries, type ShipCountry } from "@/lib/shipping";
import { LANG_COUNTRY, LOCALE_TAG, href, type Locale } from "@/lib/i18n/config";
import { ui } from "@/lib/i18n/ui";
import { localPaymentMethods } from "@/lib/features";
import { getPhotoIds, removePhotoId } from "@/lib/cart";

const MAX_PERSONS: Record<PackageId, number> = { basis: 1, duo: 2, gezin: 4 };

export default function OrderForm({ lang = "nl" }: { lang?: Locale }) {
  const m = ui(lang).order;
  const tag = LOCALE_TAG[lang];
  // Alleen in de browser gerenderd (zie OrderFormClient), dus localStorage is beschikbaar.
  const [photoIds, setPhotoIds] = useState<string[]>(getPhotoIds);
  const [packageId, setPackageId] = useState<PackageId>(() =>
    photoIds.length > 2 ? "gezin" : photoIds.length === 2 ? "duo" : "basis",
  );
  const [digital, setDigital] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [country, setCountry] = useState<ShipCountry>(() => (lang !== "nl" ? (LANG_COUNTRY[lang] as ShipCountry) : "NL"));

  const pkg = PACKAGES.find((p) => p.id === packageId)!;
  const total = priceFor(pkg, country) + (digital ? DIGITAL_ADDON_CENTS : 0);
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
        lang,
      }),
    });
    const json = await res.json().catch(() => ({}) as { error?: string; checkoutUrl?: string });
    if (!res.ok || !json.checkoutUrl) {
      setError(json.error ?? m.errStart);
      setBusy(false);
      return;
    }
    window.location.href = json.checkoutUrl;
    } catch {
      setError(m.errNetwork);
      setBusy(false);
    }
  }

  if (photoIds.length === 0) {
    return (
      <div className="rounded-3xl bg-white p-8 text-center shadow-sm ring-1 ring-slate-100">
        <p>{m.emptyText}</p>
        <Link href={href(lang, "maken")} className="btn-primary mt-6">
          {m.makePhoto}
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-8 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-100">
      <div>
        <h2 className="text-lg font-semibold">{m.people(photoIds.length)}</h2>
        <ul className="mt-2 space-y-1 text-sm text-slate-600">
          {photoIds.map((id, i) => (
            <li key={id} className="flex justify-between">
              {m.person(i + 1)}
              <button
                type="button"
                className="min-h-11 px-2 underline"
                onClick={() => {
                  removePhotoId(id);
                  setPhotoIds(getPhotoIds());
                }}
              >
                {m.remove}
              </button>
            </li>
          ))}
        </ul>
        {photoIds.length < 4 && (
          <Link href={href(lang, "maken")} className="mt-2 inline-block text-sm font-semibold text-brand underline">
            {m.addPerson}
          </Link>
        )}
      </div>

      <fieldset>
        <legend className="text-lg font-semibold">{m.packageTitle}</legend>
        <div className="mt-3 grid gap-3 sm:grid-cols-3">
          {PACKAGES.map((p) => (
            <label
              key={p.id}
              className={`cursor-pointer rounded-2xl p-4 ring-1 has-[:focus-visible]:outline has-[:focus-visible]:outline-[3px] has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-accent ${packageId === p.id ? "ring-2 ring-brand" : "ring-slate-300"}`}
            >
              <input type="radio" name="package" className="sr-only" checked={packageId === p.id} onChange={() => setPackageId(p.id)} />
              <span className="block font-semibold">{m.packages[p.id].name}</span>
              <span className="block text-sm text-slate-600">{m.packages[p.id].description}</span>
              <span className="mt-2 block text-xl font-bold">{euro(priceFor(p, country), tag)}</span>
            </label>
          ))}
        </div>
        {tooMany && (
          <p role="alert" className="mt-2 text-sm text-red-700">
            {m.tooMany(MAX_PERSONS[packageId])}
          </p>
        )}
        <label className="mt-4 flex min-h-11 items-center gap-3 text-sm">
          <input type="checkbox" className="h-5 w-5 accent-brand" checked={digital} onChange={(e) => setDigital(e.target.checked)} />
          {m.digital(euro(DIGITAL_ADDON_CENTS, tag))}
        </label>
      </fieldset>

      <fieldset className="grid gap-3 sm:grid-cols-6">
        <legend className="mb-3 text-lg font-semibold">{m.addressTitle}</legend>
        <div className="sm:col-span-6">
          <label htmlFor="f-name" className="field-label">{m.name}</label>
          <input id="f-name" name="name" required autoComplete="name" className="input" />
        </div>
        <div className="sm:col-span-4">
          <label htmlFor="f-street" className="field-label">{m.street}</label>
          <input id="f-street" name="street" required autoComplete="address-line1" className="input" />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="f-houseNumber" className="field-label">{m.houseNumber}</label>
          <input id="f-houseNumber" name="houseNumber" required className="input" />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="f-postalCode" className="field-label">{m.postalCode}</label>
          <input id="f-postalCode" name="postalCode" required placeholder={POSTCODE_PLACEHOLDER[country]} autoComplete="postal-code" className="input" />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="f-city" className="field-label">{m.city}</label>
          <input id="f-city" name="city" required autoComplete="address-level2" className="input" />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="f-country" className="field-label">{m.country}</label>
          <select id="f-country" name="country" value={country} onChange={(e) => setCountry(e.target.value as ShipCountry)} autoComplete="country" className="input">
            {shipCountries().map((c) => <option key={c} value={c}>{m.countryNames[c]}</option>)}
          </select>
        </div>
        <div className="sm:col-span-6">
          <label htmlFor="f-email" className="field-label">{m.email}</label>
          <input id="f-email" name="email" type="email" required autoComplete="email" className="input" />
        </div>
      </fieldset>

      {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}

      <p className="text-xs text-slate-500">
        {m.termsBefore}
        <Link href={href(lang, "voorwaarden")} className="underline">{m.termsLink}</Link>
        {m.termsMid}
        <Link href={href(lang, "garantie")} className="underline">{m.guaranteeLink}</Link>
        {m.termsAfter}
      </p>

      <div className="flex items-center justify-between">
        <span className="text-2xl font-bold">{euro(total, tag)}</span>
        <button disabled={busy || tooMany} className="btn-primary disabled:opacity-40">
          {busy ? m.busy : localPaymentMethods(country) && country !== "NL" ? m.payOther : m.payIdeal}
        </button>
      </div>
    </form>
  );
}
