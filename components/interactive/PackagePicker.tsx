"use client";

import { useId, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { DIGITAL_ADDON_CENTS, getPackage, euro, type PackageId } from "@/lib/packages";
import { deliveryWindow, formatDay } from "@/lib/delivery";

const PEOPLE = [1, 2, 3, 4] as const;

const packageFor = (people: number): PackageId => (people === 1 ? "basis" : people === 2 ? "duo" : "gezin");

// Datum alleen in de browser bepalen: de pagina is statisch, dus "vandaag" op de server is niet de dag van de bezoeker.
const noop = () => () => {};
const todayKey = () => new Date().toDateString();

function Choice({
  name,
  checked,
  onChange,
  children,
}: {
  name: string;
  checked: boolean;
  onChange: () => void;
  children: React.ReactNode;
}) {
  return (
    <label
      className={`flex min-h-11 cursor-pointer items-center justify-center rounded-full px-4 py-2 text-center font-semibold ring-1 transition has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-accent ${
        checked ? "bg-brand text-white ring-brand" : "bg-white text-ink ring-slate-200 hover:ring-slate-300"
      }`}
    >
      <input type="radio" name={name} checked={checked} onChange={onChange} className="sr-only" />
      {children}
    </label>
  );
}

export default function PackagePicker() {
  const id = useId();
  const [people, setPeople] = useState(1);
  const [digital, setDigital] = useState(false);
  const today = useSyncExternalStore(noop, todayKey, () => null);

  const pkg = getPackage(packageFor(people))!;
  const total = pkg.priceCents + (digital ? DIGITAL_ADDON_CENTS : 0);
  const delivery = today ? deliveryWindow(new Date(today)) : null;

  return (
    <div className="grid gap-8 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-100 sm:p-8 lg:grid-cols-[1.2fr_1fr]">
      <div className="space-y-6">
        <fieldset>
          <legend className="font-semibold">1. Voor hoeveel personen?</legend>
          <div className="mt-3 grid grid-cols-4 gap-2">
            {PEOPLE.map((n) => (
              <Choice key={n} name={`${id}-people`} checked={people === n} onChange={() => setPeople(n)}>
                {n}
                <span className="sr-only">{n === 1 ? " persoon" : " personen"}</span>
              </Choice>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend className="font-semibold">2. Ook een digitaal bestand per e-mail?</legend>
          <p className="mt-1 text-sm text-slate-500">Handig voor een visum of een online aanvraag die een eigen upload toestaat.</p>
          <div className="mt-3 grid grid-cols-2 gap-2 sm:max-w-xs">
            <Choice name={`${id}-digital`} checked={!digital} onChange={() => setDigital(false)}>
              Nee
            </Choice>
            <Choice name={`${id}-digital`} checked={digital} onChange={() => setDigital(true)}>
              Ja, + {euro(DIGITAL_ADDON_CENTS)}
            </Choice>
          </div>
        </fieldset>

        <div>
          <p className="font-semibold">3. Wanneer heb je ze?</p>
          <p className="mt-1 text-slate-700" aria-live="polite">
            {delivery ? (
              <>
                Bestel je vandaag, dan liggen ze meestal tussen <strong>{formatDay(delivery.from)}</strong> en{" "}
                <strong>{formatDay(delivery.to)}</strong> in je brievenbus (schatting).
              </>
            ) : (
              "Meestal binnen 2 tot 3 werkdagen in je brievenbus."
            )}
          </p>
          <Link href="/verzending" className="mt-1 inline-block text-sm text-accent underline">
            Meer over verzending
          </Link>
        </div>
      </div>

      <div className="flex flex-col justify-between rounded-2xl bg-slate-50 p-6 ring-1 ring-slate-100" aria-live="polite">
        <div>
          <p className="text-sm font-semibold text-accent">Ons advies</p>
          <p className="mt-1 text-2xl font-bold">Pakket {pkg.name}</p>
          <p className="text-slate-600">{pkg.description}</p>
          <p className="mt-4 text-4xl font-extrabold">{euro(total)}</p>
          <p className="text-sm text-slate-500">
            {euro(Math.round(pkg.priceCents / pkg.photos))} per pasfoto
            {digital && ` + digitaal bestand`}
          </p>
          {people === 3 && (
            <p className="mt-3 text-sm text-slate-600">Met 24 foto&apos;s houd je er per persoon nog een paar over voor later.</p>
          )}
        </div>
        <div className="mt-6">
          <Link href="/maken" className="btn-primary w-full justify-center">
            Maak je pasfoto →
          </Link>
          <p className="mt-2 text-center text-xs text-slate-500">Je kiest het pakket pas na de gratis check.</p>
        </div>
      </div>
    </div>
  );
}
