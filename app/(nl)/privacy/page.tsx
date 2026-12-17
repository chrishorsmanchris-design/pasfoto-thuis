import { BRAND } from "@/lib/brand";
import { alternatesFor } from "@/lib/i18n/seo";

export const metadata = { title: "Privacyverklaring", ...alternatesFor("nl", "privacy") };

/** CONCEPT: laat dit controleren voordat de site live gaat. */
export default function PrivacyPage() {
  return (
    <article className="mx-auto max-w-3xl space-y-4 px-6 py-12 text-slate-700">
      <h1 className="text-3xl font-bold text-ink">Privacyverklaring (concept)</h1>
      <p>
        {BRAND.name} maakt pasfoto&apos;s van de foto die je uploadt of met je camera maakt. Hieronder staat welke
        gegevens we daarvoor gebruiken en hoe lang we ze bewaren.
      </p>
      <h2 className="text-xl font-semibold text-ink">Welke gegevens</h2>
      <ul className="list-disc space-y-1 pl-6">
        <li>Je foto en de bijgesneden pasfoto.</li>
        <li>Bij een bestelling: naam, adres, e-mailadres en betaalgegevens (via Mollie).</li>
      </ul>
      <h2 className="text-xl font-semibold text-ink">Waarvoor en op welke grondslag</h2>
      <p>
        We gebruiken je foto alleen om je pasfoto te controleren, bij te snijden en te printen, op basis van je
        uitdrukkelijke toestemming. We gebruiken foto&apos;s nooit voor marketing of om AI-modellen te trainen. De
        gezichtsherkenning voor de live-begeleiding draait in je eigen browser.
      </p>
      <h2 className="text-xl font-semibold text-ink">Bewaartermijnen</h2>
      <ul className="list-disc space-y-1 pl-6">
        <li>Foto zonder bestelling: binnen 24 uur verwijderd.</li>
        <li>Foto en printvel bij een bestelling: 30 dagen na verzending verwijderd (voor de herdrukgarantie).</li>
        <li>Bestel- en factuurgegevens: 7 jaar (wettelijke bewaarplicht).</li>
      </ul>
      <h2 className="text-xl font-semibold text-ink">Verwerkers</h2>
      <p>
        Supabase (opslag, EU), Vercel (hosting), Anthropic (automatische controle van de foto), Mollie (betalingen) en
        PostNL (bezorging). Met elk van hen is een verwerkersovereenkomst gesloten.
      </p>
      <h2 className="text-xl font-semibold text-ink">Je rechten</h2>
      <p>
        Je kunt je foto altijd eerder laten verwijderen, en inzage of correctie vragen via{" "}
        <a className="underline" href={`mailto:${BRAND.email}`}>
          {BRAND.email}
        </a>
        . Je kunt ook een klacht indienen bij de Autoriteit Persoonsgegevens.
      </p>
    </article>
  );
}
