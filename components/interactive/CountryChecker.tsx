"use client";

import { useId, useState } from "react";
import Link from "next/link";
import { ACTIVE_COUNTRY, COUNTRIES, EUROPE_SCAN, type CountrySpec, type ScanVerdict } from "@/lib/countries";

const VERDICT: Record<ScanVerdict, { label: string; text: string; tone: string; icon: string }> = {
  geschikt: {
    label: "Ja, een eigen geprinte pasfoto mag",
    text: "Je mag een zelfgemaakte, geprinte pasfoto inleveren als hij aan de eisen voldoet.",
    tone: "bg-emerald-50 text-emerald-900 ring-emerald-200",
    icon: "✓",
  },
  beperkt: {
    label: "Soms, het hangt af van document of loket",
    text: "Een geprinte foto kan voor een deel van de aanvragen. Vraag het na bij het loket voordat je bestelt.",
    tone: "bg-amber-50 text-amber-900 ring-amber-200",
    icon: "!",
  },
  digitaal: {
    label: "Nee, hier is een digitale foto nodig",
    text: "De overheid wil een digitale foto van een fotograaf of via een eigen systeem. Een geprinte foto wordt niet gebruikt.",
    tone: "bg-slate-100 text-slate-800 ring-slate-200",
    icon: "✕",
  },
  loket: {
    label: "Nee, de foto wordt bij de aanvraag gemaakt",
    text: "Je wordt aan het loket gefotografeerd. Je hoeft geen pasfoto mee te nemen.",
    tone: "bg-slate-100 text-slate-800 ring-slate-200",
    icon: "✕",
  },
};

const SORTED = [...EUROPE_SCAN].sort((a, b) => a.name.localeCompare(b.name, "nl"));

const mm = (n: number) => String(n).replace(".", ",");

function Requirements({ spec }: { spec: CountrySpec }) {
  const head = spec.headHeightMm.value;
  const rows: [string, string][] = [
    ["Formaat", `${mm(spec.photoMm.value.width)} x ${mm(spec.photoMm.value.height)} mm`],
    ["Kin tot kruin", `${mm(head.min)} tot ${mm(head.max)} mm`],
    ["Achtergrond", spec.backgrounds.value.join(", ")],
    ["Foto niet ouder dan", spec.maxAgeMonths.value ? `${spec.maxAgeMonths.value} maanden` : "niet genoemd"],
    ["Geschikt voor", spec.documents.value.join(", ")],
  ];
  if (spec.notFor.value.length) rows.push(["Niet voor", spec.notFor.value.join("; ")]);
  return (
    <dl className="mt-4 grid gap-x-6 gap-y-2 text-sm sm:grid-cols-[auto_1fr]">
      {rows.map(([k, v]) => (
        <div key={k} className="contents">
          <dt className="font-semibold text-ink">{k}</dt>
          <dd className="text-slate-700">{v}</dd>
        </div>
      ))}
    </dl>
  );
}

export default function CountryChecker() {
  const id = useId();
  const [code, setCode] = useState<string>(ACTIVE_COUNTRY);
  const scan = SORTED.find((c) => c.code === code) ?? SORTED[0];
  const spec = COUNTRIES[scan.code as CountrySpec["code"]];
  const v = VERDICT[scan.verdict];
  const isActive = scan.code === ACTIVE_COUNTRY;

  return (
    <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-100 sm:p-8">
      <label htmlFor={id} className="block font-semibold">
        Voor welk land vraag je je paspoort of ID-kaart aan?
      </label>
      <select id={id} value={code} onChange={(e) => setCode(e.target.value)} className="input mt-2 bg-white text-lg sm:max-w-sm">
        {SORTED.map((c) => (
          <option key={c.code} value={c.code}>
            {c.name}
          </option>
        ))}
      </select>

      <div aria-live="polite" className="mt-6">
        <div className={`flex gap-3 rounded-xl p-4 ring-1 ${v.tone}`}>
          <span aria-hidden className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white font-bold">
            {v.icon}
          </span>
          <div>
            <p className="font-semibold">
              {scan.name}: {v.label}
            </p>
            <p className="mt-1 text-sm">{v.text}</p>
            <p className="mt-2 text-sm opacity-80">{scan.reason}.</p>
            {!scan.confirmed && (
              <p className="mt-2 text-sm font-medium">Let op: dit staat niet bevestigd op een overheidssite. Check het bij je loket.</p>
            )}
          </div>
        </div>

        {spec && <Requirements spec={spec} />}

        <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm">
          {isActive ? (
            <Link href="/maken" className="btn-primary">
              Maak je pasfoto →
            </Link>
          ) : (
            scan.verdict === "geschikt" && (
              <p className="text-slate-600">
                Wij maken nu pasfoto&apos;s volgens de Nederlandse eisen. Andere landen volgen; de eisen hierboven zijn al
                uitgezocht.
              </p>
            )
          )}
          <a href={scan.url} target="_blank" rel="noopener" className="font-semibold text-accent underline">
            Bron bekijken
          </a>
        </div>
      </div>
      <p className="mt-6 text-xs text-slate-500">Gecontroleerd op 8 december 2026. Regels kunnen veranderen.</p>
    </div>
  );
}
