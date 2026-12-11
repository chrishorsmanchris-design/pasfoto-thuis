"use client";

import Image from "next/image";
import { useReplayOnView } from "@/lib/useReplayOnView";
import Link from "next/link";

const CHECKS = [
  { label: "Scherp en in kleur", ok: true },
  { label: "Recht in de camera", ok: true },
  { label: "Neutrale uitdrukking", ok: true },
  { label: "Achtergrond is te donker", ok: false },
];

/** Laat in een paar seconden zien wat de check doet. Begint pas als het blok (vrijwel) volledig in beeld is, speelt dan één keer en start opnieuw als je terugscrolt. */
export default function HeroCheck() {
  const { ref, runs, active, replay } = useReplayOnView<HTMLDivElement>();
  return (
    <div className="flex flex-col">
      <div ref={ref} data-play={active ? "run" : "idle"} className="overflow-hidden rounded-[2rem] bg-white shadow-xl ring-1 ring-slate-100">
        <div className="flex items-center justify-between px-6 py-4 text-sm text-slate-600">
          <span className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-accent" /> Controle bezig
          </span>
          <span>35 × 45 mm</span>
        </div>

        <div key={runs} className="grid gap-0 sm:grid-cols-[1fr_1.1fr]">
          <div className="relative min-h-72 overflow-hidden bg-slate-200" aria-hidden="true">
            <Image src="/images/hero-controle.jpg" alt="" fill sizes="(min-width:640px) 260px, 100vw" className="object-cover object-top" priority />
            <div className="absolute inset-x-[18%] top-[8%] bottom-[18%] rounded-[50%] border-4 border-dashed border-white/90" />
            <div className="hero-scan absolute inset-x-6 top-6 h-0.5 rounded bg-brand shadow-[0_0_14px_3px_rgba(47,138,91,.55)]" />
          </div>

          <ul className="space-y-2 p-5" aria-live="polite">
            {CHECKS.map((c, i) => (
              <li
                key={c.label}
                style={{ animationDelay: `${0.9 + i * 0.7}s` }}
                className={`hero-item flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium ${c.ok ? "bg-slate-50" : "bg-amber-50 ring-1 ring-amber-200"}`}
              >
                <span className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold text-white ${c.ok ? "bg-brand" : "bg-amber-500"}`}>
                  {c.ok ? "✓" : "!"}
                </span>
                {c.label}
              </li>
            ))}
            <li style={{ animationDelay: "4.1s" }} className="hero-item rounded-xl bg-ink px-3 py-2.5 text-sm text-white">
              Ga voor een lichte muur staan en probeer opnieuw. Dat kan zo vaak je wilt.
            </li>
          </ul>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-6 py-4">
          <Link href="/maken" className="btn-primary">Camera openen</Link>
          <button type="button" onClick={replay} className="text-sm font-semibold text-accent underline underline-offset-4">
            Opnieuw afspelen
          </button>
        </div>
      </div>
      <p className="mt-3 text-center text-sm text-slate-500">Werkt op iPhone, Android en laptop met webcam</p>
    </div>
  );
}
