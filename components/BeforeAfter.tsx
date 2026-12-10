"use client";

import Image from "next/image";
import { useId, useState } from "react";

// Dezelfde eindkader-waarden als in CropMoment, in procenten van de foto (2:3).
const END = { x: 9.7, y: 13.5, w: 80.5, h: 69 };
const W = 100 / (END.w / 100); // breedte van de volledige foto, in % van het kader
const H = (W * 1.5) / (4 / 3); // hoogte van de volledige foto, in % van de kaderhoogte

/** Schuif tussen de selfie en de bijgesneden pasfoto, met dezelfde voorbeeldfoto en hetzelfde snijkader als het scrollmoment. */
export default function BeforeAfter() {
  const id = useId();
  const [pos, setPos] = useState(50);
  return (
    <div className="mx-auto max-w-sm">
      <div className="relative aspect-[3/4] select-none overflow-hidden rounded-3xl bg-slate-100 shadow-lg ring-1 ring-slate-200">
        <Image src="/images/selfie-voorbeeld.jpg" alt="De selfie zoals hij is gemaakt, met veel ruimte rond het hoofd" fill sizes="(min-width:640px) 384px, 90vw" className="object-cover" />
        <div className="absolute inset-0 overflow-hidden" style={{ clipPath: `inset(0 0 0 ${pos}%)` }} aria-hidden="true">
          <div className="absolute inset-0 bg-slate-200" />
          <Image
            src="/images/selfie-voorbeeld.jpg"
            alt=""
            width={800}
            height={1200}
            sizes="(min-width:640px) 480px, 110vw"
            className="absolute max-w-none"
            style={{ width: `${W}%`, height: "auto", left: `${-END.x * (W / 100)}%`, top: `${-END.y * (H / 100)}%` }}
          />
        </div>
        <span className="absolute left-3 top-3 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-ink shadow">Je selfie</span>
        <span className="absolute right-3 top-3 rounded-full bg-brand px-3 py-1 text-xs font-semibold text-white shadow">Pasfoto 35 × 45 mm</span>
        <div className="pointer-events-none absolute inset-y-0 w-0.5 bg-white shadow" style={{ left: `${pos}%` }} aria-hidden="true">
          <span className="absolute left-1/2 top-1/2 flex h-10 w-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white text-ink shadow-lg ring-1 ring-slate-200">
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M7 5l-5 5 5 5M13 5l5 5-5 5" /></svg>
          </span>
        </div>
        <input
          id={id}
          type="range"
          min={0}
          max={100}
          value={pos}
          onChange={(e) => setPos(Number(e.target.value))}
          aria-label="Schuif tussen je selfie en de bijgesneden pasfoto"
          aria-valuetext={pos > 50 ? "Vooral de selfie" : pos < 50 ? "Vooral de pasfoto" : "Half selfie, half pasfoto"}
          className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0"
        />
      </div>
      <p className="mt-3 text-center text-sm text-slate-600">Schuif om te zien wat wij met je selfie doen.</p>
    </div>
  );
}
