"use client";

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { COUNTRIES, ACTIVE_COUNTRY, type CountrySpec } from "@/lib/countries";

/** Waar kruin, kin en midden van het hoofd liggen, als fractie van het onderwerp (foto of silhouet). */
interface Subject {
  src: string | null;
  aspect: number;
  crown: number;
  chin: number;
  centerX: number;
  /** false als we in een eigen foto geen gezicht vonden: dan alleen het kader, geen meting. */
  measured: boolean;
}

/** Plek en grootte van het onderwerp in het kader, in mm. */
interface Place {
  cx: number;
  cy: number;
  h: number;
}

// Silhouet in viewBox 0 0 100 130: hoofd van y=17 (kruin) tot y=79 (kin).
const SILHOUETTE: Subject = { src: null, aspect: 100 / 130, crown: 17 / 130, chin: 79 / 130, centerX: 0.5, measured: true };

const fmt = (n: number) => n.toFixed(1).replace(".", ",");
// 0,5 mm speling: de stroken zijn op scherm maar een paar pixels hoog.
const inBand = (mm: number, [lo, hi]: readonly [number, number]) => mm >= lo - 0.5 && mm <= hi + 0.5;
const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));

function guide(spec: CountrySpec, child: boolean) {
  const range = child && spec.headHeightChildMm ? spec.headHeightChildMm.value : spec.headHeightMm.value;
  const { width, height } = spec.photoMm.value;
  // Midden van het hoofd volgt uit onze bijsnij-instelling: kruin op topMargin bij de doelhoogte.
  const mid = spec.topMarginMm.value + range.target / 2;
  return {
    width,
    height,
    range,
    mid,
    crownBand: [mid - range.max / 2, mid - range.min / 2] as const,
    chinBand: [mid + range.min / 2, mid + range.max / 2] as const,
  };
}

function fit(subject: Subject, g: ReturnType<typeof guide>): Place {
  const h = g.range.target / (subject.chin - subject.crown);
  const crownMm = g.mid - g.range.target / 2;
  const w = h * subject.aspect;
  return { h, cy: crownMm - subject.crown * h + h / 2, cx: g.width / 2 - (subject.centerX - 0.5) * w };
}

export default function FrameTester() {
  const ids = useId();
  const codes = Object.keys(COUNTRIES) as CountrySpec["code"][];
  const [code, setCode] = useState<CountrySpec["code"]>(ACTIVE_COUNTRY);
  const spec = COUNTRIES[code];
  const [child, setChild] = useState(false);
  const g = guide(spec, child && !!spec.headHeightChildMm);

  const [subject, setSubject] = useState<Subject>(SILHOUETTE);
  // Silhouet start bewust te klein en te laag, zodat je meteen ziet wat de meting doet.
  const [place, setPlace] = useState<Place>({ cx: 17.5, cy: 27, h: 36 });
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; y: number } | null>(null);

  const srcRef = useRef<string | null>(null);
  useEffect(
    () => () => {
      if (srcRef.current) URL.revokeObjectURL(srcRef.current);
    },
    [],
  );

  const w = place.h * subject.aspect;
  const headMm = (subject.chin - subject.crown) * place.h;
  const top = place.cy - place.h / 2;
  const crownMm = top + subject.crown * place.h;
  const chinMm = top + subject.chin * place.h;
  const centerMm = place.cx - w / 2 + subject.centerX * w;

  const checks = subject.measured
    ? [
        {
          ok: headMm >= g.range.min && headMm <= g.range.max,
          label: `Hoofd ${fmt(headMm)} mm (moet ${String(g.range.min).replace(".", ",")} tot ${String(g.range.max).replace(".", ",")} mm)`,
          fix: headMm < g.range.min ? "Vergroot de foto" : "Verklein de foto",
        },
        {
          ok: inBand(crownMm, g.crownBand) && inBand(chinMm, g.chinBand),
          label: "Kruin en kin binnen de groene stroken",
          fix:
            crownMm < g.crownBand[0] - 0.5
              ? "Schuif de foto omlaag"
              : chinMm > g.chinBand[1] + 0.5
                ? "Schuif de foto omhoog"
                : crownMm > g.crownBand[1] + 0.5
                  ? "Schuif de foto omhoog of vergroot hem"
                  : "Schuif de foto omlaag of vergroot hem",
        },
        {
          ok: Math.abs(centerMm - g.width / 2) <= 1.5,
          label: "Hoofd in het midden",
          fix: centerMm < g.width / 2 ? "Schuif de foto naar rechts" : "Schuif de foto naar links",
        },
      ]
    : [];
  const allOk = checks.length > 0 && checks.every((c) => c.ok);

  function move(dx: number, dy: number) {
    setPlace((p) => ({ ...p, cx: clamp(p.cx + dx, -g.width, 2 * g.width), cy: clamp(p.cy + dy, -g.height, 2 * g.height) }));
  }

  function onPointerDown(e: React.PointerEvent) {
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { x: e.clientX, y: e.clientY };
  }
  function onPointerMove(e: React.PointerEvent) {
    if (!drag.current || !frameRef.current) return;
    const pxPerMm = frameRef.current.clientWidth / g.width;
    move((e.clientX - drag.current.x) / pxPerMm, (e.clientY - drag.current.y) / pxPerMm);
    drag.current = { x: e.clientX, y: e.clientY };
  }
  function onKeyDown(e: React.KeyboardEvent) {
    const step = e.shiftKey ? 2 : 0.5;
    const keys: Record<string, () => void> = {
      ArrowLeft: () => move(-step, 0),
      ArrowRight: () => move(step, 0),
      ArrowUp: () => move(0, -step),
      ArrowDown: () => move(0, step),
      "+": () => setPlace((p) => ({ ...p, h: clamp(p.h * 1.03, 10, 200) })),
      "-": () => setPlace((p) => ({ ...p, h: clamp(p.h / 1.03, 10, 200) })),
    };
    if (keys[e.key]) {
      e.preventDefault();
      keys[e.key]();
    }
  }

  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setBusy(true);
    setNotice(null);
    try {
      const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
      const aspect = bitmap.width / bitmap.height;
      let next: Subject = { src: URL.createObjectURL(file), aspect, crown: 0.2, chin: 0.7, centerX: 0.5, measured: false };
      try {
        // Zelfde gezichtsmodel als op /maken; laadt pas als iemand een foto kiest.
        const { analyseImage } = await import("@/lib/face");
        const a = await analyseImage(bitmap);
        if (a.faces === 1 && a.geometry) {
          next = {
            ...next,
            crown: a.geometry.crownY / bitmap.height,
            chin: a.geometry.chinY / bitmap.height,
            centerX: a.geometry.centerX / bitmap.width,
            measured: true,
          };
        } else {
          setNotice(a.faces > 1 ? "We zien meer dan één gezicht. Je kunt de foto wel in het kader schuiven." : "We vinden geen gezicht. Je kunt de foto wel in het kader schuiven.");
        }
      } catch {
        setNotice("Automatisch meten lukt nu niet. Je kunt de foto wel zelf in het kader schuiven.");
      }
      bitmap.close();
      if (srcRef.current) URL.revokeObjectURL(srcRef.current);
      srcRef.current = next.src;
      setSubject(next);
      // Start iets te groot, zodat de klant zelf ziet hoe het kader werkt.
      const f = fit(next, g);
      setPlace(next.measured ? { ...f, h: f.h * 1.15 } : { cx: g.width / 2, cy: g.height / 2, h: g.height * 1.2 });
    } catch {
      setNotice("Deze foto kunnen we niet openen. Probeer een JPG of PNG.");
    } finally {
      setBusy(false);
    }
  }

  const pct = (mm: number, of: number) => `${(mm / of) * 100}%`;

  return (
    <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-100 sm:p-8">
      <div className="grid gap-8 md:grid-cols-[minmax(0,18rem)_1fr]">
        <div>
          <div
            ref={frameRef}
            role="group"
            tabIndex={0}
            aria-label={`Pasfoto-kader ${g.width} bij ${g.height} mm. Versleep de foto, of gebruik de pijltjestoetsen om te schuiven en plus en min om te zoomen.`}
            aria-describedby={`${ids}-status`}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={() => (drag.current = null)}
            onPointerCancel={() => (drag.current = null)}
            onKeyDown={onKeyDown}
            className="relative w-full cursor-grab touch-none select-none overflow-hidden rounded-sm bg-slate-100 shadow-inner outline-offset-4 ring-1 ring-slate-300 focus-visible:outline-2 focus-visible:outline-accent active:cursor-grabbing"
            style={{ aspectRatio: `${g.width} / ${g.height}` }}
          >
            <div
              className="absolute"
              style={{ left: pct(place.cx - w / 2, g.width), top: pct(top, g.height), width: pct(w, g.width), height: pct(place.h, g.height) }}
            >
              {subject.src ? (
                // eslint-disable-next-line @next/next/no-img-element -- lokale blob-URL, nooit geüpload
                <img src={subject.src} alt="Jouw foto" draggable={false} className="h-full w-full" />
              ) : (
                <svg viewBox="0 0 100 130" className="h-full w-full" aria-hidden>
                  <path d="M8 130c2-26 20-36 42-36s40 10 42 36z" fill="#64748b" />
                  <rect x="40" y="70" width="20" height="28" rx="8" fill="#e8b98f" />
                  <ellipse cx="50" cy="48" rx="23" ry="31" fill="#f1c9a5" />
                  <path d="M27 44c0-19 10-27 23-27s23 8 23 27c-6-9-14-12-23-12s-17 3-23 12z" fill="#5b3a29" />
                </svg>
              )}
            </div>
            <svg viewBox={`0 0 ${g.width} ${g.height}`} className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden>
              <rect x="0" y={g.crownBand[0]} width={g.width} height={g.crownBand[1] - g.crownBand[0]} fill="#2f8a5b" opacity="0.28" />
              <rect x="0" y={g.chinBand[0]} width={g.width} height={g.chinBand[1] - g.chinBand[0]} fill="#2f8a5b" opacity="0.28" />
              <line x1={g.width / 2} x2={g.width / 2} y1="0" y2={g.height} stroke="#fff" strokeWidth="0.2" strokeDasharray="0.8 0.8" />
              <ellipse cx={g.width / 2} cy={g.mid} rx={g.range.target * 0.36} ry={g.range.target / 2} fill="none" stroke="#fff" strokeWidth="0.3" strokeDasharray="1 0.7" />
            </svg>
            {busy && (
              <div className="absolute inset-0 flex items-center justify-center bg-white/70 text-sm font-semibold">Gezicht zoeken…</div>
            )}
          </div>
          <p className="mt-2 text-center text-xs text-slate-500">
            Ware verhouding {g.width} x {g.height} mm
          </p>

          <label htmlFor={`${ids}-zoom`} className="mt-4 block text-sm font-semibold">
            Grootte
          </label>
          <input
            id={`${ids}-zoom`}
            type="range"
            min={10}
            max={200}
            step={0.5}
            value={place.h}
            onChange={(e) => setPlace((p) => ({ ...p, h: Number(e.target.value) }))}
            className="mt-1 w-full accent-brand"
          />
        </div>

        <div>
          <div className="flex flex-wrap gap-3">
            <label className="btn-primary cursor-pointer has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-accent">
              Probeer met je eigen foto
              <input type="file" accept="image/*" onChange={onFile} className="sr-only" />
            </label>
            {subject.measured && (
              <button type="button" onClick={() => setPlace(fit(subject, g))} className="btn-secondary">
                Zet goed voor mij
              </button>
            )}
          </div>
          <p className="mt-2 text-xs text-slate-500">Je foto blijft op je eigen toestel. Er wordt niets geüpload.</p>
          {notice && <p className="mt-3 rounded-xl bg-amber-50 p-3 text-sm text-amber-900">{notice}</p>}

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor={`${ids}-country`} className="text-sm font-semibold">
                Eisen van
              </label>
              <select
                id={`${ids}-country`}
                value={code}
                onChange={(e) => setCode(e.target.value as CountrySpec["code"])}
                className="input mt-1 bg-white"
              >
                {codes.map((c) => (
                  <option key={c} value={c}>
                    {COUNTRIES[c].name}
                  </option>
                ))}
              </select>
            </div>
            {spec.headHeightChildMm && (
              <label className="flex items-center gap-2 self-end pb-2 text-sm">
                <input type="checkbox" checked={child} onChange={(e) => setChild(e.target.checked)} className="h-5 w-5 accent-brand" />
                Kind tot en met {spec.headHeightChildMm.childMaxAge} jaar
              </label>
            )}
          </div>

          <div id={`${ids}-status`} aria-live="polite" className="mt-5">
            {checks.length > 0 ? (
              <ul className="space-y-2">
                {checks.map((c) => (
                  <li key={c.label} className={`flex gap-3 rounded-xl p-3 text-sm ${c.ok ? "bg-emerald-50" : "bg-slate-50"}`}>
                    <span aria-hidden className={`font-bold ${c.ok ? "text-brand" : "text-slate-400"}`}>
                      {c.ok ? "✓" : "○"}
                    </span>
                    <span>
                      <span className="font-medium">{c.label}</span>
                      <span className="sr-only">{c.ok ? ": goed" : ": nog niet goed"}</span>
                      {!c.ok && <span className="block text-slate-600">{c.fix}</span>}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-slate-600">Schuif je foto zo dat je kruin in de bovenste en je kin in de onderste groene strook valt.</p>
            )}
            {allOk && (
              <p className="mt-4 rounded-xl bg-emerald-50 p-3 text-sm font-semibold text-emerald-900">
                Zo hoort de maatvoering. Bij het echte maken snijden we dit automatisch bij en checken we ook licht,
                achtergrond en houding.
              </p>
            )}
          </div>
          {!subject.src && (
            <p className="mt-4 text-sm text-slate-500">Nu zie je een voorbeeldsilhouet. Kies een eigen foto om je eigen maat te zien.</p>
          )}
          <Link href="/maken" className="mt-5 inline-block font-semibold text-accent underline">
            Klaar om te proberen? Maak je pasfoto
          </Link>
        </div>
      </div>
    </div>
  );
}
