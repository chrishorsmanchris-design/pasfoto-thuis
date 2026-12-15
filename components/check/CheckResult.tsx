"use client";

import { useState } from "react";
import { COUNTRIES, ACTIVE_COUNTRY, type CountrySpec } from "@/lib/countries";
import { LOCALE_TAG, type Locale } from "@/lib/i18n/config";
import { ui } from "@/lib/i18n/ui";

export type CheckPart = { oordeel: "ok" | "fout" | "twijfel"; toelichting: string };

function Icon({ oordeel }: { oordeel: CheckPart["oordeel"] }) {
  const style = oordeel === "ok" ? "bg-brand text-white" : oordeel === "fout" ? "bg-red-600 text-white" : "bg-amber-500 text-white";
  return (
    <span aria-hidden="true" className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ${style}`}>
      {oordeel === "ok" ? "✓" : oordeel === "fout" ? "✕" : "!"}
    </span>
  );
}

export default function CheckResult({
  preview,
  approved,
  check,
  advies,
  correctionNotice,
  edited = false,
  lang = "nl",
  country = ACTIVE_COUNTRY,
  onOrder,
  onRetry,
}: {
  preview: string;
  approved: boolean;
  check: Record<string, CheckPart | string>;
  advies: string;
  correctionNotice?: string | null;
  /** De klant liet de achtergrond wit maken. */
  edited?: boolean;
  lang?: Locale;
  /** Documentland: bepaalt het formaat en de hulplijnen (hoofdhoogte, afstand tot de bovenrand). */
  country?: CountrySpec["code"];
  onOrder: () => void;
  onRetry: () => void;
}) {
  const [guides, setGuides] = useState(true);
  const m = ui(lang).result;
  const spec = COUNTRIES[country];
  const { width, height } = spec.photoMm.value;
  // Hulplijnen volgens de maten van het land (lib/countries.ts): kruin op topMarginMm van boven, hoofd van "target" mm.
  const TOP_PCT = (spec.topMarginMm.value / height) * 100;
  const HEAD_PCT = (spec.headHeightMm.value.target / height) * 100;
  const fmt = (n: number) => new Intl.NumberFormat(LOCALE_TAG[lang], { maximumFractionDigits: 1 }).format(n);
  const parts = m.chips.map((c) => ({ ...c, part: check[c.key] as CheckPart }));
  const good = parts.filter((p) => p.part.oordeel === "ok");
  const issues = parts.filter((p) => p.part.oordeel !== "ok");
  const hasDoubt = issues.length > 0;

  const badge = !approved
    ? { text: m.badgeNo, cls: "bg-amber-100 text-amber-900" }
    : hasDoubt
      ? { text: m.badgeNote, cls: "bg-amber-100 text-amber-900" }
      : { text: m.badgeOk, cls: "bg-brand-soft text-brand-dark" };

  return (
    <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
      <div className="grid gap-6 p-5 sm:grid-cols-[13rem_1fr] sm:gap-8 sm:p-8">
        <div className="mx-auto w-48 sm:w-full">
          <div className="mb-2 flex justify-center">
            <span className="rounded-full bg-accent-soft px-3 py-1 text-xs font-semibold text-accent">{width} × {height} mm</span>
          </div>
          <div className="check-photo relative aspect-[35/45] overflow-hidden rounded-2xl bg-slate-100 shadow-lg ring-1 ring-slate-200">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={preview} alt={m.previewAlt} className="h-full w-full object-cover" />
            {guides && (
              <div aria-hidden="true" className="check-guides pointer-events-none absolute inset-0">
                <div className="absolute inset-x-0 border-t border-dashed border-white/80" style={{ top: `${TOP_PCT}%` }} />
                <div className="absolute inset-x-0 border-t border-dashed border-white/80" style={{ top: `${TOP_PCT + HEAD_PCT}%` }} />
                <div className="absolute right-2 w-2 border-y border-r border-white/90" style={{ top: `${TOP_PCT}%`, height: `${HEAD_PCT}%` }} />
                <span className="absolute right-4 mt-1 rounded-full bg-black/55 px-2 py-0.5 text-[11px] font-semibold text-white" style={{ top: `${TOP_PCT + HEAD_PCT}%` }}>
                  {m.head(fmt(spec.headHeightMm.value.target))}
                </span>
              </div>
            )}
          </div>
          <button type="button" onClick={() => setGuides((g) => !g)} aria-pressed={guides} className="mt-3 block w-full text-center text-sm font-semibold text-accent underline underline-offset-4">
            {guides ? m.hideGuides : m.showGuides}
          </button>
        </div>

        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
            <h2 className="text-xl font-bold text-ink">{m.title}</h2>
            <span className={`rounded-full px-3 py-1 text-sm font-semibold ${badge.cls}`}>{badge.text}</span>
          </div>
          <p className="mt-2 text-slate-600">{advies}</p>

          <ul className="mt-5 grid gap-2 sm:grid-cols-2" aria-label={m.checked}>
            {good.map((p, i) => (
              <li key={p.key} style={{ animationDelay: `${i * 90}ms` }} className="check-chip flex min-w-0 items-center gap-3 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-medium text-slate-800">
                <Icon oordeel="ok" />
                {p.label}
              </li>
            ))}
            <li style={{ animationDelay: `${good.length * 90}ms` }} className="check-chip flex min-w-0 items-center gap-3 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-medium text-slate-800">
              <Icon oordeel="ok" />
              {m.size(width, height)}
            </li>
          </ul>

          {issues.length > 0 && (
            <ul className="mt-3 space-y-2">
              {issues.map((p, i) => (
                <li
                  key={p.key}
                  style={{ animationDelay: `${(good.length + 1 + i) * 90}ms` }}
                  className={`check-chip rounded-xl border px-4 py-3 text-sm ${p.part.oordeel === "fout" ? "border-red-200 bg-red-50" : "border-amber-200 bg-amber-50"}`}
                >
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-semibold text-slate-900">
                    <Icon oordeel={p.part.oordeel} />
                    <span className="min-w-0 flex-1 basis-40">{p.label}</span>
                    <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold ${p.part.oordeel === "fout" ? "bg-red-100 text-red-800" : "bg-amber-100 text-amber-900"}`}>
                      {p.part.oordeel === "fout" ? m.bad : m.attention}
                    </span>
                  </div>
                  <p className="mt-2 text-slate-700">{p.part.toelichting}</p>
                  <p className="mt-1 font-medium text-slate-900">{m.tipLabel}: {p.tip}</p>
                </li>
              ))}
            </ul>
          )}

          {correctionNotice && (
            <p role="note" className="mt-3 rounded-xl border border-sky-200 bg-sky-50 p-3 text-sm text-sky-900">
              {correctionNotice}
            </p>
          )}
          {edited ? (
            <p role="note" className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
              {m.editedNote}
            </p>
          ) : (
            <p className="mt-4 text-xs text-slate-500">{m.uneditedNote(width, height)}</p>
          )}
        </div>
      </div>

      <div className="flex flex-wrap gap-3 border-t border-slate-100 bg-slate-50/60 px-5 py-4 sm:px-8">
        {approved && (
          <button onClick={onOrder} className="btn-primary">
            {m.order}
          </button>
        )}
        <button onClick={onRetry} className="btn-secondary">
          {m.retry}
        </button>
      </div>
    </div>
  );
}
