"use client";

import { useEffect, useState } from "react";
import { ui } from "@/lib/i18n/ui";
import type { Locale } from "@/lib/i18n/config";

/**
 * Wat we tijdens het wachten laten zien. De stappen lopen op een vaste klok door, maar de laatste stap blijft
 * "bezig" tot het echte resultaat er is: we doen nooit alsof het klaar is voordat dat zo is.
 * Een stap "achtergrond wit maken" staat er alleen bij als de klant dat zelf aanvinkte; anders bewerken we niets.
 */
// De teksten staan in lib/i18n/ui. "Achtergrond wit maken" staat er alleen als de klant dat zelf koos: dan doen we het ook echt, en zeggen we het.
const STEP_MS = 1100;

export default function CheckScan({ photoUrl, whiten = false, lang = "nl" }: { photoUrl: string | null; whiten?: boolean; lang?: Locale }) {
  const m = ui(lang).scan;
  const STEPS = whiten ? [m.steps[0], m.steps[1], m.whitenStep, ...m.steps.slice(2)] : m.steps;
  const total = STEPS.length;
  const [step, setStep] = useState(0);

  useEffect(() => {
    const t = setInterval(() => setStep((s) => Math.min(s + 1, total - 1)), STEP_MS);
    return () => clearInterval(t);
  }, [total]);

  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8" role="status" aria-live="polite">
      <div className="grid items-center gap-6 sm:grid-cols-[13rem_1fr] sm:gap-10">
        <div className="relative mx-auto w-44 sm:w-52">
          <div className="relative aspect-[35/45] overflow-hidden rounded-2xl bg-slate-200 shadow-lg ring-1 ring-slate-200">
            {photoUrl && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={photoUrl} alt="" className="h-full w-full object-cover" />
            )}
            {/* 35 x 45 mm-kader met het hoofdgebied: verschijnt zodra de uitsnede aan de beurt is. */}
            <div
              aria-hidden="true"
              className={`absolute inset-[6%] rounded-xl border-2 border-dashed border-white/90 shadow-[0_0_0_9999px_rgba(15,23,42,.18)] transition-opacity duration-500 ${step >= 1 ? "opacity-100" : "opacity-0"}`}
            />
            <div aria-hidden="true" className="check-scan-line absolute inset-x-0 top-0 h-16">
              <div className="absolute inset-x-0 bottom-0 h-0.5 bg-brand shadow-[0_0_16px_4px_rgba(38,122,79,.6)]" />
              <div className="absolute inset-0 bg-gradient-to-t from-brand/25 to-transparent" />
            </div>
          </div>
          <span className="absolute -top-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-accent px-3 py-1 text-xs font-semibold text-white shadow">
            35 × 45 mm
          </span>
        </div>

        <div>
          <h2 className="text-xl font-bold text-ink">{m.title}</h2>
          <p className="mt-1 text-sm text-slate-600">{m.subtitle(whiten)}</p>
          <ol className="mt-5 space-y-3">
            {STEPS.map((label, i) => {
              const state = i < step ? "done" : i === step ? "busy" : "todo";
              return (
                <li key={label} className={`flex items-center gap-3 text-sm transition-colors duration-300 sm:text-base ${state === "todo" ? "text-slate-400" : state === "busy" ? "font-semibold text-ink" : "text-slate-600"}`}>
                  <span
                    aria-hidden="true"
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold transition-colors duration-300 ${state === "done" ? "bg-brand text-white" : state === "busy" ? "bg-accent-soft text-accent" : "bg-slate-100 text-slate-300"}`}
                  >
                    {state === "done" ? "✓" : state === "busy" ? <span className="block h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent motion-reduce:animate-none" /> : "•"}
                  </span>
                  <span>
                    {label}
                    <span className="sr-only">{state === "done" ? m.done : state === "busy" ? m.busy : ""}</span>
                  </span>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </div>
  );
}
