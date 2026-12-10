"use client";

import { useEffect, useRef, useState } from "react";

const clamp = (n: number) => Math.min(1, Math.max(0, n));
const ease = (t: number) => t * t * (3 - 2 * t);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

// Eenheden: foto is 100 breed en 75 hoog.
const END = { x: 50.6, y: 22, w: 22.8, h: 29.3 };

const PHASES = [
  { until: 0.3, title: "Je selfie", text: "Gewoon thuis gemaakt. Je staat scheef in beeld en er is veel ruimte om je heen." },
  { until: 0.7, title: "We vinden je gezicht", text: "We meten waar kin en kruin staan en leggen het kader op de eisen." },
  { until: 1.01, title: "Bijgesneden op 35 x 45 mm", text: "Het hoofd vult 70 tot 80 procent van de foto. Zo vraagt de gemeente het." },
];

export default function CropMoment() {
  const ref = useRef<HTMLElement>(null);
  const [p, setP] = useState(0);
  const [still, setStill] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setStill(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    let raf = 0;
    const update = () => {
      raf = 0;
      const el = ref.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      setP(clamp(-r.top / Math.max(1, r.height - window.innerHeight)));
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      mq.removeEventListener("change", sync);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  const t = still ? 1 : ease(clamp((p - 0.15) / 0.6));
  const phase = PHASES.find((x) => (still ? 1 : p) < x.until) ?? PHASES[2];
  const box = { x: lerp(0, END.x, t), y: lerp(0, END.y, t), w: lerp(100, END.w, t), h: lerp(75, END.h, t) };
  const done = t > 0.98;

  return (
    <section ref={ref} className={`bg-white ${still ? "py-20" : "h-[230vh]"}`} aria-labelledby="crop-titel">
      <div className={`mx-auto flex max-w-6xl flex-col justify-center gap-10 px-6 lg:flex-row lg:items-center ${still ? "" : "sticky top-16 min-h-[calc(100vh-4rem)] py-8"}`}>
        <div className="lg:w-5/12">
          <p className="eyebrow">Van selfie naar pasfoto</p>
          <h2 id="crop-titel" className="mt-2 text-3xl font-bold sm:text-4xl">Wij doen het bijsnijden</h2>
          <div className="mt-6 rounded-2xl bg-slate-50 p-5" aria-live="polite">
            <p className="text-sm font-semibold text-accent">Stap {PHASES.indexOf(phase) + 1} van 3</p>
            <p className="mt-1 text-xl font-semibold">{phase.title}</p>
            <p className="mt-2 text-slate-600">{phase.text}</p>
          </div>
          {!still && (
            <div className="mt-5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100" aria-hidden="true">
              <div className="h-full rounded-full bg-accent" style={{ width: `${p * 100}%` }} />
            </div>
          )}
        </div>

        <div className="lg:w-7/12">
          <div className="relative mx-auto aspect-[4/3] w-full max-w-xl overflow-hidden rounded-3xl bg-gradient-to-br from-sky-100 via-slate-100 to-amber-50 shadow-lg ring-1 ring-slate-200" role="img" aria-label="Een selfie wordt bijgesneden tot een pasfoto van 35 bij 45 millimeter">
            {/* rommelige achtergrond: raam en plank */}
            <div className="absolute left-[6%] top-[10%] h-[40%] w-[20%] rounded-md bg-sky-200/80 ring-4 ring-white" />
            <div className="absolute bottom-[18%] left-0 h-[5%] w-[34%] bg-amber-200" />
            {/* persoon */}
            <div className="absolute rounded-full bg-amber-300" style={{ left: "51%", top: "33.3%", width: "22%", height: "29.3%" }} />
            <div className="absolute rounded-t-full bg-accent/80" style={{ left: "42%", top: "62.7%", width: "40%", height: "50%" }} />
            {/* donkere rand buiten het kader */}
            <div
              className={`absolute border-2 shadow-[0_0_0_999px_rgba(15,23,42,.55)] ${done ? "border-brand" : "border-white"}`}
              style={{ left: `${box.x}%`, top: `${(box.y / 75) * 100}%`, width: `${box.w}%`, height: `${(box.h / 75) * 100}%` }}
            >
              {done && (
                <span className="absolute -bottom-9 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-brand px-3 py-1 text-xs font-semibold text-white">
                  35 × 45 mm
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
