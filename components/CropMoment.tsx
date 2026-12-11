"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { useReplayOnView } from "@/lib/useReplayOnView";

const clamp = (n: number) => Math.min(1, Math.max(0, n));
const ease = (t: number) => t * t * (3 - 2 * t);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

// Alles in procenten van de foto (2:3). Eindkader: 35:45 om het hoofd.
const END = { x: 9.7, y: 13.5, w: 80.5, h: 69 };

const DURATION = 6500; // ms voor de hele animatie

const PHASES = [
  { until: 0.3, title: "Je selfie", text: "Gewoon thuis gemaakt. Er is veel ruimte om je heen en je hoofd is klein in beeld." },
  { until: 0.7, title: "We vinden je gezicht", text: "We meten waar kin en kruin staan en leggen het kader op de eisen." },
  { until: 1.01, title: "Bijgesneden op 35 x 45 mm", text: "Het hoofd vult 70 tot 80 procent van de foto. Zo vraagt de gemeente het." },
];

export default function CropMoment() {
  const { ref, runs, active, replay } = useReplayOnView<HTMLDivElement>(0.8);
  const [p, setP] = useState(0);
  const [still, setStill] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setStill(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  // De animatie start pas als de foto (vrijwel) volledig in beeld is en speelt dan één keer af.
  // Scroll je weg en terug, dan begint hij opnieuw bij de selfie.
  useEffect(() => {
    if (still) return;
    if (!active) {
      const reset = requestAnimationFrame(() => setP(0));
      return () => cancelAnimationFrame(reset);
    }
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const next = clamp((now - start) / DURATION);
      setP(next);
      if (next < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [active, runs, still]);

  const t = still ? 1 : ease(clamp((p - 0.25) / 0.5));
  const phase = PHASES.find((x) => (still ? 1 : p) < x.until) ?? PHASES[2];
  const box = { x: lerp(0, END.x, t), y: lerp(0, END.y, t), w: lerp(100, END.w, t), h: lerp(100, END.h, t) };
  const done = t > 0.98;

  return (
    <section className="bg-white py-12 sm:py-20" aria-labelledby="crop-titel">
      <div className="mx-auto grid max-w-6xl gap-x-10 gap-y-5 px-6 lg:grid-cols-[5fr_7fr] lg:grid-rows-[auto_1fr] lg:items-center">
        <div className="lg:col-start-1 lg:row-start-1 lg:self-end">
          <p className="eyebrow">Van selfie naar pasfoto</p>
          <h2 id="crop-titel" className="mt-2 text-3xl font-bold sm:text-4xl">Wij doen het bijsnijden</h2>
        </div>

        <div className="lg:col-start-2 lg:row-span-2 lg:row-start-1">
          {/* Op een telefoon past de foto met de kop en het stapblok op één scherm: de breedte volgt de schermhoogte. */}
          <div
            ref={ref}
            className="relative mx-auto aspect-[2/3] overflow-hidden rounded-3xl bg-slate-100 shadow-lg ring-1 ring-slate-200"
            style={{ width: "min(100%, 22rem, 28svh)" }}
            role="img"
            aria-label="Een foto wordt bijgesneden tot een pasfoto van 35 bij 45 millimeter"
          >
            <Image src="/images/selfie-voorbeeld.jpg" alt="" fill sizes="(min-width:1024px) 352px, 60vw" className="object-cover" priority={false} />
            {/* donkere rand buiten het kader */}
            <div
              className={`absolute border-2 shadow-[0_0_0_999px_rgba(15,23,42,.55)] ${done ? "border-brand" : "border-white"}`}
              style={{ left: `${box.x}%`, top: `${box.y}%`, width: `${box.w}%`, height: `${box.h}%` }}
            >
              {done && (
                <span className="absolute -bottom-9 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-brand px-3 py-1 text-xs font-semibold text-white">
                  35 × 45 mm
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="lg:col-start-1 lg:row-start-2 lg:self-start">
          <div className="rounded-2xl bg-slate-50 p-5" aria-live="polite">
            <p className="text-sm font-semibold text-accent">Stap {PHASES.indexOf(phase) + 1} van 3</p>
            <p className="mt-1 text-xl font-semibold">{phase.title}</p>
            <p className="mt-2 min-h-[3rem] text-slate-600">{phase.text}</p>
          </div>
          {!still && (
            <div className="mt-4 flex items-center gap-4">
              <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100" aria-hidden="true">
                <div className="h-full rounded-full bg-accent" style={{ width: `${p * 100}%` }} />
              </div>
              <button type="button" onClick={replay} className="min-h-11 shrink-0 text-sm font-semibold text-accent underline underline-offset-4">
                Opnieuw afspelen
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
