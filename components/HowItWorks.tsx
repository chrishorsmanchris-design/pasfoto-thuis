import Link from "next/link";
import Tabs from "@/components/Tabs";
import BeforeAfter from "@/components/BeforeAfter";
import FrameTester from "@/components/interactive/FrameTester";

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


const CHECKS = [
  "Formaat 35 x 45 mm",
  "Hoofd op de juiste hoogte",
  "Effen lichte achtergrond",
  "Geen schaduw of reflectie",
  "Scherp en in kleur",
  "Recht in de camera",
  "Neutrale uitdrukking",
  "Ogen open en zichtbaar",
];

const TIP_ICONS = [
  <svg key="a" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="4" y="3" width="16" height="18" rx="2" /><path d="M4 15h16" /></svg>,
  <svg key="b" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></svg>,
  <svg key="c" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 8a2 2 0 0 1 2-2h2l1.5-2h7L17 6h2a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /><circle cx="12" cy="13" r="3.5" /></svg>,
];

const TIPS = [
  { title: "Lichte, effen muur", text: "Ga een halve meter voor een witte of lichtgrijze muur staan, zodat er geen schaduw achter je valt." },
  { title: "Zacht licht van voren", text: "Daglicht van een raam voor je werkt het best. Vermijd een lamp recht boven je hoofd." },
  { title: "Camera op ooghoogte", text: "Laat iemand anders de foto maken op 1 tot 1,5 meter afstand, of zet je telefoon op een stapel boeken." },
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


function StepHead({ i }: { i: number }) {
  const s = STEPS[i];
  return (
    <div className="grid items-center gap-5 sm:grid-cols-[14rem_1fr]">
      <Illustration step={i} />
      <div>
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-accent font-bold text-white">{i + 1}</span>
          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">{s.time}</span>
        </div>
        <h3 className="mt-3 text-xl font-semibold">{s.title}</h3>
        <p className="mt-2 text-slate-600">{s.text}</p>
      </div>
    </div>
  );
}

export default function HowItWorks() {
  const tabs = [
    {
      id: "maken",
      label: "1 Foto maken",
      panel: (
        <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-100 sm:p-8">
          <StepHead i={0} />
          <ul className="mt-6 grid gap-4 md:grid-cols-3">
            {TIPS.map((t, i) => (
              <li key={t.title} className="flex gap-4 rounded-2xl bg-slate-50 p-4">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent">{TIP_ICONS[i]}</span>
                <div>
                  <h4 className="font-semibold">{t.title}</h4>
                  <p className="mt-1 text-sm text-slate-600">{t.text}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      ),
    },
    {
      id: "check",
      label: "2 Check",
      hash: "eisen",
      panel: (
        <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-100 sm:p-8">
          <StepHead i={1} />
          <div className="mt-6 grid gap-6 lg:grid-cols-2">
            <div>
              <h4 className="text-lg font-semibold">Zo ziet de fotocontrole eruit</h4>
              <p className="mt-1 text-sm text-slate-600">Per punt zie je of het goed is. Waar het niet klopt, staat wat je kunt doen.</p>
              <ul className="mt-4 space-y-3">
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
              <p className="mt-3 text-sm text-slate-500">Voorbeeld. Je kunt zo vaak opnieuw proberen als je wilt.</p>
            </div>
            <div>
              <h4 className="text-lg font-semibold">Dezelfde eisen als aan de balie</h4>
              <p className="mt-1 text-sm text-slate-600">
                De medewerker van de gemeente legt je foto naast de eisen van de Rijksoverheid. Wij doen dat eerst. Je
                ziet per punt of het goed is en wat je kunt verbeteren, en je kunt pas bestellen als alles klopt. Keurt
                de gemeente hem toch af, dan krijg je gratis een nieuwe set.
              </p>
              <ul className="mt-4 grid grid-cols-2 gap-2 text-sm">
                {CHECKS.map((c) => (
                  <li key={c} className="flex items-center gap-2 rounded-xl bg-slate-50 p-3">
                    <span className="text-brand" aria-hidden="true">✓</span> {c}
                  </li>
                ))}
              </ul>
              <Link href="/gids/pasfoto-eisen" className="mt-4 inline-flex min-h-11 items-center font-semibold text-accent underline">
                Alle pasfoto-eisen bekijken
              </Link>
            </div>
          </div>
        </div>
      ),
    },
    {
      id: "bus",
      label: "3 In de bus",
      panel: (
        <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-100 sm:p-8">
          <StepHead i={2} />
          <h4 className="mt-8 text-lg font-semibold">Van foto tot brievenbus</h4>
          <ol className="mt-4 grid gap-0 md:grid-cols-4 md:gap-4">
            {TIMELINE.map((t, i) => (
              <li key={t.when} className="relative flex gap-4 pb-5 last:pb-0 md:block md:pb-0">
                {i < TIMELINE.length - 1 && <span className="absolute left-[11px] top-7 h-full w-px bg-slate-200 md:hidden" aria-hidden="true" />}
                <span className={`relative mt-1 h-6 w-6 shrink-0 rounded-full border-[5px] ${i === TIMELINE.length - 1 ? "border-brand/30 bg-brand" : "border-accent/20 bg-accent"}`} aria-hidden="true" />
                <div className="md:mt-3">
                  <p className="text-sm font-semibold text-accent">{t.when}</p>
                  <p className="font-semibold">{t.what}</p>
                  <p className="text-sm text-slate-500">{t.note}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      ),
    },
    {
      id: "voornaverschil",
      label: "Voor en na",
      panel: (
        <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-100 sm:p-8">
          <h3 className="text-xl font-semibold">Van selfie naar pasfoto</h3>
          <p className="mb-6 mt-2 max-w-2xl text-slate-600">
            Wij meten waar kin en kruin staan en snijden bij op 35 x 45 mm. Het hoofd vult dan 70 tot 80 procent van de foto.
          </p>
          <BeforeAfter />
        </div>
      ),
    },
    {
      id: "kader",
      label: "Kader proberen",
      hash: "kader",
      panel: (
        <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-100 sm:p-8">
          <h3 className="text-xl font-semibold">Probeer het kader</h3>
          <p className="mb-6 mt-2 max-w-2xl text-slate-600">
            Zie hoe groot je hoofd op een pasfoto moet staan. Schuif en zoom tot alles groen is, met het voorbeeld of met
            een foto van jezelf.
          </p>
          <FrameTester />
        </div>
      ),
    },
  ];

  return (
    <section id="hoe-werkt-het" className="mx-auto max-w-6xl scroll-mt-4 px-6 py-14 sm:py-20">
      <p className="eyebrow">In drie stappen</p>
      <h2 className="mt-2 text-3xl font-bold sm:text-4xl">Zo werkt het</h2>
      <p className="mb-8 mt-3 max-w-2xl text-lg text-slate-600">
        Van telefoon naar brievenbus zonder fotograaf. Je ziet meteen wat er nog moet en betaalt pas als de foto klopt.
      </p>
      <Tabs label="Zo werkt het" tabs={tabs} />
      <div className="mt-8 flex flex-col items-start justify-between gap-4 rounded-3xl bg-ink p-6 text-white sm:flex-row sm:items-center sm:p-8">
        <div>
          <p className="text-xl font-semibold">Klaar om te beginnen?</p>
          <p className="mt-1 text-white/70">Proberen is gratis en zonder account.</p>
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <Link href="/maken" className="btn-primary">Maak je pasfoto →</Link>
          <Link href="/veelgestelde-vragen" className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4 hover:text-white/80">
            Eerst je vragen lezen
          </Link>
        </div>
      </div>
    </section>
  );
}
