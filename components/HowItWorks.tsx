import Link from "next/link";

const STEPS = [
  {
    title: "Maak de foto",
    text: "Met je telefoon of laptop. Terwijl je in beeld staat, zie je wat er nog moet: dichterbij, meer licht, hoofd recht.",
    time: "2 minuten",
  },
  {
    title: "Wij checken en snijden bij",
    text: "Op achtergrond, licht, houding en maat. Klopt het, dan snijden we hem bij op 35 x 45 mm.",
    time: "Direct",
  },
  {
    title: "Zes foto's in de bus",
    text: "Gedrukt op glad fotopapier, met snijtekens. Binnen 1 werkdag na betaling gaat je bestelling naar de drukker.",
    time: "Meestal 2 tot 3 werkdagen",
  },
];

const RESULTS = [
  { label: "Effen lichte achtergrond", ok: true },
  { label: "Hoofd op de juiste hoogte", ok: true },
  { label: "Schaduw links van je gezicht", ok: false, tip: "Draai een kwartslag naar het raam of zet een lamp voor je." },
  { label: "Scherp en in kleur", ok: true },
];

const TIMELINE = [
  { when: "Nu", what: "Foto maken en laten checken", note: "Gratis, zonder account" },
  { when: "Na de check", what: "Kiezen en betalen", note: "iDEAL, creditcard of Apple Pay" },
  { when: "Binnen 1 werkdag", what: "Naar de drukker", note: "Je krijgt een bevestiging per e-mail" },
  { when: "2 tot 3 werkdagen", what: "In je brievenbus", note: "Gratis verzending in Nederland" },
];

function Illustration({ step }: { step: number }) {
  const common = "relative flex h-40 items-center justify-center overflow-hidden rounded-2xl";
  if (step === 0)
    return (
      <div className={`${common} bg-gradient-to-br from-accent-soft to-white`} aria-hidden="true">
        <div className="relative h-32 w-20 rounded-2xl border-4 border-ink bg-white shadow-lg">
          <div className="absolute inset-1 flex flex-col items-center justify-end overflow-hidden rounded-xl bg-slate-100">
            <div className="mb-0 h-9 w-9 rounded-full bg-amber-300" />
            <div className="h-10 w-16 rounded-t-full bg-accent/70" />
          </div>
          <div className="absolute left-1/2 top-3 h-1 w-6 -translate-x-1/2 rounded-full bg-ink/80" />
        </div>
        <div className="absolute right-6 top-5 flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-xs font-semibold text-brand shadow">
          <span className="h-2 w-2 rounded-full bg-brand" /> Houd je hoofd recht
        </div>
      </div>
    );
  if (step === 1)
    return (
      <div className={`${common} bg-gradient-to-br from-brand-soft to-white`} aria-hidden="true">
        <div className="relative h-32 w-24 overflow-hidden rounded-md border-2 border-brand bg-white shadow-lg">
          <div className="absolute inset-x-0 bottom-0 flex flex-col items-center">
            <div className="h-10 w-10 rounded-full bg-amber-300" />
            <div className="h-12 w-20 rounded-t-full bg-accent/70" />
          </div>
          <div className="scan-line absolute inset-x-0 top-0 h-1 bg-brand/80 shadow-[0_0_12px_2px_rgba(47,138,91,.5)]" />
        </div>
        <span className="absolute bottom-3 right-5 rounded-full bg-white px-2.5 py-1 text-xs font-semibold text-slate-600 shadow">35 × 45 mm</span>
      </div>
    );
  return (
    <div className={`${common} bg-gradient-to-br from-amber-50 to-white`} aria-hidden="true">
      <div className="relative h-24 w-36 rounded-md bg-amber-200 shadow-inner">
        <div className="absolute left-0 top-1/2 h-px w-full bg-amber-300" />
        <div className="absolute -top-6 left-5 flex gap-1 rounded-sm bg-white p-1.5 shadow-md">
          {[0, 1, 2].map((i) => (
            <div key={i} className="flex h-10 w-7 items-end justify-center bg-slate-100">
              <div className="h-6 w-5 rounded-t-full bg-accent/70" />
            </div>
          ))}
        </div>
        <span className="absolute bottom-2 right-3 text-[10px] font-bold uppercase tracking-wide text-amber-700">Post</span>
      </div>
    </div>
  );
}

function Check({ ok }: { ok: boolean }) {
  return ok ? (
    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand text-white" aria-label="goed">
      <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M2.5 6.5l2.5 2.5 4.5-5.5" /></svg>
    </span>
  ) : (
    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-amber-500 text-white" aria-label="nog niet goed">
      <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="M6 2.5v4M6 9v.01" /></svg>
    </span>
  );
}

export default function HowItWorks() {
  return (
    <section id="hoe-werkt-het" className="mx-auto max-w-6xl px-6 py-20">
      <p className="eyebrow">In drie stappen</p>
      <h2 className="mt-2 text-3xl font-bold sm:text-4xl">Zo werkt het</h2>
      <p className="mt-3 max-w-2xl text-lg text-slate-600">
        Van telefoon naar brievenbus zonder fotograaf. Je ziet meteen wat er nog moet en betaalt pas als de foto klopt.
      </p>

      <ol className="relative mt-10 grid gap-6 md:grid-cols-3">
        <div className="absolute left-[16%] right-[16%] top-[5.5rem] hidden border-t-2 border-dashed border-slate-300 md:block" aria-hidden="true" />
        {STEPS.map((s, i) => (
          <li key={s.title} className="card-link relative flex flex-col rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-100">
            <Illustration step={i} />
            <div className="mt-5 flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-accent font-bold text-white">{i + 1}</span>
              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">{s.time}</span>
            </div>
            <h3 className="mt-3 text-xl font-semibold">{s.title}</h3>
            <p className="mt-2 text-slate-600">{s.text}</p>
          </li>
        ))}
      </ol>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-100 sm:p-8">
          <h3 className="text-xl font-semibold">Zo ziet de fotocontrole eruit</h3>
          <p className="mt-2 text-slate-600">Per punt zie je of het goed is. Waar het niet klopt, staat wat je kunt doen.</p>
          <ul className="mt-5 space-y-3">
            {RESULTS.map((r) => (
              <li key={r.label} className={`flex gap-3 rounded-2xl p-3 ${r.ok ? "bg-slate-50" : "bg-amber-50 ring-1 ring-amber-200"}`}>
                <Check ok={r.ok} />
                <div>
                  <p className="font-medium">{r.label}</p>
                  {r.tip && <p className="mt-0.5 text-sm text-slate-600">{r.tip}</p>}
                </div>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-sm text-slate-500">Voorbeeld. Je kunt zo vaak opnieuw proberen als je wilt.</p>
        </div>

        <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-100 sm:p-8">
          <h3 className="text-xl font-semibold">Van foto tot brievenbus</h3>
          <p className="mt-2 text-slate-600">Wat er gebeurt en wanneer.</p>
          <ol className="mt-6">
            {TIMELINE.map((t, i) => (
              <li key={t.when} className="relative flex gap-4 pb-6 last:pb-0">
                {i < TIMELINE.length - 1 && <span className="absolute left-[11px] top-7 h-full w-px bg-slate-200" aria-hidden="true" />}
                <span className={`relative mt-1 h-6 w-6 shrink-0 rounded-full border-[5px] ${i === TIMELINE.length - 1 ? "border-brand/30 bg-brand" : "border-accent/20 bg-accent"}`} aria-hidden="true" />
                <div>
                  <p className="text-sm font-semibold text-accent">{t.when}</p>
                  <p className="font-semibold">{t.what}</p>
                  <p className="text-sm text-slate-500">{t.note}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>

      <div className="mt-8 flex flex-col items-start justify-between gap-4 rounded-3xl bg-ink p-6 text-white sm:flex-row sm:items-center sm:p-8">
        <div>
          <p className="text-xl font-semibold">Klaar om te beginnen?</p>
          <p className="mt-1 text-white/70">Proberen is gratis en zonder account.</p>
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <Link href="/maken" className="btn-primary">Maak je pasfoto →</Link>
          <Link href="/veelgestelde-vragen" className="font-semibold underline underline-offset-4 hover:text-white/80">
            Eerst je vragen lezen
          </Link>
        </div>
      </div>
    </section>
  );
}
