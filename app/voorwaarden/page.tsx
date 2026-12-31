import Prose from "@/components/Prose";
import { BRAND, COMPANY } from "@/lib/brand";

export const metadata = {
  title: "Algemene voorwaarden",
  description: "De voorwaarden voor je bestelling: de dienst, prijzen en betaling, herroepingsrecht, levering en klachten.",
};

/** CONCEPT: laat dit juridisch controleren (en overweeg de voorwaarden van Thuiswinkel.org als basis). */
export default function VoorwaardenPage() {
  return (
    <Prose>
      <h1>Algemene voorwaarden (concept)</h1>
      <h2>1. Wie we zijn</h2>
      <p>
        {BRAND.name} maakt pasfoto&apos;s van foto&apos;s die klanten zelf aanleveren, en laat deze printen en
        bezorgen. {BRAND.name} is een dienst van {COMPANY.legalName}, KvK-nummer {COMPANY.kvk}, btw-id {COMPANY.vatId}.
      </p>
      <h2>2. De dienst</h2>
      <p>
        We controleren je foto automatisch op de eisen van de Rijksoverheid. Die controle verkleint de kans op afkeur,
        maar de beslissing ligt bij de uitgevende instantie. Daarom geven we een afkeurgarantie (zie de pagina
        Afkeurgarantie).
      </p>
      <h2>3. Prijzen en betaling</h2>
      <p>Alle prijzen zijn inclusief btw en verzending. Betaling gaat vooraf via Mollie.</p>
      <h2>4. Herroepingsrecht</h2>
      <p>
        Pasfoto&apos;s worden gemaakt volgens jouw specificaties (je eigen foto). Daarom geldt er geen bedenktijd van 14
        dagen (artikel 6:230p sub f BW). Dit staat ook vermeld voordat je betaalt.
      </p>
      <h2>5. Levering</h2>
      <p>Zie de pagina Verzending en levertijd.</p>
      <h2>6. Klachten</h2>
      <p>
        Mail je klacht naar <a href={`mailto:${BRAND.email}`}>{BRAND.email}</a>. We reageren binnen 1 werkdag en lossen
        het binnen 14 dagen op.
      </p>
      <h2>7. Privacy</h2>
      <p>Zie onze privacyverklaring.</p>
    </Prose>
  );
}
